import type { ConsumableKind, ElixirKind, ItemCategory, ItemStatKey } from "./ItemVo"

export const itemCategoryLabels: Record<ItemCategory, string> = {
  Weapon: "武器",
  Head: "頭部",
  Body: "身體",
  Hand: "手部",
  Foot: "腳部",
  Accessory: "飾品",
  Consumable: "消耗品",
  Stone: "魔石",
  RefineStone: "精鍊石",
  Material: "素材",
  Medal: "勳章",
  Key: "鑰匙",
}

export const consumableKindLabels: Record<ConsumableKind, string> = {
  Supply: "補給",
  StatPotion: "能力藥水",
  Elixir: "密藥",
  Capture: "捕捉道具",
  ExperienceCapsule: "經驗膠囊",
  BagExpansion: "背包擴充",
  ProficiencyBook: "熟練手冊",
  StoneBox: "魔石寶箱",
  RefineBox: "精鍊石寶箱",
  PetEgg: "寵物蛋",
}

// 依 ConsumableKind 的註解；沒有列的種類，數值的意義還沒有文件
export const amountMeanings: Partial<Record<ConsumableKind, string>> = {
  Capture: "能力倍率",
  PetEgg: "能力倍率",
  StoneBox: "抽出的魔石顆數",
  RefineBox: "精鍊石等級",
  ProficiencyBook: "技能點",
  ExperienceCapsule: "經驗值",
}

export const elixirKindLabels: Record<ElixirKind, string> = {
  Experience: "經驗",
  JobExperience: "職業經驗",
  // 密藥乘的是角色的戰鬥數值，用角色那邊的名稱
  Attack: "物理傷害",
  Magic: "魔法傷害",
  Defense: "物理護甲",
  MagicDefense: "魔法護甲",
}

export const itemStatLabels: Record<ItemStatKey, string> = {
  strength: "力量",
  intelligence: "智力",
  agility: "敏捷",
  spirit: "精神",
  physicalAttack: "物理攻擊",
  magicAttack: "魔法攻擊",
  physicalArmor: "物理護甲",
  magicArmor: "魔法護甲",
  maxHealthPoints: "HP 上限",
  armorPenetration: "穿甲",
  hit: "命中",
  evasion: "迴避",
  physicalCritical: "物理暴擊",
  magicCritical: "魔法暴擊",
  physicalCriticalResistance: "物理暴擊抵抗",
  magicCriticalResistance: "魔法暴擊抵抗",
  magicResistance: "魔法抵抗",
  statusResistance: "異常狀態抵抗",
}
