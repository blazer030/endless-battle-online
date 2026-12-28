import { hasContentArt } from "../../render/contentAssets"
import { figureOnCanvas } from "../../render/portraitPoints"
import { PortraitFigure } from "../PortraitFigure"

type Props = {
  portraitKey: string
  alt: string
  // 畫布上緣離舞台頂多少
  top: number
  // 主角說話時不見；選職業時變淡
  look: "shown" | "hidden" | "faint"
}

const CanvasSize = 500
const HeadAt = 292
const shadow = "drop-shadow-[0_3px_6px_--alpha(var(--color-secondary-900)/45%)]"

// 右邊的主角：面板抬起來時變淡（usePanelSlide 寫的 --portrait-fade）
export const CharacterPortrait = ({ portraitKey, alt, top, look }: Props) => {
  const figure = figureOnCanvas(portraitKey, CanvasSize, HeadAt)
  const visibility = look === "hidden" ? "hidden" : undefined
  if (!hasContentArt("portraits", portraitKey))
    return (
      <span
        className="absolute top-[150px] left-[232px] w-[120px] text-center text-[14px] text-secondary-200"
        style={{ visibility }}
      >
        立繪待補
      </span>
    )
  return (
    <div
      className={`absolute ${shadow}`}
      style={{
        left: figure.left,
        top: top + figure.top,
        opacity: look === "faint" ? 0.35 : "var(--portrait-fade, 1)",
        visibility,
      }}
    >
      <PortraitFigure portraitKey={portraitKey} height={figure.height} alt={alt} />
    </div>
  )
}
