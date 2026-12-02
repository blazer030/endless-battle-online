import { act, cleanup, render, screen, within } from "@testing-library/react"
import { user } from "../test/user"
import { expect, test, vi } from "vitest"
import { ApiError } from "../api/client"
import type { RecipeVo } from "../game/forge"
import type { InventoryVo } from "../game/inventory"
import type { CharacterVo } from "../game/character"
import { emptyBonus, makeCharacter, makeInventory, makeItem, makeShopItem } from "../test/fixtures"
import { PanelRefreshMilliseconds } from "../motion/timings"
import { ShopAndForgeScreen, type ShopAndForgeApi } from "./ShopAndForgeScreen"

const sword = makeItem({ inventoryId: 1, name: "測試劍" })
const heavySword = makeItem({
  inventoryId: 2,
  name: "巨劍",
  requires: { strength: 30, intelligence: 0, agility: 0, charisma: 0 },
})
const potion = makeItem({
  inventoryId: 3,
  itemId: "small-potion",
  category: "Consumable",
  consumable: "Supply",
  name: "小藥水",
  quantity: 30,
  supplyHealthPoints: 50,
  supplyManaPoints: 25,
  price: 25,
  refineMax: 0,
})
const strengthPotion = makeItem({
  inventoryId: 4,
  itemId: "strength-potion",
  category: "Consumable",
  consumable: "StatPotion",
  name: "力量藥水",
  quantity: 2,
})
const inventory: InventoryVo = makeInventory([sword, heavySword, potion, strengthPotion], {
  equipment: [
    {
      slot: "Weapon",
      quantity: 1,
      item: makeItem({
        inventoryId: 9,
        name: "精鋼劍",
        refineLevel: 2,
        holes: 2,
        sockets: [
          { hole: 1, stoneId: "ruby", stoneName: "紅寶石", rolled: makeItem().refineBonus },
        ],
      }),
    },
  ],
})

const createFakeApi = (overrides: Partial<ShopAndForgeApi> = {}): ShopAndForgeApi => ({
  getInventory: vi.fn().mockResolvedValue(inventory),
  getShop: vi.fn().mockImplementation((category: string) =>
    Promise.resolve(
      category === "Consumable"
        ? [
            makeShopItem({
              id: "small-potion",
              name: "小藥水",
              category: "Consumable",
              price: 20,
            }),
          ]
        : [makeShopItem({ id: "wooden-sword", name: "木劍", price: 200 })],
    ),
  ),
  buy: vi.fn().mockResolvedValue(inventory),
  getMyCharacter: vi.fn().mockResolvedValue(makeCharacter({ money: 10 })),
  refine: vi.fn().mockResolvedValue({ success: true, inventory }),
  socket: vi.fn().mockResolvedValue({ success: true, inventory }),
  unsocket: vi.fn().mockResolvedValue({ success: true, recovered: true, inventory }),
  drill: vi.fn().mockResolvedValue({ success: false, inventory }),
  mergeStones: vi.fn().mockResolvedValue({ success: true, inventory }),
  mergeCrossStones: vi.fn().mockResolvedValue({ success: true, inventory }),
  getRecipes: vi.fn().mockResolvedValue([]),
  synthesize: vi.fn().mockResolvedValue({ successes: 0, attempts: 1, cost: 0, inventory }),
  ...overrides,
})

const renderScreen = (
  api: ShopAndForgeApi = createFakeApi(),
  character: CharacterVo = makeCharacter({ money: 1000 }),
) => {
  const onCharacterChanged = vi.fn()
  render(
    <ShopAndForgeScreen api={api} character={character} onCharacterChanged={onCharacterChanged} />,
  )
  return { api, onCharacterChanged }
}

const openSubPage = async (name: string) => {
  await user.click(await screen.findByRole("tab", { name }))
}

