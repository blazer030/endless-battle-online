import { useCallback, useState } from "react"
import type { ApiClient } from "../../api/client"
import wall from "../../assets/missions/board-wall.webp"
import type { CharacterVo } from "../../game/character"
import {
  existingPlaces,
  greetingTalk,
  loadFailureTalk,
  missionBackLabel,
  missionPage,
  type MissionAction,
  type MissionPlace,
} from "../../game/missionTalk"
import { openingPage, type BoardPage } from "../../game/missions"
import { ClerkTalk, type Speech } from "../clerk/ClerkTalk"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { useLoad } from "../feedback/useLoad"
import { BackButton } from "../kit/BackButton"
import { SceneBackground } from "../kit/SceneBackground"
import { TopBar } from "../kit/TopBar"
import { CompletedPanel } from "./CompletedPanel"
import { MissionPage } from "./MissionPage"
import { MissionPanel } from "./MissionPanel"

export type MissionsScreenApi = Pick<
  ApiClient,
  "getMissions" | "acceptMission" | "abandonMission" | "completeMission"
>

type Props = {
  api: MissionsScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 「公會前」：回城鎮公會前
  onBack: () => void
  // 獸欄滿了領不到寵物時「去獸欄」
  onOpenStable: () => void
}

// 任務板：莉瑟打過招呼就看清單；問的、結果與讀取失敗都由莉瑟在前層說
export const MissionTalkScreen = ({ api, character, onBack }: Props) => {
  const board = useLoad(useCallback(() => api.getMissions(), [api]))
  const [step, setStep] = useState<{ readonly kind: "greeting" } | null>({ kind: "greeting" })
  // 打開時停在哪個分頁，看第一次讀到的任務板；之後只有按分頁與說完結果才換
  const [tab, setTab] = useState<BoardPage | null>(null)
  if (tab === null && board.value !== null) setTab(openingPage(board.value))

  const [openedPlaces, setOpenedPlaces] = useState<readonly MissionPlace[]>([])
  const places = existingPlaces(openedPlaces, board.value)
  const openMission = (missionId: string) =>
    setOpenedPlaces([...places, { kind: "mission", missionId }])
  const goBack = () => {
    if (places.length === 0) onBack()
    else setOpenedPlaces(places.slice(0, -1))
  }

  const speechOf = (): Speech<MissionAction> | null => {
    if (board.failure !== null) return { talk: loadFailureTalk, serial: board.failure }
    if (step === null) return null
    return { talk: greetingTalk(board.value), serial: 0 }
  }
  const speech = speechOf()
  const isGreeting = step?.kind === "greeting" && board.failure === null
  // 說完之後內容留著，淡出的過程才不會變空
  const [lastSpeech, setLastSpeech] = useState<Speech<MissionAction>>({
    talk: greetingTalk(null),
    serial: 0,
  })

  const select = (action: MissionAction) => {
    switch (action) {
      case "retry":
        setLastSpeech(speech ?? lastSpeech)
        return board.retry()
      case "leave":
        return onBack()
      case "close":
        // 招呼要等資料到了才點得掉
        if (board.value === null) return
        setLastSpeech(speech ?? lastSpeech)
        setStep(null)
    }
  }

  const renderPlace = (place: MissionPlace, isTop: boolean) => {
    if (board.value === null) return null
    if (place.kind === "completed")
      return <CompletedPanel board={board.value} open={isTop} onSelect={openMission} />
    const page = missionPage(board.value, place.missionId, new Date())
    return (
      page !== null && (
        <MissionPage
          page={page}
          open={isTop}
          onAccept={() => undefined}
          onAbandon={() => undefined}
          onComplete={() => undefined}
        />
      )
    )
  }

  return (
    <div className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]">
      <SceneBackground
        picture={wall}
        talking={speech !== null}
        placement="bg-cover bg-position-[46%_0]"
      />
      {/* 招呼時前層蓋著整個舞台，頂列要在它上面才按得到 */}
      <div
        className={`absolute inset-x-0 top-0 ${isGreeting ? "z-1" : ""}`}
        inert={speech !== null && !isGreeting}
      >
        <TopBar>
          <BackButton label={missionBackLabel(places)} onClick={goBack} />
        </TopBar>
      </div>
      <ClerkTalk
        open={speech !== null}
        dimmed={!isGreeting}
        speech={speech ?? lastSpeech}
        onSelect={select}
      >
        <MissionPanel
          board={board.value}
          level={character.level}
          open={!isGreeting && places.length === 0}
          tab={tab ?? "daily"}
          onTabChange={setTab}
          onSelect={openMission}
          onOpenCompleted={() => setOpenedPlaces([...places, { kind: "completed" }])}
        />
        {places.map((place, index) => (
          <div key={`${index}-${JSON.stringify(place)}`} className="contents">
            {renderPlace(place, index === places.length - 1)}
          </div>
        ))}
      </ClerkTalk>
      {board.value === null && board.failure === null && <LoadingStatus />}
    </div>
  )
}
