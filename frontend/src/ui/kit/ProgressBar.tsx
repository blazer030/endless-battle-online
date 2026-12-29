export type ProgressBarTone =
  "gold" | "red" | "blue" | "softRed" | "softBlue" | "green" | "brightGreen"

const fills: Record<ProgressBarTone, string> = {
  gold: "bg-tertiary-300",
  red: "bg-error-400",
  blue: "bg-info-400",
  // 寵物的親密、登場率與果實
  softRed: "bg-error-300",
  softBlue: "bg-info-300",
  green: "bg-success-200",
  // 可以回報的委託，底色也是綠的
  brightGreen: "bg-success-300",
}

type Props = {
  // 沒給就只是圖：外層已經說了數字
  label?: string
  // 0 到 1
  value: number
  tone?: ProgressBarTone
  height?: 4 | 5 | 6
}

export const ProgressBar = ({ label, value, tone = "gold", height = 4 }: Props) => {
  const percentage = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div
      className="overflow-hidden rounded-[3px] bg-secondary-50/28"
      style={{ height }}
      {...(label === undefined
        ? { "aria-hidden": true }
        : {
            role: "progressbar",
            "aria-label": label,
            "aria-valuemin": 0,
            "aria-valuemax": 100,
            "aria-valuenow": percentage,
          })}
      data-tone={tone}
    >
      <div className={`h-full ${fills[tone]}`} style={{ width: `${percentage}%` }} />
    </div>
  )
}
