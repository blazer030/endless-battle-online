import { recommendedText, type WorldPlace } from "../../game/world"
import type { mapView } from "../../game/worldMap"
import { plainButton, sans, serif } from "../kit/classes"

type Props = {
  place: WorldPlace
  position: ReturnType<typeof mapView>["pins"][number]
  // 角色在這裡
  here: boolean
  selected: boolean
  // 剛換過星數：等級跳一下；換了就從頭播
  jump: number | null
  onSelect: () => void
}

// 圖釘：座標是針尖；被面板或返回鍵蓋到的不畫也按不到
export const MapPin = ({ place, position, here, selected, jump, onSelect }: Props) => {
  const range = `建議 ${recommendedText(place.recommended)}`
  return (
    <button
      type="button"
      className={`${plainButton} map-pin ${sans} text-secondary-50`}
      style={{ left: `${position.left.toFixed(1)}px`, top: `${position.top.toFixed(1)}px` }}
      aria-pressed={selected}
      aria-label={`${place.name} ${range}${here ? "，目前所在" : ""}`}
      data-here={here ? "" : undefined}
      data-covered={position.covered ? "" : undefined}
      inert={position.covered}
      onClick={onSelect}
    >
      <svg aria-hidden="true" width="24" height="28" viewBox="0 0 22 26">
        <path d="M11 25s9-8.6 9-14.4A9 9 0 0 0 2 10.6C2 16.4 11 25 11 25z" />
        <circle cx="11" cy="10.5" r="3.4" />
      </svg>
      <span className="map-pin__label">
        <b className={`block ${serif} text-[15px] leading-[19px] font-bold`}>{place.name}</b>
        <small
          key={jump}
          className={`map-pin__level block text-[12px] leading-[15px] font-medium tabular-nums ${jump === null ? "" : "map-pin__level--jump"}`}
        >
          {range}
        </small>
      </span>
    </button>
  )
}