// 規格 town-screen：Bag tab has no inn sub-page、Bag tab has no honour sub-page——旅館、勳章所改從城鎮進
test("ShopAndForgeScreen_SubPagesDoNotIncludeTheInnOrHonour", async () => {
  renderScreen()

  const tabs = within(await screen.findByRole("tablist", { name: "背包分頁" })).getAllByRole("tab")
  expect(tabs.map((tab) => tab.textContent)).toEqual(["商店", "鍛造"])
  expect(screen.getByRole("tab", { name: "商店" })).toHaveAttribute("aria-selected", "true")
  expect(await screen.findByText("木劍 200 金錢")).toBeInTheDocument()

  await openSubPage("鍛造")
  const forgeTabs = within(screen.getByRole("tablist", { name: "鍛造項目" })).getAllByRole("tab")
  expect(forgeTabs.map((tab) => tab.textContent)).toEqual(["精鍊", "鑲嵌", "合成"])
})

test("ShopAndForgeScreen_ShopLeavesOutMedalsAndKeys", async () => {
  renderScreen()
  await openSubPage("商店")

  expect(await screen.findByText("木劍 200 金錢")).toBeInTheDocument()
  const shopTabs = within(screen.getByRole("tablist", { name: "商店分類" }))
  expect(shopTabs.queryByRole("tab", { name: "勳章" })).not.toBeInTheDocument()
  expect(shopTabs.queryByRole("tab", { name: "鑰匙" })).not.toBeInTheDocument()
})

// 規格 bag-expansion：倉庫與銀行拿掉後只剩四個子頁
// 規格 town-screen：Bag tab keeps only the shop and the forge——背包、裝備改到新背包頁
test("ShopAndForgeScreen_OffersOnlyShopAndForge", async () => {
  renderScreen()

  const tabs = within(await screen.findByRole("tablist", { name: "背包分頁" })).getAllByRole("tab")
  expect(tabs.map((tab) => tab.textContent)).toEqual(["商店", "鍛造"])
})

// 買完換成回應的背包，鍛造頁不重新讀取就看得到
test("ShopAndForgeScreen_ReplacesInventoryWithMutationResponse", async () => {
  const afterPurchase = makeInventory([
    ...inventory.bag.flatMap((category) => category.items),
    makeItem({ inventoryId: 70, name: "新買的劍" }),
  ])
  const api = createFakeApi({ buy: vi.fn().mockResolvedValue(afterPurchase) })
  renderScreen(api)

  const line = (await screen.findByText("木劍 200 金錢")).closest("li")
  if (line === null) throw new Error("找不到商品列")
  await user.click(within(line).getByRole("button", { name: "購買" }))
  await openSubPage("鍛造")

  expect(await screen.findByText(/新買的劍/)).toBeInTheDocument()
  expect(api.getInventory).toHaveBeenCalledTimes(1)
})

test("ShopAndForgeScreen_BuySendsItemIdAndQuantity", async () => {
  const { api, onCharacterChanged } = renderScreen()
  await openSubPage("商店")

  expect(await screen.findByText("木劍 200 金錢")).toBeInTheDocument()
  expect(api.getShop).toHaveBeenLastCalledWith("Weapon", 1)

  await user.click(screen.getByRole("tab", { name: "道具" }))
  const line = (await screen.findByText("小藥水 20 金錢")).closest("li")
  if (line === null) throw new Error("找不到商品列")
  expect(api.getShop).toHaveBeenLastCalledWith("Consumable", 1)
  await user.click(within(line).getByRole("button", { name: "增加數量" }))
  await user.click(within(line).getByRole("button", { name: "增加數量" }))
  expect(within(line).getByText("3")).toBeInTheDocument()
  await user.click(within(line).getByRole("button", { name: "購買" }))

  expect(api.buy).toHaveBeenCalledWith("small-potion", 3)
  expect(onCharacterChanged).toHaveBeenCalled()

  await user.click(screen.getByRole("tab", { name: "Lv 2" }))
  expect(api.getShop).toHaveBeenLastCalledWith("Consumable", 2)
})

test("ShopAndForgeScreen_ShopLimitsEquipmentToOneAndDisablesWhenMoneyShort", async () => {
  renderScreen(createFakeApi(), makeCharacter({ money: 100 }))
  await openSubPage("商店")

  const line = (await screen.findByText("木劍 200 金錢")).closest("li")
  if (line === null) throw new Error("找不到商品列")
  expect(within(line).getByRole("button", { name: "增加數量" })).toBeDisabled()
  expect(within(line).getByRole("button", { name: "購買" })).toBeDisabled()
  expect(within(line).getByText("力量 ≥ 10")).toBeInTheDocument()
})

