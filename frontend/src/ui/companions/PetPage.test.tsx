import { act, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { Pet, PetPersonality } from "../../game/pets"
import { ActionWaitDelaySeconds } from "../../motion/timings"
import { makePet, makePets } from "../../test/fixtures"
import {
  allShown,
  click,
  isPanelShown,
  pressBackground,
  renderCompanions,
  shown,
  speech,
  wait,
} from "./companionsScreenTesting"
import { createCompanionsApi } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const breeze = makePet({
  id: 1,
  species: "飛兔",
  name: "小風",
  age: 3,
  personality: "Aggressive",
  level: 11,
  experience: 300,
  experienceToNextLevel: 1100,
  intimacy: 88,
  activationPercent: 32.4,
  strength: 30,
  intelligence: 12,
  agility: 17,
  spirit: 24,
  physicalDamage: 1046,
  magicDamage: 38,
  bonuses: {
    physicalDamage: { points: 134, fruitPoints: 34 },
    magicDamage: { points: 0, fruitPoints: 0 },
    healthPoints: { points: 58, fruitPoints: 58 },
    entry: { points: 12, fruitPoints: 12 },
  },
})
const shadow = makePet({ id: 2, species: "狂暴獅", name: "夜影" })

const openPet = async (pet: Pet = breeze, others: Pet[] = [shadow]) => {
  const api = createCompanionsApi(makePets([pet, ...others]))
  const rendered = await renderCompanions({ api, origin: "bag" })
  await click(`${pet.name} Lv ${pet.level}`)
  return rendered
}
const type = async (text: string) => {
  fireEvent.change(shown("textbox", "名字"), { target: { value: text } })
  await wait()
}
const page = () => within(shown("region", "小風"))
const meter = (name: string) => page().getByRole("progressbar", { name })

describe("規格 companions-screen「Pet information」", () => {
  test("PetPage_ShowsWhoThePetIs", async () => {
    await openPet({ ...breeze, carried: true, rarity: "Rare" })

    const panel = shown("region", "小風")
    expect(panel).toHaveTextContent("Lv 11")
    expect(panel).toHaveTextContent("攜帶中")
    expect(panel).toHaveTextContent("飛兔・3 歲")
    expect(panel).toHaveTextContent("稀有")
    expect(panel).not.toHaveTextContent("飽腹")
  })

  test.each<[PetPersonality, string]>([
    ["Aggressive", "積極　物理傷害+10%"],
    ["Cold", "冷酷　魔法傷害+10%"],
    ["Ironwall", "鐵壁　最大 HP+10%"],
    ["Desperate", "危急　登場率+10%"],
  ])("PetPage_Personality_%s", async (personality, text) => {
    await openPet({ ...breeze, personality })

    expect(shown("region", "小風").textContent).toContain(text)
  })

  test("PetPage_ShowsTheThreeBars", async () => {
    await openPet()

    expect(meter("經驗")).toHaveAttribute("aria-valuenow", "27")
    expect(page().getByText("300 / 1,100")).toBeInTheDocument()
    expect(meter("親密")).toHaveAttribute("aria-valuenow", "88")
    expect(page().getByText("88 / 100")).toBeInTheDocument()
    expect(meter("登場率")).toHaveAttribute("aria-valuenow", "32")
    expect(page().getByText("32.4%")).toBeInTheDocument()
  })

  test("PetPage_ShowsTheListingsNumbers", async () => {
    await openPet()

    const text = shown("region", "小風").textContent
    expect(text).toContain("物理傷害+13.4%魔法傷害+0%最大 HP+5.8%登場率+1.2%")
    expect(text).toContain("力量30智力12敏捷17精神24")
    expect(text).toContain("傷害1,04638")
  })

  // 「A pet at the highest level」
  test("PetPage_AtTheHighestLevel", async () => {
    await openPet({ ...breeze, level: 150, experience: 0, experienceToNextLevel: 0 })

    expect(meter("經驗")).toHaveAttribute("aria-valuenow", "100")
    expect(page().getByText("MAX")).toBeInTheDocument()
    expect(shown("button", "餵寵物")).toBeDisabled()
  })

  // 「Only the carried pet is left to feed」
  test("PetPage_NoOtherPetToFeed", async () => {
    await openPet(breeze, [{ ...shadow, carried: true }])
    expect(shown("button", "餵寵物")).toBeDisabled()
    expect(shown("button", "餵果實")).toBeEnabled()
  })
})

describe("動作與結果（規格「Keepers speak results」）", () => {
  test("PetPage_Carry_SendsAtOnceAndMiraSaysSo", async () => {
    const { api } = await openPet()
    vi.mocked(api.carryPet).mockResolvedValue(makePets([{ ...breeze, carried: true }, shadow]))

    await click("攜帶")
    expect(api.carryPet).toHaveBeenCalledWith(1)
    expect(speech()).toBe("攜帶小風小風會跟著你出門囉！")
    await pressBackground()
    expect(speech()).toBe("")
    expect(shown("button", "放回獸欄")).toBeEnabled()
  })

  test("PetPage_Store", async () => {
    const { api } = await openPet({ ...breeze, carried: true })
    vi.mocked(api.storePet).mockResolvedValue(makePets([breeze, shadow]))

    await click("放回獸欄")
    expect(speech()).toBe("放回獸欄小風回欄裡休息囉。")
    await click("繼續")
    expect(shown("button", "攜帶")).toBeEnabled()
  })

  // 「Renaming needs a new name」
  test("PetPage_Rename_NeedsANewName", async () => {
    const { api } = await openPet()

    await click("改名")
    expect(speech()).toBe("要幫牠取什麼名字呢？")
    expect(screen.getByText("2 / 12")).toBeInTheDocument()
    expect(shown("button", "確認")).toBeDisabled()
    await type("  ")
    expect(shown("button", "確認")).toBeDisabled()
    await type("一二三四五六七八九十甲乙丙")
    expect(shown("textbox", "名字")).toHaveValue("一二三四五六七八九十甲乙")

    await click("取消")
    expect(speech()).toBe("")
    expect(api.renamePet).not.toHaveBeenCalled()
  })

  test("PetPage_Rename_Sends", async () => {
    const { api } = await openPet()
    vi.mocked(api.renamePet).mockResolvedValue(makePets([{ ...breeze, name: "疾風" }, shadow]))

    await click("改名")
    await type(" 疾風 ")
    await click("確認")
    expect(api.renamePet).toHaveBeenCalledWith(1, "疾風")
    expect(speech()).toBe("改名完成「疾風」，\n牠很喜歡喔！")
    await click("繼續")
    expect(isPanelShown("疾風")).toBe(true)
  })

  // 「A failed rename keeps the text」
  test("PetPage_RenameRejected_KeepsTheText", async () => {
    const { api } = await openPet()
    vi.mocked(api.renamePet).mockRejectedValue(new ApiError(400, ["NAME_INVALID"]))

    await click("改名")
    await type("壞名字")
    await click("確認")
    expect(speech()).toBe("改名失敗這名字牠好像記不住呢。")
    await click("繼續")
    expect(shown("textbox", "名字")).toHaveValue("壞名字")
    expect(shown("button", "確認")).toBeEnabled()
  })

  // 「Releasing asks first」
  test("PetPage_Release_AsksFirst", async () => {
    const { api } = await openPet()

    await click("放生")
    expect(speech()).toBe("要讓小風回野外去嗎？\n牠就不會再回來了喔。")
    expect(screen.getByTestId("talk-card")).toHaveTextContent("小風Lv 11・飛兔")
    await click("取消")
    expect(speech()).toBe("")
    expect(isPanelShown("小風")).toBe(true)
    expect(api.releasePet).not.toHaveBeenCalled()
  })

  test("PetPage_Release_ReturnsToTheList", async () => {
    const { api } = await openPet()
    vi.mocked(api.releasePet).mockResolvedValue(makePets([shadow]))

    await click("放生")
    await click("放生")
    expect(api.releasePet).toHaveBeenCalledWith(1)
    expect(speech()).toBe("放生了小風回到野外去了，\n要保重喔。")
    await click("繼續")
    expect(isPanelShown("寵物")).toBe(true)
  })

  // 「Releasing the last pet」
  test("PetPage_ReleasingTheLastPet_GreetsAndLeaves", async () => {
    const api = createCompanionsApi(makePets([breeze]))
    await renderCompanions({ api })
    vi.mocked(api.releasePet).mockResolvedValue(makePets([]))
    await click("獸欄")
    await click("繼續")
    await click("小風 Lv 11")

    await click("放生")
    await click("放生")
    expect(speech()).toContain("放生了")
    await click("繼續")
    expect(speech()).toBe("獸欄空蕩蕩的……\n孵出寵物就帶來給我照顧吧！")
    await click("繼續")
    expect(isPanelShown("同伴")).toBe(true)
  })

  test("PetPage_ReleasingTheLastPetFromTheBag_LeavesToTheBag", async () => {
    const { api, onBack } = await openPet(breeze, [])
    vi.mocked(api.releasePet).mockResolvedValue(makePets([]))

    await click("放生")
    await click("放生")
    await click("繼續")
    await click("繼續")
    expect(onBack).toHaveBeenCalledOnce()
  })

  test("PetPage_NoResponse_KeepsTheQuestion", async () => {
    const { api } = await openPet()
    vi.mocked(api.releasePet).mockRejectedValue(new TypeError("Failed to fetch"))

    await click("放生")
    await click("放生")
    expect(speech()).toBe("連線失敗咦，剛剛沒弄好……\n再試一次吧？")
    await click("繼續")
    expect(speech()).toContain("要讓小風回野外去嗎？")
  })

  // 規格「Keepers speak results」：放生其實成功了，那隻已經不在
  test("PetPage_LostRelease_ReturnsToTheListWithoutAsking", async () => {
    const { api } = await openPet()
    vi.mocked(api.releasePet).mockRejectedValue(new TypeError("Failed to fetch"))
    vi.mocked(api.getPets).mockResolvedValue(makePets([shadow]))

    await click("放生")
    await click("放生")
    expect(speech()).toContain("連線失敗")
    await click("繼續")
    expect(speech()).toBe("")
    expect(isPanelShown("寵物")).toBe(true)

    await click(`${shadow.name} Lv ${shadow.level}`)
    expect(speech()).toBe("")
  })
})

// 規格「Companion actions use the shared waiting」
test("PetPage_SlowAnswer_ShowsTheWaitingBeforeTheResult", async () => {
  const { api } = await openPet()
  let answer = () => {}
  vi.mocked(api.carryPet).mockReturnValue(
    new Promise((resolve) => {
      answer = () => resolve(makePets([{ ...breeze, carried: true }, shadow]))
    }),
  )

  await click("攜帶")
  await wait(ActionWaitDelaySeconds * 1000)
  expect(allShown("status", { name: "等待中" })).toHaveLength(1)
  expect(speech()).toBe("")
  act(() => answer())
  await wait(2000)
  expect(allShown("status", { name: "等待中" })).toHaveLength(0)
  expect(speech()).toContain("攜帶小風")
})

test("PetLock_KeepsDetailsAndPreventsRelease", async () => {
  const sibling = { ...breeze, id: 4, name: "小雨" }
  const { api } = await openPet(breeze, [sibling])
  const protectedPet = { ...breeze, locked: true }
  vi.mocked(api.setPetLocked)
    .mockResolvedValueOnce(makePets([protectedPet, sibling]))
    .mockResolvedValueOnce(makePets([breeze, sibling]))
  await click("鎖定小風")
  expect(api.setPetLocked).toHaveBeenCalledWith(1, true)
  expect(speech()).toBe("")
  expect(page().getByRole("button", { name: "解鎖小風", pressed: true })).toBeEnabled()
  expect(shown("button", "解鎖小風")).toHaveAccessibleDescription("已鎖定")
  expect(shown("button", "放生")).toBeDisabled()
  expect(shown("button", "攜帶")).toBeEnabled()
  expect(shown("button", "改名")).toBeEnabled()
  expect(shown("button", "餵果實")).toBeEnabled()
  expect(shown("button", "餵寵物")).toBeEnabled()
  await click("解鎖小風")
  expect(api.setPetLocked).toHaveBeenLastCalledWith(1, false)
  expect(shown("button", "鎖定小風")).toHaveAccessibleDescription("未鎖定")
  expect(shown("button", "放生")).toBeEnabled()
  expect(api.releasePet).not.toHaveBeenCalled()
})

test("PetLock_DoublePressSendsOneRequest", async () => {
  const { api } = await openPet()
  let resolve = () => {}
  vi.mocked(api.setPetLocked).mockReturnValue(
    new Promise((done) => {
      resolve = () => done(makePets([{ ...breeze, locked: true }, shadow]))
    }),
  )
  const button = shown("button", "鎖定小風")
  fireEvent.click(button)
  fireEvent.click(button)
  await wait(ActionWaitDelaySeconds * 1000)
  expect(api.setPetLocked).toHaveBeenCalledOnce()
  expect(shown("status", "等待中")).toBeInTheDocument()
  act(() => resolve())
  await wait(2000)
  expect(shown("button", "解鎖小風")).toBeEnabled()
})

test("PetLock_LostResponseRetriesOnlyTheRead", async () => {
  const { api } = await openPet()
  vi.mocked(api.setPetLocked).mockRejectedValue(new TypeError())
  vi.mocked(api.getPets)
    .mockRejectedValueOnce(new TypeError())
    .mockResolvedValueOnce(makePets([{ ...breeze, locked: true }, shadow]))
  await click("鎖定小風")
  expect(speech()).toContain("連線失敗")
  await click("繼續")
  expect(speech()).toContain("讀取失敗")
  await click("再試一次")
  expect(shown("button", "解鎖小風")).toBeEnabled()
  expect(shown("button", "放生")).toBeDisabled()
  expect(api.setPetLocked).toHaveBeenCalledOnce()
  expect(api.releasePet).not.toHaveBeenCalled()
})

test("PetLock_StaleReleaseClosesAndOnlyLockedMaterialsCannotBeFed", async () => {
  const { api } = await openPet()
  vi.mocked(api.releasePet).mockRejectedValue(new ApiError(400, ["PET_LOCKED"]))
  vi.mocked(api.getPets).mockResolvedValue(
    makePets([
      { ...breeze, locked: true },
      { ...shadow, locked: true },
    ]),
  )
  await click("放生")
  await click("放生")
  expect(speech()).toContain("寵物已鎖定")
  await click("繼續")
  expect(shown("button", "放生")).toBeDisabled()
  expect(shown("button", "餵寵物")).toBeDisabled()
  expect(shown("button", "餵果實")).toBeEnabled()
})

test("PetLock_ListAnnouncesAndOpensTheProtectedPet", async () => {
  const api = createCompanionsApi(makePets([{ ...breeze, locked: true }, shadow]))
  await renderCompanions({ api, origin: "bag" })
  expect(shown("button", "小風 Lv 11")).toHaveAccessibleDescription(/已鎖定/)
  expect(shown("button", "夜影 Lv 1")).not.toHaveAccessibleDescription(/已鎖定/)
  await click("小風 Lv 11")
  expect(shown("button", "解鎖小風")).toBeEnabled()
  expect(shown("button", "放生")).toBeDisabled()
})

test("PetLock_RetryBlocksActionsWithoutDimmingTheControls", async () => {
  const { api } = await openPet()
  let arrive = () => {}
  vi.mocked(api.setPetLocked).mockRejectedValueOnce(new TypeError())
  vi.mocked(api.getPets)
    .mockRejectedValueOnce(new TypeError())
    .mockReturnValueOnce(
      new Promise((resolve) => {
        arrive = () => resolve(makePets([{ ...breeze, locked: true }, shadow]))
      }),
    )
  await click("鎖定小風")
  await click("繼續")
  await click("再試一次")
  expect(document.querySelector(".action-wait")).toBeInTheDocument()
  await click("鎖定小風")
  await click("放生")
  await click("餵寵物")
  expect(speech()).toBe("")
  expect(api.setPetLocked).toHaveBeenCalledOnce()
  expect(api.releasePet).not.toHaveBeenCalled()
  arrive()
  await wait()
  expect(document.querySelector(".action-wait")).not.toBeInTheDocument()
  expect(shown("button", "解鎖小風")).toBeEnabled()
  expect(shown("button", "放生")).toBeDisabled()
})

test("PetLock_OlderReadCannotUndoTheLock", async () => {
  const { api } = await openPet()
  let resolve = () => {}
  vi.mocked(api.carryPet).mockRejectedValueOnce(new TypeError())
  vi.mocked(api.getPets).mockReturnValueOnce(
    new Promise((done) => {
      resolve = () => done(makePets([breeze, shadow]))
    }),
  )
  await click("攜帶")
  await click("繼續")
  vi.mocked(api.setPetLocked).mockResolvedValueOnce(makePets([{ ...breeze, locked: true }, shadow]))
  await click("鎖定小風")
  await act(async () => resolve())
  expect(shown("button", "解鎖小風")).toBeEnabled()
  expect(shown("button", "放生")).toBeDisabled()
})
