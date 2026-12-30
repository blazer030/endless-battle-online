import { screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { makePet, makePets } from "../../test/fixtures"
import type { Pet } from "../../game/pets"
import {
  allShown,
  click,
  isPanelShown,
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
  name: "小風",
  level: 10,
  experience: 0,
  experienceToNextLevel: 1000,
})
const stored = (id: number, name: string, level: number, more: Partial<Pet> = {}) =>
  makePet({ id, name, species: "綠風蜂", level, absorbWorth: 100 * level, ...more })
const bubble = stored(2, "泡泡", 2)
const shell = stored(3, "阿殼", 3)
const flame = stored(4, "阿焰", 4, { rarity: "Rare", absorbWorth: 1600 })

const openFeeding = async (pet: Pet = breeze, others: Pet[] = [bubble, shell, flame]) => {
  const api = createCompanionsApi(makePets([pet, ...others]))
  const rendered = await renderCompanions({ api, origin: "bag" })
  await click(`${pet.name} Lv ${pet.level}`)
  await click("餵寵物")
  return rendered
}
const rows = () => allShown("button", { name: / Lv \d+$/ })
const rowNames = () => rows().map((row) => row.getAttribute("aria-label"))
const summary = () => within(shown("group", "餵寵物")).getByRole("status").textContent
const selected = () =>
  allShown("button", { name: / Lv \d+$/, pressed: true }).map((row) =>
    row.getAttribute("aria-label"),
  )

describe("規格 companions-screen「Feeding pets to a pet」", () => {
  test("Feeding_ListsTheOtherPetsLowestLevelFirst", async () => {
    await openFeeding()

    expect(within(shown("region", "餵寵物")).getByRole("progressbar")).toHaveAccessibleName("經驗")
    expect(rowNames()).toEqual(["泡泡 Lv 2", "阿殼 Lv 3", "阿焰 Lv 4"])
    expect(shown("button", "阿焰 Lv 4")).toHaveAccessibleDescription(/稀有.*經驗\s*\+1,600/)
    expect(summary()).toBe("已選 0 隻・經驗 +0Lv 10 → Lv 10")
    expect(shown("button", "餵")).toBeDisabled()
  })

  // 「Selecting several pets」
  test("Feeding_SelectingSeveral_AddsUp", async () => {
    await openFeeding()

    await click("泡泡 Lv 2")
    await click("阿殼 Lv 3")
    expect(summary()).toBe("已選 2 隻・經驗 +500Lv 10 → Lv 10")
    expect(shown("button", "餵")).toBeEnabled()
    await click("泡泡 Lv 2")
    expect(selected()).toEqual(["阿殼 Lv 3"])
  })

  // 「The selection survives the filter」
  test("Feeding_SelectionSurvivesTheFilter", async () => {
    await openFeeding()

    await click("泡泡 Lv 2")
    await click("稀有")
    expect(rowNames()).toEqual(["阿焰 Lv 4"])
    expect(summary()).toContain("已選 1 隻")
    await click("全部")
    expect(selected()).toEqual(["泡泡 Lv 2"])
  })

  // 「Enough to reach the highest level」
  test("Feeding_EnoughForTheHighestLevel_DisablesTheRest", async () => {
    const pet = { ...breeze, level: 149 }
    await openFeeding(pet, [stored(2, "甲", 149), stored(3, "乙", 149), stored(4, "丙", 149)])

    await click("甲 Lv 149")
    expect(summary()).toBe("已選 1 隻・經驗 +14,900Lv 149 → Lv 150 MAX")
    expect(shown("button", "乙 Lv 149")).toBeDisabled()
    expect(shown("button", "丙 Lv 149")).toBeDisabled()
    await click("甲 Lv 149")
    expect(shown("button", "乙 Lv 149")).toBeEnabled()
  })

  // 「The carried pet cannot be selected」
  test("Feeding_TheCarriedPetIsLastAndDisabled", async () => {
    await openFeeding(breeze, [{ ...bubble, carried: true }, flame])

    expect(rowNames()).toEqual(["阿焰 Lv 4", "泡泡 Lv 2"])
    expect(shown("button", "泡泡 Lv 2")).toBeDisabled()
    expect(shown("button", "泡泡 Lv 2")).toHaveAccessibleDescription(/攜帶中/)
    expect(shown("button", "泡泡 Lv 2")).not.toHaveAccessibleDescription(/經驗/)
  })

  test("Feeding_OpenedAgain_StartsOver", async () => {
    await openFeeding()
    await click("泡泡 Lv 2")
    await click("普通")

    await click("小風")
    expect(isPanelShown("小風")).toBe(true)
    await click("餵寵物")
    expect(shown("button", "全部")).toHaveAttribute("aria-pressed", "true")
    expect(selected()).toEqual([])
  })
})