test("ShopAndForgeScreen_ShowsMappedErrorFromApiErrorReasons", async () => {
  const api = createFakeApi({ buy: vi.fn().mockRejectedValue(new ApiError(400, ["BAG_FULL"])) })
  renderScreen(api)

  const line = (await screen.findByText("木劍 200 金錢")).closest("li")
  if (line === null) throw new Error("找不到商品列")
  await user.click(within(line).getByRole("button", { name: "購買" }))

  expect(await screen.findByRole("alert")).toHaveTextContent("背包已滿")
})

// spec game-api-contract：Unknown code in the front end
test("ShopAndForgeScreen_UnknownCodeShowsGenericText", async () => {
  const api = createFakeApi({
    buy: vi.fn().mockRejectedValue(new ApiError(400, ["SOMETHING_NEW"])),
  })
  renderScreen(api)

  const line = (await screen.findByText("木劍 200 金錢")).closest("li")
  if (line === null) throw new Error("找不到商品列")
  await user.click(within(line).getByRole("button", { name: "購買" }))

  expect(await screen.findByRole("alert")).toHaveTextContent("發生錯誤，請稍後再試")
})

test("ShopAndForgeScreen_ShowsRetry_WhenInventoryFailsToLoad", async () => {
  const api = createFakeApi({
    getInventory: vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(inventory),
  })
  renderScreen(api)

  await user.click(await screen.findByRole("button", { name: "重試" }))

  expect(await screen.findByText("木劍 200 金錢")).toBeInTheDocument()
})

const refineStone = (inventoryId: number, level: number, quantity = 1) =>
  makeItem({
    inventoryId,
    itemId: `iron-refine-stone-lv${level}`,
    refineStoneLevel: level,
    name: `鋼鐵精鍊石 Lv${level}`,
    category: "RefineStone",
    quantity,
  })
const bagItem = (
  inventoryId: number,
  itemId: string,
  name: string,
  category: "Stone" | "Material",
  quantity = 1,
) => makeItem({ inventoryId, itemId, name, category, quantity })
const wornSword = makeItem({
  inventoryId: 9,
  name: "精鋼劍",
  refineLevel: 2,
  holes: 2,
  sockets: [{ hole: 1, stoneId: "attack-stone", stoneName: "攻擊魔石", rolled: emptyBonus }],
})
const forgeItems = [
  sword,
  refineStone(30, 3),
  refineStone(31, 2, 3),
  bagItem(40, "attack-stone", "攻擊魔石", "Stone"),
  bagItem(41, "guard-stone", "守護魔石", "Stone"),
  bagItem(50, "safe-refine-stone", "安全精鍊石", "Material"),
  bagItem(51, "item-1378", "拆石器", "Material"),
  bagItem(52, "item-3361", "鑽孔器", "Material"),
  bagItem(60, "iron-ore", "鐵礦石", "Material", 7),
  bagItem(61, "magic-dust", "魔法粉塵", "Material", 5),
]
const forgeInventory = makeInventory(forgeItems, {
  equipment: [{ slot: "Weapon", quantity: 1, item: wornSword }],
})
const ingot: RecipeVo = {
  id: "iron-ingot",
  resultItemId: "iron-ingot",
  resultName: "鐵錠",
  resultQuantity: 1,
  materials: [
    { itemId: "iron-ore", name: "鐵礦石", quantity: 3 },
    { itemId: "magic-dust", name: "魔法粉塵", quantity: 1 },
  ],
  successRate: 60,
  costPerAttempt: 1000,
  requiredMission: null,
}
const crystal: RecipeVo = {
  ...ingot,
  id: "crystal",
  resultItemId: "crystal",
  resultName: "晶石",
  materials: [{ itemId: "crystal-shard", name: "水晶碎片", quantity: 2 }],
}

const renderForge = async (
  overrides: Partial<ShopAndForgeApi> = {},
  character: CharacterVo = makeCharacter({ money: 5000 }),
) => {
  const rendered = renderScreen(
    createFakeApi({
      getInventory: vi.fn().mockResolvedValue(forgeInventory),
      getRecipes: vi.fn().mockResolvedValue([ingot, crystal]),
      ...overrides,
    }),
    character,
  )
  await openSubPage("鍛造")
  return rendered
}

