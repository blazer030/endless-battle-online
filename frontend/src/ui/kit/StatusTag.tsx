import { sans } from "./classes"

// 平常、不好的狀態（失效）、選不了的原因（已鑲嵌）、少見的（稀有）
const kinds = {
  plain: "bg-primary-600",
  error: "bg-error-600",
  muted: "bg-grey-600",
  rare: "bg-tertiary-600",
}

type Props = {
  // 很短的字，例如「入住中」
  children: string
  kind?: keyof typeof kinds
}

export const StatusTag = ({ children, kind = "plain" }: Props) => (
  <span
    className={`flex-none rounded-[2px] ${kinds[kind]} px-[6px] py-[4px] ${sans} text-[11px] leading-none font-bold whitespace-nowrap text-secondary-50`}
  >
    {children}
  </span>
)
