import type { InventoryItem, StatBonus } from "./inventory"

// 裝備加成的加減與後端相同的進位；只 import 型別，inventory.ts 也能用
const bonusKeys = [
  "strength",
  "intelligence",
  "agility",
  "spirit",
  "attack",
  "magicAttack",
  "defense",
  "magicDefense",
  "maxHealthPoints",
  "armorPenetration",
  "hit",
  "evasion",
  "physicalCritical",
  "magicCritical",
  "physicalCriticalResistance",
  "magicCriticalResistance",
  "magicResistance",
  "statusResistance",
] as const satisfies readonly (keyof StatBonus)[]

export const combineBonus = (left: StatBonus, right: StatBonus, sign: 1 | -1): StatBonus =>
  Object.fromEntries(bonusKeys.map((key) => [key, left[key] + sign * right[key]])) as StatBonus

export const zeroBonus = Object.fromEntries(bonusKeys.map((key) => [key, 0])) as StatBonus

// 一件裝備的貢獻＝本體＋精鍊＋各孔擲出的加成
export const equipmentContribution = (
  item: Pick<InventoryItem, "bonus" | "refineBonus" | "sockets">,
): StatBonus =>
  item.sockets.reduce(
    (sum, socket) => combineBonus(sum, socket.rolled, 1),
    combineBonus(item.bonus, item.refineBonus, 1),
  )

// 同後端：先取到小數 6 位，再 .5 遠離零進位
export const roundLikeServer = (value: number) => {
  const trimmed = Number(value.toFixed(6))
  return Math.sign(trimmed) * Math.round(Math.abs(trimmed))
}
