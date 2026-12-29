import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { CompanionsOrigin } from "../../game/companionsPlaces"
import { MercenaryHireVo, type MercenaryContract } from "../../game/mercenaries"
import { ActionWaitDelaySeconds } from "../../motion/timings"
import { makeCharacter, makeMercenaryOverview } from "../../test/fixtures"
import {
  allShown,
  click,
  isPanelShown,
  money,
  pressBackground,
  renderCompanions,
  shown,
  speech,
  wait,
} from "./companionsScreenTesting"
import { createCompanionsApi, fighting } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const unreachable = () => new TypeError("Failed to fetch")
const resting: MercenaryContract = {
  ...fighting,
  fighting: false,
  placeId: null,
  placeName: null,
}

type Options = { contract?: MercenaryContract | null; held?: number; origin?: CompanionsOrigin }

const openHall = async ({ contract = null, held = 5000, origin }: Options = {}) => {
  const api = createCompanionsApi(undefined, makeMercenaryOverview({ contract }))
  const rendered = await renderCompanions({
    api,
    character: makeCharacter({ money: held }),
    origin,
  })
  if (origin === undefined) await click("傭兵所")
  return rendered
}
const openRoster = async (options?: Options) => {
  const rendered = await openHall(options)
  await click("傭兵名冊")
  return rendered
}
const openContract = async (contract: MercenaryContract = resting) => {
  const rendered = await openHall({ contract })
  await click("契約")
  return rendered
}
const optionLabels = () =>
  allShown("button")
    .filter((button) => button.closest("[data-closed]") === null)
    .map((button) => button.textContent)

describe("規格 companions-screen「Mercenary hall on the talk layout」：招呼", () => {
  // 「Greeting options without a contract」
  test("Hall_WithoutAContract_OffersOnlyTheRoster", async () => {
    await openHall()

    expect(speech()).toBe("想找人手？\n名冊上的傢伙個個都能打。")
    expect(allShown("button", { name: "契約" })).toHaveLength(0)
    await click("傭兵名冊")
    expect(isPanelShown("傭兵名冊")).toBe(true)
    await click("傭兵所")
    expect(speech()).toContain("想找人手？")
    await click("同伴")
    expect(isPanelShown("同伴")).toBe(true)
  })

  test("Hall_Fighting_OffersTheContractToo", async () => {
    await openHall({ contract: fighting })

    expect(speech()).toBe("葛雷還在迷霧森林幹活，\n契約我幫你顧著。")
    expect(optionLabels()).toEqual(expect.arrayContaining(["契約", "傭兵名冊"]))
    await click("契約")
    expect(isPanelShown("葛雷")).toBe(true)
  })

  test("Hall_Resting", async () => {
    await openHall({ contract: resting })
    expect(speech()).toBe("葛雷在後頭磨刀，\n隨時可以再派出去。")
  })
})

