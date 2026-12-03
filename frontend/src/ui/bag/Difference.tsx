// 跟身上那件比的差值：▲ 綠、▼ 紅、沒差顯示 —
export const Difference = ({ value }: { value: number }) =>
  value === 0 ? (
    <i>—</i>
  ) : (
    <i data-change={value > 0 ? "up" : "down"}>
      <em>{value > 0 ? "▲" : "▼"}</em>
      {Math.abs(value)}
    </i>
  )
