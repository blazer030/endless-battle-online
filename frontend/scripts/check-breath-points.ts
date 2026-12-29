// 正式內容裡每隻會吐息的怪物，外觀表都要有牠的吐息點；測試不讀正式內容，所以放在 pnpm check
import { readFileSync } from "node:fs"
import { monstersWithoutBreathPoint } from "../src/game/breathPoints.ts"
import { skillEffectTable } from "../src/game/skillEffectTable.ts"

const content = new URL("../../backend/content/monster-skills.json", import.meta.url)
const { monsterSkills } = JSON.parse(readFileSync(content, "utf8")) as {
  monsterSkills: { monsterId: string; skillId: string }[]
}

const missing = monstersWithoutBreathPoint(skillEffectTable, monsterSkills)
if (missing.length > 0) {
  console.error(
    `check failed: src/game/skillEffectTable.ts 的 breathPoints 缺這些會吐息的怪物：${missing.join("、")}`,
  )
  process.exitCode = 1
}
