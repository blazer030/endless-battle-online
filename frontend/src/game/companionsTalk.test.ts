import { describe, expect, test } from "vitest"
import { makeMercenaryOverview, makePet } from "../test/fixtures"
import {
  bartonGreetingLine,
  feedingQuestionLine,
  hireTalk,
  mercenaryFailureTalk,
  mercenaryResultTalk,
  miraGreetingLine,
  petFailureTalk,
  petResultTalk,
  type KeeperLines,
  type MercenaryOutcome,
  type PetOutcome,
} from "./companionsTalk"
import type { MercenaryContract } from "./mercenaries"

const breeze = makePet({ name: "小風" })
const grey: MercenaryContract = {
  mercenaryId: "mercenary-f",
  name: "葛雷",
  remaining: 64,
  placeId: 4,
  placeName: "迷霧森林",
  fighting: true,
  nextFightAt: null,
}

const success = (text: string, line: string): KeeperLines => ({
  line,
  result: { kind: "success", text },
})
const failure = (text: string, line: string): KeeperLines => ({
  line,
  result: { kind: "failure", text },
})
const warning = (text: string, line: string): KeeperLines => ({
  line,
  result: { kind: "warning", text },
})

// 規格 companions-screen「Mira's greeting」
test("miraGreetingLine_CarriedStoredOrNone", () => {
  expect(miraGreetingLine([{ ...breeze, carried: true }])).toBe(
    "小風今天也很有精神喔！\n要來看看牠們嗎？",
  )
  expect(miraGreetingLine([breeze])).toBe("孩子們都在欄裡等你呢，\n今天要帶誰出門？")
  expect(miraGreetingLine([])).toBe("獸欄空蕩蕩的……\n孵出寵物就帶來給我照顧吧！")
})

// 規格「Mercenary hall on the talk layout」
test("bartonGreetingLine_NoContractFightingOrResting", () => {
  expect(bartonGreetingLine(null)).toBe("想找人手？\n名冊上的傢伙個個都能打。")
  expect(bartonGreetingLine(grey)).toBe("葛雷還在迷霧森林幹活，\n契約我幫你顧著。")
  expect(bartonGreetingLine({ ...grey, fighting: false })).toBe(
    "葛雷在後頭磨刀，\n隨時可以再派出去。",
  )
})

// 規格「Feeding pets to a pet」
test("feedingQuestionLine_OneIsNamedSeveralAreCounted", () => {
  const bubble = makePet({ name: "泡泡" })
  expect(feedingQuestionLine("小風", [bubble])).toBe("要把泡泡餵給小風嗎？\n泡泡就不會再回來了喔。")
  expect(feedingQuestionLine("小風", [bubble, breeze, breeze])).toBe(
    "要把這 3 隻餵給小風嗎？\n牠們就不會再回來了喔。",
  )
})

// 規格「Keepers speak results」的表
const fed = { kind: "fed", name: "小風", worth: 1500, levelBefore: 12, maxLevel: 150 } as const
test.each<[PetOutcome, KeeperLines]>([
  [{ kind: "carried", name: "小風" }, success("攜帶小風", "小風會跟著你出門囉！")],
  [{ kind: "stored", name: "小風" }, success("放回獸欄", "小風回欄裡休息囉。")],
  [{ kind: "renamed", name: "小風" }, success("改名完成", "「小風」，\n牠很喜歡喔！")],
  [{ kind: "released", name: "小風" }, success("放生了", "小風回到野外去了，\n要保重喔。")],
  [{ ...fed, level: 13 }, success("升到 Lv 13", "小風升級了！\n看牠多有精神。")],
  [{ ...fed, level: 12 }, success("經驗 +1,500", "小風又長大了一點。")],
  [{ ...fed, level: 150 }, success("升到 Lv 150", "小風已經長到最大了！\n真是了不起。")],
])("petResultTalk_%o", (outcome, talk) => {
  expect(petResultTalk(outcome)).toEqual(talk)
})

test.each<[string[] | null, KeeperLines]>([
  [["FULL"], { line: "小風肚子圓滾滾的，\n晚點再餵吧。" }],
  [["TOO_SOON"], { line: "慢慢來，\n讓牠先嚼完這顆。" }],
  [["NOT_ENOUGH_MONEY"], warning("金錢不足", "哎呀，\n這顆果實的錢好像不太夠。")],
  [["NAME_INVALID"], failure("改名失敗", "這名字牠好像記不住呢。")],
  [["PET_UNKNOWN"], failure("連線失敗", "咦，剛剛沒弄好……\n再試一次吧？")],
  [null, failure("連線失敗", "咦，剛剛沒弄好……\n再試一次吧？")],
])("petFailureTalk_%o", (reasons, talk) => {
  expect(petFailureTalk(reasons, "小風")).toEqual(talk)
})

test.each<[MercenaryOutcome, KeeperLines]>([
  [{ kind: "hired", name: "F級傭兵" }, success("簽約完成", "契約簽好了，\nF級傭兵歸你使喚。")],
  [
    { kind: "deployed", name: "葛雷", place: "迷霧森林" },
    success("出發了", "葛雷往迷霧森林出發了。"),
  ],
  [{ kind: "rested", name: "葛雷" }, success("召回休息", "葛雷回來歇口氣了。")],
  [{ kind: "dismissed", name: "葛雷" }, success("解約完成", "葛雷的契約，\n我收回來了。")],
  [{ kind: "renamed", name: "葛雷" }, success("改名完成", "葛雷？\n行，名冊上改好了。")],
])("mercenaryResultTalk_%o", (outcome, talk) => {
  expect(mercenaryResultTalk(outcome)).toEqual(talk)
})

test.each<[string[] | null, KeeperLines]>([
  [["NOT_ENOUGH_MONEY"], warning("金錢不足", "錢不夠，\n這張契約簽不了。")],
  [["MERCENARY_HIRED"], { line: "一次只接一份契約，\n先把葛雷的處理掉。" }],
  [["HONOUR_ONLY"], { line: "那兩位得去勳章所換，\n我這兒不賣。" }],
  [["NAME_INVALID"], failure("改名失敗", "這名字名冊上寫不了，\n換一個。")],
  [["CONTRACT_MISSING"], failure("連線失敗", "嘖，文書出了點差錯，\n再來一次。")],
  [null, failure("連線失敗", "嘖，文書出了點差錯，\n再來一次。")],
])("mercenaryFailureTalk_%o", (reasons, talk) => {
  expect(mercenaryFailureTalk(reasons, "葛雷")).toEqual(talk)
})

// 規格「Mercenary hall on the talk layout」：按了名冊的一列
describe("hireTalk", () => {
  const [cheap, honourOnly] = makeMercenaryOverview().catalogue
  test("CanHire_AsksWithThePrice", () => {
    expect(hireTalk(cheap, null, 3000)).toEqual({ line: "這傢伙靠得住。\n簽了？", price: 3000 })
  })
  test("OtherwiseSaysWhyNot", () => {
    expect(hireTalk(cheap, grey, 0)).toEqual({ line: "葛雷就是這一級的，\n已經在替你幹活了。" })
    expect(hireTalk(honourOnly, grey, 0)).toEqual({
      line: "那兩位得去勳章所換，\n我這兒不賣。",
    })
    expect(hireTalk(cheap, { ...grey, mercenaryId: "mercenary-e" }, 0)).toEqual({
      line: "一次只接一份契約，\n先把葛雷的處理掉。",
    })
    expect(hireTalk(cheap, null, 2999)).toEqual(warning("金錢不足", "錢不夠，\n這張契約簽不了。"))
  })
})
