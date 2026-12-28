import type { SkillFrame } from "../../game/characterSkills"
import { ContentImage } from "../ContentImage"

const frames: Record<SkillFrame, string> = {
  Active: "border-(--skill-frame-active)",
  Passive: "border-(--skill-frame-passive)",
  mastery: "border-(--skill-frame-mastery) shadow-[0_0_8px_rgb(var(--mastery-glow-rgb)/.55)]",
}

type Props = {
  icon: string
  frame: SkillFrame
  // 還沒領悟的奧義
  grey?: boolean
}

// 技能圖示：圓角方框，框色分主動、被動、奧義
export const SkillPicture = ({ icon, frame, grey = false }: Props) => (
  <span
    className={`block size-[48px] flex-none rounded-[8px] border-[3px] border-solid bg-(--skill-frame-fill) p-px ${frames[frame]} ${grey ? "brightness-70 grayscale" : ""}`}
    data-grey={grey ? "" : undefined}
    data-frame={frame}
  >
    <ContentImage
      className="block size-full rounded-[5px] object-cover"
      category="skills"
      assetKey={icon}
      alt=""
    />
  </span>
)
