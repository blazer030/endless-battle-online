import type { ReactNode } from "react"

export const InfoTag = ({ children }: { children: ReactNode }) => (
  <span className="inline-block rounded-[3px] bg-secondary-50/16 px-[7px] text-[12px] leading-[20px] font-medium whitespace-nowrap">
    {children}
  </span>
)
