import type { ReactNode } from "react"
import { CardBlock } from "../kit/CardBlock"
import { sans } from "../kit/classes"

type Props = {
  title: string
  children: ReactNode
}

// 卡片裡有小標題的一段
export const CardSection = ({ title, children }: Props) => (
  <CardBlock>
    <h4 className={`m-0 ${sans} text-[12px] leading-[1.6] font-medium text-secondary-200`}>
      {title}
    </h4>
    {children}
  </CardBlock>
)
