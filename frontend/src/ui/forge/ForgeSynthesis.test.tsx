import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { RecipeVo, SynthesisVo } from "../../game/forge"
import type { InventoryVo, ItemCategory } from "../../game/inventory"
import { makeCharacter, makeItem, noSources, plainResult } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { ForgeScreen, type ForgeScreenApi, type LedgerBookFactory } from "./ForgeScreen"
import { createForgeApi, forgeInventoryWith, smithy } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const flush = (milliseconds = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

const noAnimation: LedgerBookFactory = async () => null
const settle = () => flush(5000)

const recipe = (
  id: string,
  resultName: string,
  resultCategory: ItemCategory,
  overrides: Partial<Parameters<typeof RecipeVo.create>[0]> = {},
) =>
  RecipeVo.create({
    id,
    resultItemId: `item-${id}`,
    resultName,
    resultCategory,
    resultQuantity: 1,
    materials: [{ itemId: "item-501", name: "鐵礦", quantity: 3, sources: noSources }],
    result: plainResult,
    successRate: 60,
    costPerAttempt: 1000,
    requiredMission: null,
    ...overrides,
  })

const ironBlade = recipe("1", "鐵刃", "Weapon")
const jadeBlade = recipe("2", "玉鋼刀", "Weapon", {
  requiredMission: { id: "mission-9", title: "玉鋼之力", completed: false },
})
const fireStones = recipe("3", "火焰魔石", "Stone", {
  resultQuantity: 2,
  materials: [
    { itemId: "item-501", name: "鐵礦", quantity: 1, sources: noSources },
    { itemId: "item-502", name: "火焰結晶", quantity: 1, sources: noSources },
  ],
})
const ironHelm = recipe("4", "鐵盔", "Head")
const ironGloves = recipe("5", "鐵手套", "Hand")
const ironMail = recipe("6", "鐵甲", "Body")
const ironBoots = recipe("7", "鐵靴", "Foot")
const recipes = [ironBlade, jadeBlade, fireStones, ironHelm, ironGloves, ironMail, ironBoots]

const ore = (quantity: number) =>
  makeItem({
    inventoryId: 50,
    itemId: "item-501",
    name: "鐵礦",
    category: "Material",
    quantity,
    refineMax: 0,
  })
const blade = makeItem({ inventoryId: 51, itemId: "item-1", name: "鐵刃" })
const withOre = (quantity: number, others: Parameters<typeof forgeInventoryWith>[0]["bag"] = []) =>
  forgeInventoryWith({ bag: quantity > 0 ? [ore(quantity), ...others] : others })

const renderSynthesis = async ({
  character = smithy,
  inventory = withOre(9),
  overrides = {},
}: {
  character?: CharacterVo
  inventory?: InventoryVo
  overrides?: Partial<ForgeScreenApi>
} = {}) => {
  const api = createForgeApi({
    getMyCharacter: vi.fn().mockResolvedValue(character),
    getInventory: vi.fn().mockResolvedValue(inventory),
    getRecipes: vi.fn().mockResolvedValue(recipes),
    ...overrides,
  })
  const onCharacterChange = vi.fn()
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <ForgeScreen
        api={api}
        character={character}
        onCharacterChange={onCharacterChange}
        onBack={vi.fn()}
        onOpenSource={vi.fn()}
        createLedgerBook={noAnimation}
      />
    </StageContext>,
  )
  await flush()
  // 合成在右邊：點一下換到中間，再點一下翻開
  fireEvent.click(screen.getByRole("button", { name: "合成" }))
  fireEvent.click(screen.getByRole("button", { name: "合成" }))
  return { api, onCharacterChange }
}

const bookmark = (name: string) =>
  fireEvent.click(within(screen.getByRole("tablist", { name: "分類" })).getByRole("tab", { name }))
const rowNames = () =>
  within(screen.getByRole("list", { name: "配方" }))
    .getAllByRole("button")
    .map((row) => row.getAttribute("aria-label"))
const card = () => screen.getByRole("group", { name: "配方卡" })
const inCard = (name: string) => within(card()).getByRole("button", { name })
const result = () => screen.getByRole("dialog")
const rowValue = (label: string) =>
  within(result()).getByText(label).nextElementSibling?.textContent ?? null
const openBlade = () => {
  bookmark("武器")
  fireEvent.click(screen.getByRole("button", { name: "鐵刃，成功率 60%" }))
}

