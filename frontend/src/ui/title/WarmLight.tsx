import type { CSSProperties } from "react"
import { WarmLightCoverMilliseconds, WarmLightFadeMilliseconds } from "../../motion/timings"
import "./WarmLight.css"

type Props = {
  // 蓋滿，或蓋滿之後退掉
  phase: "covering" | "fading"
}

// 換畫面的暖光：前一個畫面蓋滿，下一個畫面退掉
export const WarmLight = ({ phase }: Props) => (
  <div
    className="warm-light"
    style={
      {
        "--duration": `${phase === "covering" ? WarmLightCoverMilliseconds : WarmLightFadeMilliseconds}ms`,
      } as CSSProperties
    }
    data-phase={phase}
    aria-hidden="true"
  />
)
