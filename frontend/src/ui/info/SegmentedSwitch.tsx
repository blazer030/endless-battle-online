import { plainButton } from "../kit/classes"
import { cellFace, focusRing } from "./classes"

type Props<Value extends string | number> = {
  label: string
  options: readonly { readonly value: Value; readonly text: string }[]
  value: Value
  className?: string
  buttonClassName?: string
  desktopHeight?: string
  // 沒選中的底色與字；疊在圖上時要另外給
  offClassName?: string
  onChange: (value: Value) => void
}

export const SegmentedSwitch = <Value extends string | number>({
  label,
  options,
  value,
  className = "",
  buttonClassName = "px-[12px]",
  desktopHeight = "md:h-[36px]",
  offClassName = `${cellFace} text-secondary-200`,
  onChange,
}: Props<Value>) => (
  <div className={`flex gap-[4px] ${className}`} role="group" aria-label={label}>
    {options.map((option) => {
      const isOn = option.value === value
      return (
        <button
          key={option.value}
          type="button"
          className={`${plainButton} ${focusRing} h-[40px] min-w-[44px] rounded-[6px] font-[inherit] text-[14px] ${desktopHeight} ${isOn ? "bg-secondary-50 font-bold text-secondary-900" : offClassName} ${buttonClassName}`}
          aria-pressed={isOn}
          onClick={() => onChange(option.value)}
        >
          {option.text}
        </button>
      )
    })}
  </div>
)
