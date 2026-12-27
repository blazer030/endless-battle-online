import type { ReactNode } from "react"
import { serif } from "../kit/classes"
import { cell } from "./classes"

export const sectionHeading = `m-0 ${serif} text-[17px] leading-[1.4] font-bold tracking-[.05em] text-tertiary-100`
export const line = "border-0 border-solid border-secondary-50/16"

export const DetailSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section
    className={`${cell} rounded-[8px] px-[14px] pt-[12px] pb-[10px] md:px-[18px] md:pt-[14px] md:pb-[12px]`}
  >
    <h3 className={`${sectionHeading} mb-[6px]`}>{title}</h3>
    {children}
  </section>
)
