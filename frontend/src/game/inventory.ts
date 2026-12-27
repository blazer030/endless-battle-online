import { errorText, knownErrorText } from "./errorText"
import { formatNumber, formatSigned } from "./format"
import { buffLabel, durationMinutes, type BuffKind, type BuffVo } from "./buffs"
import { statLabel } from "./stats"
import type { AdventureOfflineVo, LevelUpReport } from "./battleEvents"
import type { BaseStats } from "./character"
import { placedFailures, type Wearer } from "./equipmentActivity"
import type { BonusSources, JobBonus } from "./jobBonus"
import type { MonsterRarity } from "./infoMonsters"
import type { PetPersonality } from "./pets"

// 背包、商店與道具使用的資料（來自 /api/inventory、/api/shop），由 api/inventoryData.ts 轉換
export const itemCategoryIds = [
  "Weapon",
  "Head",
  "Body",
  "Hand",
  "Foot",
  "Accessory",
  "Consumable",
  "Stone",
  "RefineStone",
  "Material",
  "Medal",
  "Key",
] as const
export type ItemCategory = (typeof itemCategoryIds)[number]

export const consumableKinds = [
  "None",
  "Supply",
  "StatPotion",
  "BagExpansion",
  "StoneBox",
  "RefineBox",
  "PetEgg",
  "ExperienceCapsule",
  "Elixir",
] as const
export type ConsumableKind = (typeof consumableKinds)[number]

export const equipmentSlotIds = [
  "Weapon",
  "Head",
  "Body",
  "Hand",
  "Foot",
  "Accessory",
  "Supply",
] as const
export type EquipmentSlot = (typeof equipmentSlotIds)[number]

export type StatBonus = {
  readonly strength: number
  readonly intelligence: number
  readonly agility: number
  readonly spirit: number
  readonly attack: number
  readonly magicAttack: number
  readonly defense: number
  readonly magicDefense: number
  readonly maxHealthPoints: number
  readonly hit: number
  readonly evasion: number
  readonly physicalCritical: number
  readonly magicCritical: number
  readonly physicalCriticalResistance: number
  readonly magicCriticalResistance: number
  readonly magicResistance: number
  readonly statusResistance: number
}

// 八個戰鬥值，依後端送來的順序
export const ratingStats = [
  "hit",
  "evasion",
  "physicalCritical",
  "magicCritical",
  "physicalCriticalResistance",
  "magicCriticalResistance",
  "magicResistance",
  "statusResistance",
] as const
export type RatingStat = (typeof ratingStats)[number]

// 裝備需求只有這四項能力
export type EquipmentRequirement = {
  readonly strength: number
  readonly intelligence: number
  readonly agility: number
  readonly spirit: number
}

export type Socket = {
  readonly hole: number
  readonly stoneId: string
  readonly stoneName: string
  // 魔石種類（它加的那一項能力）；沒有種類的魔石是 null
  readonly kind: string | null
  readonly rolled: StatBonus
}

export type WeaponSkill = {
  readonly skillId: string
  readonly name: string
  readonly level: number
  readonly rate: number
}

export type ItemElixir = {
  readonly kind: BuffKind
  readonly multiplier: number
  readonly seconds: number
}

// minimum、maximum 只有隨機魔石有值
export type ItemStone = {
  readonly kind: string | null
  readonly random: boolean
  readonly fixed: StatBonus
  readonly minimum: StatBonus | null
  readonly maximum: StatBonus | null
}

// 精鍊石可能帶的能力，依後端送來的順序
export const refineStats = [
  "attack",
  "magicAttack",
  "defense",
  "magicDefense",
  "maxHealthPoints",
  "strength",
  "intelligence",
  "agility",
  "spirit",
  ...ratingStats,
] as const
export type RefineStat = (typeof refineStats)[number]

export type RefineRange = {
  readonly stat: RefineStat
  readonly minimum: number
  readonly maximum: number
}

