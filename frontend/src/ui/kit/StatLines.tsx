import { formatNumber, formatSigned } from "../../game/format"
import { sans } from "./classes"

type Line = { name: string } & (
  | {
      value: number
      // 跟身上那件差多少；沒給就不顯示
      difference?: number
    }
  // 變後的值，只標變多或變少
  | { result: number; direction: "up" | "down" }
)

type Props = {
  lines: readonly Line[]
  // 不算數的（失效的裝備）：名稱與數值都劃掉、變淡
  struck?: boolean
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

const Direction = ({ direction }: { direction: "up" | "down" }) => (
  <b
    className={`w-[52px] flex-none text-right font-bold ${direction === "up" ? "text-success-200" : "text-error-300"}`}
  >
    {direction === "up" ? "▲" : "▼"}
  </b>
)

// 卡片裡的能力比較：一行一項
export const StatLines = ({ lines, struck = false }: Props) => (
  <ul
    className={`m-0 list-none p-0 ${sans} text-[13px] leading-[1.75] tabular-nums ${struck ? "text-secondary-300 line-through" : ""}`}
    data-struck={struck ? "" : undefined}
  >
    {lines.map((line) => (
      <li key={line.name} className="flex items-baseline whitespace-nowrap">
        <span className="flex-1">{line.name}</span>
        {"result" in line ? (
          <>
            <b className="font-bold">{formatNumber(line.result)}</b>
            <Direction direction={line.direction} />
          </>
        ) : (
          <>
            <b className="font-bold">{line.value === 0 ? "0" : formatSigned(line.value)}</b>
            {line.difference !== undefined && <Difference value={line.difference} />}
          </>
        )}
      </li>
    ))}
  </ul>
)
