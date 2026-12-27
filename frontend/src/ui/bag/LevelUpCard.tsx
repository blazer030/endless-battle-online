import { levelUpCard } from "../../game/bagCard"
import type { LevelUpReport } from "../../game/battleEvents"
import { CardBlock } from "../kit/CardBlock"
import { sans } from "../kit/classes"

const Line = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline whitespace-nowrap">
    <span className="flex-1">{label}</span>
    <b className="font-bold text-success-200">{value}</b>
  </div>
)

// 升級：這次加的熟練度與有成長的能力
export const LevelUpCard = ({ report }: { report: LevelUpReport }) => {
  const { proficiency, growth } = levelUpCard(report)
  return (
    <div
      className={`${sans} text-[13px] leading-[1.75] tabular-nums`}
      role="group"
      aria-label="卡片"
    >
      {proficiency !== null && (
        <CardBlock>
          <Line label={proficiency.title} value={proficiency.gained} />
          {proficiency.level !== null && <div>{proficiency.level}</div>}
          {proficiency.masterySkillName !== null && (
            <Line label="習得奧義" value={proficiency.masterySkillName} />
          )}
        </CardBlock>
      )}
      {growth.length > 0 && (
        <CardBlock>
          {growth.map((line) => (
            <Line key={line.label} {...line} />
          ))}
        </CardBlock>
      )}
    </div>
  )
}
