import type { ReactNode } from "react"

export const InfoTag = ({
  className = "bg-secondary-50/16",
  children,
}: {
  className?: string
  children: ReactNode
}) => (
  <span
    className={`inline-block rounded-[3px] px-[7px] text-[12px] leading-[20px] font-medium whitespace-nowrap ${className}`}
  >
    {children}
  </span>
)
