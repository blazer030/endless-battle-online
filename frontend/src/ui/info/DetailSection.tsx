import type { ReactNode } from "react"
import { serif } from "../kit/classes"
import { cell } from "./classes"

export const sectionHeading = `m-0 ${serif} text-[17px] leading-[1.4] font-bold tracking-[.05em] text-tertiary-100`
export const line = "border-0 border-solid border-secondary-50/16"

type Props = {
  title: string
  // 標題旁邊的東西
  aside?: ReactNode
  className?: string
  children: ReactNode
}

export const DetailSection = ({ title, aside, className = "", children }: Props) => (
  <section
    className={`${cell} rounded-[8px] px-[14px] pt-[12px] pb-[10px] md:px-[18px] md:pt-[14px] md:pb-[12px] ${className}`}
    aria-label={title}
  >
    <div className="mb-[6px] flex flex-wrap items-center gap-x-[12px] gap-y-[6px]">
      <h3 className={sectionHeading}>{title}</h3>
      {aside}
    </div>
    {children}
  </section>
)