describe("確認與結果", () => {
  test("Feeding_ConfirmingOne_ShowsThePet", async () => {
    await openFeeding()
    await click("阿焰 Lv 4")
    await click("餵")

    expect(screen.getByTestId("talk-card")).toHaveTextContent("稀有")
    expect(speech()).toBe("要把阿焰餵給小風嗎？\n阿焰就不會再回來了喔。")
    expect(screen.getByTestId("talk-card")).toHaveTextContent(
      /阿焰Lv 4・綠風蜂.*Lv 10.*Lv 11.*小風的經驗\+1,600餵完之後600 \/ 1,100/,
    )
  })

  // 「Confirming several pets」「After feeding」
  test("Feeding_ConfirmingSeveral_SendsOneRequest", async () => {
    const { api } = await openFeeding()
    vi.mocked(api.absorbPets).mockResolvedValue(
      makePets([{ ...breeze, level: 12, experience: 0, experienceToNextLevel: 1200 }]),
    )
    await click("阿焰 Lv 4")
    await click("泡泡 Lv 2")
    await click("阿殼 Lv 3")
    await click("餵")

    expect(speech()).toBe("要把這 3 隻餵給小風嗎？\n牠們就不會再回來了喔。")
    const list = within(screen.getByTestId("talk-card")).getByRole("list")
    expect(within(list).getAllByRole("listitem")).toHaveLength(3)
    expect(list).toHaveTextContent(/阿焰.*Lv 4.*稀有.*\+1,600/)
    expect(api.absorbPets).not.toHaveBeenCalled()

    await click("餵")
    expect(api.absorbPets).toHaveBeenCalledExactlyOnceWith(1, [4, 2, 3])
    expect(speech()).toBe("升到 Lv 12小風升級了！\n看牠多有精神。")
    await click("繼續")
    expect(isPanelShown("餵寵物")).toBe(true)
    expect(shown("region", "餵寵物")).toHaveTextContent("獸欄裡沒有其他寵物")
    expect(summary()).toContain("已選 0 隻")
  })

  test("Feeding_SameLevel_SaysTheExperience", async () => {
    const { api } = await openFeeding()
    vi.mocked(api.absorbPets).mockResolvedValue(makePets([{ ...breeze, experience: 500 }, flame]))
    await click("泡泡 Lv 2")
    await click("阿殼 Lv 3")
    await click("餵")
    await click("餵")

    expect(speech()).toBe("經驗 +500小風又長大了一點。")
    await click("繼續")
    expect(rowNames()).toEqual(["阿焰 Lv 4"])
    expect(selected()).toEqual([])
  })

  // 「Reaching the highest level」
  test("Feeding_ReachingTheHighestLevel_ShowsThePet", async () => {
    const pet = { ...breeze, level: 149 }
    const { api } = await openFeeding(pet, [stored(2, "甲", 149)])
    vi.mocked(api.absorbPets).mockResolvedValue(
      makePets([{ ...pet, level: 150, experienceToNextLevel: 0 }]),
    )
    await click("甲 Lv 149")
    await click("餵")
    expect(screen.getByTestId("talk-card")).toHaveTextContent("餵完之後MAX")
    await click("餵")

    expect(speech()).toBe("升到 Lv 150小風已經長到最大了！\n真是了不起。")
    await click("繼續")
    expect(isPanelShown("小風")).toBe(true)
  })

  // 「Cancelling keeps the selection」
  test("Feeding_Cancel_KeepsTheSelection", async () => {
    const { api } = await openFeeding()
    await click("泡泡 Lv 2")
    await click("餵")
    await click("取消")

    expect(speech()).toBe("")
    expect(selected()).toEqual(["泡泡 Lv 2"])
    expect(api.absorbPets).not.toHaveBeenCalled()
  })

  // 「A failed feeding keeps the selection」：點掉失敗直接回餵寵物頁
  test("Feeding_NoResponse_KeepsTheSelection", async () => {
    const { api } = await openFeeding()
    vi.mocked(api.absorbPets).mockRejectedValue(new TypeError("Failed to fetch"))
    await click("泡泡 Lv 2")
    await click("餵")
    await click("餵")

    expect(speech()).toBe("連線失敗咦，剛剛沒弄好……\n再試一次吧？")
    await click("繼續")
    expect(speech()).toBe("")
    expect(selected()).toEqual(["泡泡 Lv 2"])
  })

  // 規格「A feeding whose answer was lost」：伺服器做了、回應沒回來
  test("Feeding_LostAnswer_ShowsWhatTheServerDid", async () => {
    const { api } = await openFeeding()
    await click("泡泡 Lv 2")
    await click("阿殼 Lv 3")
    vi.mocked(api.absorbPets).mockRejectedValue(new TypeError("Failed to fetch"))
    vi.mocked(api.getPets).mockResolvedValue(makePets([{ ...breeze, experience: 500 }, flame]))
    await click("餵")
    await click("餵")

    expect(speech()).toContain("連線失敗")
    await click("繼續")
    expect(rowNames()).toEqual(["阿焰 Lv 4"])
    expect(selected()).toEqual([])
    expect(summary()).toBe("已選 0 隻・經驗 +0Lv 10 → Lv 10")
    expect(shown("region", "餵寵物")).toHaveTextContent("500 / 1,000")
  })

  test("Feeding_AfterALostPet_SendsOnlyTheListedOnes", async () => {
    const { api } = await openFeeding()
    await click("泡泡 Lv 2")
    await click("阿殼 Lv 3")
    await click("阿焰 Lv 4")
    vi.mocked(api.absorbPets).mockRejectedValue(new ApiError(400, ["PET_UNKNOWN"]))
    vi.mocked(api.getPets).mockResolvedValue(makePets([breeze, { ...shell, carried: true }, flame]))
    await click("餵")
    await click("餵")
    await click("繼續")

    expect(selected()).toEqual(["阿焰 Lv 4"])
    await click("餵")
    await click("餵")
    expect(api.absorbPets).toHaveBeenLastCalledWith(breeze.id, [flame.id])
  })

  test("Feeding_APetThatLeftTheSelection_DoesNotReturnByItself", async () => {
    const { api } = await openFeeding()
    vi.mocked(api.absorbPets).mockRejectedValue(new ApiError(400, ["PET_CARRIED"]))
    await click("泡泡 Lv 2")
    await click("阿焰 Lv 4")
    vi.mocked(api.getPets).mockResolvedValueOnce(
      makePets([breeze, { ...bubble, carried: true }, flame]),
    )
    await click("餵")
    await click("餵")
    await click("繼續")
    expect(selected()).toEqual(["阿焰 Lv 4"])

    // 下一次重讀時泡泡又能餵了
    vi.mocked(api.getPets).mockResolvedValue(makePets([breeze, bubble, flame]))
    await click("餵")
    await click("餵")
    await click("繼續")
    expect(rowNames()).toEqual(["泡泡 Lv 2", "阿焰 Lv 4"])
    expect(selected()).toEqual(["阿焰 Lv 4"])
  })

  test("Feeding_NothingLeftSelected_ClosesTheQuestion", async () => {
    const { api } = await openFeeding()
    vi.mocked(api.absorbPets).mockRejectedValue(new TypeError("Failed to fetch"))
    let answerReload = () => {}
    vi.mocked(api.getPets).mockReturnValue(
      new Promise((resolve) => {
        answerReload = () => resolve(makePets([breeze, flame]))
      }),
    )
    await click("泡泡 Lv 2")
    await click("餵")
    await click("餵")
    await click("繼續")
    // 重讀還沒回來就又按了一次「餵」
    await click("餵")
    expect(speech()).toContain("餵給小風嗎？")

    answerReload()
    await wait()
    expect(speech()).toBe("")
    expect(shown("button", "餵")).toBeDisabled()
  })

  test("Feeding_ReloadFailsAfterAFailure_SaysNothingMore", async () => {
    const { api } = await openFeeding()
    await click("泡泡 Lv 2")
    vi.mocked(api.absorbPets).mockRejectedValue(new TypeError("Failed to fetch"))
    vi.mocked(api.getPets).mockRejectedValue(new TypeError("Failed to fetch"))
    await click("餵")
    await click("餵")

    expect(speech()).toContain("連線失敗")
    await click("繼續")
    expect(speech()).toBe("")
    expect(selected()).toEqual(["泡泡 Lv 2"])
  })
})

