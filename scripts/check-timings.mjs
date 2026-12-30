// xUnit CTRF 和 Vitest JSON 的 duration 都以毫秒為單位。各案例加總含並行時間。
import { readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { pathToFileURL } from "node:url"

export function summarize(reports) {
  const tests = []
  const totals = new Map()
  const missing = []
  function add(group, test, title) {
    if (!Number.isFinite(test.duration)) {
      missing.push(title)
      return
    }
    tests.push({ name: title, status: test.status, ms: test.duration })
    totals.set(group, (totals.get(group) ?? 0) + test.duration)
  }
  for (const [stage, report] of Object.entries(reports)) {
    if (report?.results?.tests) {
      for (const test of report.results.tests) {
        const group = test.extra?.type || test.name.split("(")[0].split(".").slice(0, -1).join(".")
        add(stage + " " + group, test, stage + " " + test.name)
      }
    } else if (report?.testResults) {
      for (const file of report.testResults) {
        const group = stage + " " + relative(process.cwd(), file.name)
        for (const test of file.assertionResults) add(group, test, group + " " + test.fullName)
      }
    } else {
      missing.push(stage)
    }
  }
  const slowest = (rows) => rows.sort((a, b) => b.ms - a.ms).slice(0, 20)
  const groups = Array.from(totals, ([name, ms]) => ({ name, ms }))
  return { tests: slowest(tests), groups: slowest(groups), missing }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2]
  const reports = {}
  for (const stage of ["backend", "frontend", "admin", "assets", "content-sheet"]) {
    try {
      reports[stage] = JSON.parse(readFileSync(join(dir, stage + ".json"), "utf8"))
    } catch (error) {
      if (error.code !== "ENOENT") console.error(stage, "報告無法解析")
      reports[stage] = null
    }
  }
  const { tests, groups, missing } = summarize(reports)
  for (const [title, rows] of [
    ["案例", tests],
    ["檔案或類別（累計）", groups],
  ]) {
    console.log("[check] 最慢" + title)
    for (const { ms, name, status } of rows) console.log(ms.toFixed(1) + " ms", status ?? "", name)
  }
  if (missing.length) console.log("[check] 缺少時間資料", missing.join(", "))
}
