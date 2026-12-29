import { useRef, type CSSProperties } from "react"
import { WarmLightCoverMilliseconds, WarmLightFadeMilliseconds } from "../../motion/timings"
import { useShortenedMotion } from "../useShortenedMotion"
import "./WarmLight.css"

type Props = {
  // 蓋滿，或蓋滿之後退掉；一掛上就是退掉時，從蓋滿開始退
  covering: boolean
  // 多久蓋滿或退掉、晚多久開始
  duration?: number
  delay?: number
  // 角色要走在光前面時排在它後面
  behind?: boolean
}

// 換畫面的暖光：前一個畫面蓋滿，下一個畫面退掉
export const WarmLight = ({
  covering,
  duration = covering ? WarmLightCoverMilliseconds : WarmLightFadeMilliseconds,
  delay = 0,
  behind = false,
}: Props) => {
  const element = useRef<HTMLDivElement>(null)
  useShortenedMotion(element, duration + delay)
  return (
    <div
      ref={element}
      className="warm-light"
      style={
        {
          "--duration": `${duration}ms`,
          "--delay": `${delay}ms`,
          "--before": covering ? 0 : 1,
        } as CSSProperties
      }
      data-covering={covering ? "" : undefined}
      data-behind={behind ? "" : undefined}
      aria-hidden="true"
    />
  )
}
