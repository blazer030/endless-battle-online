import { useEffect, useState, type CSSProperties } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { MoveVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import {
  initialArea,
  initialSubPlace,
  moveFailureText,
  placePanel,
  recommendationLabel,
  type WorldAreaVo,
  type WorldPlace,
} from "../../game/world"
import { mapView } from "../../game/worldMap"
import {
  MapOpenMilliseconds,
  MapPanMilliseconds,
  PinBounceMilliseconds,
  PlacePanelOpenMilliseconds,
} from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { FailurePopup } from "../feedback/FailurePopup"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../companions/BackButton"
import { useStage } from "../stage/stageContext"
import { InkDots } from "../title/InkDots"
import { Seal } from "../title/Seal"
import "./AdventureMap.css"

export type MapApi = Pick<ApiClient, "getWorld" | "moveTo">

type Props = {
  api: MapApi
  character: CharacterVo
  now: Date
  onClose: () => void
  // 移動成功：伺服器回的角色
  onMoved: (move: MoveVo) => void
}

type Load = WorldAreaVo[] | "loading" | "failed"

// 圖釘顏色：推薦、偏難、偏易、禁區
const pinTone = (place: WorldPlace) =>
  place.restricted
    ? "restricted"
    : (recommendationLabel(place.recommendation)?.tone ?? "recommended")

// 地圖整頁：大陸分頁、圖釘；點圖釘打開地點面板，「前往」移動
export const AdventureMap = ({ api, character, now, onClose, onMoved }: Props) => {
  const stageHeight = useStage().height
  const [load, setLoad] = useState<Load>("loading")
  const [attempt, setAttempt] = useState(0)
  const [areaId, setAreaId] = useState<string | null>(null)
  const [selected, setSelected] = useState<{ placeId: number; subPlace: number | null } | null>(
    null,
  )
  const [failure, setFailure] = useState<string | null>(null)
  const feedback = useActionFeedback()

  useEffect(() => {
    let isCurrent = true
    api.getWorld().then(
      (areas) => {
        if (isCurrent) setLoad(areas)
      },
      () => {
        if (isCurrent) setLoad("failed")
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, attempt])

  const areas = Array.isArray(load) ? load : []
  // 還沒選過分頁時停在目前地點所屬的大陸
  const shownAreaId = areaId ?? initialArea(areas, character)
  const area = areas.find((candidate) => candidate.id === shownAreaId) ?? null
  const place = area?.places.find((candidate) => candidate.id === selected?.placeId) ?? null
  const view =
    area === null
      ? null
      : mapView(
          area.id,
          area.places.map((candidate) => candidate.id),
          stageHeight,
          place?.id ?? null,
        )
  const panel =
    place === null ? null : placePanel(place, selected?.subPlace ?? null, character, now)

  const go = async () => {
    if (place === null) return
    const outcome = await feedback.run(() => api.moveTo(place.id, selected?.subPlace ?? null))
    if (outcome.ok) onMoved(outcome.value)
    else
      setFailure(moveFailureText(outcome.error instanceof ApiError ? outcome.error.reasons : null))
  }

  return (
    <section
      className="adventure-map"
      aria-label="地圖"
      style={
        {
          "--adventure-map-stage-height": `${stageHeight}px`,
          "--adventure-map-open-duration": `${MapOpenMilliseconds}ms`,
          "--adventure-map-pan-duration": `${MapPanMilliseconds}ms`,
          "--adventure-map-panel-duration": `${PlacePanelOpenMilliseconds}ms`,
          "--adventure-map-pin-bounce-duration": `${PinBounceMilliseconds}ms`,
        } as CSSProperties
      }
    >
      <div className="adventure-map__view">
        {view !== null && (
          <div
            className="adventure-map__sheet"
            style={
              {
                transform: `translate(${view.x.toFixed(1)}px, ${view.y.toFixed(1)}px) scale(${view.scale.toFixed(4)})`,
              } as CSSProperties
            }
          >
            <div className="adventure-map__world" />
          </div>
        )}
        {area !== null &&
          view !== null &&
          area.places.map((candidate) => {
            const pin = view.pins.find((position) => position.placeId === candidate.id)
            const here = candidate.id === character.placeId
            const range = `Lv ${candidate.recommended.minimum}–${candidate.recommended.maximum}`
            return (
              <button
                key={candidate.id}
                type="button"
                className={`adventure-map__pin adventure-map__pin--${pinTone(candidate)}`}
                aria-pressed={candidate.id === place?.id}
                aria-label={`${candidate.name} ${range}${here ? "，目前所在" : ""}`}
                style={{ left: `${pin?.left ?? 0}px`, top: `${pin?.top ?? 0}px` } as CSSProperties}
                onClick={() =>
                  setSelected(
                    candidate.id === place?.id
                      ? null
                      : { placeId: candidate.id, subPlace: initialSubPlace(candidate, character) },
                  )
                }
              >
                {here && <span className="adventure-map__here">目前所在</span>}
                <svg aria-hidden="true" width="22" height="26" viewBox="0 0 22 26">
                  <path d="M11 25s9-8.6 9-14.4A9 9 0 0 0 2 10.6C2 16.4 11 25 11 25z" />
                  <circle cx="11" cy="10.5" r="3.4" />
                </svg>
                <span className="adventure-map__label adventure-map__scroll">
                  <b>{candidate.name}</b>
                  <small>{range}</small>
                </span>
              </button>
            )
          })}
      </div>
      <div className="adventure-map__shade" aria-hidden="true" />
      <BackButton label="冒險" onClick={onClose} />
      {area !== null && (
        <div className="adventure-map__tabs" role="tablist" aria-label="大陸">
          {areas.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              role="tab"
              className="adventure-map__tab adventure-map__scroll"
              aria-selected={candidate.id === area.id}
              onClick={() => {
                setAreaId(candidate.id)
                setSelected(null)
              }}
            >
              {candidate.name}
            </button>
          ))}
        </div>
      )}
      {load === "loading" && (
        <div className="adventure-map__waiting">
          <InkDots className="adventure-waiting" label="讀取中" />
        </div>
      )}
      {load === "failed" && (
        <div className="adventure-map__failed">
          <p>地圖的資料讀不到。</p>
          <Seal
            className="adventure-map__retry"
            label="再試一次"
            onClick={() => {
              setLoad("loading")
              setAttempt((current) => current + 1)
            }}
          />
        </div>
      )}
      {place !== null && panel !== null && (
        <section className="adventure-map__panel" aria-label="地點">
          <button
            type="button"
            className="adventure-map__close"
            aria-label="關閉"
            onClick={() => setSelected(null)}
          />
          <h2 className="adventure-map__ribbon">{place.name}</h2>
          <div className="adventure-map__meta">
            <span>
              Lv{" "}
              <b>
                {place.recommended.minimum}–{place.recommended.maximum}
              </b>
            </span>
            {panel.passRow === null ? (
              <RecommendationBadge place={place} />
            ) : (
              <span className={`adventure-map__pass adventure-map__pass--${panel.passRow.tone}`}>
                {panel.passRow.tone === "locked" ? (
                  <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24">
                    <circle cx="8" cy="8" r="4.5" />
                    <path d="M11.5 11.5L20 20M16 16l2.5-2.5M18.5 18.5l2-2" />
                  </svg>
                )}
                {panel.passRow.text}
              </span>
            )}
          </div>
          {panel.subPlaces.length > 0 && (
            <div className="adventure-map__sub-places">
              {panel.subPlaces.map((subPlace) => (
                <button
                  key={subPlace.index}
                  type="button"
                  className="adventure-map__sub-place"
                  aria-pressed={subPlace.selected}
                  onClick={() => setSelected({ placeId: place.id, subPlace: subPlace.index })}
                >
                  {subPlace.name}
                  {subPlace.here && <small>目前所在</small>}
                </button>
              ))}
            </div>
          )}
          <div className="adventure-map__monsters">
            <h3>{panel.monstersTitle}</h3>
            <div className="adventure-map__monster-list">
              {panel.monsters.map((monster, index) => (
                <div key={index} className="adventure-map__monster">
                  <b>{monster.name}</b>
                  <span className="adventure-map__monster-level">Lv {monster.level}</span>
                  <span
                    className={`adventure-map__frequency${monster.rare ? " adventure-map__frequency--rare" : ""}`}
                  >
                    {monster.frequency}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="adventure-map__go">
            {panel.go.note !== null && <small>{panel.go.note}</small>}
            <button
              type="button"
              className="popup__button popup__button--go adventure-map__go-button"
              disabled={!panel.go.enabled}
              onClick={() => void go()}
            >
              {panel.go.text}
            </button>
          </div>
        </section>
      )}
      <ActionWait feedback={feedback} />
      {failure !== null && <FailurePopup text={failure} onClose={() => setFailure(null)} />}
    </section>
  )
}

const RecommendationBadge = ({ place }: { place: WorldPlace }) => {
  const label = recommendationLabel(place.recommendation)
  return label === null ? null : (
    <span className={`adventure-map__badge adventure-map__badge--${label.tone}`}>{label.text}</span>
  )
}
