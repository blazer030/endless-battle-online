import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { MinusIcon, PlusIcon } from "./icons"
import { RoundButton } from "./RoundButton"

const fills = { hp: "bg-error-500", sp: "bg-info-600", quantity: "bg-primary-400" }

const keySteps: Partial<Record<string, 1 | -1>> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
}

type Props = {
  label: string
  fill: keyof typeof fills
  minimum: number
  maximum: number
  // 每一格多少，從 minimum 起算
  step: number
  value: number
  disabled?: boolean
  // 最小值代表關閉時怎麼稱呼（例如「略過」）；有給時，停在最小值就畫成關閉的樣子
  offLabel?: string
  // 數字放在兩顆按鈕中間、滑桿換到下面一行（窄的卡片用）
  stacked?: boolean
  onChange: (value: number) => void
}

export const Slider = ({
  label,
  fill,
  minimum,
  maximum,
  step,
  value,
  disabled = false,
  offLabel,
  stacked = false,
  onChange,
}: Props) => {
  const [isDragging, setIsDragging] = useState(false)
  // 以格數算；目前值不在格線上時，往哪邊按就到那一邊的下一格
  const lastStep = Math.floor((maximum - minimum) / step)
  const position = (value - minimum) / step
  const steps = { 1: Math.floor(position) + 1, [-1]: Math.ceil(position) - 1 }

  const moveTo = (nextStep: number) => {
    const next = minimum + nextStep * step
    if (!disabled && nextStep >= 0 && nextStep <= lastStep && next !== value) onChange(next)
  }

  // 用外框的實際大小換算，舞台縮放時也準；內縮的 11 是高 44 的四分之一。
  // 刻度跟畫握把的一樣（最右端是 maximum），範圍不能整除時按在握把上才不會跳
  const stepAt = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const inset = box.height / 4
    const ratio = (event.clientX - box.left - inset) / (box.width - 2 * inset)
    const pointed = Math.min(1, Math.max(0, ratio)) * (maximum - minimum)
    return Math.min(lastStep, Math.round(pointed / step))
  }

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (disabled) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
    moveTo(stepAt(event))
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = keySteps[event.key]
    if (direction === undefined) return
    event.preventDefault()
    moveTo(steps[direction])
  }

  const ratio = maximum === minimum ? 0 : (value - minimum) / (maximum - minimum)

  const isOff = offLabel !== undefined && value === minimum

  const decrease = (
    <RoundButton
      label={`${label}減少`}
      disabled={disabled || steps[-1] < 0}
      onClick={() => moveTo(steps[-1])}
    >
      <MinusIcon />
    </RoundButton>
  )
  const increase = (
    <RoundButton
      label={`${label}增加`}
      disabled={disabled || steps[1] > lastStep}
      onClick={() => moveTo(steps[1])}
    >
      <PlusIcon />
    </RoundButton>
  )
  const track = (
    <span
      className={`group relative h-[44px] min-w-0 ${stacked ? "-mb-[4px]" : "flex-1"} touch-none outline-none ${disabled ? "" : "cursor-grab active:cursor-grabbing"}`}
      style={{ "--ratio": Math.min(1, Math.max(0, ratio)) } as CSSProperties}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={minimum}
      aria-valuemax={maximum}
      aria-valuenow={value}
      aria-valuetext={isOff ? offLabel : undefined}
      aria-disabled={disabled}
      data-off={isOff ? "" : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={(event) => {
        if (isDragging) moveTo(stepAt(event))
      }}
      onPointerUp={() => setIsDragging(false)}
      onPointerCancel={() => setIsDragging(false)}
      onKeyDown={handleKeyDown}
    >
      <span className="absolute inset-x-0 top-[18px] h-[8px] overflow-hidden rounded-[4px] bg-secondary-50/22">
        {!isOff && (
          <span className={`block h-full w-[calc(11px+(100%-22px)*var(--ratio))] ${fills[fill]}`} />
        )}
      </span>
      <span
        className={`absolute top-[11px] left-[calc((100%-22px)*var(--ratio))] size-[22px] rounded-full ${isOff ? "bg-grey-200" : "bg-secondary-100"} shadow-[inset_0_0_0_1px_var(--color-secondary-700)] drop-shadow-[0_1px_2px_--alpha(var(--color-black)/50%)] transition-[scale] duration-100 group-focus-visible:shadow-[inset_0_0_0_1px_var(--color-secondary-700),0_0_0_2px_var(--color-tertiary-300)] ${isDragging ? "scale-[1.18]" : ""}`}
      />
    </span>
  )

  if (stacked) {
    return (
      <div className="flex flex-col">
        <div className="flex items-center justify-between">
          {decrease}
          <b className="text-[20px] font-bold tabular-nums">{value}</b>
          {increase}
        </div>
        {track}
      </div>
    )
  }
  return (
    <div className="flex items-center gap-[8px]">
      {decrease}
      {track}
      {increase}
    </div>
  )
}