test("ShopAndForgeScreen_ForgeRefineSendsBodyAndShowsSuccess", async () => {
  const refined = makeInventory(forgeItems.slice(1), {
    equipment: [{ slot: "Weapon", quantity: 1, item: { ...wornSword, refineLevel: 3 } }],
  })
  const { api, onCharacterChanged } = await renderForge({
    refine: vi.fn().mockResolvedValue({ success: true, inventory: refined }),
  })

  expect(screen.getByRole("combobox", { name: "選擇裝備" })).toHaveDisplayValue(
    "精鋼劍 +2（裝備中）",
  )
  expect(screen.getByText("+2 → +3（成功率 71%）")).toBeInTheDocument()
  await user.click(screen.getByRole("radio", { name: /鋼鐵精鍊石 Lv3/ }))
  await user.click(screen.getByRole("checkbox", { name: "使用安全石" }))
  await user.click(screen.getByRole("button", { name: "精鍊" }))

  expect(api.refine).toHaveBeenCalledWith(9, 30, true)
  expect(await screen.findByRole("status")).toHaveTextContent("精鍊成功！精鋼劍 +3")
  expect(screen.getByText("+3 → +4（成功率 61%）")).toBeInTheDocument()
  expect(api.getMyCharacter).toHaveBeenCalled()
  expect(onCharacterChanged).toHaveBeenCalled()
})

test("ShopAndForgeScreen_ForgeRefineFailureNamesTheLostStone", async () => {
  const { api } = await renderForge({
    refine: vi.fn().mockResolvedValue({ success: false, inventory: forgeInventory }),
  })

  await user.click(screen.getByRole("radio", { name: /鋼鐵精鍊石 Lv3/ }))
  await user.click(screen.getByRole("button", { name: "精鍊" }))
  expect(api.refine).toHaveBeenCalledWith(9, 30, false)
  expect(await screen.findByRole("status")).toHaveTextContent("精鍊失敗，鋼鐵精鍊石 Lv3消失了。")

  await user.click(screen.getByRole("checkbox", { name: "使用安全石" }))
  await user.click(screen.getByRole("button", { name: "精鍊" }))
  expect(await screen.findByRole("status")).toHaveTextContent("精鍊失敗，安全石消失了。")
})

test("ShopAndForgeScreen_ForgeRefineDisablesMismatchedStonesAndMissingSafeStone", async () => {
  const withoutSafeStone = makeInventory(
    forgeItems.filter((item) => item.itemId !== "safe-refine-stone"),
    { equipment: [{ slot: "Weapon", quantity: 1, item: wornSword }] },
  )
  await renderForge({ getInventory: vi.fn().mockResolvedValue(withoutSafeStone) })

  expect(screen.getByRole("radio", { name: /鋼鐵精鍊石 Lv2.*等級不符/ })).toBeDisabled()
  expect(screen.getByRole("radio", { name: /鋼鐵精鍊石 Lv3/ })).toBeEnabled()
  expect(screen.getByRole("checkbox", { name: "使用安全石" })).toBeDisabled()
  expect(screen.getByRole("button", { name: "精鍊" })).toBeDisabled()
})

test("ShopAndForgeScreen_ForgeRefineStopsAtRefineMax", async () => {
  await renderForge()

  await user.selectOptions(screen.getByRole("combobox", { name: "選擇裝備" }), "測試劍 +0")
  expect(screen.getByText("+0 → +1（成功率 91%）")).toBeInTheDocument()

  const maxed = makeInventory([{ ...sword, refineLevel: 4 }, refineStone(30, 5)])
  cleanup()
  await renderForge({ getInventory: vi.fn().mockResolvedValue(maxed) })
  expect(screen.getByText("已達上限")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "精鍊" })).toBeDisabled()
})

test("ShopAndForgeScreen_ForgeMergesRefineStones", async () => {
  const { api } = await renderForge()

  const merge = screen.getByRole("region", { name: "精鍊石合成" })
  const line = within(merge).getByText("鋼鐵精鍊石 Lv2 ×3").closest("li")
  if (line === null) throw new Error("找不到精鍊石合成列")
  await user.click(within(line).getByRole("button", { name: "合成" }))

  expect(api.mergeStones).toHaveBeenCalledWith(31, 1)
  expect(await screen.findByRole("status")).toHaveTextContent("精鍊石合成成功！")
})

