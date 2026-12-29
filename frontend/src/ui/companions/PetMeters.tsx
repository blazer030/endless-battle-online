import { experienceBar, intimacyRatio } from "../../game/companions"
import type { Pet } from "../../game/pets"
import { ProgressBar, type ProgressBarTone } from "../kit/ProgressBar"

type MeterProps = { name: string; ratio: number; value: string; tone?: ProgressBarTone }

// 一條量條：名稱、條、數字排成一行
export const Meter = ({ name, ratio, value, tone }: MeterProps) => (
  <div className="grid grid-cols-[58px_1fr_auto] items-center gap-[8px] text-[13px] leading-[20px] tabular-nums">
    <span className="text-secondary-200">{name}</span>
    <ProgressBar label={name} value={ratio} tone={tone} height={6} />
    <b className="min-w-[82px] text-right font-bold">{value}</b>
  </div>
)

export const ExperienceMeter = ({ pet }: { pet: Pet }) => {
  const { ratio, text } = experienceBar(pet)
  return <Meter name="經驗" ratio={ratio} value={text} />
}

export const IntimacyMeter = ({ pet }: { pet: Pet }) => (
  <Meter
    name="親密"
    ratio={intimacyRatio(pet.intimacy)}
    value={`${pet.intimacy} / 100`}
    tone="softRed"
  />
)