describe("名冊與僱用", () => {
  test("Roster_ShowsPricesAndPercents", async () => {
    await openRoster({ contract: resting, held: 100 })

    const cheap = shown("button", /^F級傭兵/)
    expect(cheap).toHaveAccessibleName(/3,000 金錢（不足）/)
    expect(cheap).toHaveAccessibleDescription(/僱用中.*金錢\s*30%.*寶物\s*30%.*經驗\s*65%/)
    expect(shown("button", /^A級傭兵/)).toHaveAccessibleDescription(/勳章所/)
  })

  // 「Hiring」
  test("Roster_Hiring_ShowsTheContract", async () => {
    const { api } = await openRoster()
    const contract = { ...resting, name: "F級傭兵", remaining: 100 }
    vi.mocked(api.hireMercenary).mockResolvedValue(
      MercenaryHireVo.create({
        mercenaries: makeMercenaryOverview({ contract }),
        character: makeCharacter({ money: 2000 }),
      }),
    )

    await click(/^F級傭兵/)
    expect(speech()).toBe("這傢伙靠得住。\n簽了？")
    expect(screen.getByTestId("talk-card")).toHaveTextContent(
      /F級傭兵100 場戰鬥金錢30%寶物30%經驗65%戰敗−5 場/,
    )
    await click(/^僱用\s*3,000$/)
    expect(api.hireMercenary).toHaveBeenCalledWith("mercenary-f")
    expect(speech()).toBe("簽約完成契約簽好了，\nF級傭兵歸你使喚。")
    expect(money()).toBe("2,000")
    await click("繼續")
    expect(isPanelShown("F級傭兵")).toBe(true)
  })

  test("Roster_Cancel_SendsNothing", async () => {
    const { api } = await openRoster()

    await click(/^F級傭兵/)
    await click("取消")
    expect(speech()).toBe("")
    expect(api.hireMercenary).not.toHaveBeenCalled()
  })

  // 「Not enough money to hire」「An honour-only grade」與另外兩種不能簽的情況
  test.each<[string, Options, RegExp, string]>([
    ["錢不夠", { held: 2999 }, /^F級傭兵/, "金錢不足錢不夠，\n這張契約簽不了。"],
    ["勳章所", {}, /^A級傭兵/, "那兩位得去勳章所換，\n我這兒不賣。"],
    ["僱用中", { contract: resting }, /^F級傭兵/, "葛雷就是這一級的，\n已經在替你幹活了。"],
    [
      "有別的契約",
      { contract: { ...resting, mercenaryId: "mercenary-e" } },
      /^F級傭兵/,
      "一次只接一份契約，\n先把葛雷的處理掉。",
    ],
  ])("Roster_CannotHire_%s", async (_, options, row, line) => {
    await openRoster(options)

    await click(row)
    expect(speech()).toBe(line)
    expect(allShown("button", { name: /僱用/ })).toHaveLength(0)
    await pressBackground()
    expect(speech()).toBe("")
    expect(isPanelShown("傭兵名冊")).toBe(true)
  })

  // 「Money is reloaded」
  test("Roster_HireRejectedForMoney_ReloadsTheMoney", async () => {
    const { api } = await openRoster()
    vi.mocked(api.hireMercenary).mockRejectedValue(new ApiError(409, ["NOT_ENOUGH_MONEY"]))
    vi.mocked(api.getMyCharacter).mockResolvedValue(makeCharacter({ money: 12 }))

    await click(/^F級傭兵/)
    await click(/^僱用/)
    expect(speech()).toBe("金錢不足錢不夠，\n這張契約簽不了。")
    expect(money()).toBe("12")
    await click("繼續")
    expect(isPanelShown("傭兵名冊")).toBe(true)
    expect(speech()).toBe("")
  })

  // 規格「Keepers speak results」：花錢的動作不管怎麼失敗都重讀角色
  test("Roster_HireWithoutAnAnswer_ReloadsTheMoney", async () => {
    const { api } = await openRoster()
    vi.mocked(api.hireMercenary).mockRejectedValue(unreachable())
    vi.mocked(api.getMyCharacter).mockResolvedValue(makeCharacter({ money: 750 }))

    await click(/^F級傭兵/)
    await click(/^僱用/)
    expect(speech()).toContain("連線失敗")
    expect(money()).toBe("750")
  })

  // 別的裝置先簽了：重讀契約才知道是誰
  test("Roster_HireRejectedForAnotherContract_NamesIt", async () => {
    const { api } = await openRoster()
    vi.mocked(api.hireMercenary).mockRejectedValue(new ApiError(409, ["MERCENARY_HIRED"]))
    vi.mocked(api.getMercenaries).mockResolvedValue(makeMercenaryOverview({ contract: resting }))

    await click(/^F級傭兵/)
    await click(/^僱用/)
    expect(speech()).toBe("一次只接一份契約，\n先把葛雷的處理掉。")
    await click("繼續")
    expect(shown("button", /^F級傭兵/)).toHaveAccessibleDescription(/僱用中/)
  })

  test("Roster_HireWithoutAnAnswer_KeepsTheQuestion", async () => {
    const { api } = await openRoster()
    vi.mocked(api.hireMercenary).mockRejectedValue(unreachable())

    await click(/^F級傭兵/)
    await click(/^僱用/)
    expect(speech()).toBe("連線失敗嘖，文書出了點差錯，\n再來一次。")
    await click("繼續")
    expect(speech()).toBe("這傢伙靠得住。\n簽了？")
  })

  // 「Quick hiring shows no ink dots」
  test("Roster_QuickHiring_ShowsNoInkDots", async () => {
    const { api } = await openRoster()
    const answered = MercenaryHireVo.create({
      mercenaries: makeMercenaryOverview({ contract: resting }),
      character: makeCharacter({ money: 2000 }),
    })
    vi.mocked(api.hireMercenary).mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(() => resolve(answered), ActionWaitDelaySeconds * 1000 - 50),
        ),
    )

    await click(/^F級傭兵/)
    await click(/^僱用/)
    await wait(ActionWaitDelaySeconds * 1000 - 50)
    expect(screen.queryByRole("status", { name: "等待中" })).not.toBeInTheDocument()
    expect(speech()).toContain("簽約完成")
  })
})

