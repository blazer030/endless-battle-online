import { describe, expect, test } from "vitest"
import { RebirthPreviewVo } from "./rebirth"
import {
  arrivalLine,
  jobChangedTalk,
  jobChangeFailureTalk,
  jobConfirmationLine,
  rebirthPanelBar,
} from "./templeTalk"

const requirements = [{ jobId: "job-6", name: "戰士", level: 3 }]

test("ArrivalLine", () => {
  expect(arrivalLine).toBe("歡迎回來，旅人。\n今天要向星光祈求什麼呢？")
})

// 規格 temple-jobs「Failure lines」
test.each([
  [["SAME_JOB"], "已是目前職業"],
  [["PROFICIENCY_LEVEL_TOO_LOW:job-6"], "戰士熟練度未達 Lv 3"],
  [["STAT_TOO_LOW:strength"], "力量不足"],
  [null, "沒有轉職"],
  [[], "沒有轉職"],
  [["SOMETHING_NEW"], "沒有轉職"],
  [["PROFICIENCY_LEVEL_TOO_LOW:job-99"], "沒有轉職"],
])("JobChangeFailure_%j_Says%s", (reasons, text) => {
  const talk = jobChangeFailureTalk(reasons, requirements)

  expect(talk.result).toEqual({ kind: "failure", text })
  expect(talk.line).toBe("祈禱被打斷了……\n稍後再來一次吧。")
})

test.each([
  [["SAME_JOB"], true],
  [["SOMETHING_NEW"], false],
  [null, false],
])("JobChangeFailure_%j_IsKnown%s", (reasons, isKnown) => {
  expect(jobChangeFailureTalk(reasons, requirements).isKnown).toBe(isKnown)
})

test("JobChanged_NamesTheNewJob", () => {
  expect(jobChangedTalk("劍士")).toEqual({
    result: { kind: "success", text: "成為劍士" },
    line: "新的道路已經為你敞開。\n去吧，劍士。",
  })
})

test.each([
  [false, "要走上劍士的道路嗎？\n至今的努力都會留著喔。"],
  [true, "要走上劍士的道路嗎？\n有些裝備會暫時用不了喔。"],
])("JobConfirmation_WithInactiveEquipment%s", (hasInactive, line) => {
  expect(jobConfirmationLine("劍士", hasInactive)).toBe(line)
})

describe("rebirthPanelBar", () => {
  const preview = (level: number) =>
    RebirthPreviewVo.create({
      level,
      requiredLevel: 100,
      available: level >= 100,
      retainPercent: 5,
      tiers: [],
      abilities: [],
    })

  test("Eligible_ShowsTheLevelChange", () => {
    expect(rebirthPanelBar(preview(180))).toEqual({ text: "Lv 180 → Lv 1" })
  })

  test("BelowLevel100_ShowsWhenItOpens", () => {
    expect(rebirthPanelBar(preview(62))).toEqual({ reason: "Lv 100 開放" })
  })

  // 還沒讀到：鈕停用、不寫字
  test("NotLoaded_IsBlockedWithoutAReason", () => {
    expect(rebirthPanelBar(null)).toEqual({ reason: "" })
  })
})
