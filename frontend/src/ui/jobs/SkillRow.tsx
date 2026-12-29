import type { ReactNode } from "react"
import { sans } from "../kit/classes"

export const SkillRow = ({ children }: { children: ReactNode }) => (
  <li
    className={`border-0 border-t border-solid border-secondary-50/12 first:border-t-0 ${sans} text-secondary-50`}
  >
    {children}
  </li>
)

export const skillRowClass = "flex w-full items-center gap-[10px] px-[6px] py-[10px] text-left"