test("ShopAndForgeScreen_ForgeSocketSendsHoleAndStone", async () => {
  const { api } = await renderForge()
  await user.click(screen.getByRole("tab", { name: "鑲嵌" }))

  expect(screen.getByRole("button", { name: "孔 1：攻擊魔石" })).toHaveTextContent("◆")
  await user.click(screen.getByRole("button", { name: "孔 2：空" }))
  expect(screen.getByRole("radio", { name: /攻擊魔石.*已有同種魔石/ })).toBeDisabled()
  await user.click(screen.getByRole("radio", { name: /守護魔石/ }))
  await user.click(screen.getByRole("button", { name: "鑲嵌" }))

  expect(api.socket).toHaveBeenCalledWith(9, 2, 41)
  expect(await screen.findByRole("status")).toHaveTextContent("鑲嵌成功！")
})

test("ShopAndForgeScreen_ForgeUnsocketAndDrillNarrateTheRoll", async () => {
  const { api } = await renderForge({
    unsocket: vi
      .fn()
      .mockResolvedValue({ success: true, recovered: false, inventory: forgeInventory }),
  })
  await user.click(screen.getByRole("tab", { name: "鑲嵌" }))

  await user.click(screen.getByRole("button", { name: "孔 1：攻擊魔石" }))
  await user.click(screen.getByRole("button", { name: "拆除（需要拆石器）" }))
  expect(api.unsocket).toHaveBeenCalledWith(9, 1)
  expect(await screen.findByRole("status")).toHaveTextContent("拆除後攻擊魔石消失了。")

  await user.click(screen.getByRole("button", { name: "打洞（需要鑽孔器，8%）" }))
  expect(api.drill).toHaveBeenCalledWith(9)
  expect(await screen.findByRole("status")).toHaveTextContent("打洞失敗。")
})

test("ShopAndForgeScreen_ForgeDrillDisabledAtFourHoles", async () => {
  const fourHoles = makeInventory(forgeItems, {
    equipment: [{ slot: "Weapon", quantity: 1, item: { ...wornSword, holes: 4 } }],
  })
  await renderForge({ getInventory: vi.fn().mockResolvedValue(fourHoles) })
  await user.click(screen.getByRole("tab", { name: "鑲嵌" }))

  expect(screen.getByRole("button", { name: "打洞（需要鑽孔器，8%）" })).toBeDisabled()
})

const lockedRecipeLine = async (completed: boolean) => {
  const locked: RecipeVo = {
    ...ingot,
    id: "recipe-174",
    resultName: "剛龍巨斧．極",
    requiredMission: { id: "mission-317", title: "玉鋼之力", completed },
  }
  await renderForge({ getRecipes: vi.fn().mockResolvedValue([locked]) })
  await user.click(screen.getByRole("tab", { name: "合成" }))
  return (await screen.findByText(/剛龍巨斧．極/)).closest("li") as HTMLElement
}

test("ShopAndForgeScreen_LockedRecipeIsListedAndDisabled", async () => {
  const line = await lockedRecipeLine(false)

  expect(within(line).getByText("需完成「玉鋼之力」")).toBeInTheDocument()
  expect(within(line).getByRole("button", { name: /合成/ })).toBeDisabled()
})

test("ShopAndForgeScreen_UnlockedRecipeCanBeUsed", async () => {
  const line = await lockedRecipeLine(true)

  expect(within(line).queryByText("需完成「玉鋼之力」")).not.toBeInTheDocument()
  expect(within(line).getByRole("button", { name: /合成/ })).toBeEnabled()
})

test("ShopAndForgeScreen_ForgeSynthesizeSendsRecipeAndAttempts", async () => {
  const { api } = await renderForge({
    synthesize: vi
      .fn()
      .mockResolvedValue({ successes: 1, attempts: 2, cost: 1000, inventory: forgeInventory }),
  })
  await user.click(screen.getByRole("tab", { name: "合成" }))

  const line = (await screen.findByText("鐵錠 ×1 ← 鐵礦石 ×3、魔法粉塵 ×1（60%）")).closest("li")
  if (line === null) throw new Error("找不到配方列")
  await user.click(within(line).getByRole("button", { name: "增加數量" }))
  // 鐵礦石 7 顆只夠 2 次
  expect(within(line).getByRole("button", { name: "增加數量" })).toBeDisabled()
  await user.click(within(line).getByRole("button", { name: "合成（2,000 金錢上限）" }))

  expect(api.synthesize).toHaveBeenCalledWith("iron-ingot", 2)
  expect(await screen.findByRole("status")).toHaveTextContent(
    "合成 2 次，成功 1 次，花費 1,000 金錢。",
  )
  expect(api.getMyCharacter).toHaveBeenCalled()
})

