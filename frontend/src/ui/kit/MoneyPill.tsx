import { Amount } from "./Amount"

type Props = {
  // 讀取中是 null
  amount: number | null
}

// 只是顯示，不能按
export const MoneyPill = ({ amount }: Props) => (
  <span className="inline-flex h-[28px] items-center rounded-[14px] bg-black/55 pr-[12px] pl-[8px] text-secondary-50">
    <Amount value={amount} />
  </span>
)
