import { useEffect, useState, type CSSProperties } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { AdventureOfflineVo, MoveVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import {
  initialArea,
  initialSubPlace,
  mapFailureText,
  placePanel,
  readyDescription,
  recommendationLabel,
  type CurrentAreaStars,
  type WorldAreaVo,
  type WorldPlace,
} from "../../game/world"
import { mapView } from "../../game/worldMap"
import {
  LevelJumpMilliseconds,
  LiberationNextStarMilliseconds,
  MapOpenMilliseconds,
  MapPanMilliseconds,
  PinBounceMilliseconds,
  PlacePanelOpenMilliseconds,
  StarPopMilliseconds,
  StarPopStaggerMilliseconds,
} from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { FailurePopup } from "../feedback/FailurePopup"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../companions/BackButton"
import { isDebugMode } from "../debugMode"
import { SimulationScreen } from "../simulation/SimulationScreen"
import { BackLayer } from "../stage/BackLayer"
import { PutAway } from "../stage/PutAway"
import { useStage } from "../stage/stageContext"
import { InkDots } from "../title/InkDots"
import { AreaStarCapsule } from "./AreaStarCapsule"
import { LiberationSlip } from "./LiberationSlip"
import "./AdventureMap.css"

export type MapApi = Pick<
  ApiClient,
  "getWorld" | "moveTo" | "selectStars" | "liberate" | "simulateBattle" | "getSkills"
>

export type MapArrival = { readonly placeId: number; readonly subPlace: number | null }

type Props = {
  api: MapApi
  character: CharacterVo
  // 返回鍵寫的是打開地圖的那個畫面
  backLabel: string
  // 從別的畫面為了某個地點打開：停在那個大陸、開著那個地點的面板；沒給小地區時照面板自己的規則選
  arrival?: MapArrival | null
  onClose: () => void
  // 移動成功：伺服器回的角色
  onMoved: (move: MoveVo) => void
  // 換了所在大陸的星數：戰鬥同移動重來，地圖不關
  onBattleRestarted: (change: MoveVo) => void
  // 解放成功：角色所在大陸的星數與提示，戰鬥照舊
  onAreaStarsChange: (areaStars: CurrentAreaStars) => void
  // 移動、換星數、解放都會先結算離開的時間：報告留到下次進冒險畫面
  onAdventureSettled: (report: AdventureOfflineVo) => void
}

// 剛換過星數：等級跳一下；from 是換之前的星數
type StarChange = { from: number; to: number; serial: number }

const starChangeMilliseconds = ({ from, to }: StarChange) =>
  Math.max(
    LevelJumpMilliseconds,
    StarPopMilliseconds + StarPopStaggerMilliseconds * Math.max(to - from - 1, 0),
  )

type Load = WorldAreaVo[] | "loading" | "failed"

// 圖釘顏色：推薦、偏難、偏易
const pinTone = (place: WorldPlace) => recommendationLabel(place.recommendation).tone

// 地圖整頁：大陸分頁、圖釘；點圖釘打開地點面板，「前往」移動
export const AdventureMap = ({
  api,
  character,
  backLabel,
  arrival = null,
  onClose,
  onMoved,
  onBattleRestarted,
  onAreaStarsChange,
  onAdventureSettled,
}: Props) => {
  const stageHeight = useStage().height
  const [load, setLoad] = useState<Load>("loading")
  const [attempt, setAttempt] = useState(0)
  const [areaId, setAreaId] = useState<string | null>(null)
  const [selected, setSelected] = useState<MapArrival | null>(arrival)
  const [failure, setFailure] = useState<string | null>(null)
  const [starChange, setStarChange] = useState<StarChange | null>(null)
  const [slipOpen, setSlipOpen] = useState(false)
  // 剛解放的星，動畫播完就清掉
  const [liberatedStar, setLiberatedStar] = useState<number | null>(null)
  const feedback = useActionFeedback()
  // 正在模擬哪一隻（只在 ?debug）；地圖留在後面，返回時同一個面板還開著
  const [simulated, setSimulated] = useState<string | null>(null)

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

  useEffect(() => {
    if (starChange === null) return
    const timer = setTimeout(() => setStarChange(null), starChangeMilliseconds(starChange))
    return () => clearTimeout(timer)
  }, [starChange])

  useEffect(() => {
    if (liberatedStar === null) return
    const timer = setTimeout(() => setLiberatedStar(null), LiberationNextStarMilliseconds)
    return () => clearTimeout(timer)
  }, [liberatedStar])

  const areas = Array.isArray(load) ? load : []
  // 還沒選過分頁時停在要看的地點（沒有就是目前地點）所屬的大陸
  const shownAreaId = areaId ?? initialArea(areas, arrival ?? character)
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
  // 打開時沒指定小地區的，讀到地點後照面板的規則選
  const subPlace = place === null ? null : (selected?.subPlace ?? initialSubPlace(place, character))
  const panel = place === null ? null : placePanel(place, subPlace, character)

  const showFailure = (error: unknown) =>
    setFailure(mapFailureText(error instanceof ApiError ? error.reasons : null))

  const go = async () => {
    if (place === null) return
    const outcome = await feedback.run(() => api.moveTo(place.id, subPlace))
    if (!outcome.ok) {
      showFailure(outcome.error)
      return
    }
    onAdventureSettled(outcome.value.offline)
    onMoved(outcome.value)
  }

  // 改大陸的星：成功後等級與任務一律照新的世界清單；讀不到就是讀取失敗，不留舊的
  const changeArea = async (send: () => Promise<void>) => {
    const outcome = await feedback.run(async () => {
      await send()
      return api.getWorld().catch(() => "failed" as const)
    })
    if (outcome.ok) setLoad(outcome.value)
    else showFailure(outcome.error)
    return outcome.ok
  }

  const selectStars = async (area: WorldAreaVo, stars: number) => {
    const inArea = area.places.some((candidate) => candidate.id === character.placeId)
    const changed = await changeArea(async () => {
      const change = await api.selectStars(area.id, stars)
      onAdventureSettled(change.offline)
      if (inArea) onBattleRestarted(change)
      else onAreaStarsChange(change.areaStars)
    })
    if (!changed) return
    setStarChange((current) => ({
      from: area.stars.selected,
      to: stars,
      serial: (current?.serial ?? 0) + 1,
    }))
  }

  const liberate = async (area: WorldAreaVo) => {
    const liberated = await changeArea(async () => {
      const change = await api.liberate(area.id)
      onAdventureSettled(change.offline)
      onAreaStarsChange(change.areaStars)
    })
    if (!liberated) return
    setSlipOpen(false)
    setLiberatedStar(area.stars.unlocked + 1)
  }

  // 紙條開著時點星或分頁只關紙條
  const unlessSlipOpen = (action: () => void) => {
    if (slipOpen) setSlipOpen(false)
    else action()
  }

  // 選中的大陸由下一顆星提示，分頁只提示別的大陸
  const isReady = (candidate: WorldAreaVo) =>
    candidate.id !== area?.id && candidate.liberation?.ready === true

  // 等級跳動：每次換星數換 key 重播
  const levelJump =
    starChange === null
      ? ""
      : ` adventure-map__level--${starChange.to > starChange.from ? "higher" : "lower"}`

  const map = (
    <section
      inert={simulated !== null}
      className="adventure-map"
      aria-label="地圖"
      style={
        {
          "--adventure-map-stage-height": `${stageHeight}px`,
          "--adventure-map-open-duration": `${MapOpenMilliseconds}ms`,
          "--adventure-map-pan-duration": `${MapPanMilliseconds}ms`,
          "--adventure-map-panel-duration": `${PlacePanelOpenMilliseconds}ms`,
          "--adventure-map-pin-bounce-duration": `${PinBounceMilliseconds}ms`,
          "--adventure-map-level-jump-duration": `${LevelJumpMilliseconds}ms`,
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
                  <small key={starChange?.serial} className={`adventure-map__level${levelJump}`}>
                    {range}
                  </small>
                </span>
              </button>
            )
          })}
      </div>
      <div className="adventure-map__shade" aria-hidden="true" />
      <BackButton label={backLabel} onClick={onClose} />
      {area !== null && (
        <AreaStarCapsule
          area={area}
          poppedAbove={starChange?.from ?? null}
          liberatedStar={liberatedStar}
          onSelect={(stars) => unlessSlipOpen(() => void selectStars(area, stars))}
          onNext={() => setSlipOpen(!slipOpen)}
        />
      )}
      {area !== null && area.liberation !== null && slipOpen && (
        <LiberationSlip
          liberation={area.liberation}
          stars={area.stars}
          onLiberate={() => void liberate(area)}
          onClose={() => setSlipOpen(false)}
        />
      )}
      {area !== null && (
        <div className="adventure-map__tabs" role="tablist" aria-label="大陸">
          {areas.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              role="tab"
              className={`adventure-map__tab adventure-map__scroll${isReady(candidate) ? " area-ready" : ""}`}
              aria-selected={candidate.id === area.id}
              aria-description={isReady(candidate) ? readyDescription : undefined}
              onClick={() =>
                unlessSlipOpen(() => {
                  setAreaId(candidate.id)
                  setStarChange(null)
                  setLiberatedStar(null)
                  setSelected(null)
                })
              }
            >
              {candidate.name}
            </button>
          ))}
        </div>
      )}
      {!Array.isArray(load) && (
        <div className="adventure-map__waiting">
          <InkDots className="adventure-waiting" label="讀取中" />
        </div>
      )}
      {place !== null && panel !== null && (
        <section className="adventure-map__panel" aria-label="地點">
          <BackLayer onBack={() => setSelected(null)} />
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
              <b key={starChange?.serial} className={`adventure-map__level${levelJump}`}>
                {place.recommended.minimum}–{place.recommended.maximum}
              </b>
            </span>
            <RecommendationBadge place={place} />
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
                  <span
                    key={starChange?.serial}
                    className={`adventure-map__monster-level adventure-map__level${levelJump}`}
                  >
                    Lv {monster.level}
                  </span>
                  <span
                    className={`adventure-map__frequency${monster.rare ? " adventure-map__frequency--rare" : ""}`}
                  >
                    {monster.frequency}
                  </span>
                  {isDebugMode() && (
                    <button
                      type="button"
                      className="adventure-map__simulate"
                      aria-label={`模擬對${monster.name}的戰鬥`}
                      onClick={() => setSimulated(monster.monsterId)}
                    >
                      模擬
                    </button>
                  )}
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
      {load === "failed" && (
        <LoadFailurePopup
          leave="close"
          onRetry={() => {
            setLoad("loading")
            setAttempt((current) => current + 1)
          }}
          onLeave={onClose}
        />
      )}
    </section>
  )
  return (
    <>
      <PutAway when={simulated !== null}>{map}</PutAway>
      {simulated !== null && place !== null && (
        <SimulationScreen
          api={api}
          character={character}
          target={{ placeId: place.id, subPlace, monsterId: simulated }}
          location={{
            place: place.name,
            subPlace: place.subPlaces.find(({ index }) => index === subPlace)?.name ?? null,
          }}
          onBack={() => setSimulated(null)}
        />
      )}
    </>
  )
}

const RecommendationBadge = ({ place }: { place: WorldPlace }) => {
  const label = recommendationLabel(place.recommendation)
  return (
    <span className={`adventure-map__badge adventure-map__badge--${label.tone}`}>{label.text}</span>
  )
}