// 規格「Recipe pages」：六個文字書籤，第一頁是魔石；「防具」收頭、身、手、腳
test("RecipeLedger_SixBookmarksAndArmourGroupsFourCategories", async () => {
  await renderSynthesis()

  expect(
    within(screen.getByRole("tablist", { name: "分類" }))
      .getAllByRole("tab")
      .map((tab) => tab.getAttribute("aria-label")),
  ).toEqual(["魔石", "武器", "防具", "飾品", "其他", "精鍊石"])
  expect(rowNames()).toEqual(["火焰魔石，成功率 60%"])

  bookmark("防具")

  expect(rowNames()).toEqual([
    "鐵盔，成功率 60%",
    "鐵手套，成功率 60%",
    "鐵甲，成功率 60%",
    "鐵靴，成功率 60%",
  ])
})

// 規格「Forge scroll hints」：配方放不下時只有下緣的提示
test("RecipeLedger_ListShowsOnlyTheBottomHintAtFirst", async () => {
  await renderSynthesis()
  const list = screen.getByRole("list", { name: "配方" })

  for (const [key, value] of Object.entries({ scrollTop: 0, clientHeight: 300, scrollHeight: 600 }))
    Object.defineProperty(list, key, { configurable: true, value })
  fireEvent.scroll(list)

  expect(screen.queryByTestId("ledger-up")).not.toBeInTheDocument()
  expect(screen.getByTestId("ledger-down")).toBeInTheDocument()
})

// 配方列：成品數量、材料「名稱 持有/需要」、成功率、可做次數（錢 52,300、鐵礦 9 → 3 次）
test("RecipeRow_ShowsMaterialsRateAndMakeCount", async () => {
  await renderSynthesis()

  const stones = screen.getByRole("button", { name: "火焰魔石，成功率 60%" })
  expect(stones).toHaveTextContent("×2")
  expect(stones).toHaveTextContent("鐵礦 9/1")
  expect(stones).toHaveTextContent("火焰結晶 0/1")
  expect(stones).toHaveTextContent("材料不足")

  bookmark("武器")
  const row = screen.getByRole("button", { name: "鐵刃，成功率 60%" })
  expect(row).toHaveTextContent("鐵礦 9/3")
  expect(row).toHaveTextContent("60%")
  expect(row).toHaveTextContent("可做 3")
})

// 規格「Locked recipe shows its mission」
test("RecipeRow_LockedRecipeShowsItsMission", async () => {
  await renderSynthesis()

  bookmark("武器")

  const row = screen.getByRole("button", { name: "玉鋼刀，成功率 60%，需完成「玉鋼之力」" })
  expect(row).toHaveTextContent("需完成「玉鋼之力」")
  expect(row).not.toHaveTextContent("可做")
})

// 規格「Count is limited by money and materials」：錢 2,500、鐵礦 9（每次 3）→ 最多 2
test("RecipeCard_CountIsLimitedByMoneyAndMaterials", async () => {
  await renderSynthesis({ character: makeCharacter({ money: 2_500 }) })
  openBlade()

  expect(card()).toHaveTextContent("成功率 60%")
  expect(within(card()).getByText("9/3")).toBeInTheDocument()
  expect(within(card()).getByLabelText("次數")).toHaveTextContent("1")
  expect(inCard("減少")).toBeDisabled()

  fireEvent.click(inCard("最多"))

  expect(within(card()).getByLabelText("次數")).toHaveTextContent("2")
  expect(within(card()).getByText("9/6")).toBeInTheDocument()
  expect(within(card()).getByLabelText("花費")).toHaveTextContent("0～2,000")
  expect(inCard("增加")).toBeDisabled()
  expect(inCard("最多")).toBeDisabled()
  expect(inCard("合成")).toBeEnabled()
})

// 做不了（材料不夠）：印章停用
test("RecipeCard_NothingToMakeDisablesTheSeal", async () => {
  await renderSynthesis({ inventory: withOre(2) })
  openBlade()

  expect(inCard("合成")).toBeDisabled()
  expect(inCard("增加")).toBeDisabled()
})

// 規格「Recipe card」：鎖定的配方印章停用，上面紅字寫任務
test("RecipeCard_LockedRecipeDisablesTheSeal", async () => {
  await renderSynthesis()
  bookmark("武器")

  fireEvent.click(screen.getByRole("button", { name: "玉鋼刀，成功率 60%，需完成「玉鋼之力」" }))

  expect(card()).toHaveTextContent("需完成「玉鋼之力」")
  expect(inCard("合成")).toBeDisabled()
})

