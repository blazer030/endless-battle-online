// 比對兩輪相同範圍的 xUnit 或 Vitest 結果。允許的搬移與新增案例須逐一列出。
// node scripts/compare-test-cases.mjs before.json after.json [changes.json]
import { readFileSync } from "node:fs"
import { relative } from "node:path"
import { pathToFileURL } from "node:url"

export function readCases(report) {
  if (Array.isArray(report) && report.every((name) => typeof name === "string")) {
    return report.map((name) => ({ name }))
  }
  if (Array.isArray(report.results?.tests)) return report.results.tests
  if (!Array.isArray(report.testResults)) throw new Error("無法辨認測試報告格式")
  return report.testResults.flatMap((file) =>
    file.assertionResults.map(({ title, ancestorTitles, status }) => ({
      name: relative(process.cwd(), file.name) + " :: " + [...ancestorTitles, title].join(" > "),
      status,
    })),
  )
}

function frequencies(cases) {
  const counts = new Map()
  for (const { name, status } of cases) {
    const value = counts.get(name) ?? { total: 0, skipped: 0 }
    value.total++
    if (["skipped", "pending", "todo", "disabled"].includes(status)) value.skipped++
    counts.set(name, value)
  }
  return counts
}

// 原本就同名的參數化案例保留原次數。已搬移的案例若又出現在原位置也要報錯。
export function compareCases(before, after, { moved = {}, added = [] } = {}) {
  const wanted = readCases(before).map(({ name, status }) => ({
    name: Object.hasOwn(moved, name) ? moved[name] : name,
    status,
  }))
  const expected = frequencies([...wanted, ...added.map((name) => ({ name }))])
  const actual = frequencies(readCases(after))
  const errors = { missing: [], duplicates: [], skipped: [], unmapped: [] }
  for (const [name, count] of expected) {
    if ((actual.get(name)?.total ?? 0) < count.total) errors.missing.push(name)
  }
  for (const [name, count] of actual) {
    const prior = expected.get(name)
    if (!prior) errors.unmapped.push(name)
    if (count.total > (prior?.total ?? 1)) errors.duplicates.push(name)
    if (count.skipped > (prior?.skipped ?? 0)) errors.skipped.push(name)
  }
  return errors
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const load = (file) => JSON.parse(readFileSync(file, "utf8"))
  const [before, after, changes] = process.argv.slice(2)
  const errors = compareCases(load(before), load(after), changes ? load(changes) : {})
  console.log(JSON.stringify(errors, null, 2))
  if (Object.values(errors).some((names) => names.length)) process.exitCode = 1
}
