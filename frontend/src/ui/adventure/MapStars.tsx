import { areaStarViews, readyDescription, type AreaStar, type WorldAreaVo } from "../../game/world"
import { plainButton, sans } from "../kit/classes"

// 那個星數的怪物加級與經驗倍率
export const StarEffects = ({ level }: { level: AreaStar }) => (
  <span className={`flex gap-[4px] ${sans} text-[13px] leading-[22px] font-medium`}>
    <span className="rounded-[3px] bg-secondary-50/12 px-[7px] whitespace-nowrap">
      怪物 <b className="font-bold text-tertiary-300">{`Lv +${level.levelBonus}`}</b>
    </span>
    <span className="rounded-[3px] bg-secondary-50/12 px-[7px] whitespace-nowrap">
      經驗 <b className="font-bold text-success-200">{`×${level.experienceMultiplier}`}</b>
    </span>
  </span>
)

type Props = {
  area: WorldAreaVo
  // 剛解放的那顆星；null 不播
  liberatedStar: number | null
  onSelect: (stars: number) => void
  onNext: () => void
}

// 選中大陸的星數：點已解放的星換星數，點下一顆看要怎麼解放；只有一顆星的大陸不顯示
export const MapStars = ({ area, liberatedStar, onSelect, onNext }: Props) => {
  const stars = areaStarViews(area)
  const level = area.stars.levels.find((candidate) => candidate.stars === area.stars.selected)
  if (stars.length === 0) return null
  return (
    <div className="flex h-[48px] items-center justify-between pr-[12px] pl-[8px]">
      <div
        className="flex"
        role="group"
        aria-label={`星數 ${area.stars.selected}，已解放到 ${area.stars.unlocked}`}
      >
        {stars.map((star) => {
          if (star.state === "locked")
            return (
              <span
                key={star.stars}
                className="map-star"
                data-state="locked"
                role="img"
                aria-label={star.label}
              />
            )
          const ready = star.state === "next" && area.liberation?.ready === true
          return (
            <button
              key={star.stars}
              type="button"
              className={`${plainButton} map-star ${ready ? "map-star--ready" : ""} ${star.stars === liberatedStar ? "map-star--liberated" : ""}`}
              data-state={star.state}
              aria-label={star.label}
              aria-pressed={star.current}
              aria-description={ready ? readyDescription : undefined}
              onClick={() => {
                if (star.state === "next") onNext()
                else if (!star.current) onSelect(star.stars)
              }}
            />
          )
        })}
      </div>
      {level !== undefined && <StarEffects level={level} />}
    </div>
  )
}
