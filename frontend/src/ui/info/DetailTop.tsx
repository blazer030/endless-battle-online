import type { CSSProperties, ReactNode } from "react"

type Props = { phoneHeight: number; desktopHeight: number; children: ReactNode }

// 明細上半部，不跟著捲。畫面矮時最多佔視窗一半，裡面的圖跟著縮，下面才捲得到
export const DetailTop = ({ phoneHeight, desktopHeight, children }: Props) => (
  <div
    className="relative h-[min(var(--phone-height),calc((100dvh-52px)/2))] flex-none overflow-hidden md:h-[min(var(--desktop-height),calc((100dvh-108px)/2))]"
    style={
      {
        "--phone-height": `${phoneHeight}px`,
        "--desktop-height": `${desktopHeight}px`,
      } as CSSProperties
    }
  >
    {children}
  </div>
)