test("SelectAll_StopsAtCapAcrossFilters", async () => {
  const { api } = await openFeeding({ ...breeze, locked: true }, [
    shell,
    flame,
    stored(5, "小葉", 1, { rarity: "Uncommon" }),
    stored(6, "金羽", 8, { rarity: "Legendary" }),
    stored(7, "保留", 2, { locked: true }),
    stored(8, "跟隨", 2, { carried: true }),
  ])
  const locked = shown("button", "保留 Lv 2")
  expect(locked).toBeDisabled()
  expect(locked).toHaveAccessibleDescription(/已鎖定/)
  expect(locked).not.toHaveAccessibleDescription(/經驗/)
  await click("全選")
  expect(selected()).toEqual(["小葉 Lv 1", "阿殼 Lv 3", "阿焰 Lv 4", "金羽 Lv 8"])
  expect(summary()).toContain("已選 4 隻・經驗 +2,800")
  expect(api.absorbPets).not.toHaveBeenCalled()
  await click("稀有")
  await click("全不選")
  expect(summary()).toContain("已選 3 隻")
  await click("全選")
  await click("餵")
  expect(screen.getByTestId("talk-card")).toHaveTextContent("金羽")
  expect(screen.getByTestId("talk-card")).toHaveTextContent("傳說")
  await click("取消")
  expect(api.absorbPets).not.toHaveBeenCalled()
  await click("餵")
  vi.mocked(api.absorbPets).mockResolvedValue(makePets([breeze]))
  await click("餵")
  expect(api.absorbPets).toHaveBeenCalledExactlyOnceWith(1, [5, 3, 6, 4])
})

