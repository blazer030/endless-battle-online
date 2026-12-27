import { vi } from "vitest"
import { RecipeVo } from "../../game/forge"
import {
  equipmentSlotIds,
  ForgeTools,
  type InventoryItem,
  type InventoryVo,
  type StatBonus,
} from "../../game/inventory"
import { makeCharacter, makeInventory, makeItem, noSources, plainResult } from "../../test/fixtures"
import type { ForgeScreenApi } from "./ForgeScreen"

// 示範角色：錢 52,300（同 ForgeFit）
export const smithy = makeCharacter({ name: "收尾者", money: 52_300 })

const zero = makeItem().refineBonus
export const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })

// 身上的 +1 鐵劍：上限 +3、已精鍊出物理攻擊 +3
export const ironSword = makeItem({
  inventoryId: 1,
  itemId: "item-10",
  name: "鐵劍",
  refineLevel: 1,
  refineMax: 3,
  refineBonus: bonusOf({ attack: 3 }),
  holes: 1,
  contentOrder: 10,
})
export const leatherCap = makeItem({
  inventoryId: 2,
  itemId: "item-102",
  name: "皮帽",
  category: "Head",
  refineMax: 2,
  contentOrder: 102,
})
// 飾品精鍊上限是 0
export const silverRing = makeItem({
  inventoryId: 3,
  itemId: "item-150",
  name: "銀戒指",
  category: "Accessory",
  refineMax: 0,
  contentOrder: 150,
})

const refineStone = (
  inventoryId: number,
  itemId: string,
  name: string,
  level: number,
  quantity: number,
) =>
  makeItem({
    inventoryId,
    itemId,
    name,
    category: "RefineStone",
    refineStoneLevel: level,
    quantity,
    refineMax: 0,
    refineRanges: [{ stat: "spirit", minimum: 1, maximum: 8 }],
    contentOrder: 700 + level,
  })
export const redStone = refineStone(20, "item-701", "紅精鍊石LV2", 2, 4)
export const greenStone = refineStone(21, "item-702", "綠精鍊石LV2", 2, 2)
export const redStoneLevel3 = refineStone(22, "item-703", "紅精鍊石LV3", 3, 1)
export const safeStone = (quantity: number) =>
  makeItem({
    inventoryId: 30,
    itemId: ForgeTools.safeRefineStone,
    name: "安全精鍊石",
    category: "Material",
    quantity,
    refineMax: 0,
  })

// 鑲嵌頁：3 孔的橡木杖（孔 1 鑲了傷害魔石）、魔石與工具
export const oakStaff = makeItem({
  inventoryId: 5,
  itemId: "item-60",
  name: "橡木杖",
  holes: 3,
  sockets: [
    {
      hole: 1,
      stoneId: "item-801",
      stoneName: "傷害魔石",
      kind: null,
      rolled: bonusOf({ attack: 12 }),
    },
  ],
  contentOrder: 60,
})
const magicStone = (
  inventoryId: number,
  itemId: string,
  name: string,
  fixed: StatBonus,
  kind: string | null = null,
) =>
  makeItem({
    inventoryId,
    itemId,
    name,
    category: "Stone",
    refineMax: 0,
    stone: { kind, random: false, fixed, minimum: null, maximum: null },
    contentOrder: 800 + inventoryId,
  })
export const damageStone = magicStone(40, "item-801", "傷害魔石", bonusOf({ attack: 12 }))
export const attackStoneLevel1 = magicStone(
  42,
  "item-811",
  "物理攻擊魔石LV1",
  bonusOf({ attack: 10 }),
  "physicalAttack",
)
export const attackStoneLevel3 = magicStone(
  43,
  "item-813",
  "物理攻擊魔石LV3",
  bonusOf({ attack: 50 }),
  "physicalAttack",
)
export const lifeStone = magicStone(
  44,
  "item-821",
  "生命魔石LV1",
  bonusOf({ maxHealthPoints: 300 }),
  "maxHealthPoints",
)
export const spiritStone = magicStone(41, "item-802", "精神魔石", bonusOf({ spirit: 30 }))
const tool = (inventoryId: number, itemId: string, name: string, quantity: number) =>
  makeItem({ inventoryId, itemId, name, category: "Material", quantity, refineMax: 0 })
export const remover = (quantity: number) =>
  tool(31, ForgeTools.stoneRemover, "分離魔石LV1", quantity)
export const driller = (quantity: number) =>
  tool(32, ForgeTools.holeDriller, "劣質打孔石", quantity)

// worn 放身上（部位＝分類），bag 放背包
export const forgeInventoryWith = ({
  worn = [],
  bag = [],
}: {
  worn?: InventoryItem[]
  bag?: InventoryItem[]
}): InventoryVo =>
  makeInventory(bag, {
    equipment: worn.flatMap((item) => {
      const slot = equipmentSlotIds.find((id) => id === item.category)
      return slot === undefined ? [] : [{ slot, quantity: 1, item, active: true }]
    }),
  })

export const forgeInventory = () => forgeInventoryWith({ worn: [ironSword] })

export const shieldRecipe = RecipeVo.create({
  id: "recipe-1",
  resultItemId: "item-308",
  resultName: "鋼鐵圓桌盾",
  resultCategory: "Hand",
  resultQuantity: 1,
  materials: [{ itemId: "item-125", name: "圓桌盾", quantity: 1, sources: noSources }],
  result: plainResult,
  successRate: 100,
  costPerAttempt: 1000,
  requiredMission: null,
})

export const createForgeApi = (overrides: Partial<ForgeScreenApi> = {}): ForgeScreenApi => ({
  getMyCharacter: vi.fn().mockResolvedValue(smithy),
  getInventory: vi.fn().mockResolvedValue(forgeInventory()),
  getRecipes: vi.fn().mockResolvedValue([shieldRecipe]),
  getRefineStones: vi.fn().mockResolvedValue([]),
  refine: vi.fn(),
  synthesize: vi.fn(),
  mergeStones: vi.fn(),
  mergeCrossStones: vi.fn(),
  socket: vi.fn(),
  unsocket: vi.fn(),
  drill: vi.fn(),
  ...overrides,
})

// 翻書動畫的替身：open／close／turn 掛著，finish() 才播完
export const fakeLedgerBook = () => {
  const pending: (() => void)[] = []
  const play = () => new Promise<void>((resolve) => pending.push(resolve))
  const book = { open: vi.fn(play), close: vi.fn(play), turn: vi.fn(play), dispose: vi.fn() }
  return {
    book,
    create: vi.fn(async () => book),
    finish: () => pending.shift()?.(),
  }
}
