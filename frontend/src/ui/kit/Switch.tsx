import { useId } from "react"
import { plainButton, sans } from "./classes"

type Props = {
  name: string
  // 名稱下面的字，例如「持有 2」
  note?: string
  on: boolean
  disabled?: boolean
  onChange: (on: boolean) => void
}

// 整列都可以按
export const Switch = ({ name, note, on, disabled = false, onChange }: Props) => {
  const id = useId()
  return (
    <button
      type="button"
      className={`${plainButton} group flex w-full items-center bg-transparent text-left ${sans} text-secondary-50 disabled:text-grey-400`}
      role="switch"
      aria-checked={on}
      aria-label={name}
      aria-describedby={note === undefined ? undefined : id}
      disabled={disabled}
      onClick={() => onChange(!on)}
    >
      <span className="flex-1">
        <b className="block text-[13px] leading-[1.4] font-medium">{name}</b>
        {note !== undefined && (
          <span id={id} className="text-[12px] leading-[1.4] text-secondary-200">
            {note}
          </span>
        )}
      </span>
      <span
        className={`relative h-[26px] w-[44px] flex-none rounded-[13px] transition-colors duration-150 group-disabled:opacity-40 after:absolute after:top-[3px] after:left-[3px] after:size-[20px] after:rounded-full after:bg-secondary-100 after:transition-[translate] after:duration-150 motion-reduce:after:transition-none ${on ? "bg-primary-500 after:translate-x-[18px]" : "bg-secondary-50/22"}`}
      />
    </button>
  )
}
