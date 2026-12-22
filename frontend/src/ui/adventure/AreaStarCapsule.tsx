import type { CSSProperties } from "react"
import { areaStarViews, type WorldAreaVo } from "../../game/world"
import { StarPopMilliseconds, StarPopStaggerMilliseconds } from "../../motion/timings"
import "./AreaStarCapsule.css"

type Props = {
  area: WorldAreaVo
  // 剛調高星數：比這個多的選中星依序彈一下；null 不播
  poppedAbove: number | null
  onSelect: (stars: number) => void
}

// 地圖上方的星膠囊：選中大陸的星數，點已解放的星換星數
export const AreaStarCapsule = ({ area, poppedAbove, onSelect }: Props) => {
  const stars = areaStarViews(area)
  if (stars.length === 0) return null
  return (
    <div
      className="area-stars"
      role="group"
      aria-label={`星數 ${area.stars.selected}，已解放到 ${area.stars.unlocked}`}
      style={{ "--area-star-pop-duration": `${StarPopMilliseconds}ms` } as CSSProperties}
    >
      {stars.map((star) => {
        if (star.state === "locked") {
          return (
            <span
              key={star.stars}
              className="area-star"
              data-state="locked"
              role="img"
              aria-label={star.label}
            />
          )
        }
        const popOrder =
          poppedAbove !== null && star.state === "selected" ? star.stars - poppedAbove - 1 : -1
        return (
          <button
            key={star.stars}
            type="button"
            className={`area-star${popOrder >= 0 ? " area-star--popped" : ""}`}
            data-state={star.state}
            aria-label={star.label}
            aria-pressed={star.current}
            style={
              popOrder > 0
                ? { animationDelay: `${popOrder * StarPopStaggerMilliseconds}ms` }
                : undefined
            }
            onClick={() => {
              if (star.state !== "next" && !star.current) onSelect(star.stars)
            }}
          />
        )
      })}
    </div>
  )
}
