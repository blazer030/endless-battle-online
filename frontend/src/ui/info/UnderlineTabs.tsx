import { plainButton } from "../kit/classes"

type Props<Value extends string> = {
  label: string
  options: readonly { readonly value: Value; readonly text: string; readonly count?: number }[]
  // null 是都沒選
  value: Value | null
  onChange: (value: Value) => void
}

// 文字加底線的選擇；放不下時手機左右捲、電腦換行
export const UnderlineTabs = <Value extends string>({
  label,
  options,
  value,
  onChange,
}: Props<Value>) => (
  <div
    className="flex overscroll-x-contain md:flex-wrap max-md:w-full max-md:overflow-x-auto max-md:px-[4px] max-md:select-none max-md:[scrollbar-width:none]"
    role="group"
    aria-label={label}
  >
    {options.map((option) => {
      const isOn = option.value === value
      return (
        <button
          key={option.value}
          type="button"
          className={`${plainButton} relative h-[46px] flex-none bg-transparent px-[11px] font-[inherit] text-[15px] whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-400 hover:text-secondary-50 active:opacity-70 ${isOn ? "font-bold text-secondary-50 after:absolute after:inset-x-[9px] after:bottom-0 after:h-[3px] after:rounded-[2px] after:bg-tertiary-300" : "text-secondary-200"}`}
          aria-pressed={isOn}
          onClick={() => onChange(option.value)}
        >
          {option.text}
          {option.count !== undefined && (
            <>
              {" "}
              <small className="text-[12px] tabular-nums">{option.count}</small>
            </>
          )}
        </button>
      )
    })}
  </div>
)
