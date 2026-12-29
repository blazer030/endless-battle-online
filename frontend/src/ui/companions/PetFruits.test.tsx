import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { screen, within } from "@testing-library/react"
import { ApiError } from "../../api/client"
import { FeedCooldownMilliseconds } from "../../game/companions"
import { PetFeedVo, type Pet } from "../../game/pets"
import { FeedEffectSeconds } from "../../motion/timings"
import { makeCharacter, makePet, makePets } from "../../test/fixtures"
import {
  click,
  isPanelShown,
  money,
  renderCompanions,
  shown,
  speech,
  wait,
} from "./companionsScreenTesting"
import { createCompanionsApi } from "./testing"

const now = new Date("2026-12-29T08:00:00Z")

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(now)
})
afterEach(() => {
  vi.useRealTimers()
})

const breeze = makePet({
  id: 1,
  name: "小風",
  level: 12,
  intimacy: 88,
  satiety: 20,
  nextFeedAt: new Date(now.getTime() - 60_000),
})
const withPoints = (pet: Pet, points: Partial<Record<keyof Pet["bonuses"], number>>): Pet => ({
  ...pet,
  bonuses: Object.fromEntries(
    Object.entries(pet.bonuses).map(([key, bonus]) => {
      const fruitPoints = points[key as keyof Pet["bonuses"]] ?? 0
      return [key, { ...bonus, points: fruitPoints, fruitPoints }]
    }),
  ) as Pet["bonuses"],
})

const openFruits = async (pet: Pet, moneyHeld = 1250) => {
  const api = createCompanionsApi(makePets([pet]))
  const rendered = await renderCompanions({
    api,
    character: makeCharacter({ money: moneyHeld }),
    origin: "bag",
  })
  await click("小風 Lv 12")
  await click("餵果實")
  return rendered
}
const answer = (pet: Pet, moneyLeft: number) =>
  PetFeedVo.create({ pets: makePets([pet]), character: makeCharacter({ money: moneyLeft }) })
const fruit = (bonus: string, size: "小" | "中") =>
  shown("button", new RegExp(`，${bonus} .*，${size === "小" ? 20 : 50} 金錢$`))
const press = async (bonus: string, size: "小" | "中") => {
  fruit(bonus, size).click()
  await wait()
}

describe("規格 companions-screen「Feeding fruits」", () => {
  test("Fruits_ShowThePointsAndThePricesOnce", async () => {
    await openFruits(withPoints(breeze, { physicalDamage: 34, magicDamage: 100 }))

    const panel = within(shown("region", "餵果實"))
    expect(panel.getByRole("progressbar", { name: "親密" })).toHaveAttribute("aria-valuenow", "88")
    expect(panel.getByText("+3.4%")).toBeInTheDocument()
    expect(panel.getByText("+10%")).toBeInTheDocument()
    expect(panel.getAllByText("+0%")).toHaveLength(2)
    expect(panel.getAllByTestId("fruit-price").map((price) => price.textContent)).toEqual([
      "20",
      "50",
    ])
    expect(fruit("物理傷害", "小")).toHaveTextContent("+0.1%♥+1")
    expect(fruit("物理傷害", "中")).toHaveTextContent("+0.2%♥+2")
  })

  // 「Feeding a fruit」
  test("Fruits_Feeding_FloatsTheGainWithoutTalking", async () => {
    const { api } = await openFruits(withPoints(breeze, { physicalDamage: 30 }))
    const after = withPoints({ ...breeze, intimacy: 90 }, { physicalDamage: 32 })
    vi.mocked(api.feedPet).mockResolvedValue(answer(after, 1200))

    await press("物理傷害", "中")
    expect(api.feedPet).toHaveBeenCalledWith(1, "fruit-vigor-medium")
    expect(screen.getByTestId("feed-effect").textContent).toBe("物理傷害 +0.2%♥ +2")
    expect(within(shown("region", "餵果實")).getByText("+3.2%")).toBeInTheDocument()
    expect(money()).toBe("1,200")
    expect(speech()).toBe("")

    await wait(FeedEffectSeconds * 1000)
    expect(screen.queryByTestId("feed-effect")).not.toBeInTheDocument()
  })

  // 「Feeding at full intimacy」
  test("Fruits_AtFullIntimacy_FloatsOnlyTheBonus", async () => {
    const pet = withPoints({ ...breeze, intimacy: 100, satiety: 40 }, { healthPoints: 10 })
    const { api } = await openFruits(pet)
    vi.mocked(api.feedPet).mockResolvedValue(answer(withPoints(pet, { healthPoints: 11 }), 1230))

    await press("最大 HP", "小")
    expect(screen.getByTestId("feed-effect").textContent).toBe("最大 HP +0.1%")
    expect(money()).toBe("1,230")
  })

  // 「A fruit with nothing left to give is disabled」
  test("Fruits_WithNothingLeftToGive_AreDisabled", async () => {
    await openFruits(
      withPoints({ ...breeze, intimacy: 100 }, { physicalDamage: 100, magicDamage: 40 }),
    )

    expect(fruit("物理傷害", "小")).toBeDisabled()
    expect(fruit("物理傷害", "中")).toBeDisabled()
    expect(fruit("魔法傷害", "小")).toBeEnabled()
    expect(within(fruit("魔法傷害", "中")).getByText("♥+2")).toHaveAttribute("data-dimmed")
    expect(within(fruit("魔法傷害", "中")).getByText("+0.2%")).not.toHaveAttribute("data-dimmed")
  })

  // 「A full pet is told so when a fruit is pressed」
  test("Fruits_FullPet_IsToldSoAndNothingIsSent", async () => {
    const { api } = await openFruits({ ...breeze, satiety: 100 })

    await press("物理傷害", "小")
    expect(api.feedPet).not.toHaveBeenCalled()
    expect(speech()).toBe("小風肚子圓滾滾的，\n晚點再餵吧。")
    expect(money()).toBe("1,250")
    await click("繼續")
    expect(isPanelShown("餵果實")).toBe(true)
  })

  // 「Fruits the money cannot buy」
  test("Fruits_TheMoneyCannotBuy", async () => {
    await openFruits(breeze, 30)

    expect(fruit("物理傷害", "小")).toBeEnabled()
    for (const bonus of ["物理傷害", "魔法傷害", "最大 HP", "登場率"])
      expect(fruit(bonus, "中")).toBeDisabled()
    const [small, medium] = screen.getAllByTestId("fruit-price")
    expect(small).not.toHaveAttribute("data-short")
    expect(medium).toHaveAttribute("data-short")
  })

  test("Fruits_WhileCooling_AreDisabledUntilTheNextFeedTime", async () => {
    await openFruits({
      ...breeze,
      nextFeedAt: new Date(now.getTime() + FeedCooldownMilliseconds),
    })

    expect(fruit("物理傷害", "小")).toBeDisabled()
    expect(screen.getByTestId("feed-cooldown")).toBeInTheDocument()
    await wait(FeedCooldownMilliseconds)
    expect(fruit("物理傷害", "小")).toBeEnabled()
    expect(screen.queryByTestId("feed-cooldown")).not.toBeInTheDocument()
  })
})