const synthesized = (successes: number, attempts: number, oreLeft: number) =>
  SynthesisVo.create({
    successes,
    attempts,
    cost: successes * 1000,
    inventory: withOre(oreLeft, successes > 0 ? [{ ...blade, quantity: successes }] : []),
  })

// 送出次數；結果彈窗有圓點、成功／失敗數、得到、用掉、花費；之後重讀角色、金錢更新並交回
test("Synthesize_SendsTheCountAndRefreshesTheMoney", async () => {
  const afterwards = makeCharacter({ name: "收尾者", money: 51_300 })
  const synthesize = vi.fn().mockResolvedValue(synthesized(1, 2, 3))
  const getMyCharacter = vi.fn().mockResolvedValueOnce(smithy).mockResolvedValue(afterwards)
  const { onCharacterChange } = await renderSynthesis({
    overrides: { synthesize, getMyCharacter },
  })
  openBlade()
  fireEvent.click(inCard("增加"))

  fireEvent.click(inCard("合成"))
  await settle()

  expect(synthesize).toHaveBeenCalledWith(ironBlade.id, 2)
  expect(result()).toHaveAccessibleName("合成結果")
  expect(within(result()).getAllByTestId("result-dot")).toHaveLength(2)
  expect(result()).toHaveTextContent("成功 1 失敗 1")
  expect(result()).toHaveTextContent("鐵刃×1")
  expect(rowValue("用掉")).toBe("鐵礦 ×6")
  expect(rowValue("花費")).toBe("1,000")
  // 櫃檯與書頁標頭的金錢都換新
  for (const money of screen.getAllByLabelText("持有金錢"))
    expect(money).toHaveTextContent("51,300")
  expect(onCharacterChange).toHaveBeenLastCalledWith(afterwards)
})

// 規格 action-feedback「Money is reloaded after NOT_ENOUGH_MONEY」：拒絕後金錢換成重讀的值
test("ForgeSynthesis_NotEnoughMoneyReloadsTheMoney", async () => {
  const spentElsewhere = makeCharacter({ name: "收尾者", money: 800 })
  const getMyCharacter = vi.fn().mockResolvedValueOnce(smithy).mockResolvedValue(spentElsewhere)
  const synthesize = vi.fn().mockRejectedValue(new ApiError(400, ["NOT_ENOUGH_MONEY"]))
  const { onCharacterChange } = await renderSynthesis({
    overrides: { synthesize, getMyCharacter },
  })
  openBlade()

  fireEvent.click(inCard("合成"))
  await settle()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("金錢不足")
  for (const money of screen.getAllByLabelText("持有金錢")) expect(money).toHaveTextContent("800")
  expect(onCharacterChange).toHaveBeenLastCalledWith(spentElsewhere)
})

test("Synthesize_AllFailedSaysSo", async () => {
  await renderSynthesis({
    overrides: { synthesize: vi.fn().mockResolvedValue(synthesized(0, 1, 6)) },
  })
  openBlade()

  fireEvent.click(inCard("合成"))
  await settle()

  expect(result()).toHaveAccessibleName("合成失敗")
  expect(within(result()).getByText("敗")).toBeInTheDocument()
})

// 規格「Do it again」：「再合成」照卡上的次數再送；卡片照新背包更新
test("Synthesize_AgainSendsTheCountOnTheCard", async () => {
  const synthesize = vi
    .fn()
    .mockResolvedValueOnce(synthesized(2, 2, 3))
    .mockResolvedValueOnce(synthesized(1, 1, 0))
  await renderSynthesis({ overrides: { synthesize } })
  openBlade()
  fireEvent.click(inCard("增加"))
  fireEvent.click(inCard("合成"))
  await settle()

  expect(result()).toHaveTextContent("下一次 1 次・花費 0～1,000")
  fireEvent.click(within(result()).getByRole("button", { name: "再合成" }))
  await settle()

  expect(synthesize).toHaveBeenNthCalledWith(2, ironBlade.id, 1)
  expect(result()).toHaveTextContent("材料不夠了")
  expect(within(result()).getByRole("button", { name: "再合成" })).toBeDisabled()
})

// 規格「Waiting and failures」：BAG_FULL 寫成品的分類
test("Synthesize_BagFullNamesTheResultCategory", async () => {
  await renderSynthesis({
    overrides: { synthesize: vi.fn().mockRejectedValue(new ApiError(400, ["BAG_FULL"])) },
  })
  openBlade()

  fireEvent.click(inCard("合成"))
  await settle()

  expect(screen.getByRole("alertdialog")).toHaveTextContent("哎呀，武器的格子已經滿了……")
  expect(card()).toBeInTheDocument()
})
