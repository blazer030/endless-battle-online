export const monsterRarities = ["Common", "Uncommon", "Rare", "Legendary"] as const

export type MonsterRarity = (typeof monsterRarities)[number]

export const rarityLabels: Record<MonsterRarity, string> = {
  Common: "普通",
  Uncommon: "少見",
  Rare: "稀有",
  Legendary: "傳說",
}

export const hatchableLabel = (hatchable: boolean) => (hatchable ? "可以" : "不可以")

// 欄位沒寫時遊戲用的值，與後端 MonsterDefinition.RarityOf、CanHatch 相同：
// 遇敵率 0 是普通、其他少見；任務怪不能孵，其他可以
export const defaultRarity = (encounterRate: number): MonsterRarity =>
  encounterRate === 0 ? "Common" : "Uncommon"

export const defaultHatchable = (exclusiveMissionId: string | null) => exclusiveMissionId === null
