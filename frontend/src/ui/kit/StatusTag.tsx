import { sans } from "./classes"

// 平常、不好的狀態（失效）、選不了的原因（已鑲嵌）、少見的（稀有）、最少見的（傳說）
const kinds = {
  plain: "bg-primary-600 text-secondary-50",
  error: "bg-error-600 text-secondary-50",
  muted: "bg-grey-600 text-secondary-50",
  rare: "bg-tertiary-600 text-secondary-50",
  legendary:
    "bg-linear-to-b from-tertiary-100 to-tertiary-400 text-tertiary-900 shadow-[0_0_8px_--alpha(var(--color-tertiary-300)/75%)]",
}

type Props = {
  // 很短的字，例如「入住中」
  children: string
  kind?: keyof typeof kinds
}

export const StatusTag = ({ children, kind = "plain" }: Props) => (
  <span
    className={`flex-none rounded-[2px] ${kinds[kind]} px-[6px] py-[4px] ${sans} text-[11px] leading-none font-bold whitespace-nowrap`}
  >
    {children}
  </span>
)
