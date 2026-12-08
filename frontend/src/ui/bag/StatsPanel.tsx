import { useState } from "react"
import { tabMarks, type StatChange, type StatsTab } from "../../game/bagStats"
import type { CharacterStats } from "../../game/character"
import { formatNumber } from "../../game/format"

type StatKey = keyof CharacterStats

const abilityRows: [StatKey, string][] = [
  ["strength", "力量"],
  ["intelligence", "智力"],
  ["agility", "敏捷"],
  ["spirit", "精神"],
]

const poolRows: [StatKey, string][] = [
  ["maxHealthPoints", "HP"],
  ["maxManaPoints", "SP"],
]

// 物理／魔法對照表：列名＋物理欄＋魔法欄
const tableRows: [string, StatKey, StatKey][] = [
  ["傷害", "physicalDamage", "magicDamage"],
  ["護甲", "physicalArmor", "magicArmor"],
  ["暴擊", "physicalCritical", "magicCritical"],
  ["暴擊抵抗", "physicalCriticalResistance", "magicCriticalResistance"],
]

// 兩欄格逐列排：左欄命中、迴避，右欄魔法抵抗、異常狀態抵抗
const singleRows: [StatKey, string][] = [
  ["hit", "命中"],
  ["magicResistance", "魔法抵抗"],
  ["evasion", "迴避"],
  ["statusResistance", "異常狀態抵抗"],
]

const tabs: [StatsTab, string][] = [
  ["abilities", "能力"],
  ["combat", "戰鬥"],
]

type Props = {
  stats: CharacterStats | null
  // 打開裝備詳情時：換上（或卸下）後跟目前比，變多綠▲、變少紅▼
  changes?: Record<StatKey, StatChange> | null
  // 詳情開著時面板疊在遮罩之上，才能切分頁看預覽
  overDetails?: boolean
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

// 能力面板分「能力」「戰鬥」兩頁，進背包時是能力頁、開關詳情不重設；
// 預覽時沒選的那一頁有變動，名稱後面接 ▲／▼；讀取中只留淡色塊
export const StatsPanel = ({ overDetails = false, ...props }: Props) => {
  const [tab, setTab] = useState<StatsTab>("abilities")
  const marks = tabMarks(props.changes ?? null)
  return (
    <div
      className={`bag__stats${overDetails ? " bag__stats--over-details" : ""}`}
      role="group"
      aria-label="能力與戰鬥數值"
    >
      <div className="bag__stats-tabs" role="tablist" aria-label="能力面板">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
            {tab !== id && marks[id].up && <i data-change="up">▲</i>}
            {tab !== id && marks[id].down && <i data-change="down">▼</i>}
          </button>
        ))}
      </div>
      {tab === "abilities" ? (
        <>
          <div className="bag__stats-abilities">
            <Rows {...props} rows={abilityRows} />
          </div>
          <div className="bag__stats-pools">
            <Rows {...props} rows={poolRows} />
          </div>
        </>
      ) : (
        <>
          <div className="bag__stats-table bag__stats-head">
            <span />
            <span>物理</span>
            <span>魔法</span>
          </div>
          {tableRows.map(([label, physical, magic]) => (
            <div key={label} className="bag__stat bag__stats-table">
              <span>{label}</span>
              <Value {...props} statKey={physical} />
              <Value {...props} statKey={magic} />
            </div>
          ))}
          <div className="bag__stats-singles">
            <Rows {...props} rows={singleRows} />
          </div>
        </>
      )}
    </div>
  )
}
