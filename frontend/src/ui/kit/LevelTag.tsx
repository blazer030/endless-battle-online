import { number } from "./classes"

type Props = { level: number }

export const LevelTag = ({ level }: Props) => (
  <span
    className={`rounded-[3px] bg-primary-600 px-[8px] py-px ${number} text-[11px] leading-[1.6] font-bold tracking-[.08em] whitespace-nowrap text-secondary-50`}
  >
    Lv {level}
  </span>
)
