import { sans } from "./classes"

type Props = {
  // 很短的字，例如「入住中」
  children: string
}

export const StatusTag = ({ children }: Props) => (
  <span
    className={`rounded-[2px] bg-primary-600 px-[6px] py-[4px] ${sans} text-[11px] leading-none font-bold whitespace-nowrap text-secondary-50`}
  >
    {children}
  </span>
)
