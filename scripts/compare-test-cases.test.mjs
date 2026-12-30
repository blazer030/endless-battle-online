import test from "node:test"
import assert from "node:assert/strict"
import { compareCases, readCases } from "./compare-test-cases.mjs"

function vitest(names) {
  return {
    testResults: names.map(([name, title, status = "passed"]) => ({
      name,
      assertionResults: [{ title, ancestorTitles: ["group"], status }],
    })),
  }
}

test("CoverageComparison_RejectsUnmappedCases", () => {
  const before = vitest([["a", "repeat"], ["a", "repeat"], ["b", "repeat"], ["b", "stays"]])
  const after = vitest([
    ["a", "repeat"], ["a", "repeat"], ["a", "repeat"],
    ["b", "stays", "skipped"], ["c", "moved"],
  ])
  const errors = compareCases(before, after)
  assert.deepEqual(errors.missing, ["b :: group > repeat"])
  assert.deepEqual(errors.duplicates, ["a :: group > repeat"])
  assert.deepEqual(errors.skipped, ["b :: group > stays"])
  assert.deepEqual(errors.unmapped, ["c :: group > moved"])
  assert.deepEqual(compareCases(before, before), { missing: [], duplicates: [], skipped: [], unmapped: [] })
})

test("CoverageComparison_RequiresAnExplicitMoveOrAddition", () => {
  const before = ["shared", "old"]
  const after = { results: { tests: ["shared", "new", "extra"].map((name) => ({ name, status: "passed" })) } }
  const allowed = { moved: { old: "new" }, added: ["extra"] }
  assert.equal(readCases(after).length, 3)
  assert.deepEqual(compareCases(before, after, allowed), { missing: [], duplicates: [], skipped: [], unmapped: [] })
  assert.deepEqual(compareCases(before, ["shared", "new"], allowed).missing, ["extra"])
  assert.throws(() => readCases({}), /格式/)
})
