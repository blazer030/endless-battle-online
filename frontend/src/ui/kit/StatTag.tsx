import { sans, tagSizes, type TagSize } from "./classes"

type Props = {
  name: string
  // 帶正負號或倍率的字，例如 +15、×1.05
  value: string
  // 對玩家不利的值
  negative?: boolean
  size?: TagSize
}

export const StatTag = ({ name, value, negative = false, size = "medium" }: Props) => (
  <span
    className={`rounded-[3px] bg-secondary-50/12 px-[7px] ${sans} ${tagSizes[size]} font-medium whitespace-nowrap text-secondary-50 tabular-nums`}
  >
    {name}
    <b className={`ml-[5px] font-bold ${negative ? "text-error-300" : "text-success-200"}`}>
      {value}
    </b>
  </span>
)