// refineStoneLevel 只有精鍊石才有值；jobId 為 null 表示不限職業；contentOrder 是內容清單的位置，依種類排序用
export type InventoryItem = {
  readonly inventoryId: number
  readonly itemId: string
  readonly name: string
  readonly category: ItemCategory
  readonly consumable: ConsumableKind
  readonly quantity: number
  readonly bonus: StatBonus
  readonly requires: EquipmentRequirement
  readonly jobId: string | null
  readonly supplyHealthPoints: number
  readonly supplyManaPoints: number
  readonly amount: number
  readonly refineLevel: number
  readonly refineMax: number
  readonly refineBonus: StatBonus
  readonly holes: number
  readonly sockets: readonly Socket[]
  readonly price: number
  readonly bound: boolean
  readonly refineStoneLevel: number | null
  readonly enhanced: boolean
  readonly weaponSkill: WeaponSkill | null
  readonly contentOrder: number
  readonly elixir: ItemElixir | null
  readonly stone: ItemStone | null
  readonly refineRanges: readonly RefineRange[]
  // 地區蛋的地點名；不是蛋時 null
  readonly eggPlaceName: string | null
}

export type BagCategory = {
  readonly category: ItemCategory
  readonly capacity: number
  readonly items: readonly InventoryItem[]
}

// active：需求不足的裝備留在身上但失效（伺服器判斷）；補給欄一律 true
export type EquippedItem = {
  readonly slot: EquipmentSlot
  readonly quantity: number
  readonly item: InventoryItem
  readonly active: boolean
}

// 目前職業的傷害設定（物理、魔法各一組權重），背包預覽換裝後的傷害用
export type JobDamage = {
  readonly physicalWeights: BaseStats
  readonly magicWeights: BaseStats
}

// 職業的戰鬥能力權重（/api/inventory 的 combatWeights）：八個戰鬥值與兩種護甲，各是四項能力的權重，沒用的能力是 0
export const combatWeightKeys = [
  "hit",
  "evasion",
  "physicalCritical",
  "magicCritical",
  "physicalCriticalResistance",
  "magicCriticalResistance",
  "magicResistance",
  "statusResistance",
  "physicalArmor",
  "magicArmor",
] as const
export type CombatWeightKey = (typeof combatWeightKeys)[number]
export type CombatWeights = Readonly<Record<CombatWeightKey, BaseStats>>

type InventoryVoParams = {
  bag: readonly BagCategory[]
  equipment: readonly EquippedItem[]
  bonus: StatBonus
  jobDamage: JobDamage
  // 目前職業的戰鬥能力權重，背包預覽換裝後的戰鬥值與護甲用
  combatWeights: CombatWeights
  // 目前職業的補正與所有職業已達到的熟練度獎勵，背包預覽與需求判斷用
  jobBonuses: readonly JobBonus[]
  proficiencyLevelBonuses: readonly JobBonus[]
}

export class InventoryVo {
  readonly bag: readonly BagCategory[]
  readonly equipment: readonly EquippedItem[]
  readonly bonus: StatBonus
  readonly jobDamage: JobDamage
  readonly combatWeights: CombatWeights
  readonly jobBonuses: readonly JobBonus[]
  readonly proficiencyLevelBonuses: readonly JobBonus[]

  private constructor(params: InventoryVoParams) {
    this.bag = params.bag
    this.equipment = params.equipment
    this.bonus = params.bonus
    this.jobDamage = params.jobDamage
    this.combatWeights = params.combatWeights
    this.jobBonuses = params.jobBonuses
    this.proficiencyLevelBonuses = params.proficiencyLevelBonuses
  }

  static create(params: InventoryVoParams): InventoryVo {
    return new InventoryVo(params)
  }
}

// 使用道具得到的道具：依抽出順序、同一種合併；category 是背包分類（找內容圖與佔位圖用）
export type ObtainedItem = {
  readonly itemId: string
  readonly name: string
  readonly category: ItemCategory
  readonly quantity: number
}

// 剛孵出、放進獸欄的寵物
export type HatchedPet = {
  readonly monsterId: string
  readonly name: string
  readonly level: number
  readonly personality: PetPersonality
  // 物種的稀有度
  readonly rarity: MonsterRarity
}

// obtained 是寶箱抽到的道具；hatchedPet 是孵出的寵物；buff 是喝下的密藥；levelUp 是道具本身造成的升級
type ItemUseVoParams = {
  inventory: InventoryVo
  obtained: readonly ObtainedItem[]
  hatchedPet: HatchedPet | null
  buff: BuffVo | null
  offline: AdventureOfflineVo | null
  levelUp: LevelUpReport | null
}

