import { monsterStars } from "../../game/infoMonsters"
import { SegmentedSwitch } from "./SegmentedSwitch"

type Props = {
  stars: number
  className?: string
  desktopHeight?: string
  onChange: (stars: number) => void
}

const options = monsterStars.map((star) => ({ value: star as number, text: String(star) }))

export const StarSwitch = ({ stars, className = "", desktopHeight, onChange }: Props) => (
  <div
    className={`flex items-center gap-[10px] text-[13px] whitespace-nowrap text-secondary-200 ${className}`}
  >
    <span aria-hidden>星數</span>
    <SegmentedSwitch
      label="星數"
      className="max-md:flex-1"
      buttonClassName="px-[12px] max-md:flex-1"
      desktopHeight={desktopHeight}
      options={options}
      value={stars}
      onChange={onChange}
    />
  </div>
)