test("ShopAndForgeScreen_ForgeSynthesizeDisabledWithoutMaterials", async () => {
  await renderForge()
  await user.click(screen.getByRole("tab", { name: "合成" }))

  const line = (await screen.findByText("晶石 ×1 ← 水晶碎片 ×2（60%）")).closest("li")
  if (line === null) throw new Error("找不到配方列")
  expect(within(line).getByRole("button", { name: "合成（1,000 金錢上限）" })).toBeDisabled()
})

test("ShopAndForgeScreen_ForgeShowsMappedErrorReasons", async () => {
  await renderForge({
    refine: vi.fn().mockRejectedValue(new ApiError(400, ["WRONG_STONE_LEVEL"])),
  })

  await user.click(screen.getByRole("radio", { name: /鋼鐵精鍊石 Lv3/ }))
  await user.click(screen.getByRole("button", { name: "精鍊" }))

  expect(await screen.findByRole("alert")).toHaveTextContent("精鍊石等級不符")
})

test("ShopAndForgeScreen_ForgeHoleNamesItsStoneWithoutABagCopy", async () => {
  const chaosSword = {
    ...wornSword,
    sockets: [{ hole: 1, stoneId: "chaos-stone", stoneName: "混沌魔石", rolled: emptyBonus }],
  }
  const onlyWorn = makeInventory(forgeItems, {
    equipment: [{ slot: "Weapon", quantity: 1, item: chaosSword }],
  })
  const { api } = await renderForge({
    getInventory: vi.fn().mockResolvedValue(onlyWorn),
    unsocket: vi
      .fn()
      .mockResolvedValue({ success: true, recovered: false, inventory: forgeInventory }),
  })
  await user.click(screen.getByRole("tab", { name: "鑲嵌" }))

  await user.click(screen.getByRole("button", { name: "孔 1：混沌魔石" }))
  expect(screen.getByText("混沌魔石")).toBeInTheDocument()
  await user.click(screen.getByRole("button", { name: "拆除（需要拆石器）" }))

  expect(api.unsocket).toHaveBeenCalledWith(9, 1)
  expect(await screen.findByRole("status")).toHaveTextContent("拆除後混沌魔石消失了。")
})

test("ShopAndForgeScreen_ForgeSynthesizeNeedsMoneyForEveryAttempt", async () => {
  await renderForge({}, makeCharacter({ money: 1500 }))
  await user.click(screen.getByRole("tab", { name: "合成" }))

  const line = (await screen.findByText("鐵錠 ×1 ← 鐵礦石 ×3、魔法粉塵 ×1（60%）")).closest("li")
  if (line === null) throw new Error("找不到配方列")
  expect(within(line).getByRole("button", { name: "合成（1,000 金錢上限）" })).toBeEnabled()
  await user.click(within(line).getByRole("button", { name: "增加數量" }))
  expect(within(line).getByRole("button", { name: "合成（2,000 金錢上限）" })).toBeDisabled()

  cleanup()
  await renderForge({}, makeCharacter({ money: 2000 }))
  await user.click(screen.getByRole("tab", { name: "合成" }))
  const exact = (await screen.findByText("鐵錠 ×1 ← 鐵礦石 ×3、魔法粉塵 ×1（60%）")).closest("li")
  if (exact === null) throw new Error("找不到配方列")
  await user.click(within(exact).getByRole("button", { name: "增加數量" }))
  expect(within(exact).getByRole("button", { name: "合成（2,000 金錢上限）" })).toBeEnabled()
})

