import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { useState } from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { PetFeedVo, type Pet, type PetBonuses } from "../../game/pets"
import { makeCharacter, makePet, makePets } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { createCompanionsApi } from "./testing"
import { StablePage } from "./StablePage"
import petSilhouette from "../../assets/companions/pet-silhouette.webp"
import { pressBack } from "../../test/deviceBack"

const now = new Date("2026-11-14T08:00:00Z")
const ready = new Date(now.getTime() - 60_000)

const rabbit = makePet({
  id: 1,
  monsterId: "monster-9",
  species: "飛兔",
  name: "小風",
  age: 3,
  personality: "Aggressive",
  level: 11,
  maxHealthPoints: 228,
  physicalDamage: 46,
  magicDamage: 38,
  physicalArmor: 30,
  magicArmor: 21,
  agility: 17,
  spirit: 24,
  satiety: 72,
  intimacy: 100,
  activationPercent: 44,
  experience: 300,
  experienceToNextLevel: 800,
  strength: 30,
  intelligence: 12,
  hit: 120,
  evasion: 41,
  physicalCritical: 15,
  magicCritical: 9,
  physicalCriticalResistance: 13,
  magicCriticalResistance: 11,
  magicResistance: 19,
  statusResistance: 7,
  maxManaPoints: 64,
  carried: true,
  nextFeedAt: ready,
})
const panther = makePet({
  id: 2,
  monsterId: "monster-20",
  species: "狂暴獅",
  name: "夜影",
  nextFeedAt: ready,
})

const Harness = ({
  api,
  initial,
  onBack,
}: {
  api: ReturnType<typeof createCompanionsApi>
  initial: CharacterVo
  onBack: () => void
}) => {
  const [current, setCurrent] = useState(initial)
  return (
    <StageContext value={{ height: 624, scale: 1 }}>
      <StablePage api={api} character={current} onCharacterChange={setCurrent} onBack={onBack} />
    </StageContext>
  )
}

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

const renderStable = async ({
  pets = [rabbit, panther] as Pet[],
  api = createCompanionsApi(makePets(pets)),
  money = 1000,
  onBack = vi.fn() as () => void,
} = {}) => {
  render(<Harness api={api} initial={makeCharacter({ money })} onBack={onBack} />)
  await flush()
  return api
}

