import { describe, expect, test } from "vitest"
import { makePublicJobs } from "../test/fixtures"
import {
  acceptName,
  emptyDraft,
  isReady,
  registryStats,
  toCommand,
  type CreationDraft,
} from "./creationDraft"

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

// 規格「Ready to depart」：名字、性別、出身、屬性、職業五欄都填才能出發
test("CreationDraft_ReadyOnlyWhenTheFiveRowsAreFilled", () => {
  const filled: CreationDraft = { name: "艾倫", sex: 1, birth: 2, element: 3, jobId: "job-7" }
  expect(isReady(filled)).toBe(true)

  for (const missing of ["name", "sex", "birth", "element", "jobId"] as const)
    expect(isReady({ ...filled, [missing]: null }), missing).toBe(false)

  expect(toCommand(filled)).toEqual({ name: "艾倫", sex: 1, birth: 2, element: 3, jobId: "job-7" })
  expect(() => toCommand(emptyDraft)).toThrow()
})

// 規格「starting values per job」：四項各 10、主能力 15，HP、SP 是職業的起始值；沒選職業時留白
test("CreationDraft_RegistryStatsFollowTheChosenJob", () => {
  const sorcerer = makePublicJobs().find((job) => job.id === "job-7")

  expect(registryStats(undefined)).toBeNull()
  expect(registryStats(sorcerer)).toEqual({
    base: { strength: 10, intelligence: 15, agility: 10, spirit: 10 },
    mainStat: "intelligence",
    maxHealthPoints: 250,
    maxManaPoints: 120,
  })
})