export class ItemUseVo {
  readonly inventory: InventoryVo
  readonly obtained: readonly ObtainedItem[]
  readonly hatchedPet: HatchedPet | null
  readonly buff: BuffVo | null
  // 使用前先結算的那次（含離開期間報告）；不先結算的道具為 null
  readonly offline: AdventureOfflineVo | null
  // 道具本身造成的升級；使用前結算那段的升級在 offline.levelUp；沒升級是 null
  readonly levelUp: LevelUpReport | null

  private constructor(params: ItemUseVoParams) {
    this.inventory = params.inventory
    this.obtained = params.obtained
    this.hatchedPet = params.hatchedPet
    this.buff = params.buff
    this.offline = params.offline
    this.levelUp = params.levelUp
  }

  static create(params: ItemUseVoParams): ItemUseVo {
    return new ItemUseVo(params)
  }
}

// 與後端 InventoryRules 的常數一致
export const MaxStackQuantity = 99
const SellRate = 0.5

export const itemCategories: { id: ItemCategory; label: string }[] = [
  { id: "Weapon", label: "武器" },
  { id: "Head", label: "頭部" },
  { id: "Body", label: "身體" },
  { id: "Hand", label: "手部" },
  { id: "Foot", label: "腳部" },
  { id: "Accessory", label: "飾品" },
  { id: "Consumable", label: "道具" },
  { id: "Stone", label: "魔石" },
  { id: "RefineStone", label: "精鍊石" },
  { id: "Material", label: "材料" },
  { id: "Medal", label: "勳章" },
  { id: "Key", label: "鑰匙" },
]

// 勳章只靠掉落與任務取得、鑰匙只在勳章所兌換，商店沒有這兩個分類
export const shopCategories = itemCategories.filter(({ id }) => id !== "Medal" && id !== "Key")

export const categoryLabel = (category: ItemCategory) =>
  itemCategories.find(({ id }) => id === category)?.label ?? category

const equipmentCategories: ReadonlySet<ItemCategory> = new Set([
  "Weapon",
  "Head",
  "Body",
  "Hand",
  "Foot",
  "Accessory",
])

export const isEquipment = (category: ItemCategory) => equipmentCategories.has(category)

// 補給欄只放補給品
export const isSupply = (item: InventoryItem) => item.consumable === "Supply"

const usableKinds: ReadonlySet<InventoryItem["consumable"]> = new Set([
  "StatPotion",
  "StoneBox",
  "RefineBox",
  "PetEgg",
  "ExperienceCapsule",
  "Elixir",
])

// 能從背包直接使用的消耗品；補給品要放到補給欄，擴充券在分類最後的「＋」格用
export const isUsable = (item: InventoryItem) => usableKinds.has(item.consumable)

// 使用後的結果行；寶箱沿用 WOG xmas_item 的「恭喜抽到」，名稱以空白分隔
export const itemUseResultLines = (
  item: Pick<InventoryItem, "consumable" | "amount" | "name">,
  result: Pick<ItemUseVo, "obtained" | "hatchedPet" | "buff">,
  now: Date,
): string[] => {
  const lines: string[] = []
  if (result.obtained.length > 0)
    lines.push(`恭喜抽到 ${result.obtained.map((item) => item.name).join(" ")}`)
  if (result.hatchedPet !== null) lines.push(`獲得寵物 ${result.hatchedPet.name}`)
  if (item.consumable === "ExperienceCapsule") lines.push(`經驗值 +${formatNumber(item.amount)}`)
  if (result.buff !== null)
    lines.push(
      `${item.name}生效：${buffLabel(result.buff.kind)} ×${result.buff.multiplier}，持續 ${durationMinutes(result.buff.endsAt, now)} 分鐘`,
    )
  return lines
}

export const bagSlotsOf = (
  inventory: Pick<InventoryVo, "bag">,
  category: ItemCategory,
): BagCategory =>
  inventory.bag.find((entry) => entry.category === category) ?? {
    category,
    capacity: 0,
    items: [],
  }

export const bagItems = (inventory: Pick<InventoryVo, "bag">) =>
  itemCategories.flatMap(({ id }) => bagSlotsOf(inventory, id).items)

// 名稱，精鍊過的寫「 +N」
export const refinedName = ({ name, refineLevel }: Pick<InventoryItem, "name" | "refineLevel">) =>
  refineLevel > 0 ? `${name} +${refineLevel}` : name

