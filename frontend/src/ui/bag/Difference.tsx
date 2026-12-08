import { formatNumber } from "../../game/format"

// 跟身上那件比的差值：▲ 綠、▼ 紅、沒差顯示 —；數字千分位
export const Difference = ({ value }: { value: number }) =>
  value === 0 ? (
    <i>—</i>
  ) : (
    <i data-change={value > 0 ? "up" : "down"}>
      <em>{value > 0 ? "▲" : "▼"}</em>
      {formatNumber(Math.abs(value))}
    </i>
  )
