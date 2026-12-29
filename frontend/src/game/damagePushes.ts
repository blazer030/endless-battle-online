import type { StageTarget } from "./battleEvents"

// 還在畫面上的傷害數字（由舊到新）每一組往上推幾行：同一個目標最新的一組在原位；
// 一組的第一行在上、其餘往下排，所以舊的一組讓出自己與後面各組的行數，不含最新那一組
export const damagePushes = (
  groups: readonly { target: StageTarget; lines: number }[],
): number[] => {
  // 從最新的一組倒著累計，每個目標分開計數。連擊時不必替每一組重建剩餘的清單。
  const above: Partial<Record<StageTarget, number>> = {}
  const pushes: number[] = []
  for (let index = groups.length - 1; index >= 0; index--) {
    const { target, lines } = groups[index]
    const previous = above[target]
    const push = previous === undefined ? 0 : previous + lines
    above[target] = push
    pushes[index] = push
  }
  return pushes
}

export type DamageGroup = {
  readonly id: number
  readonly target: StageTarget
  readonly lines: number
  // 第一個數字命中的時間
  readonly landsAt: number
}

// 每一組（照 id）往上推幾行，以及每個目標推得最多的幾行。
// 新舊看命中的時間：出手順序與命中順序不同時，最晚命中的仍在原位
export const damageStacks = (groups: readonly DamageGroup[]) => {
  const ordered = groups.toSorted((a, b) => a.landsAt - b.landsAt)
  const pushes = damagePushes(ordered)
  const largestPush: Record<StageTarget, number> = { hero: 0, monster: 0, pet: 0 }
  ordered.forEach(({ target }, index) => {
    largestPush[target] = Math.max(largestPush[target], pushes[index])
  })
  return { pushes: new Map(ordered.map(({ id }, index) => [id, pushes[index]])), largestPush }
}
