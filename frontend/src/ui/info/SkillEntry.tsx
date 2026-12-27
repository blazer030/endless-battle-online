import { line } from "./DetailSection"
import { rowName } from "./DetailRow"

type Props = { name: string; rate: string; effects: readonly string[] }

// 怪物的技能與武器附帶的技能
export const SkillEntry = ({ name, rate, effects }: Props) => (
  <div className={`${line} border-b py-[9px] text-[14px] last:border-b-0`}>
    <b className={`${rowName} mr-[10px]`}>{name}</b>
    <span className="text-[13px] text-secondary-200">{rate}</span>
    {effects.map((effect, index) => (
      <p key={index} className="m-0 mt-[2px] text-success-200">
        {effect}
      </p>
    ))}
  </div>
)