describe("規格「Keepers speak results」", () => {
  test.each([
    ["FULL", "小風肚子圓滾滾的，\n晚點再餵吧。"],
    ["TOO_SOON", "慢慢來，\n讓牠先嚼完這顆。"],
  ])("Fruits_Rejected_%s", async (reason, line) => {
    const { api } = await openFruits(breeze)
    vi.mocked(api.feedPet).mockRejectedValue(new ApiError(409, [reason]))

    await press("物理傷害", "小")
    expect(speech()).toBe(line)
    expect(screen.queryByTestId("feed-effect")).not.toBeInTheDocument()
  })

  test("Fruits_NotEnoughMoney_ReloadsTheMoney", async () => {
    const { api } = await openFruits(breeze)
    vi.mocked(api.feedPet).mockRejectedValue(new ApiError(409, ["NOT_ENOUGH_MONEY"]))
    vi.mocked(api.getMyCharacter).mockResolvedValue(makeCharacter({ money: 5 }))

    await press("物理傷害", "小")
    expect(speech()).toBe("金錢不足哎呀，\n這顆果實的錢好像不太夠。")
    expect(money()).toBe("5")
  })

  // 「A fruit feeding whose answer was lost」：伺服器收了錢、回應沒回來
  test("Fruits_LostAnswer_ReloadsTheMoney", async () => {
    const { api } = await openFruits(breeze, 500)
    vi.mocked(api.feedPet).mockRejectedValue(new TypeError("Failed to fetch"))
    vi.mocked(api.getMyCharacter).mockResolvedValue(makeCharacter({ money: 480 }))

    await press("物理傷害", "小")
    expect(speech()).toContain("連線失敗")
    expect(money()).toBe("480")
  })

  test("Fruits_FedAgainBeforeTheReloadAnswers_KeepsTheNewerMoney", async () => {
    const { api } = await openFruits(breeze, 500)
    let answerReload = () => {}
    vi.mocked(api.getMyCharacter).mockReturnValue(
      new Promise((resolve) => {
        answerReload = () => resolve(makeCharacter({ money: 480 }))
      }),
    )
    vi.mocked(api.feedPet)
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValue(answer(breeze, 460))

    await press("物理傷害", "小")
    await click("繼續")
    await press("物理傷害", "小")
    expect(money()).toBe("460")
    answerReload()
    await wait()
    expect(money()).toBe("460")
  })
})

test("Fruits_Back_ReturnsToThePet", async () => {
  await openFruits(breeze)

  await click("小風")
  expect(isPanelShown("小風")).toBe(true)
})