test("ShopAndForgeScreen_ForgeToolButtonsNeedTheirTools", async () => {
  const withoutTools = makeInventory(
    forgeItems.filter((item) => item.itemId !== "item-1378" && item.itemId !== "item-3361"),
    { equipment: [{ slot: "Weapon", quantity: 1, item: wornSword }] },
  )
  await renderForge({ getInventory: vi.fn().mockResolvedValue(withoutTools) })
  await user.click(screen.getByRole("tab", { name: "鑲嵌" }))
  await user.click(screen.getByRole("button", { name: "孔 1：攻擊魔石" }))

  expect(screen.getByRole("button", { name: "拆除（需要拆石器）" })).toBeDisabled()
  expect(screen.getByRole("button", { name: "打洞（需要鑽孔器，8%）" })).toBeDisabled()
})

test("ShopAndForgeScreen_ForgeSynthesizeUsesTheRecipeCost", async () => {
  await renderForge(
    { getRecipes: vi.fn().mockResolvedValue([{ ...ingot, costPerAttempt: 500 }]) },
    makeCharacter({ money: 1000 }),
  )
  await user.click(screen.getByRole("tab", { name: "合成" }))

  const line = (await screen.findByText("鐵錠 ×1 ← 鐵礦石 ×3、魔法粉塵 ×1（60%）")).closest("li")
  if (line === null) throw new Error("找不到配方列")
  await user.click(within(line).getByRole("button", { name: "增加數量" }))
  expect(within(line).getByRole("button", { name: "合成（1,000 金錢上限）" })).toBeEnabled()
})

test("ShopAndForgeScreen_ForgeMergesDifferentRefineStones", async () => {
  const arcane = makeItem({
    inventoryId: 32,
    itemId: "arcane-refine-stone-lv2",
    refineStoneLevel: 2,
    name: "秘法精鍊石 Lv2",
    category: "RefineStone",
    quantity: 2,
  })
  const vigor = makeItem({
    inventoryId: 33,
    itemId: "vigor-refine-stone-lv3",
    refineStoneLevel: 3,
    name: "活力精鍊石 Lv3",
    category: "RefineStone",
  })
  const { api } = await renderForge({
    getInventory: vi.fn().mockResolvedValue(makeInventory([...forgeItems, arcane, vigor])),
  })

  const cross = screen.getByRole("region", { name: "異類合成" })
  expect(cross).toHaveTextContent(
    "兩顆同等級、不同種類的精鍊石合成一顆低一級的其他種類精鍊石（Lv1 不能異類合成）",
  )
  await user.selectOptions(
    within(cross).getByRole("combobox", { name: "第一格" }),
    "鋼鐵精鍊石 Lv2 ×3",
  )
  const second = within(cross).getByRole("combobox", { name: "第二格" })
  expect(
    within(second)
      .getAllByRole("option")
      .map((option) => option.textContent),
  ).toEqual(["秘法精鍊石 Lv2 ×2"])
  await user.click(within(cross).getByRole("button", { name: "增加數量" }))
  expect(within(cross).getByRole("button", { name: "增加數量" })).toBeDisabled()
  await user.click(within(cross).getByRole("button", { name: "異類合成" }))

  expect(api.mergeCrossStones).toHaveBeenCalledWith(31, 32, 2)
  expect(await screen.findByRole("status")).toHaveTextContent("異類合成成功！")
})

test("ShopAndForgeScreen_ReloadsOnDropSignalAtMostOncePerFiveSeconds", async () => {
  vi.useFakeTimers()
  try {
    const api = createFakeApi()
    const props = { api, character: makeCharacter(), onCharacterChanged: vi.fn() }
    const { rerender } = render(<ShopAndForgeScreen {...props} refreshSignal={0} />)
    const settle = (milliseconds: number) =>
      act(async () => {
        await vi.advanceTimersByTimeAsync(milliseconds)
      })
    await settle(PanelRefreshMilliseconds)
    expect(api.getInventory).toHaveBeenCalledTimes(1)

    rerender(<ShopAndForgeScreen {...props} refreshSignal={1} />)
    await settle(0)
    expect(api.getInventory).toHaveBeenCalledTimes(2)

    rerender(<ShopAndForgeScreen {...props} refreshSignal={2} />)
    await settle(PanelRefreshMilliseconds - 1)
    expect(api.getInventory).toHaveBeenCalledTimes(2)

    await settle(1)
    expect(api.getInventory).toHaveBeenCalledTimes(3)
  } finally {
    vi.useRealTimers()
  }
})