export const itemTitle = (item: InventoryItem) =>
  isEquipment(item.category)
    ? `${item.name} +${item.refineLevel}`
    : `${item.name} ×${item.quantity}`

export const NoBreakSpace = "\u00A0"
// 範圍的「～」前後不斷行
export const RangeSeparator = "\u2060～\u2060"

export const holeMarks = (item: InventoryItem) =>
  "◆".repeat(item.sockets.length) + "◇".repeat(Math.max(0, item.holes - item.sockets.length))

// 道具上的屬性用裝備的名稱，戰鬥值排在最後；「HP 上限」中間是不斷行空白
export const bonusLabels: { key: keyof StatBonus; label: string }[] = [
  { key: "attack", label: "物理攻擊" },
  { key: "magicAttack", label: "魔法攻擊" },
  { key: "defense", label: "物理護甲" },
  { key: "magicDefense", label: "魔法護甲" },
  { key: "maxHealthPoints", label: `HP${NoBreakSpace}上限` },
  { key: "strength", label: "力量" },
  { key: "intelligence", label: "智力" },
  { key: "agility", label: "敏捷" },
  { key: "spirit", label: "精神" },
  { key: "hit", label: "命中" },
  { key: "evasion", label: "迴避" },
  { key: "physicalCritical", label: "物理暴擊" },
  { key: "magicCritical", label: "魔法暴擊" },
  { key: "physicalCriticalResistance", label: "物理暴擊抵抗" },
  { key: "magicCriticalResistance", label: "魔法暴擊抵抗" },
  { key: "magicResistance", label: "魔法抵抗" },
  { key: "statusResistance", label: "異常狀態抵抗" },
]

// 名稱與數值之間用不斷行空白，只在「、」後換行（容器要 word-break: keep-all）
export const bonusText = (bonus: StatBonus) =>
  bonusLabels
    .filter(({ key }) => bonus[key] !== 0)
    .map(({ key, label }) => `${label}${NoBreakSpace}${formatSigned(bonus[key])}`)
    .join("、")

export const equippedIn = (inventory: Pick<InventoryVo, "equipment">, slot: EquipmentSlot) =>
  inventory.equipment.find((entry) => entry.slot === slot) ?? null

// 背包詳情與商店購買卡的差值基準：同部位身上那件；失效的本來就沒有加成，當成沒穿（null）
export const comparisonBaseline = (
  inventory: Pick<InventoryVo, "equipment">,
  category: ItemCategory,
): InventoryItem | null => {
  const worn = inventory.equipment.find((entry) => entry.slot === category)
  return worn?.active === true ? worn.item : null
}

export type Requirement = { text: string; met: boolean }

export const requirementStats: (keyof EquipmentRequirement)[] = [
  "strength",
  "intelligence",
  "agility",
  "spirit",
]

// 需求夠不夠用換上後的判斷（equipmentActivity 的 placedFailures）：裸點＋其他有效裝備再套職業補正；
// jobId 為 null 表示不限職業
export const requirementRows = (
  item: InventoryItem,
  character: Wearer,
  inventory: Pick<InventoryVo, "equipment"> & BonusSources,
): Requirement[] => {
  const failures = placedFailures(item, character, inventory)
  const rows: Requirement[] = requirementStats
    .filter((stat) => item.requires[stat] > 0)
    .map((stat) => ({
      text: `${statLabel(stat)} ≥ ${item.requires[stat]}`,
      met: !failures.includes(stat),
    }))
  if (item.jobId !== null) {
    rows.push({ text: `職業：${item.jobId}`, met: !failures.includes("job") })
  }
  return rows
}

export const meetsRequirements = (
  item: InventoryItem,
  character: Wearer,
  inventory: Pick<InventoryVo, "equipment"> & BonusSources,
) => placedFailures(item, character, inventory).length === 0

export const sellPrice = (price: number, quantity: number) =>
  Math.floor(price * SellRate * quantity)

// 補給欄預設放整疊，上限 99（背包頁與裝備頁共用）
export const supplyEquipQuantity = (item: Pick<InventoryItem, "quantity">) =>
  Math.min(MaxStackQuantity, item.quantity)

