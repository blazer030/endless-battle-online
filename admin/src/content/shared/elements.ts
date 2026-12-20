export const contentElements = ["None", "Earth", "Water", "Fire", "Wood", "Wind", "Poison"] as const

export type ContentElement = (typeof contentElements)[number]

// 技能屬性效果的屬性：六個屬性與每回合隨機；沒有無屬性（怪物的屬性才有）
export const skillEffectElements = [
  "Earth",
  "Water",
  "Fire",
  "Wood",
  "Wind",
  "Poison",
  "Random",
] as const

export type SkillEffectElement = (typeof skillEffectElements)[number]

export const elementLabels: Record<ContentElement, string> = {
  None: "無",
  Earth: "地",
  Water: "水",
  Fire: "火",
  Wood: "木",
  Wind: "風",
  Poison: "毒",
}
