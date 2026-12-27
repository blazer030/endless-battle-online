import { formatNumber, formatSigned } from "../../game/format"
import { sans } from "./classes"

type Line = {
  name: string
  value: number
  // 跟身上那件差多少；沒給就不顯示
  difference?: number
}

const Difference = ({ value }: { value: number }) => {
  const look = value > 0 ? "text-success-200" : value < 0 ? "text-error-300" : "text-secondary-200"
  const sign = value > 0 ? "▲" : "▼"
  return (
    <b className={`w-[52px] flex-none text-right font-bold ${look}`}>
      {value === 0 ? "—" : `${sign}${formatNumber(Math.abs(value))}`}
    </b>
  )
}

// 卡片裡的能力比較：一行一項
export const StatLines = ({ lines }: { lines: readonly Line[] }) => (
  <ul className={`m-0 list-none p-0 ${sans} text-[13px] leading-[1.75] tabular-nums`}>
    {lines.map(({ name, value, difference }) => (
      <li key={name} className="flex items-baseline whitespace-nowrap">
        <span className="flex-1">{name}</span>
        <b className="font-bold">{formatSigned(value)}</b>
        {difference !== undefined && <Difference value={difference} />}
      </li>
    ))}
  </ul>
)
