import type { ReactNode } from "react"

// 明細上半部，不跟著捲。畫面矮時最多佔視窗一半，裡面的圖跟著縮，下面才捲得到
export const DetailTop = ({ children }: { children: ReactNode }) => (
  <div className="relative h-[min(260px,calc((100dvh-52px)/2))] flex-none overflow-hidden md:h-[min(320px,calc((100dvh-108px)/2))]">
    {children}
  </div>
)
