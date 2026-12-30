import test from "node:test"
import assert from "node:assert/strict"
import { summarize } from "./check-timings.mjs"

test("TimingSummary_ListsSlowTestsWithoutInventingMissingResults", () => {
  const report = summarize({
    backend: {
      results: {
        tests: [
          {
            name: "Game.Reports.Slow",
            suite: ["id", "Game.Reports", "Slow"],
            extra: { type: "Game.Reports" },
            duration: 550,
            status: "failed",
          },
          { name: "Game.Reports.Fast", duration: 120, status: "passed" },
          { name: "Game.Users.Unknown", duration: null, status: "skipped" },
        ],
      },
    },
    admin: {
      testResults: [
        {
          name: "first.ts",
          assertionResults: [{ fullName: "edits", status: "passed", duration: 250 }],
        },
        {
          name: "second.ts",
          assertionResults: [{ fullName: "edits", status: "passed", duration: 500 }],
        },
      ],
    },
  })
  assert.deepEqual(
    report.tests.map((t) => t.ms),
    [550, 500, 250, 120],
  )
  assert.equal(report.tests[0].status, "failed")
  assert.equal(report.groups[0].ms, 670)
  assert.deepEqual(
    report.groups.slice(1).map((t) => t.name),
    ["admin second.ts", "admin first.ts"],
  )
  assert.equal(report.missing.length, 1)
  assert.match(report.missing[0], /Users.Unknown/)
})

test("TimingSummary_RanksTwentyAndShowsMissingReports", () => {
  const tests = Array.from({ length: 21 }, (_, duration) => ({
    duration,
    name: "Group.Case" + duration,
  }))
  const report = summarize({ backend: { results: { tests } }, frontend: null })
  assert.equal(report.tests.length, 20)
  assert.equal(report.tests.at(-1).ms, 1)
  assert.deepEqual(report.missing, ["frontend"])
})
