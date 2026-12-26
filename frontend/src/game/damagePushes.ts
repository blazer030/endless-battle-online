import type { StageTarget } from "./battleEvents"

// 還在畫面上的傷害數字（由舊到新）每一組往上推幾行：同一個目標最新的一組在原位；
// 一組的第一行在上、其餘往下排，所以舊的一組讓出自己與後面各組的行數，不含最新那一組
export const damagePushes = (groups: readonly { target: StageTarget; lines: number }[]): number[] =>
  groups.map(({ target }, index) =>
    groups
      .slice(index)
      .filter((group) => group.target === target)
      .slice(0, -1)
      .reduce((pushed, { lines }) => pushed + lines, 0),
  )
