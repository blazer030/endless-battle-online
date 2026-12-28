import type { LevelUpReport } from "../../game/battleEvents"
import { levelUpPopup } from "../../game/levelUpPopup"
import { CardBlock } from "../kit/CardBlock"
import { number } from "../kit/classes"

const Line = ({ label, value, faded }: { label: string; value: string; faded?: boolean }) => (
  <div className="flex justify-between whitespace-nowrap">
    <span>{label}</span>
    <b className={`font-bold ${faded ? "text-secondary-200" : "text-success-200"}`}>{value}</b>
  </div>
)

// 離開期間升的級：等級、六項成長、熟練度
export const AwayLevelUpCard = ({ report }: { report: LevelUpReport }) => {
  const { level, cells, proficiency } = levelUpPopup(report)
  return (
    <div className="text-[14px] leading-[1.7] tabular-nums">
      <CardBlock>
        <div
          className={`pb-[2px] text-center ${number} text-[18px] leading-[1.6] font-bold text-tertiary-100`}
        >
          {`Lv ${level.from} → ${level.to}`}
        </div>
      </CardBlock>
      <CardBlock>
        {cells.map((cell) => (
          <Line key={cell.label} {...cell} />
        ))}
      </CardBlock>
      {proficiency !== null && (
        <CardBlock>
          <Line label={proficiency.title} value={proficiency.gained} />
          {proficiency.level !== null && <Line label="熟練度等級" value={proficiency.level} />}
          {proficiency.masterySkillName !== null && (
            <Line label="習得奧義" value={proficiency.masterySkillName} />
          )}
        </CardBlock>
      )}
    </div>
  )
}
