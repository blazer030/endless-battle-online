import { plainButton, sans } from "./classes"
import { ProgressBar } from "./ProgressBar"

// dimmed：這一部分已經滿了，不會再加
type Part = { text: string; dimmed?: boolean }

type Fruit = {
  // 給輔助技術的完整說明
  label: string
  size: "small" | "medium"
  picture: string
  bonus: Part
  love: Part
  disabled?: boolean
  onPress: () => void
}

type Props = {
  // 加哪一項、已經加了多少、離滿還有多少（0 到 1）
  name: string
  value: string
  ratio: number
  fruits: readonly Fruit[]
}

// 欄頭的價格跟下面每一列的果實對齊
export const fruitColumns = "grid grid-cols-[1fr_96px_96px] items-center gap-[8px] px-[6px]"

const FruitButton = ({ label, size, picture, bonus, love, disabled, onPress }: Fruit) => (
  <button
    type="button"
    className={`${plainButton} flex h-[56px] items-center gap-[4px] rounded-[6px] bg-secondary-50/16 px-[6px] ${sans} text-secondary-50 transition-[scale,background-color,opacity] duration-100 enabled:hover:bg-secondary-50/24 enabled:active:scale-96 enabled:active:bg-secondary-50/32 disabled:opacity-45`}
    aria-label={label}
    disabled={disabled}
    onClick={onPress}
  >
    <img
      className={`flex-none object-contain ${size === "small" ? "mx-[4px] size-[26px]" : "size-[34px]"}`}
      src={picture}
      alt=""
    />
    <span className="grid flex-1 text-right text-[13px] leading-[18px] font-bold tabular-nums">
      <span
        className={bonus.dimmed ? "text-grey-500" : "text-success-200"}
        data-dimmed={bonus.dimmed ? "" : undefined}
      >
        {bonus.text}
      </span>
      <span
        className={love.dimmed ? "text-grey-500" : "text-error-300"}
        data-dimmed={love.dimmed ? "" : undefined}
      >
        {love.text}
      </span>
    </span>
  </button>
)

// 餵果實的一列：左邊是這一項加了多少，右邊是能餵的果實
export const FruitRow = ({ name, value, ratio, fruits }: Props) => (
  <div className={`${fruitColumns} h-[72px] ${sans} text-secondary-50`}>
    <span className="grid gap-[8px]">
      <span className="flex justify-between text-[14px] font-medium">
        {name}
        <b className="font-bold text-success-200 tabular-nums">{value}</b>
      </span>
      <ProgressBar label={name} value={ratio} tone="green" height={6} />
    </span>
    {fruits.map((fruit) => (
      <FruitButton key={fruit.label} {...fruit} />
    ))}
  </div>
)
