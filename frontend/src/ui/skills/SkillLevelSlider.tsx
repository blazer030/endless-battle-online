import type { CSSProperties } from "react"
import "./SkillLevelSlider.css"

type Props = {
  skillName: string
  level: number
  maxLevel: number
  // 有新效果的等級：點比較大、下面標數字
  milestones: readonly number[]
  onChange: (level: number) => void
}

// 等級條：一級一個點，下面標頭、尾與有新效果的等級
export const SkillLevelSlider = ({ skillName, level, maxLevel, milestones, onChange }: Props) => {
  const levels = Array.from({ length: maxLevel }, (_, index) => index + 1)
  const at = (stop: number) =>
    ({ "--position": (stop - 1) / Math.max(1, maxLevel - 1) }) as CSSProperties
  const milestone = (stop: number) => milestones.includes(stop) || undefined
  return (
    <div className="skill-level">
      <div className="skill-level__now">
        Lv {level} <small>/ {maxLevel}</small>
      </div>
      <div className="skill-level__bar" style={at(level)}>
        {levels.map((stop) => (
          <i
            key={stop}
            data-testid="level-dot"
            data-milestone={milestone(stop)}
            style={at(stop)}
            aria-hidden="true"
          />
        ))}
        <input
          type="range"
          min={1}
          max={maxLevel}
          step={1}
          value={level}
          aria-label={`${skillName}等級`}
          aria-valuetext={`Lv ${level} / ${maxLevel}`}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </div>
      <div className="skill-level__numbers" aria-hidden="true" data-testid="level-numbers">
        {levels
          .filter((stop) => stop === 1 || stop === maxLevel || milestone(stop))
          .map((stop) => (
            <span key={stop} data-milestone={milestone(stop)} style={at(stop)}>
              {stop}
            </span>
          ))}
      </div>
    </div>
  )
}
