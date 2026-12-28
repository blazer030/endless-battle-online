export type ProgressBarTone = "gold" | "red" | "blue"

const fills: Record<ProgressBarTone, string> = {
  gold: "bg-tertiary-300",
  red: "bg-error-400",
  blue: "bg-info-400",
}

type Props = {
  label: string
  // 0 到 1
  value: number
  tone?: ProgressBarTone
  height?: 4 | 5
}

export const ProgressBar = ({ label, value, tone = "gold", height = 4 }: Props) => {
  const percentage = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div
      className="overflow-hidden rounded-[2px] bg-secondary-50/28"
      style={{ height }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentage}
      data-tone={tone}
    >
      <div className={`h-full ${fills[tone]}`} style={{ width: `${percentage}%` }} />
    </div>
  )
}