export const clampQuantity = (value: number, max: number) =>
  Number.isFinite(value) ? Math.min(Math.max(1, Math.trunc(value)), Math.max(1, max)) : 1

export const canAfford = (money: number, price: number, quantity: number) =>
  money >= price * quantity

// 鍛造消耗的道具（與後端 ForgeTools 一致）
export const ForgeTools = {
  safeRefineStone: "safe-refine-stone",
  stoneRemover: "item-1378",
  holeDriller: "item-3361",
} as const

// 工具名稱照道具表
export const ForgeToolNames = {
  safeRefineStone: "安全精鍊石",
  stoneRemover: "分離魔石LV1",
  holeDriller: "劣質打孔石",
} as const

const toolNames: Record<string, string> = {
  [ForgeTools.safeRefineStone]: ForgeToolNames.safeRefineStone,
  [ForgeTools.stoneRemover]: ForgeToolNames.stoneRemover,
  [ForgeTools.holeDriller]: ForgeToolNames.holeDriller,
}

const fixedReasonTexts: Record<string, string> = {
  ALREADY_EQUIPPED: "這件道具已經裝備中",
  AT_REFINE_MAX: "已達精鍊上限",
  DUPLICATE_STONE: "同一件裝備不能鑲嵌同種魔石",
  HOLE_EMPTY: "這個孔沒有魔石",
  HOLE_OCCUPIED: "這個孔已經鑲嵌了魔石",
  HOLE_OUT_OF_RANGE: "沒有這個孔位",
  MAX_HOLES: "孔數已達上限",
  MISSING_MATERIALS: "材料不足",
  MISSION_INCOMPLETE: "需先完成前置任務",
  NOT_REFINE_STONE: "這不是精鍊石",
  NOT_STONE: "這不是魔石",
  WRONG_STONE_LEVEL: "精鍊石等級不符",
  BAG_FULL: "背包已滿",
  EQUIPPED: "請先卸下這件裝備",
  INVALID_LEVEL: "商店等級不正確",
  INVALID_QUANTITY: "數量不正確",
  ITEM_NOT_FOUND: "找不到這件道具",
  JOB_MISMATCH: "職業不符",
  NOT_ENOUGH_MONEY: "金錢不足",
  NOT_EQUIPMENT: "這不是裝備",
  NOT_FOR_SALE: "商店沒有販售這個品項",
  NOT_USABLE: "這個道具不能直接使用",
  PETS_FULL: "獸欄已滿，放不下新的寵物了",
  SLOT_EMPTY: "這一欄沒有裝備",
  UNKNOWN_ROOM: "沒有這個房間",
}

const StatTooLowPrefix = "STAT_TOO_LOW:"
const MissingToolPrefix = "MISSING_TOOL:"

// 認得的代碼才有文字
const knownReasonText = (code: string): string | undefined => {
  if (code.startsWith(StatTooLowPrefix))
    return `${statLabel(code.slice(StatTooLowPrefix.length))}不足`
  if (code.startsWith(MissingToolPrefix))
    return `缺少${toolNames[code.slice(MissingToolPrefix.length)] ?? "需要的道具"}`
  return fixedReasonTexts[code] ?? knownErrorText(code)
}

export const reasonText = (code: string) => knownReasonText(code) ?? errorText(code)

const ConnectionFailedText = "連線失敗"

export const firstKnownReason = (reasons: readonly string[] | null) =>
  reasons?.find((code) => knownReasonText(code) !== undefined)

// 失敗彈窗的字（規格 action-feedback）：reasons 為 null 表示沒連到伺服器；只取第一個認得的原因，都不認得也算連線失敗
export const failureText = (reasons: readonly string[] | null) => {
  const code = firstKnownReason(reasons)
  return code === undefined ? ConnectionFailedText : reasonText(code)
}

const staleSaleReasons: ReadonlySet<string | undefined> = new Set([
  "ITEM_NOT_FOUND",
  "INVALID_QUANTITY",
])

// 批次賣出被拒絕是因為手上的背包和伺服器對不上：要重讀背包
export const isStaleSale = (reasons: readonly string[] | null) =>
  staleSaleReasons.has(firstKnownReason(reasons))

export const batchSaleFailureText = (reasons: readonly string[] | null) =>
  isStaleSale(reasons) ? "道具數量已變動" : failureText(reasons)
