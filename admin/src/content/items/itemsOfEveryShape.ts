import type { ItemDto } from "./ItemConverter"
import { itemDto, stats } from "./testData"

// 轉換器與表單來回測試用的假道具：每種分類、消耗品、魔石、精鍊石與武器技能的欄位組合至少各一筆；
// 有新的種類或欄位時在這裡加一筆，和正式內容有幾件無關
const requires = { strength: 4, intelligence: 0, agility: 6, spirit: 0 }

const equipment = { bonus: stats({ physicalArmor: 7 }), holes: 1, refineMax: 3 }

const consumable = (
  kind: NonNullable<ItemDto["consumableKind"]>,
  name: string,
  more: Partial<ItemDto>,
) => itemDto({ id: `item-${kind}`, name, category: "Consumable", consumableKind: kind, ...more })

const range = { minimum: 2, maximum: 5 }

export const itemsOfEveryShape: ItemDto[] = [
  itemDto({ id: "item-101", name: "只有必填欄位的武器" }),
  itemDto({
    id: "item-102",
    name: "帶技能的武器",
    bonus: stats({ strength: 1, physicalAttack: 20, magicAttack: 3, hit: 4 }),
    requires,
    holes: 2,
    refineMax: 5,
    weaponSkill: { skillId: "skill-1", level: 2, activationRate: 15 },
  }),
  itemDto({ id: "item-103", name: "身體", category: "Body", ...equipment }),
  itemDto({ id: "item-104", name: "手部", category: "Hand", ...equipment, requires }),
  itemDto({ id: "item-105", name: "腳部", category: "Foot", ...equipment }),
  itemDto({ id: "item-106", name: "頭部", category: "Head", ...equipment, shopSellable: false }),
  itemDto({ id: "item-107", name: "飾品", category: "Accessory", bonus: stats({ agility: 2 }) }),
  itemDto({ id: "item-108", name: "素材", category: "Material" }),
  itemDto({ id: "item-109", name: "綁定的勳章", category: "Medal", bound: true }),
  itemDto({ id: "item-110", name: "鑰匙", category: "Key", bound: true }),
  itemDto({
    id: "item-111",
    name: "固定魔石",
    category: "Stone",
    stone: { random: false, fixed: stats({ spirit: 3 }), boxClass: 2 },
  }),
  itemDto({
    id: "item-111-kind",
    name: "有種類的魔石",
    category: "Stone",
    stone: { random: false, fixed: stats({ strength: 10 }), kind: "strength", boxClass: 1 },
  }),
  itemDto({
    id: "item-112",
    name: "隨機魔石",
    category: "Stone",
    stone: {
      random: true,
      minimum: stats({ strength: 2, maxHealthPoints: 10 }),
      maximum: stats({ strength: 5, maxHealthPoints: 40 }),
    },
  }),
  itemDto({
    id: "item-113",
    name: "每種能力都有的精鍊石",
    category: "RefineStone",
    refine: {
      level: 2,
      kind: 3,
      physicalAttack: range,
      magicAttack: range,
      physicalArmor: range,
      magicArmor: range,
      maxHealthPoints: range,
      armorPenetration: range,
      strength: range,
      intelligence: range,
      agility: range,
      spirit: range,
      hit: range,
      evasion: range,
      physicalCritical: range,
      magicCritical: range,
      physicalCriticalResistance: range,
      magicCriticalResistance: range,
      magicResistance: range,
      statusResistance: range,
    },
  }),
  itemDto({
    id: "item-114",
    name: "一種能力的精鍊石",
    category: "RefineStone",
    refine: { level: 1, kind: 1, agility: { minimum: 1, maximum: 1 } },
  }),
  consumable("Supply", "回復兩種的補給", { supplyHitPoints: 30, supplySkillPoints: 20 }),
  consumable("StatPotion", "能力藥水", { bonus: stats({ intelligence: 2 }) }),
  consumable("ExperienceCapsule", "經驗膠囊", { amount: 70 }),
  consumable("BagExpansion", "背包擴充", { amount: 4 }),
  consumable("StoneBox", "魔石寶箱", { amount: 1 }),
  consumable("RefineBox", "精鍊寶盒", { amount: 2 }),
  consumable("PetEgg", "寵物蛋", { amount: 1, eggPlaceId: 1 }),
  consumable("Elixir", "秘藥", {
    bound: true,
    elixir: { kind: "Experience", multiplier: 1.25, seconds: 600 },
  }),
]