describe("契約", () => {
  test("Contract_Fighting_ShowsTheTerms", async () => {
    await openContract(fighting)

    const panel = shown("region", "葛雷")
    expect(panel).toHaveTextContent("戰鬥中")
    expect(within(panel).getByRole("progressbar", { name: "剩餘戰鬥" })).toHaveAttribute(
      "aria-valuenow",
      "64",
    )
    expect(panel).toHaveTextContent("64 / 100")
    expect(panel).toHaveTextContent("冒險地迷霧森林金錢30%寶物30%經驗65%戰敗−5 場")
    expect(shown("button", "召回休息")).toBeEnabled()
    expect(allShown("button", { name: "派遣" })).toHaveLength(0)
  })

  test("Contract_Resting_HasNoPlace", async () => {
    await openContract()

    expect(shown("region", "葛雷")).toHaveTextContent("休息中")
    expect(shown("region", "葛雷")).toHaveTextContent("冒險地—")
    await click("傭兵所")
    expect(speech()).toContain("葛雷在後頭磨刀")
  })

  test("Contract_Rest_SendsAtOnce", async () => {
    const { api } = await openContract(fighting)
    vi.mocked(api.restMercenary).mockResolvedValue(makeMercenaryOverview({ contract: resting }))

    await click("召回休息")
    expect(speech()).toBe("召回休息葛雷回來歇口氣了。")
    await click("繼續")
    expect(shown("button", "派遣")).toBeEnabled()
  })

  // 規格「The contract ended meanwhile」
  test("Contract_EndedMeanwhile_ReturnsToTheGreeting", async () => {
    const { api } = await openContract(fighting)
    vi.mocked(api.restMercenary).mockRejectedValue(new ApiError(409, ["NO_MERCENARY"]))
    vi.mocked(api.getMercenaries).mockResolvedValue(makeMercenaryOverview({ contract: null }))

    await click("召回休息")
    expect(speech()).toContain("連線失敗")
    await click("繼續")
    expect(speech()).toBe("想找人手？\n名冊上的傢伙個個都能打。")
    expect(allShown("button", { name: "契約" })).toHaveLength(0)
  })

  test("Contract_Rename", async () => {
    const { api } = await openContract()
    vi.mocked(api.renameMercenary)
      .mockRejectedValueOnce(new ApiError(400, ["NAME_INVALID"]))
      .mockResolvedValue(makeMercenaryOverview({ contract: { ...resting, name: "老葛" } }))

    await click("改名")
    expect(speech()).toBe("要改叫什麼？\n寫清楚點。")
    expect(screen.getByText("2 / 8")).toBeInTheDocument()
    expect(shown("button", "確認")).toBeDisabled()
    fireEvent.change(shown("textbox", "名字"), { target: { value: "老葛" } })
    await click("確認")
    expect(speech()).toBe("改名失敗這名字名冊上寫不了，\n換一個。")
    await click("繼續")
    expect(shown("textbox", "名字")).toHaveValue("老葛")
    await click("確認")
    expect(api.renameMercenary).toHaveBeenLastCalledWith("老葛")
    expect(speech()).toBe("改名完成老葛？\n行，名冊上改好了。")
  })

  // 「Ending the contract asks first」
  test("Contract_Dismiss_AsksFirst", async () => {
    const { api } = await openContract()

    await click("解約")
    expect(speech()).toBe("要收掉葛雷的契約？\n剩下的場次不退錢。")
    expect(screen.getByTestId("talk-card")).toHaveTextContent("葛雷剩餘 64 場")
    await click("取消")
    expect(isPanelShown("葛雷")).toBe(true)
    expect(api.dismissMercenary).not.toHaveBeenCalled()
  })

  test("Contract_Dismiss_ReturnsToTheGreeting", async () => {
    const { api } = await openContract()
    vi.mocked(api.dismissMercenary).mockResolvedValue(makeMercenaryOverview({ contract: null }))

    await click("解約")
    await click("解約")
    expect(speech()).toBe("解約完成葛雷的契約，\n我收回來了。")
    await click("繼續")
    expect(speech()).toBe("想找人手？\n名冊上的傢伙個個都能打。")
  })
})

