import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import { changeFailureTalk, mapLoadFailureTalk, moveFailureTalk } from "../../game/adventureTalk"
import type { AdventureOfflineVo, MoveVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import {
  initialArea,
  initialSubPlace,
  liberationRows,
  placePanel,
  readyDescription,
  type CurrentAreaStars,
  type Liberation,
  type WorldAreaVo,
  type WorldPlace,
} from "../../game/world"
import {
  liberationPanelHeight,
  areaAround,
  mapView,
  placePanelHeight,
  type OpenedMapPanel,
} from "../../game/worldMap"
import {
  LevelJumpMilliseconds,
  LiberatedStarMilliseconds,
  LiberationReadyPulseMilliseconds,
  MapPanMilliseconds,
  PinBounceMilliseconds,
  TalkScrimMilliseconds,
} from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../kit/BackButton"
import { useBehindTalk } from "../kit/behindTalk"
import { BottomPanel } from "../kit/BottomPanel"
import { Tabs } from "../kit/Tabs"
import { TopBar } from "../kit/TopBar"
import { SimulationScreen } from "../simulation/SimulationScreen"
import { PutAway } from "../stage/PutAway"
import { useStage } from "../stage/stageContext"
import { InkDots } from "../title/InkDots"
import { Capsule } from "./Capsule"
import { useCapsule } from "./useCapsule"
import { HeroTalk, type HeroSpeech } from "./HeroTalk"
import { LiberationPanel } from "./LiberationPanel"
import { MapPin } from "./MapPin"
import { MapStars } from "./MapStars"
import { PlacePanel } from "./PlacePanel"
import { useFailureTalk } from "./useFailureTalk"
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

type Load = WorldAreaVo[] | "loading" | "failed"

type OpenedPlace = { readonly place: WorldPlace; readonly subPlace: number | null }

const reasonsOf = (error: unknown) => (error instanceof ApiError ? error.reasons : null)

// 收起時留著最後的內容淡出
const useLast = <Value,>(value: Value | null) => {
  const [last, setLast] = useState(value)
  if (value !== null && value !== last) setLast(value)
  return value ?? last
}

const durations = {
  "--map-pan": `${MapPanMilliseconds}ms`,
  "--map-pin-bounce": `${PinBounceMilliseconds}ms`,
  "--map-level-jump": `${LevelJumpMilliseconds}ms`,
  "--map-star-ready": `${LiberationReadyPulseMilliseconds}ms`,
  "--map-star-liberated": `${LiberatedStarMilliseconds}ms`,
  "--focus": `${TalkScrimMilliseconds}ms`,
} as CSSProperties

const MapSurface = ({ children }: { children: ReactNode }) => (
  <div className="kit-scene absolute inset-0" {...useBehindTalk()}>
    {children}
  </div>
)

// 地圖整頁：圖釘在上面，底下是大陸分頁與星數；點圖釘或下一顆星時換成它的明細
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
  const [liberating, setLiberating] = useState(false)
  // 剛換過星數、剛解放的星：動畫播完就清掉
  const [levelJump, setLevelJump] = useState<number | null>(null)
  const [liberatedStar, setLiberatedStar] = useState<number | null>(null)
  const capsule = useCapsule()
  const failure = useFailureTalk()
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
    if (levelJump === null) return
    const timer = setTimeout(() => setLevelJump(null), LevelJumpMilliseconds)
    return () => clearTimeout(timer)
  }, [levelJump])

  useEffect(() => {
    if (liberatedStar === null) return
    const timer = setTimeout(() => setLiberatedStar(null), LiberatedStarMilliseconds)
    return () => clearTimeout(timer)
  }, [liberatedStar])

  const areas = Array.isArray(load) ? load : []
  // 還沒選過分頁時停在要看的地點（沒有就是目前地點）所屬的大陸
  const shownAreaId = areaId ?? initialArea(areas, arrival ?? character)
  const area = areas.find((candidate) => candidate.id === shownAreaId) ?? null
  const place = area?.places.find((candidate) => candidate.id === selected?.placeId) ?? null
  // 打開時沒指定小地區的，讀到地點後照面板的規則選
  const subPlace = place === null ? null : (selected?.subPlace ?? initialSubPlace(place, character))
  const liberation = liberating ? (area?.liberation ?? null) : null
  const lastPlace = useLast(place)
  const lastSubPlace = useLast(subPlace)
  const shownPlace: OpenedPlace | null =
    lastPlace === null
      ? null
      : { place: lastPlace, subPlace: place === null ? lastSubPlace : subPlace }
  const shownLiberation: Liberation | null = useLast(liberation)
  const placeHeight = placePanelHeight(stageHeight)
  const liberationHeight =
    shownLiberation === null
      ? 0
      : liberationPanelHeight(stageHeight, liberationRows(shownLiberation).length)
  const opened: OpenedMapPanel | null =
    place !== null
      ? { kind: "place", placeId: place.id }
      : liberation !== null
        ? { kind: "liberation", height: liberationHeight }
        : null
  // 地點清單還沒回來或讀不到時，地圖先停在要去的（或目前的）大陸，只是沒有圖釘
  const expectedPlaceId = arrival?.placeId ?? character.placeId
  const view = mapView(
    area?.id ?? areaAround(expectedPlaceId) ?? "",
    area?.places.map((candidate) => candidate.id) ?? [expectedPlaceId],
    stageHeight,
    opened,
  )

  const go = async (to: OpenedPlace) => {
    const outcome = await feedback.run(() => api.moveTo(to.place.id, to.subPlace))
    if (!outcome.ok) {
      failure.fail(moveFailureTalk(reasonsOf(outcome.error)))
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
    else failure.fail(changeFailureTalk(reasonsOf(outcome.error)))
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
    if (changed) setLevelJump((current) => (current ?? 0) + 1)
  }

  const liberate = async (area: WorldAreaVo, stars: number) => {
    const liberated = await changeArea(async () => {
      const change = await api.liberate(area.id)
      onAdventureSettled(change.offline)
      onAreaStarsChange(change.areaStars)
    })
    if (!liberated) return
    setLiberating(false)
    setLiberatedStar(stars)
    capsule.show(`解放了 ${stars} 星`)
  }

  const loadFailure: HeroSpeech | null =
    load === "failed"
      ? {
          ...mapLoadFailureTalk,
          options: [
            {
              label: "再試一次",
              kind: "primary",
              onSelect: () => {
                setLoad("loading")
                setAttempt((current) => current + 1)
              },
            },
            { label: "返回", isWayBack: true, onSelect: onClose },
          ],
        }
      : null

  const map = (
    <section
      inert={simulated !== null}
      className="absolute inset-0 isolate overflow-hidden bg-(--map-sea) transition-opacity duration-200 starting:opacity-0"
      aria-label="地圖"
      style={durations}
    >
      <HeroTalk
        character={character}
        speech={failure.speech ?? loadFailure}
        serial={failure.serial}
      >
        <MapSurface>
          <div
            className="map-world"
            style={{
              transform: `translate(${view.x.toFixed(1)}px, ${view.y.toFixed(1)}px) scale(${view.scale.toFixed(4)})`,
            }}
          >
            <span className="map-world__haze" />
          </div>
          {area?.places.map((candidate, index) => (
            <MapPin
              key={candidate.id}
              place={candidate}
              position={view.pins[index]}
              here={candidate.id === character.placeId}
              selected={candidate.id === place?.id}
              jump={levelJump}
              onSelect={() =>
                setSelected(
                  candidate.id === place?.id
                    ? null
                    : {
                        placeId: candidate.id,
                        subPlace: initialSubPlace(candidate, character),
                      },
                )
              }
            />
          ))}
        </MapSurface>
        {/* 解放面板開著時，點外面只關面板 */}
        {liberation !== null && (
          <div
            className="absolute inset-0"
            aria-hidden="true"
            data-testid="map-outside"
            onClick={() => setLiberating(false)}
          />
        )}
        {area !== null && (
          <BottomPanel label="大陸與星數" open={opened === null}>
            <Tabs
              label="大陸"
              look="spread"
              // 選中的大陸由下一顆星提示，分頁只提示別的大陸
              tabs={areas.map(({ id, name, liberation }) => ({
                id,
                label: name,
                notice: id !== area.id && liberation?.ready === true ? readyDescription : undefined,
              }))}
              selected={area.id}
              onSelect={(id) => {
                setAreaId(id)
                setLevelJump(null)
                setLiberatedStar(null)
              }}
            />
            <MapStars
              area={area}
              liberatedStar={liberatedStar}
              onSelect={(stars) => void selectStars(area, stars)}
              onNext={() => setLiberating(true)}
            />
          </BottomPanel>
        )}
        {shownPlace !== null && (
          <PlacePanel
            open={place !== null}
            height={placeHeight}
            place={shownPlace.place}
            panel={placePanel(shownPlace.place, shownPlace.subPlace, character)}
            onSelectSubPlace={(index) =>
              setSelected({ placeId: shownPlace.place.id, subPlace: index })
            }
            onSimulate={setSimulated}
            onGo={() => void go(shownPlace)}
            onClose={() => setSelected(null)}
          />
        )}
        {area !== null && shownLiberation !== null && (
          <LiberationPanel
            open={liberation !== null}
            height={liberationHeight}
            liberation={shownLiberation}
            level={area.stars.levels.find(({ stars }) => stars === shownLiberation.stars)}
            onLiberate={() => void liberate(area, shownLiberation.stars)}
            onClose={() => setLiberating(false)}
          />
        )}
        {load === "loading" && (
          <div className="absolute inset-0 grid place-items-center">
            <InkDots className="" label="讀取中" />
          </div>
        )}
        <TopBar>
          <BackButton label={backLabel} onClick={onClose} />
        </TopBar>
        <Capsule text={capsule.text} place="bottom" />
        <ActionWait feedback={feedback} />
      </HeroTalk>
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
