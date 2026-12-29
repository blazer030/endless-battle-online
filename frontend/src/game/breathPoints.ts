// 由 scripts/check-breath-points.ts 直接用 node 執行，所以匯入要寫副檔名
import type { SkillEffectTable, SupportMotion } from "./skillEffectTable.ts"

// 從嘴巴出來的輔助技動作，跟吐息用同一個起點
export const isBreathMotion = (motion: SupportMotion | undefined) =>
  motion === "frost" || motion === "devour"

const breathes = (table: SkillEffectTable, skillId: string) =>
  table.attackSkills[skillId]?.magic?.delivery === "breath" ||
  (table.supportSkills[skillId] ?? []).some(({ motion }) => isBreathMotion(motion))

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
