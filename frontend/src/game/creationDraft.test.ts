import { describe, expect, test } from "vitest"
import { acceptName, emptyDraft, toCommand, type CreationDraft } from "./creationDraft"

const twelve = "一二三四五六七八九十甲乙"

// spec title-and-character-creation 的 name length 範例表
describe("acceptName", () => {
  test.each([
    ["艾", null],
    ["  艾倫  ", "艾倫"],
    [twelve, twelve],
    [`${twelve}丙`, null],
  ])("CreationDraft_Name %s", (input, expected) => {
    const draft = acceptName(emptyDraft, input)
    expect(draft?.name ?? null).toBe(expected)
  })
})

test("CreationDraft_OnlyACompleteOneCanBeSent", () => {
  const filled: CreationDraft = { name: "艾倫", sex: 1, birth: 2, jobId: "job-7" }
  expect(toCommand(filled)).toEqual({ name: "艾倫", sex: 1, birth: 2, jobId: "job-7" })

  for (const missing of ["name", "sex", "birth", "jobId"] as const)
    expect(() => toCommand({ ...filled, [missing]: null }), missing).toThrow()
})
