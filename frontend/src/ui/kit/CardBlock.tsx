import type { ReactNode } from "react"

// 前層資料卡的一段，段與段之間一條細線
export const CardBlock = ({ children }: { children: ReactNode }) => (
  <div className="mt-[8px] border-0 border-t border-solid border-secondary-50/18 pt-[6px] first:mt-0 first:border-t-0 first:pt-0">
    {children}
  </div>
)
