import { SegmentedSwitch } from "./SegmentedSwitch"

type Props = {
  // 可以選的星數
  levels: readonly number[]
  stars: number
  className?: string
  height?: string
  onChange: (stars: number) => void
}

export const StarSwitch = ({ levels, stars, className = "", height, onChange }: Props) => (
  <div
    className={`flex items-center gap-[10px] text-[13px] whitespace-nowrap text-secondary-200 ${className}`}
  >
    <span aria-hidden>星數</span>
    <SegmentedSwitch
      label="星數"
      className="max-md:flex-1"
      buttonClassName="px-[12px] max-md:flex-1"
      height={height}
      options={levels.map((level) => ({ value: level, text: String(level) }))}
      value={stars}
      onChange={onChange}
    />
  </div>
)