const fruit = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}`) })
const openFruits = () => fireEvent.click(screen.getByRole("button", { name: "餵果實" }))
const withFruit = (pet: Pet, key: keyof PetBonuses, fruitPoints: number): Pet => ({
  ...pet,
  bonuses: { ...pet.bonuses, [key]: { points: fruitPoints, fruitPoints } },
})
const say = () => screen.getByRole("status")
// 失敗的那句是 alert
const failedSay = () => screen.getByRole("alert")
const bar = (label: string) => screen.getByRole("progressbar", { name: label })

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
  vi.setSystemTime(now)
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 companions-screen：Stable——名字與 Lv、物種與歲數、個性與它加的那一項
test("StableShowsTheSelectedPet", async () => {
  await renderStable()

  const details = screen.getByRole("region", { name: "寵物" })
  expect(within(details).getByText("小風")).toBeInTheDocument()
  expect(within(details).getByText("Lv 11")).toBeInTheDocument()
  expect(within(details).getByText("飛兔・3 歲")).toBeInTheDocument()
  expect(within(details).getByText("積極")).toBeInTheDocument()
  expect(within(details).getByText("物理傷害 +10%")).toBeInTheDocument()
  for (const former of ["AT", "MT", "DEF", "出擊值"])
    expect(within(details).queryByText(former)).not.toBeInTheDocument()
  expect(screen.getByRole("button", { name: /^小風/ })).toHaveTextContent("攜帶")
})

const cell = (section: HTMLElement, label: string) =>
  within(section).getByText(label, { selector: "span" }).parentElement!

// 規格 companions-screen：Level and abilities——每個數字都是清單給的
test("shows strength and battle ratings from the listing", async () => {
  await renderStable()

  const abilities = screen.getByRole("group", { name: "能力" })
  for (const [label, value] of [
    ["力量", "30"],
    ["智力", "12"],
    ["敏捷", "17"],
    ["精神", "24"],
  ])
    expect(cell(abilities, label!)).toHaveTextContent(value!)
  const combat = screen.getByRole("group", { name: "戰鬥數值" })
  for (const [label, physical, magic] of [
    ["傷害", "46", "38"],
    ["護甲", "30", "21"],
    ["暴擊", "15", "9"],
    ["暴擊抵抗", "13", "11"],
  ])
    expect(cell(combat, label!)).toHaveTextContent(`${label}${physical}${magic}`)
  for (const [label, value] of [
    ["最大 HP", "228"],
    ["最大 SP", "64"],
    ["命中", "120"],
    ["魔法抵抗", "19"],
    ["迴避", "41"],
    ["異常狀態抵抗", "7"],
  ])
    expect(cell(combat, label!)).toHaveTextContent(value!)
})

// 規格 companions-screen：Satiety is not shown
test("shows no satiety", async () => {
  await renderStable()

  const details = screen.getByRole("region", { name: "寵物" })
  expect(within(details).queryByText("飽腹")).not.toBeInTheDocument()
  expect(screen.queryByRole("progressbar", { name: "飽腹" })).not.toBeInTheDocument()
  expect(within(details).queryByText("72")).not.toBeInTheDocument()
})

// 規格 companions-screen：Bars for a pet——300 / 800、親密 100、登場率 44
test("bars for a pet", async () => {
  await renderStable()

  expect(bar("經驗")).toHaveStyle({ width: "37.5%" })
  expect(screen.getByText("300 / 800")).toBeInTheDocument()
  expect(bar("親密")).toHaveStyle({ width: "100%" })
  expect(bar("登場率")).toHaveStyle({ width: "44%" })
  expect(screen.getByText("44.0%")).toBeInTheDocument()
})

// 規格 companions-screen：Experience at the highest level
test("experience reads MAX at level 150", async () => {
  await renderStable({ pets: [{ ...rabbit, level: 150, experience: 0, experienceToNextLevel: 0 }] })

  expect(bar("經驗")).toHaveStyle({ width: "100%" })
  expect(screen.getByText("MAX")).toBeInTheDocument()
})

// 規格 companions-screen：Pet actions——動作列在木台最下面、不跟著資料捲
test("the action row sits outside the scrolling details", async () => {
  await renderStable()

  const actions = screen.getByRole("group", { name: "動作" })
  expect(within(actions).getByRole("button", { name: "放回獸欄" })).toBeInTheDocument()
  expect(within(actions).getByRole("button", { name: "放生" })).toBeInTheDocument()
  expect(screen.getByTestId("stable-scroll")).not.toContainElement(actions)
})

// 規格 companions-screen：An empty stable——只有「獸欄是空的」，沒有動作列
test("an empty stable shows only that it is empty", async () => {
  await renderStable({ pets: [] })

  expect(screen.getByText("獸欄是空的")).toBeInTheDocument()
  expect(screen.getByRole("region", { name: "寵物" })).toHaveTextContent("寵物 0 / 50")
  expect(screen.queryByRole("group", { name: "動作" })).not.toBeInTheDocument()
  const stalls = within(screen.getByRole("list", { name: "柵欄" })).getAllByRole("button")
  expect(stalls).toHaveLength(50)
  expect(stalls.every((stall) => stall.getAttribute("aria-label") === "空的柵欄")).toBe(true)
})

// 標頭的上限以伺服器給的 maxPets 為準
test("HeaderCountsAgainstTheServerLimit", async () => {
  await renderStable({ api: createCompanionsApi(makePets([rabbit], { maxPets: 4 })) })

  expect(screen.getByRole("region", { name: "寵物" })).toHaveTextContent("寵物 1 / 4")
})

test("EmptyStallsShowEmptyPlates", async () => {
  await renderStable()

  const stalls = within(screen.getByRole("list", { name: "柵欄" })).getAllByRole("button")
  expect(stalls).toHaveLength(50)
  expect(stalls[2]).toHaveAccessibleName("空的柵欄")
  expect(stalls[2]).toBeDisabled()
})

const sevenPets = Array.from({ length: 7 }, (_, index) =>
  makePet({ id: index + 1, name: `寵物${index + 1}`, level: index + 3, nextFeedAt: ready }),
)

// 規格 companions-screen：More than three pets——七隻都在柵欄列上、可選，後三格是空的
test("shows all seven pets and three empty stalls", async () => {
  await renderStable({ pets: sevenPets })

  const stalls = within(screen.getByRole("list", { name: "柵欄" })).getAllByRole("button")
  expect(stalls).toHaveLength(50)
  expect(stalls.slice(0, 7).map((stall) => stall.getAttribute("aria-label"))).toEqual(
    sevenPets.map((pet) => expect.stringMatching(new RegExp(`^${pet.name}`))),
  )
  for (const empty of stalls.slice(7)) {
    expect(empty).toHaveAccessibleName("空的柵欄")
    expect(empty).toBeDisabled()
  }

  fireEvent.click(stalls[6]!)
  expect(
    within(screen.getByRole("region", { name: "寵物" })).getByText("寵物7"),
  ).toBeInTheDocument()
  expect(screen.getByRole("region", { name: "寵物" })).toHaveTextContent("寵物 7 / 50")
})

// 規格 companions-screen：Stable——每格有 Lv 小牌
test("shows each pet's level on its stall", async () => {
  await renderStable({ pets: sevenPets })

  const stalls = within(screen.getByRole("list", { name: "柵欄" })).getAllByRole("button")
  expect(stalls.slice(0, 7).map((stall) => within(stall).getByText(/^Lv /).textContent)).toEqual([
    "Lv 3",
    "Lv 4",
    "Lv 5",
    "Lv 6",
    "Lv 7",
    "Lv 8",
    "Lv 9",
  ])
})

// R2 沒有怪物圖：寵物一律用通用剪影
test("PetImageFallsBackToTheSilhouette", async () => {
  await renderStable()

  const image = screen.getByRole("button", { name: /^小風/ }).querySelector("img")!
  expect(image).toHaveAttribute("src", petSilhouette)
  expect(image).toHaveAttribute("data-asset", "monsters/monster-9")
})

// 規格 companions-screen：Feeding a fruit——浮字、扣錢、不說話
test("FeedingFloatsTheEffectAndSaysNothing", async () => {
  const api = await renderStable({ pets: [{ ...rabbit, satiety: 40, intimacy: 88 }] })
  vi.mocked(api.feedPet).mockResolvedValue(
    PetFeedVo.create({
      pets: makePets([
        {
          ...rabbit,
          satiety: 55,
          intimacy: 89,
          nextFeedAt: new Date(now.getTime() + 10_000),
        },
      ]),
      character: makeCharacter({ money: 980 }),
    }),
  )

  openFruits()
  fireEvent.click(fruit("初級活力果實"))
  await flush()

  expect(api.feedPet).toHaveBeenCalledWith(1, "fruit-vigor-small")
  expect(screen.getByTestId("feed-effect").textContent).toBe("♥ +1")
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("980")
  expect(screen.queryByRole("status")).not.toBeInTheDocument()
  expect(fruit("初級活力果實")).toBeDisabled()
})

// 規格 companions-screen：Slow feeding shows the waiting ink dots
test("StablePage_SlowFeedingShowsTheWaitingInkDots", async () => {
  const api = await renderStable({ pets: [{ ...rabbit, satiety: 40, intimacy: 88 }] })
  let answer: (fed: PetFeedVo) => void = () => undefined
  vi.mocked(api.feedPet).mockReturnValue(
    new Promise<PetFeedVo>((resolve) => {
      answer = resolve
    }),
  )

  openFruits()
  fireEvent.click(fruit("初級活力果實"))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(450)
  })
  expect(screen.getByRole("status", { name: "等待中" })).toBeInTheDocument()
  expect(fruit("初級活力果實")).toBeEnabled()

  answer(
    PetFeedVo.create({
      pets: makePets([{ ...rabbit, satiety: 55, intimacy: 89 }]),
      character: makeCharacter({ money: 980 }),
    }),
  )
  await flush()
  expect(screen.queryByTestId("feed-effect")).not.toBeInTheDocument()

  await act(async () => {
    await vi.advanceTimersByTimeAsync(500)
  })
  expect(screen.queryByRole("status", { name: "等待中" })).not.toBeInTheDocument()
  expect(screen.getByTestId("feed-effect").textContent).toBe("♥ +1")
})

// 規格 companions-screen：Feeding at full intimacy——跳一下、不浮字、扣錢
test("FeedingAtFullIntimacyHopsWithoutFloating", async () => {
  const api = await renderStable({ pets: [{ ...rabbit, satiety: 40, intimacy: 100 }] })
  vi.mocked(api.feedPet).mockResolvedValue(
    PetFeedVo.create({
      pets: makePets([{ ...rabbit, satiety: 55, intimacy: 100 }]),
      character: makeCharacter({ money: 980 }),
    }),
  )

  openFruits()
  fireEvent.click(fruit("初級活力果實"))
  await flush()

  expect(screen.getByRole("button", { name: /^小風/ })).toHaveClass("stable-stall--fed")
  expect(screen.queryByTestId("feed-effect")).not.toBeInTheDocument()
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("980")
})

// 規格 companions-screen：Fruits disabled
test("FruitsDisabledWhileCooling", async () => {
  await renderStable({ pets: [{ ...rabbit, nextFeedAt: new Date(now.getTime() + 3000) }] })
  openFruits()

  for (const button of within(screen.getByRole("group", { name: "果實" })).getAllByRole("button"))
    expect(button).toBeDisabled()
})

test("FruitsDisabledWhenPoor", async () => {
  await renderStable({ pets: [{ ...rabbit, satiety: 40 }], money: 30 })

  openFruits()
  expect(fruit("初級活力果實")).toBeEnabled()
  expect(fruit("中級活力果實")).toBeDisabled()
  expect(fruit("中級活力果實")).toHaveAttribute("data-short", "true")
})

// 規格 companions-screen：Feeding from the fruit trough——按「餵果實」換成果實頁、動作列只剩「返回」
test("opens the fruit page and returns", async () => {
  await renderStable({ pets: [withFruit({ ...rabbit, intimacy: 88 }, "physicalDamage", 34)] })

  openFruits()
  const trough = screen.getByRole("group", { name: "果實" })
  expect(
    within(trough)
      .getAllByRole("row")
      .map((row) => row.textContent),
  ).toEqual([
    expect.stringContaining("2050"),
    expect.stringMatching(/^物理傷害\+3\.4%/),
    expect.stringMatching(/^魔法傷害\+0%/),
    expect.stringMatching(/^最大 HP\+0%/),
    expect.stringMatching(/^登場率\+0%/),
  ])
  expect(fruit("初級活力果實")).toHaveAccessibleName(
    "初級活力果實，物理傷害 +0.1%，親密 +1，20 金錢",
  )
  expect(screen.getByRole("region", { name: "寵物" })).toHaveTextContent("♥ 88")
  expect(screen.queryByRole("group", { name: "戰鬥數值" })).not.toBeInTheDocument()
  const actions = screen.getByRole("group", { name: "動作" })
  expect(
    within(actions)
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["返回"])

  fireEvent.click(within(actions).getByRole("button", { name: "返回" }))
  expect(screen.getByRole("group", { name: "戰鬥數值" })).toBeInTheDocument()
  expect(screen.queryByRole("group", { name: "果實" })).not.toBeInTheDocument()
})

// 規格 companions-screen：Feeding a fruit——30 → 32 點、親密 88 → 90，飄兩行，那列變 +3.2%，扣 50
test("floats the bonus and intimacy gained", async () => {
  const before = withFruit({ ...rabbit, satiety: 40, intimacy: 88 }, "physicalDamage", 30)
  const api = await renderStable({ pets: [before] })
  vi.mocked(api.feedPet).mockResolvedValue(
    PetFeedVo.create({
      pets: makePets([withFruit({ ...before, intimacy: 90 }, "physicalDamage", 32)]),
      character: makeCharacter({ money: 950 }),
    }),
  )

  openFruits()
  fireEvent.click(fruit("中級活力果實"))
  await flush()

  expect(api.feedPet).toHaveBeenCalledWith(1, "fruit-vigor-medium")
  const lines = within(screen.getByTestId("feed-effect")).getAllByText(/./)
  expect(lines.map((line) => line.textContent)).toEqual(["物理傷害 +0.2%", "♥ +2"])
  expect(screen.getAllByRole("row")[1]).toHaveTextContent(/^物理傷害\+3\.2%/)
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("950")
  expect(screen.queryByRole("status")).not.toBeInTheDocument()
})

// 規格 companions-screen：Feeding at full intimacy——只飄加成那行
test("leaves out a part that is already full", async () => {
  const before = withFruit({ ...rabbit, satiety: 40, intimacy: 100 }, "healthPoints", 10)
  const api = await renderStable({ pets: [before] })
  vi.mocked(api.feedPet).mockResolvedValue(
    PetFeedVo.create({
      pets: makePets([withFruit(before, "healthPoints", 11)]),
      character: makeCharacter({ money: 980 }),
    }),
  )

  openFruits()
  expect(fruit("初級甜味果實")).toHaveAccessibleName(
    "初級甜味果實，最大 HP +0.1%，親密 已滿，20 金錢",
  )
  fireEvent.click(fruit("初級甜味果實"))
  await flush()

  expect(screen.getByRole("button", { name: /^小風/ })).toHaveClass("stable-stall--fed")
  expect(screen.getByTestId("feed-effect").textContent).toBe("最大 HP +0.1%")
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("980")
})

// 規格 companions-screen：A fruit with nothing left to give is disabled
test("disables a fruit when neither part can rise", async () => {
  await renderStable({
    pets: [
      withFruit(
        withFruit({ ...rabbit, satiety: 40, intimacy: 100 }, "physicalDamage", 100),
        "magicDamage",
        40,
      ),
    ],
  })

  openFruits()
  expect(fruit("初級活力果實")).toBeDisabled()
  expect(fruit("中級活力果實")).toBeDisabled()
  expect(fruit("中級活力果實")).toHaveAccessibleName(
    "中級活力果實，物理傷害 已滿，親密 已滿，50 金錢",
  )
  expect(fruit("初級香氣果實")).toBeEnabled()
  expect(fruit("中級香氣果實")).toBeEnabled()
  expect(within(fruit("初級香氣果實")).getByText("♥+1")).toHaveClass("stable-fruit__love--full")
  expect(within(fruit("初級香氣果實")).getByText("+0.1%")).not.toHaveClass(
    "stable-fruit__bonus--full",
  )
})

// 規格 companions-screen：A full pet is told so when a fruit is pressed——不送、不扣錢、米菈說話
test("a full pet is told so and nothing is sent", async () => {
  const api = await renderStable({ pets: [{ ...rabbit, satiety: 100, intimacy: 60 }] })

  openFruits()
  expect(fruit("初級活力果實")).toBeEnabled()
  fireEvent.click(fruit("初級活力果實"))
  await flush()

  expect(api.feedPet).not.toHaveBeenCalled()
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("1,000")
  expect(say()).toHaveTextContent("小風肚子圓滾滾的，晚點再餵吧。")
  expect(screen.queryByTestId("feed-effect")).not.toBeInTheDocument()
})

// 規格 companions-screen「Feeding from the fruit trough」：伺服器擋下 FULL 時也說帶名字的那句、不標失敗色
test("the server's FULL names the pet", async () => {
  const api = await renderStable({ pets: [{ ...rabbit, satiety: 90 }] })
  vi.mocked(api.feedPet).mockRejectedValue(new ApiError(400, ["FULL"]))

  openFruits()
  fireEvent.click(fruit("初級活力果實"))
  await flush()

  expect(api.feedPet).toHaveBeenCalled()
  expect(say()).toHaveTextContent("小風肚子圓滾滾的，晚點再餵吧。")
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
})

// 規格 companions-screen：Fruits disabled——30 金錢：中級四顆停用、欄頭中級價格標成不夠
test("marks the price when the money is short", async () => {
  await renderStable({ pets: [{ ...rabbit, satiety: 40 }], money: 30 })

  openFruits()
  for (const name of ["中級活力果實", "中級香氣果實", "中級甜味果實", "中級野性果實"])
    expect(fruit(name)).toBeDisabled()
  for (const name of ["初級活力果實", "初級香氣果實", "初級甜味果實", "初級野性果實"])
    expect(fruit(name)).toBeEnabled()
  const prices = screen.getAllByTestId("fruit-price")
  expect(prices.map((price) => [price.textContent, price.dataset.short])).toEqual([
    ["20", "false"],
    ["50", "true"],
  ])
})

// 規格 companions-screen：Keepers speak——錢不夠時重讀角色
test("NotEnoughMoneyReloadsTheCharacter", async () => {
  const api = await renderStable({ pets: [{ ...rabbit, satiety: 40 }] })
  vi.mocked(api.feedPet).mockRejectedValue(new ApiError(400, ["NOT_ENOUGH_MONEY"]))
  vi.mocked(api.getMyCharacter).mockResolvedValue(makeCharacter({ money: 15 }))

  openFruits()
  fireEvent.click(fruit("初級活力果實"))
  await flush()

  expect(failedSay()).toHaveTextContent("哎呀，這顆果實的錢好像不太夠。")
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("15")
})

// 規格 companions-screen：lines 表的攜帶與放回
test("CarryAndStoreAreSpoken", async () => {
  const api = await renderStable()
  vi.mocked(api.storePet).mockResolvedValue(makePets([{ ...rabbit, carried: false }, panther]))

  fireEvent.click(screen.getByRole("button", { name: "放回獸欄" }))
  await flush()

  expect(api.storePet).toHaveBeenCalledWith(1)
  expect(say()).toHaveTextContent("小風回欄裡休息囉。")
  vi.mocked(api.carryPet).mockResolvedValue(makePets([rabbit, panther]))
  fireEvent.click(screen.getByRole("button", { name: "攜帶" }))
  await flush()
  expect(say()).toHaveTextContent("小風會跟著你出門囉！")
})

// 規格 companions-screen：Pet actions——改名字數 n / 12
test("RenameCountsCharacters", async () => {
  const api = await renderStable()
  vi.mocked(api.renamePet).mockResolvedValue(makePets([{ ...rabbit, name: "風丸" }, panther]))

  fireEvent.click(screen.getByRole("button", { name: "改名" }))
  const input = screen.getByRole("textbox", { name: "寵物名字" })
  fireEvent.change(input, { target: { value: "  " } })
  expect(screen.getByText("0 / 12")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "確定" })).toBeDisabled()

  fireEvent.change(input, { target: { value: " 風丸 " } })
  expect(screen.getByText("2 / 12")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "確定" }))
  await flush()

  expect(api.renamePet).toHaveBeenCalledWith(1, "風丸")
  expect(say()).toHaveTextContent("「風丸」，牠很喜歡喔！")
})

// 規格 companions-screen：Releasing needs confirmation
test("ReleaseNeedsConfirmation", async () => {
  const api = await renderStable()
  vi.mocked(api.releasePet).mockResolvedValue(makePets([panther]))

  fireEvent.click(screen.getByRole("button", { name: "放生" }))
  expect(api.releasePet).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole("button", { name: "取消" }))
  expect(screen.queryByRole("button", { name: "確定放生" })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole("button", { name: "放生" }))
  fireEvent.click(screen.getByRole("button", { name: "確定放生" }))
  await flush()

  expect(api.releasePet).toHaveBeenCalledWith(1)
  expect(say()).toHaveTextContent("小風回到野外去了，要保重喔。")
  expect(within(screen.getByRole("region", { name: "寵物" })).getByText("夜影")).toBeInTheDocument()
})

// 規格 companions-screen：Stable load failure——共用的讀取失敗彈窗（關閉），背後只有空柵欄，米菈不說話
test("a failed load shows the load failure popup and 關閉 returns to the entrance", async () => {
  const api = createCompanionsApi()
  vi.mocked(api.getPets).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  const onBack = vi.fn()
  await renderStable({ api, onBack })

  const popup = screen.getByRole("alertdialog", { name: "讀取失敗" })
  expect(
    within(popup)
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["關閉", "再試一次"])
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  expect(screen.queryByText("咦，獸欄的名簿一下子找不到了……")).not.toBeInTheDocument()
  expect(screen.queryByRole("group", { name: "果實" })).not.toBeInTheDocument()
  const stalls = within(screen.getByRole("list", { name: "柵欄" })).getAllByRole("button")
  expect(stalls.every((stall) => stall.getAttribute("aria-label") === "空的柵欄")).toBe(true)

  fireEvent.click(within(popup).getByRole("button", { name: "關閉" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("retry on the stable load failure popup shows the pets", async () => {
  const api = createCompanionsApi()
  vi.mocked(api.getPets).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  await renderStable({ api })

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })
  await flush()

  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(screen.getByRole("group", { name: "能力" })).toBeInTheDocument()
})

// 放生送出後改點了別隻：回應回來時停在剛點的那隻，不跳回第一隻
test("ReleaseKeepsTheSelectionMadeWhileWaiting", async () => {
  const snow = makePet({
    id: 3,
    monsterId: "monster-30",
    species: "雪狐",
    name: "雪球",
    nextFeedAt: ready,
  })
  const api = await renderStable({ pets: [rabbit, panther, snow] })
  let finish: () => void = () => {}
  vi.mocked(api.releasePet).mockReturnValue(
    new Promise((resolve) => {
      finish = () => resolve(makePets([rabbit, snow]))
    }),
  )

  fireEvent.click(screen.getByRole("button", { name: /^夜影/ }))
  fireEvent.click(screen.getByRole("button", { name: "放生" }))
  fireEvent.click(screen.getByRole("button", { name: "確定放生" }))
  fireEvent.click(screen.getByRole("button", { name: /^雪球/ }))
  finish()
  await flush()

  expect(within(screen.getByRole("region", { name: "寵物" })).getByText("雪球")).toBeInTheDocument()
})

// 等待時按鈕維持原樣、點擊由等待層擋住；鍵盤按到別的按鈕也不換畫面
test("StablePage_WaitingIgnoresOtherButtons", async () => {
  const api = await renderStable()
  vi.mocked(api.carryPet).mockReturnValue(new Promise(() => undefined))
  vi.mocked(api.storePet).mockReturnValue(new Promise(() => undefined))

  fireEvent.click(screen.getByRole("button", { name: /^(攜帶|放回獸欄)$/ }))
  fireEvent.click(screen.getByRole("button", { name: "放生" }))
  fireEvent.click(screen.getByRole("button", { name: "改名" }))

  expect(screen.queryByRole("button", { name: "確定放生" })).not.toBeInTheDocument()
  expect(screen.queryByRole("textbox", { name: "寵物名字" })).not.toBeInTheDocument()
})

const eater = makePet({
  id: 1,
  monsterId: "monster-9",
  species: "飛兔",
  name: "小風",
  level: 12,
  experience: 340,
  experienceToNextLevel: 1200,
  nextFeedAt: ready,
})
const toad = makePet({ id: 2, name: "毒蟾", species: "毒蟾蜍", level: 8, absorbWorth: 1600 })
const stone = makePet({ id: 3, name: "小石", species: "岩怪", level: 15, absorbWorth: 6000 })
const led = makePet({ id: 4, name: "阿黑", species: "狂暴獅", carried: true, absorbWorth: 900 })
const feedAPet = () => fireEvent.click(screen.getByRole("button", { name: "餵寵物" }))
const candidates = () => within(screen.getByRole("list", { name: "候選" })).getAllByRole("button")

// 規格 companions-screen：Feeding a pet to the selected pet——吃的那隻在上，其他照柵欄順序，不列自己、不寫稀有度
test("lists the other pets with their worth and leaves out the selected pet", async () => {
  await renderStable({ pets: [eater, toad, stone, led] })

  feedAPet()
  const details = screen.getByRole("region", { name: "寵物" })
  expect(details).toHaveTextContent("340 / 1,200")
  expect(candidates().map((candidate) => candidate.textContent)).toEqual([
    "毒蟾Lv 8 毒蟾蜍經驗+1,600",
    "小石Lv 15 岩怪經驗+6,000",
    "阿黑Lv 1 狂暴獅攜帶",
  ])
  const actions = screen.getByRole("group", { name: "動作" })
  expect(
    within(actions)
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["取消"])

  fireEvent.click(within(actions).getByRole("button", { name: "取消" }))
  expect(screen.queryByRole("list", { name: "候選" })).not.toBeInTheDocument()
  expect(screen.getByRole("group", { name: "戰鬥數值" })).toBeInTheDocument()
})

// 規格 companions-screen：The carried pet cannot be chosen
test("disables the carried pet as a candidate", async () => {
  await renderStable({ pets: [eater, toad, led] })

  feedAPet()
  const carried = candidates()[1]!
  expect(carried).toBeDisabled()
  expect(carried).toHaveTextContent("攜帶")
  expect(carried).not.toHaveTextContent("經驗")
  expect(candidates()[0]).toBeEnabled()
})

// 規格 companions-screen：Nothing to feed——Lv 150、只有一隻、另一隻是攜帶中的
test.each([
  ["Lv 150", [{ ...eater, level: 150, experience: 0, experienceToNextLevel: 0 }, toad]],
  ["只有一隻", [eater]],
  ["另一隻攜帶中", [eater, led]],
])("disables feeding a pet when nothing can be fed（%s）", async (_, pets) => {
  await renderStable({ pets })

  expect(screen.getByRole("button", { name: "餵寵物" })).toBeDisabled()
})

// 規格 companions-screen：Preview before confirming——Lv 1、0 吃 Lv 5（值 1,000）
test("previews the level after feeding and sends nothing before confirming", async () => {
  const api = await renderStable({
    pets: [
      { ...eater, level: 1, experience: 0, experienceToNextLevel: 100 },
      { ...toad, level: 5, absorbWorth: 1000 },
    ],
  })

  feedAPet()
  fireEvent.click(candidates()[0]!)
  const confirm = screen.getByRole("dialog", { name: "餵寵物" })
  expect(confirm).toHaveTextContent("經驗+1,000")
  expect(confirm).toHaveTextContent("Lv 1→Lv 5")
  expect(confirm).toHaveTextContent("0 / 500")
  expect(api.absorbPets).not.toHaveBeenCalled()

  fireEvent.click(within(confirm).getByRole("button", { name: "取消" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })
  expect(screen.queryByRole("dialog", { name: "餵寵物" })).not.toBeInTheDocument()
  expect(api.absorbPets).not.toHaveBeenCalled()
})

// 規格 companions-screen：After feeding——那隻消失、後面往前補、飄字、米菈說話
test.each([
  [
    "升級",
    1600,
    { level: 13, experience: 740, experienceToNextLevel: 1300 },
    "Lv 13",
    "小風升到 Lv 13 了！看牠多有精神。",
  ],
  [
    "沒升級",
    500,
    { level: 12, experience: 840, experienceToNextLevel: 1200 },
    "經驗 +500",
    "小風又長大了一點。",
  ],
] as const)(
  "removes the fed pet after confirming（%s）",
  async (_, worth, grown, floated, line) => {
    const api = await renderStable({ pets: [eater, { ...toad, absorbWorth: worth }, stone, led] })
    vi.mocked(api.absorbPets).mockResolvedValue(makePets([{ ...eater, ...grown }, stone, led]))

    feedAPet()
    fireEvent.click(candidates()[0]!)
    fireEvent.click(screen.getByRole("button", { name: "確定餵食" }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })

    expect(api.absorbPets).toHaveBeenCalledWith(1, [2])
    expect(screen.queryByRole("dialog", { name: "餵寵物" })).not.toBeInTheDocument()
    const stalls = within(screen.getByRole("list", { name: "柵欄" })).getAllByRole("button")
    expect(stalls.slice(0, 4).map((stall) => stall.getAttribute("aria-label"))).toEqual([
      expect.stringMatching(/^小風/),
      expect.stringMatching(/^小石/),
      expect.stringMatching(/^阿黑/),
      "空的柵欄",
    ])
    expect(screen.getByTestId("feed-effect").textContent).toBe(floated)
    expect(say()).toHaveTextContent(line)
    expect(screen.getByRole("group", { name: "戰鬥數值" })).toBeInTheDocument()
  },
)

// 規格 device-back-key「An in-place confirmation」，與同一頁其他退得回來的地方
test.each([
  { open: "放生", opened: () => screen.queryByRole("button", { name: "確定放生" }) },
  { open: "改名", opened: () => screen.queryByRole("textbox", { name: "寵物名字" }) },
  { open: "餵果實", opened: () => screen.queryByRole("group", { name: "果實" }) },
])("StablePage_DeviceBack_ReturnsToThePet（$open）", async ({ open, opened }) => {
  const onBack = vi.fn()
  const api = await renderStable({ onBack })
  fireEvent.click(screen.getByRole("button", { name: open }))
  expect(opened()).toBeInTheDocument()

  pressBack()

  expect(opened()).not.toBeInTheDocument()
  expect(screen.getByRole("group", { name: "戰鬥數值" })).toBeInTheDocument()
  expect(api.releasePet).not.toHaveBeenCalled()
  expect(onBack).not.toHaveBeenCalled()

  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("StablePage_DeviceBackAtFeedingAPet_ClosesThePopupThenTheList", async () => {
  await renderStable({
    pets: [
      { ...eater, level: 1, experience: 0, experienceToNextLevel: 100 },
      { ...toad, level: 5, absorbWorth: 1000 },
    ],
  })
  feedAPet()
  fireEvent.click(candidates()[0]!)

  pressBack()
  // 淡出中再按沒有反應
  expect(pressBack()).toBe("blocked")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })
  expect(screen.queryByRole("dialog", { name: "餵寵物" })).not.toBeInTheDocument()
  expect(candidates().length).toBeGreaterThan(0)

  pressBack()
  expect(screen.getByRole("group", { name: "戰鬥數值" })).toBeInTheDocument()
})
