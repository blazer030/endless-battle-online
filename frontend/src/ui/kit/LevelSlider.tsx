import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { sliderKeySteps } from "./sliderKeys"

type Props = {
  label: string
  level: number
  // 從 1 到這一級
  maximum: number
  // 畫大點的等級
  marked: readonly number[]
  onChange: (level: number) => void
}

// 等級滑桿：一級一個點，沒有加減鈕。頭尾的握把會超出 11，左右要留空
export const LevelSlider = ({ label, level, maximum, marked, onChange }: Props) => {
  const [isDragging, setIsDragging] = useState(false)
  const steps = Math.max(1, maximum - 1)
  const at = (stop: number) => `${((stop - 1) / steps) * 100}%`

  const moveTo = (next: number) => {
    if (next >= 1 && next <= maximum && next !== level) onChange(next)
  }

  // 用外框的實際大小換算，舞台縮放時也準
  const levelAt = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
    return 1 + Math.round(ratio * steps)
  }

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
    moveTo(levelAt(event))
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = sliderKeySteps[event.key]
    if (direction === undefined) return
    event.preventDefault()
    moveTo(level + direction)
  }

  const rail = "absolute top-[19px] left-0 h-[6px] rounded-[3px]"
  return (
    <span
      className="group relative block h-[44px] cursor-grab touch-none outline-none active:cursor-grabbing"
      style={{ "--at": at(level) } as CSSProperties}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={maximum}
      aria-valuenow={level}
      onPointerDown={handlePointerDown}
      onPointerMove={(event) => {
        if (isDragging) moveTo(levelAt(event))
      }}
      onPointerUp={() => setIsDragging(false)}
      onPointerCancel={() => setIsDragging(false)}
      onKeyDown={handleKeyDown}
    >
      <span className={`${rail} w-full bg-secondary-50/22`} />
      <span className={`${rail} w-(--at) bg-tertiary-300`} />
      {Array.from({ length: maximum }, (_, index) => index + 1).map((stop) => {
        const isMarked = marked.includes(stop)
        return (
          <span
            key={stop}
            className={`absolute top-1/2 -translate-1/2 rounded-full ${isMarked ? "size-[12px]" : "size-[6px]"} ${stop <= level ? "bg-tertiary-100" : "bg-secondary-300"}`}
            style={{ left: at(stop) }}
            data-testid="level-dot"
            data-marked={isMarked ? "" : undefined}
          />
        )
      })}
      <span
        className={`absolute top-1/2 left-(--at) size-[22px] -translate-1/2 rounded-full bg-secondary-100 shadow-[inset_0_0_0_1px_var(--color-secondary-700)] transition-[scale] duration-100 group-focus-visible:shadow-[inset_0_0_0_1px_var(--color-secondary-700),0_0_0_2px_var(--color-tertiary-300)] ${isDragging ? "scale-[1.18]" : ""}`}
      />
    </span>
  )
}
