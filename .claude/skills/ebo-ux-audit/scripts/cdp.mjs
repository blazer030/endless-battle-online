// 小型 CDP 驅動：連到本機無頭瀏覽器，依序執行指令。啟動瀏覽器的方式與各指令的用法見同一個 skill 的 SKILL.md。
// 用法：node cdp.mjs <指令> [參數]…
// 指令：goto url｜wait ms｜shot path｜eval js｜tap 文字｜tapsel 選擇器｜xy x y｜wheel x y dy｜type 文字｜fill n user|pass｜size w h｜list｜text
// 環境變數：CDP_PORT（預設 9333）、VIEW（預設 390x780）、UX_AUDIT_ACCOUNT（測試帳號檔，fill 指令必填，放在 repo 之外）、DEBUG
import fs from "node:fs"

const PORT = Number(process.env.CDP_PORT || 9333)
const targets = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json())
const page = targets.find((t) => t.type === "page")
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((res) => (ws.onopen = res))
let id = 0
const pending = new Map()
ws.onmessage = (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m)
    pending.delete(m.id)
  }
}
const send = (method, params = {}) =>
  new Promise((res) => {
    const i = ++id
    pending.set(i, res)
    ws.send(JSON.stringify({ id: i, method, params }))
  })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })
  if (r.result?.exceptionDetails) return "EXC " + JSON.stringify(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text)
  return r.result?.result?.value
}
const click = async (x, y) => {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y })
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 })
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 })
}
const FIND = (text) => `(() => {
  const want = ${JSON.stringify(text)}
  const visible = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight }
  const label = (e) => ((e.getAttribute('aria-label') || '') + ' ' + (e.textContent || '')).replace(/\\s+/g, ' ').trim()
  const all = [...document.querySelectorAll('button, a, [role=button], [role=tab], [role=option], input, label, li, summary')].filter(visible)
  let hit = all.filter((e) => label(e) === want || (e.getAttribute('aria-label') || '') === want)
  if (!hit.length) hit = all.filter((e) => label(e).includes(want))
  hit.sort((a, b) => label(a).length - label(b).length)
  for (const e of hit) { const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); if (top && (e.contains(top) || top.contains(e))) return { x, y, label: label(e).slice(0, 30) } }
  return hit.length ? { covered: label(hit[0]).slice(0, 30) } : null
})()`

const [W, H] = (process.env.VIEW || "390x780").split("x").map(Number)
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1.5, mobile: true })
await send("Emulation.setFocusEmulationEnabled", { enabled: true })
await sleep(350)
const args = process.argv.slice(2)
setTimeout(() => { console.log("逾時"); process.exit(1) }, 60000).unref()
for (let i = 0; i < args.length; ) {
  const cmd = args[i++]
  if (cmd === "goto") {
    await send("Page.navigate", { url: args[i++] })
    await sleep(1500)
  } else if (cmd === "wait") await sleep(+args[i++])
  else if (cmd === "size") {
    const w = +args[i++], h = +args[i++]
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1.5, mobile: true })
    await send("Emulation.setTouchEmulationEnabled", { enabled: false })
  } else if (cmd === "shot") {
    const r = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 })
    fs.writeFileSync(args[i++], Buffer.from(r.result.data, "base64"))
  } else if (cmd === "eval") console.log(JSON.stringify(await evaluate(args[i++])))
  else if (cmd === "tap") {
    const text = args[i++]
    const p = await evaluate(FIND(text))
    if (!p || p.covered) console.log(`TAP 失敗 ${text}: ${JSON.stringify(p)}`)
    else { if (process.env.DEBUG) console.log("tap", JSON.stringify(p)); await click(p.x, p.y); await sleep(500) }
  } else if (cmd === "tapsel") {
    const sel = args[i++]
    const p = await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })()`)
    if (!p) console.log(`TAPSEL 失敗 ${sel}`)
    else { await click(p.x, p.y); await sleep(500) }
  } else if (cmd === "xy") { await click(+args[i++], +args[i++]); await sleep(400) }
  else if (cmd === "wheel") { const x = +args[i++], y = +args[i++], dy = +args[i++]
    console.log("scroll " + await evaluate(`(() => { let e = document.elementFromPoint(${x}, ${y}); while (e) { const o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 4) { e.scrollTop += ${dy}; return String(e.className).slice(0, 40) + ' ' + Math.round(e.scrollTop) + '/' + (e.scrollHeight - e.clientHeight) } e = e.parentElement } return 'no scroller' })()`)); await sleep(300) }
  else if (cmd === "type") await send("Input.insertText", { text: args[i++] })
  else if (cmd === "fill") {
    // fill <第幾個 input> <user|pass>：從測試帳號檔填入，不印出值
    const n = +args[i++], which = args[i++]
    const file = process.env.UX_AUDIT_ACCOUNT
    if (!file) { console.log("fill 需要 UX_AUDIT_ACCOUNT 指到 repo 之外的測試帳號檔"); process.exit(1) }
    if (!fs.existsSync(file)) {
      const { randomBytes } = await import("node:crypto")
      fs.writeFileSync(file, JSON.stringify({ user: "uxaudit" + randomBytes(3).toString("hex"), pass: randomBytes(9).toString("base64url") + "aA1!" }), { mode: 0o600 })
    }
    const cred = JSON.parse(fs.readFileSync(file, "utf8"))
    // 密碼只填進可用的密碼欄、帳號不填進密碼欄，而且要確定焦點真的在那一欄，否則不填（避免密碼出現在看得見的欄位與截圖裡）
    const focused = await evaluate(`(() => { const e = document.querySelectorAll('input')[${n}]; if (!e || e.disabled || (e.type === 'password') !== ${which === "pass"}) return false; e.focus(); return document.activeElement === e })()`)
    if (focused !== true) { console.log(`FILL 失敗：第 ${n} 個 input 不是可用的${which === "pass" ? "密碼" : "帳號"}欄`); process.exit(1) }
    await sleep(150)
    await send("Input.insertText", { text: cred[which] }); await sleep(150)
  }
  else if (cmd === "list") {
    console.log(await evaluate(`(() => { const visible = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight }
      return [...document.querySelectorAll('button, a, [role=button], [role=tab], input, select')].filter(visible).map((e) => { const r = e.getBoundingClientRect(); return ((e.getAttribute('aria-label') || e.textContent || e.placeholder || '').replace(/\\s+/g, ' ').trim().slice(0, 16) || '∅') + ' ' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + (e.disabled ? ' 停用' : '') }).join('\\n') })()`))
  } else if (cmd === "text") console.log(await evaluate(`document.body.innerText.replace(/\\n{2,}/g, '\\n').slice(0, 2500)`))
  else { console.log("未知指令 " + cmd); break }
}
ws.close()