test("Feeding_RefreshPrunesNewlyLockedPets", async () => {
  const { api } = await openFeeding(breeze, [bubble, shell])
  await click("全選")
  await click("餵")
  vi.mocked(api.absorbPets).mockRejectedValue(new ApiError(400, ["PET_LOCKED"]))
  vi.mocked(api.getPets).mockResolvedValue(makePets([breeze, { ...bubble, locked: true }, shell]))
  await click("餵")
  expect(speech()).toContain("寵物已鎖定")
  await click("繼續")
  expect(selected()).toEqual(["阿殼 Lv 3"])
  expect(summary()).toContain("已選 1 隻・經驗 +300")
  expect(shown("button", "泡泡 Lv 2")).toBeDisabled()
  await click("餵")
  expect(api.absorbPets).toHaveBeenCalledTimes(1)
})

test("Feeding_LockRereadBlocksSelectionAndConfirmationWithoutDimming", async () => {
  const { api } = await openFeeding(breeze, [bubble, shell])
  let arrive = () => {}
  vi.mocked(api.absorbPets).mockRejectedValueOnce(new ApiError(400, ["PET_LOCKED"]))
  vi.mocked(api.getPets).mockReturnValueOnce(
    new Promise((resolve) => {
      arrive = () => resolve(makePets([breeze, { ...bubble, locked: true }, shell]))
    }),
  )
  await click("泡泡 Lv 2")
  await click("餵")
  await click("餵")
  expect(speech()).toContain("寵物已鎖定")
  expect(speech()).not.toContain("解鎖")
  await click("繼續")
  expect(document.querySelector(".action-wait")).toBeInTheDocument()
  await click("全選")
  await click("阿殼 Lv 3")
  await click("餵")
  expect(selected()).toEqual(["泡泡 Lv 2"])
  expect(speech()).toBe("")
  arrive()
  await wait()
  expect(document.querySelector(".action-wait")).not.toBeInTheDocument()
  expect(selected()).toEqual([])
  expect(shown("button", "餵")).toBeDisabled()
  expect(api.absorbPets).toHaveBeenCalledOnce()
})

test("Feeding_ChangedMaterialsInvalidateAnOpenConfirmation", async () => {
  const { api } = await openFeeding(breeze, [bubble, shell])
  let arrive = () => {}
  vi.mocked(api.absorbPets).mockRejectedValueOnce(new TypeError())
  vi.mocked(api.getPets).mockReturnValueOnce(
    new Promise((resolve) => {
      arrive = () => resolve(makePets([breeze, { ...bubble, locked: true }, shell]))
    }),
  )
  await click("全選")
  await click("餵")
  await click("餵")
  await click("繼續")
  await click("餵")
  expect(speech()).toContain("這 2 隻")
  arrive()
  await wait()
  expect(speech()).toBe("")
  expect(summary()).toContain("已選 1 隻・經驗 +300")
  expect(api.absorbPets).toHaveBeenCalledOnce()
  await click("餵")
  expect(speech()).toContain("阿殼餵給小風")
})
