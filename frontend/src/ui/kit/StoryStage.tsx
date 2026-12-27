import type { ReactNode } from "react"
import { SceneBackground } from "./SceneBackground"
import scene from "../../assets/forge/workshop.webp"

// talking：這一頁的前層開著沒有，背景圖跟著失焦
type Props = { children: ReactNode; height?: number; talking?: boolean }

// 展示頁用：390 寬的舞台，底下是一張場景圖。放進頁面裡的元件都是相對舞台定位的
export const StoryStage = ({ children, height = 700, talking = false }: Props) => (
  <div
    className="relative w-[390px] overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]"
    style={{ height }}
  >
    <SceneBackground picture={scene} talking={talking} />
    {children}
  </div>
)
