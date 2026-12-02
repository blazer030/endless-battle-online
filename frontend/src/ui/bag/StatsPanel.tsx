import type { StatChange } from "../../game/bagStats"
import type { CharacterStats } from "../../game/character"

const abilityRows: [keyof CharacterStats, string][] = [
  ["strength", "力量"],
  ["intelligence", "智力"],
  ["life", "生命"],
  ["vitality", "體質"],
  ["agility", "敏捷"],
  ["charisma", "魅力"],
  ["faith", "信仰"],
]

const combatRows: [keyof CharacterStats, string][] = [
  ["attack", "物攻"],
  ["magicAttack", "魔攻"],
  ["defense", "物防"],
  ["magicDefense", "魔防"],
  ["maxHealthPoints", "HP"],
  ["maxManaPoints", "SP"],
]

type Props = {
  stats: CharacterStats | null
  // 打開裝備詳情時：換上（或卸下）後跟目前比，變多綠▲、變少紅▼
  changes?: Record<keyof CharacterStats, StatChange> | null
}

// 能力面板：讀取中只留淡色塊
export const StatsPanel = ({ stats, changes = null }: Props) => (
  <div className="bag__stats" role="group" aria-label="能力與戰鬥數值">
    {(
      [
        ["能力", abilityRows],
        ["戰鬥", combatRows],
      ] as const
    ).map(([title, rows]) => (
      <div key={title}>
        <h4>{title}</h4>
        {rows.map(([key, label]) => (
          <div key={key} className="bag__stat">
            <span>{label}</span>
            <b data-change={changes?.[key]}>
              {stats === null ? "" : stats[key]}
              {changes?.[key] === "up" && <i>▲</i>}
              {changes?.[key] === "down" && <i>▼</i>}
            </b>
          </div>
        ))}
      </div>
    ))}
  </div>
)
