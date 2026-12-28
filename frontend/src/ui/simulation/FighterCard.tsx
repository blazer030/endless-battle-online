import type { SideSnapshot, SimulatedSide } from "../../game/battleSimulation"
import { formatNumber } from "../../game/format"
import { number, serif } from "../kit/classes"
import { ProgressBar, type ProgressBarTone } from "../kit/ProgressBar"

type PointsProps = { label: string; value: number; maximum: number; tone: ProgressBarTone }

const Points = ({ label, value, maximum, tone }: PointsProps) => (
  <div className="tabular-nums">
    <div className="flex items-center justify-between text-[11px] leading-[14px]">
      <span className="font-medium text-secondary-200">{label}</span>
      <b>
        {formatNumber(value)} / {formatNumber(maximum)}
      </b>
    </div>
    <ProgressBar label={label} value={maximum === 0 ? 0 : value / maximum} tone={tone} />
  </div>
)

type Props = {
  side: Pick<SimulatedSide, "name" | "level">
  points: SideSnapshot
  // 怪物沒有 SP
  showsMana?: boolean
}

// 舞台上緣的一張：名字、等級、HP（與 SP）
export const FighterCard = ({ side, points, showsMana = false }: Props) => (
  <div
    className="min-w-0 rounded-[6px] bg-black/70 px-[9px] pt-[5px] pb-[6px] text-secondary-50"
    role="group"
    aria-label={side.name}
  >
    <div className="flex items-baseline gap-[6px]">
      <b className={`min-w-0 truncate ${serif} text-[13px] leading-[20px] font-bold`}>
        {side.name}
      </b>
      <span
        className={`ml-auto flex-none ${number} text-[11px] leading-[20px] font-bold text-secondary-200`}
      >
        Lv {side.level}
      </span>
    </div>
    <Points label="HP" value={points.healthPoints} maximum={points.maxHealthPoints} tone="red" />
    {showsMana && (
      <Points label="SP" value={points.manaPoints} maximum={points.maxManaPoints} tone="blue" />
    )}
  </div>
)
