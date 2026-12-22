import type { CSSProperties } from "react"
import {
  areaStarViews,
  readyDescription,
  type AreaStarView,
  type WorldAreaVo,
} from "../../game/world"
import {
  LiberationLockFadeMilliseconds,
  LiberationNextStarMilliseconds,
  LiberationRingDelayMilliseconds,
  LiberationRingMilliseconds,
  LiberationStarMilliseconds,
  StarPopMilliseconds,
  StarPopStaggerMilliseconds,
} from "../../motion/timings"
import "./AreaStarCapsule.css"

type Props = {
  area: WorldAreaVo
  // 剛調高星數：比這個多的選中星依序彈一下；null 不播
  poppedAbove: number | null
  // 剛解放的那顆星；null 不播解放的動畫
  liberatedStar: number | null
  onSelect: (stars: number) => void
  onNext: () => void
}

const motionOf = (star: AreaStarView, popped: boolean, liberatedStar: number | null) => {
  if (popped) return " area-star--popped"
  if (liberatedStar === null) return ""
  if (star.stars === liberatedStar) return " area-star--liberated"
  return star.stars === liberatedStar + 1 && star.state === "next" ? " area-star--fresh" : ""
}

// 地圖上方的星膠囊：選中大陸的星數，點已解放的星換星數
export const AreaStarCapsule = ({ area, poppedAbove, liberatedStar, onSelect, onNext }: Props) => {
  const stars = areaStarViews(area)
  if (stars.length === 0) return null
  return (
    <div
      className="area-stars"
      role="group"
      aria-label={`星數 ${area.stars.selected}，已解放到 ${area.stars.unlocked}`}
      style={
        {
          "--area-star-pop-duration": `${StarPopMilliseconds}ms`,
          "--area-star-lock-fade-duration": `${LiberationLockFadeMilliseconds}ms`,
          "--area-star-liberated-duration": `${LiberationStarMilliseconds}ms`,
          "--area-star-ring-duration": `${LiberationRingMilliseconds}ms`,
          "--area-star-ring-delay": `${LiberationRingDelayMilliseconds}ms`,
          "--area-star-fresh-duration": `${LiberationNextStarMilliseconds}ms`,
        } as CSSProperties
      }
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
        const ready = star.state === "next" && area.liberation?.ready === true
        return (
          <button
            key={star.stars}
            type="button"
            className={`area-star${ready ? " area-ready" : ""}${motionOf(star, popOrder >= 0, liberatedStar)}`}
            data-state={star.state}
            aria-label={star.label}
            aria-pressed={star.current}
            aria-description={ready ? readyDescription : undefined}
            style={
              popOrder > 0
                ? { animationDelay: `${popOrder * StarPopStaggerMilliseconds}ms` }
                : undefined
            }
            onClick={() => {
              if (star.state === "next") onNext()
              else if (!star.current) onSelect(star.stars)
            }}
          />
        )
      })}
    </div>
  )
}
