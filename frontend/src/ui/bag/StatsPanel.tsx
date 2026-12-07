import type { StatChange } from "../../game/bagStats"
import type { CharacterStats } from "../../game/character"
import { formatNumber } from "../../game/format"

type StatKey = keyof CharacterStats

const abilityRows: [StatKey, string][] = [
  ["strength", "力量"],
  ["intelligence", "智力"],
  ["agility", "敏捷"],
  ["spirit", "精神"],
]

// 物理／魔法對照表：列名＋物理欄＋魔法欄
const tableRows: [string, StatKey, StatKey][] = [
  ["傷害", "physicalDamage", "magicDamage"],
  ["護甲", "physicalArmor", "magicArmor"],
]

const accuracyRows: [StatKey, string][] = [
  ["hit", "命中"],
  ["evasion", "迴避"],
]

const poolRows: [StatKey, string][] = [
  ["maxHealthPoints", "HP"],
  ["maxManaPoints", "SP"],
]

type Props = {
  stats: CharacterStats | null
  // 打開裝備詳情時：換上（或卸下）後跟目前比，變多綠▲、變少紅▼
  changes?: Record<StatKey, StatChange> | null
}

// 數字；▲▼ 放在數字左邊，不佔欄寬
const Value = ({ stats, changes, statKey }: Props & { statKey: StatKey }) => {
  const change = changes?.[statKey]
  return (
    <b data-change={change}>
      {change === "up" && <i>▲</i>}
      {change === "down" && <i>▼</i>}
      {stats === null ? "" : formatNumber(stats[statKey])}
    </b>
  )
}

const Rows = ({ rows, ...props }: Props & { rows: [StatKey, string][] }) =>
  rows.map(([key, label]) => (
    <div key={key} className="bag__stat">
      <span>{label}</span>
      <Value {...props} statKey={key} />
    </div>
  ))

// 能力面板：左欄四項能力，右欄物理／魔法對照表＋命中、迴避，底列 HP｜SP；讀取中只留淡色塊
export const StatsPanel = (props: Props) => (
  <div className="bag__stats" role="group" aria-label="能力與戰鬥數值">
    <div>
      <h4>能力</h4>
      <Rows {...props} rows={abilityRows} />
    </div>
    <div>
      <h4 className="bag__stats-table">
        <span>戰鬥</span>
        <span>物理</span>
        <span>魔法</span>
      </h4>
      {tableRows.map(([label, physical, magic]) => (
        <div key={label} className="bag__stat bag__stats-table">
          <span>{label}</span>
          <Value {...props} statKey={physical} />
          <Value {...props} statKey={magic} />
        </div>
      ))}
      <div className="bag__stats-accuracy">
        <Rows {...props} rows={accuracyRows} />
      </div>
    </div>
    <div className="bag__stats-pools">
      <Rows {...props} rows={poolRows} />
    </div>
  </div>
)