describe("派遣", () => {
  const openPlaces = async () => {
    const rendered = await openContract()
    await click("派遣")
    return rendered
  }

  test("Places_AreListedByContinent", async () => {
    await openPlaces()

    expect(isPanelShown("冒險地")).toBe(true)
    expect(shown("tab", "中央大陸")).toHaveAttribute("aria-selected", "true")
    expect(shown("button", "黑暗沼澤")).toHaveAccessibleDescription(/^Lv 10–20/)
    fireEvent.click(shown("tab", "魔法王國"))
    await wait()
    expect(shown("button", "試鍊洞窟")).toHaveAccessibleDescription(/^Lv 6–15/)
    expect(allShown("button", { name: "黑暗沼澤" })).toHaveLength(0)
    await click("契約")
    expect(isPanelShown("葛雷")).toBe(true)
  })

  // 「Deploying」
  test("Places_Deploying", async () => {
    const { api } = await openPlaces()
    const contract = { ...fighting, placeId: 3, placeName: "黑暗沼澤" }
    vi.mocked(api.deployMercenary).mockResolvedValue(makeMercenaryOverview({ contract }))

    await click("黑暗沼澤")
    expect(speech()).toBe("派葛雷去黑暗沼澤？")
    expect(screen.getByTestId("talk-card")).toHaveTextContent(
      "葛雷剩餘 64 場冒險地黑暗沼澤建議等級Lv 10–20",
    )
    expect(api.deployMercenary).not.toHaveBeenCalled()
    await click("派遣")
    expect(api.deployMercenary).toHaveBeenCalledWith(3)
    expect(speech()).toBe("出發了葛雷往黑暗沼澤出發了。")
    await click("繼續")
    expect(shown("region", "葛雷")).toHaveTextContent("戰鬥中")
    expect(shown("button", "召回休息")).toBeEnabled()
  })

  // 「The place list fails」
  test("Places_LoadFailure_IsSpoken", async () => {
    const { api } = await openContract()
    vi.mocked(api.getWorld)
      .mockRejectedValueOnce(unreachable())
      .mockRejectedValueOnce(unreachable())

    await click("派遣")
    expect(speech()).toBe("讀取失敗嘖，名冊不見了。\n我再找找。")
    await click("回契約")
    expect(isPanelShown("葛雷")).toBe(true)
    await click("派遣")
    await click("再試一次")
    expect(speech()).toBe("")
    expect(shown("button", "黑暗沼澤")).toBeEnabled()
  })
})

describe("規格「Keepers speak load failures」", () => {
  // 入口讀不到狀態時，進去再讀一次（規格「A status that could not be loaded」）
  test("Hall_LoadFailure_RetriesAndLeaves", async () => {
    const api = createCompanionsApi()
    vi.mocked(api.getMercenaries)
      .mockRejectedValueOnce(unreachable())
      .mockRejectedValueOnce(unreachable())
    await renderCompanions({ api })
    expect(shown("button", "傭兵所")).not.toHaveAccessibleDescription()

    await click("傭兵所")
    expect(speech()).toBe("讀取失敗嘖，名冊不見了。\n我再找找。")
    await click("再試一次")
    expect(speech()).toContain("葛雷還在迷霧森林幹活")
  })

  test("Hall_LoadFailure_LeavesToTheEntrance", async () => {
    const api = createCompanionsApi()
    await renderCompanions({ api })
    vi.mocked(api.getMercenaries).mockRejectedValueOnce(unreachable())

    await click("傭兵所")
    await click("回同伴")
    expect(isPanelShown("同伴")).toBe(true)
  })
})

describe("規格「Opening on the mercenary contract」", () => {
  // 「Opened from the honour screen」「Back to the honour screen」
  test("FromHonour_OpensTheContractAtOnce", async () => {
    const { onBack } = await openHall({ contract: resting, origin: "honour" })

    expect(speech()).toBe("")
    expect(isPanelShown("葛雷")).toBe(true)
    await click("勳章所")
    expect(onBack).toHaveBeenCalledOnce()
  })

  // 「Deploying from there」
  test("FromHonour_Deploying_StaysThere", async () => {
    const { api, onBack } = await openHall({ contract: resting, origin: "honour" })
    vi.mocked(api.deployMercenary).mockResolvedValue(makeMercenaryOverview({ contract: fighting }))

    await click("派遣")
    await click("黑暗沼澤")
    await click("派遣")
    await click("繼續")
    expect(isPanelShown("葛雷")).toBe(true)
    expect(shown("button", "勳章所")).toBeEnabled()
    expect(onBack).not.toHaveBeenCalled()
  })

  test("FromHonour_EndingTheContract_ReturnsAfterTheResult", async () => {
    const { api, onBack } = await openHall({ contract: resting, origin: "honour" })
    vi.mocked(api.dismissMercenary).mockResolvedValue(makeMercenaryOverview({ contract: null }))

    await click("解約")
    await click("解約")
    expect(speech()).toContain("解約完成")
    expect(onBack).not.toHaveBeenCalled()
    await click("繼續")
    expect(onBack).toHaveBeenCalledOnce()
  })

  // 「Load failure there」
  test("FromHonour_LoadFailure_LeavesToTheHonourScreen", async () => {
    const api = createCompanionsApi()
    vi.mocked(api.getMercenaries).mockRejectedValue(unreachable())
    const { onBack } = await renderCompanions({ api, origin: "honour" })

    expect(speech()).toBe("讀取失敗嘖，名冊不見了。\n我再找找。")
    expect(shown("button", "再試一次")).toBeEnabled()
    await click("回勳章所")
    expect(onBack).toHaveBeenCalledOnce()
  })
})
