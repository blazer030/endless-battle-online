import type { ReactNode } from "react"

type Props = {
  // 條件不足或失效：底色變紅
  unmet?: boolean
  size?: "row" | "medium" | "small"
  // 道具圖（直接放 img 會內縮置中），上面還可以再疊東西
  children: ReactNode
}

const sizes = { row: "size-[48px]", medium: "size-[44px]", small: "size-[40px]" }

export const PictureFrame = ({ unmet = false, size = "row", children }: Props) => (
  <span
    className={`relative block flex-none rounded-[5px] [&>img]:absolute [&>img]:inset-[4px] [&>img]:size-[calc(100%-8px)] [&>img]:object-contain ${sizes[size]} ${unmet ? "bg-error-300" : "bg-secondary-100"}`}
    data-unmet={unmet ? "" : undefined}
  >
    {children}
  </span>
)
