import { plainButton, sans } from "./classes"

type Props<Choice extends string> = {
  label: string
  choices: readonly Choice[]
  selected: Choice
  // 按不到的那幾個
  disabled?: readonly Choice[]
  onSelect: (choice: Choice) => void
}

// 選一個：連成一條的鈕，看起來 32 高，可按範圍上下撐到 44
export const SegmentedControl = <Choice extends string>({
  label,
  choices,
  selected,
  disabled = [],
  onSelect,
}: Props<Choice>) => (
  <div className="flex flex-none" role="group" aria-label={label}>
    {choices.map((choice) => (
      <button
        key={choice}
        type="button"
        className={`${plainButton} relative h-[32px] px-[12px] ${sans} text-[14px] leading-none transition-colors duration-100 first:rounded-l-[6px] last:rounded-r-[6px] after:absolute after:inset-x-0 after:-inset-y-[6px] ${choice === selected ? "bg-tertiary-300 font-bold text-tertiary-900" : "bg-secondary-50/12 font-medium text-secondary-50 enabled:hover:bg-secondary-50/20 enabled:active:bg-secondary-50/30 disabled:bg-secondary-50/7 disabled:text-grey-500"}`}
        aria-pressed={choice === selected}
        disabled={disabled.includes(choice)}
        onClick={() => onSelect(choice)}
      >
        {choice}
      </button>
    ))}
  </div>
)
