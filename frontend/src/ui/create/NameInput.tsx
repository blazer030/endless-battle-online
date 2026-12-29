import { CharacterNameMaxLength, shownNameLength } from "../../game/names"
import { isConfirmKey } from "../confirmKey"
import { Button } from "../kit/Button"
import { sans } from "../kit/classes"

type Props = {
  value: string
  // 不能用的原因，蓋掉字數
  error: string | null
  canAccept: boolean
  onChange: (value: string) => void
  onAccept: () => void
}

export const NameInput = ({ value, error, canAccept, onChange, onAccept }: Props) => {
  const isBad = error !== null
  return (
    <>
      <div className="relative">
        <input
          className={`m-0 box-border block h-[44px] w-full rounded-[6px] border-0 bg-secondary-50/10 pl-[12px] ${sans} text-[16px] font-medium text-secondary-50 caret-tertiary-300 outline-none ${isBad ? "pr-[120px] shadow-[inset_0_0_0_1.5px_var(--color-error-300)]" : "pr-[60px] shadow-[inset_0_0_0_1px_--alpha(var(--color-secondary-50)/40%)] focus:shadow-[inset_0_0_0_1.5px_var(--color-tertiary-300)]"}`}
          type="text"
          value={value}
          aria-label="名字"
          aria-invalid={isBad}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (isConfirmKey(event)) onAccept()
          }}
        />
        <span
          className={`pointer-events-none absolute top-0 right-[12px] text-[13px] leading-[44px] font-medium tabular-nums ${isBad ? "text-error-300" : "text-secondary-200"}`}
          role={isBad ? "alert" : undefined}
        >
          {error ?? `${shownNameLength(value)} / ${CharacterNameMaxLength}`}
        </span>
      </div>
      <Button kind="primary" disabled={!canAccept} onClick={onAccept}>
        就這樣
      </Button>
    </>
  )
}
