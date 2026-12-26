import type { ReactNode } from "react"
import scene from "../../assets/forge/workshop.webp"

type Props = { children: ReactNode; height?: number }

// 展示頁用：390 寬的舞台，底下是一張場景圖。放進頁面裡的元件都是相對舞台定位的
export const StoryStage = ({ children, height = 700 }: Props) => (
  <div
    className="relative w-[390px] overflow-hidden bg-secondary-900 bg-cover bg-center font-[family-name:var(--font-ui)]"
    style={{ height, backgroundImage: `url(${scene})` }}
  >
    {children}
  </div>
)
