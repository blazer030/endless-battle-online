import { ContentImage } from "../ContentImage"

// letter 是沒有圖示時寫的字
export type RowPictureSource =
  { readonly category: "skills" | "items"; readonly assetKey: string } | { readonly letter: string }

// 紀錄與狀態左邊的小圖：技能、道具，或一個字
export const RowPicture = ({ source }: { source: RowPictureSource }) => (
  <span className="grid size-[32px] flex-none place-items-center overflow-hidden rounded-[6px] bg-secondary-50/12">
    {"letter" in source ? (
      <b className="text-[13px] leading-none text-secondary-200">{source.letter}</b>
    ) : (
      <ContentImage {...source} alt="" className="size-[32px] object-cover" />
    )}
  </span>
)
