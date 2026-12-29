// 由 scripts/check-breath-points.ts 直接用 node 執行，所以匯入要寫副檔名
import type { SkillEffectTable } from "./skillEffectTable.ts"

const breathes = (table: SkillEffectTable, skillId: string) =>
  table.attackSkills[skillId]?.magic?.delivery === "breath" ||
  (table.supportSkills[skillId] ?? []).some(
    ({ motion }) => motion === "frost" || motion === "devour",
  )

// 會吐息、表裡卻沒有吐息點的怪物
export const monstersWithoutBreathPoint = (
  table: SkillEffectTable,
  monsterSkills: readonly { readonly monsterId: string; readonly skillId: string }[],
): string[] => {
  const breathing = monsterSkills.filter(({ skillId }) => breathes(table, skillId))
  return [...new Set(breathing.map(({ monsterId }) => monsterId))].filter(
    (monsterId) => !(monsterId in table.breathPoints),
  )
}
