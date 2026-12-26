import { number, plainButton, sans } from "./classes"

type Props = {
  levels: readonly number[]
  selected: number
  onSelect: (level: number) => void
}

// 分頁下面的第二層單選；按鈕高 44，看得到的底色上下各內縮 7
export const LevelRow = ({ levels, selected, onSelect }: Props) => (
  <div className="flex h-[48px] flex-none items-center border-0 border-b border-solid border-secondary-50/18 px-[8px]">
    <span
      className={`mr-[4px] ${sans} text-[13px] leading-none font-medium text-secondary-200`}
      aria-hidden
    >
      Lv
    </span>
    {levels.map((level) => {
      const isSelected = level === selected
      return (
        <button
          key={level}
          type="button"
          className={`${plainButton} relative isolate h-[44px] flex-1 bg-transparent ${number} text-[15px] leading-none font-bold before:absolute before:inset-x-[2px] before:inset-y-[7px] before:-z-1 before:rounded-[4px] active:opacity-70 ${isSelected ? "text-secondary-900 before:bg-secondary-50" : "text-secondary-200 before:bg-secondary-50/8"}`}
          aria-label={`Lv ${level}`}
          aria-pressed={isSelected}
          onClick={() => onSelect(level)}
        >
          {level}
        </button>
      )
    })}
  </div>
)
