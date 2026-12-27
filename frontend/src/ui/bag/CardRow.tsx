import type { ReactNode } from "react"
import { sans, serif } from "../kit/classes"
import { PictureFrame } from "../kit/PictureFrame"

type Props = {
  picture: ReactNode
  // 失效：圖示底變紅
  unmet?: boolean
  name: string
  // 名稱下面：部位、數量、金額
  children: ReactNode
}

// 清單卡的一列，列與列之間一條細線
export const CardRow = ({ picture, unmet, name, children }: Props) => (
  <li className="flex items-start gap-[10px] border-0 border-t border-solid border-secondary-50/18 py-[8px] first:border-t-0 first:pt-0 last:pb-0">
    <PictureFrame size="small" unmet={unmet}>
      {picture}
    </PictureFrame>
    <span className={`min-w-0 flex-1 ${sans} text-[13px] leading-[1.4] text-secondary-200`}>
      <b className={`block ${serif} text-[15px] leading-[1.4] font-bold text-secondary-50`}>
        {name}
      </b>
      {children}
    </span>
  </li>
)

export const CardRows = ({ label, children }: { label: string; children: ReactNode }) => (
  <ul className="m-0 list-none p-0" aria-label={label}>
    {children}
  </ul>
)
