import { plainButton, sans } from "./classes"

type Props<Choice extends string> = {
  label: string
  choices: readonly Choice[]
  selected: Choice
  onSelect: (choice: Choice) => void
}

// 三選一：連成一條的鈕，看起來 32 高，可按範圍上下撐到 44
export const SegmentedControl = <Choice extends string>({
  label,
  choices,
  selected,
  onSelect,
}: Props<Choice>) => (
  <div className="flex flex-none" role="group" aria-label={label}>
    {choices.map((choice) => (
      <button
        key={choice}
        type="button"
        className={`${plainButton} relative h-[32px] px-[12px] ${sans} text-[14px] leading-none transition-colors duration-100 first:rounded-l-[6px] last:rounded-r-[6px] after:absolute after:inset-x-0 after:-inset-y-[6px] ${choice === selected ? "bg-tertiary-300 font-bold text-tertiary-900" : "bg-secondary-50/12 font-medium text-secondary-50 hover:bg-secondary-50/20 active:bg-secondary-50/30"}`}
        aria-pressed={choice === selected}
        onClick={() => onSelect(choice)}
      >
        {choice}
      </button>
    ))}
  </div>
)
