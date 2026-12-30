import { useCallback, useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import wall from "../../assets/missions/board-wall.webp"
import type { LevelUpReport } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import type { SourceDestination } from "../../game/itemSources"
import {
  abandonedAnswer,
  abandonTalk,
  acceptedAnswer,
  completedAnswer,
  existingPlaces,
  failureAnswer,
  findMission,
  greetingTalk,
  handOverTalk,
  loadFailureTalk,
  missionBackLabel,
  missionPage,
  type MissionAction,
  type MissionTalk,
  type MissionPlace,
} from "../../game/missionTalk"
import {
  actionLabel,
  MaxActiveMissions,
  openingPage,
  type BoardPage,
  type Mission,
  type MissionBoardVo,
} from "../../game/missions"
import { ClerkTalk, type Speech } from "../clerk/ClerkTalk"
import { ActionWait } from "../feedback/ActionWait"
import { LevelUpPopup } from "../feedback/LevelUpPopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { useLoad } from "../feedback/useLoad"
import { BackButton } from "../kit/BackButton"
import { SceneBackground } from "../kit/SceneBackground"
import { TopBar } from "../kit/TopBar"
import { PutAway } from "../stage/PutAway"
import { CompletedPanel } from "./CompletedPanel"
import { MissionPage } from "./MissionPage"
import { MissionPanel } from "./MissionPanel"
import { AbandonCard, CompletionCard, HandOverCard } from "./MissionTalkCards"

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
  // 從同伴頁回來：不說招呼，直接看清單
  greets?: boolean
  // 獸欄滿了領不到寵物時「去獸欄」
  onOpenStable: () => void
  // 去了別的地方（地圖、商店、勳章所、鐵舖）：畫面留在後面，回來時還是同一張、捲在同一個位置
  away?: boolean
  onOpenSource: (destination: SourceDestination) => void
}

// 只記是哪一張：任務板可能還在重讀，內容要從目前的任務板取
type Question = { readonly ask: "abandon" | "handOver"; readonly missionId: string }

// 莉瑟正在說的事；serial 是第幾次的結果
type Step =
  | { readonly kind: "greeting" }
  | ({ readonly kind: "question" } & Question)
  | {
      readonly kind: "answer"
      readonly talk: MissionTalk
      readonly serial: number
      readonly card?: ReactNode
      // 說完、回到清單之後才跳升級
      readonly levelUp: LevelUpReport | null
    }

// 送出後拿到的：新的任務板與莉瑟要說的
type Done = Omit<Extract<Step, { kind: "answer" }>, "kind" | "serial"> & {
  readonly board: MissionBoardVo
}

const questionSpeech = (ask: Question["ask"], mission: Mission): Speech<MissionAction> => {
  const species = mission.deliverPet?.name ?? ""
  return ask === "abandon"
    ? { talk: abandonTalk(mission), serial: 0, card: <AbandonCard mission={mission} /> }
    : {
        talk: handOverTalk(species),
        serial: 0,
        card: <HandOverCard mission={mission} species={species} />,
      }
}

// 任務板：莉瑟打過招呼就看清單；問的、結果與讀取失敗都由莉瑟在前層說
export const MissionsScreen = ({
  api,
  character,
  onCharacterChange,
  onBack,
  greets = true,
  onOpenStable,
  away = false,
  onOpenSource,
}: Props) => {
  const board = useLoad(useCallback(() => api.getMissions(), [api]))
  // 從別的地方回來：先照舊顯示，讀到新的任務板才換上
  const hasLeft = useRef(false)
  const rereadBoard = useEffectEvent(() => board.reread())
  useEffect(() => {
    if (away) hasLeft.current = true
    else if (hasLeft.current) rereadBoard()
  }, [away])
  const [step, setStep] = useState<Step | null>(greets ? { kind: "greeting" } : null)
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

  // 舊資料可交付時才擋重送。尚未達標的任務可照常開啟放棄確認。
  const top = places.at(-1)
  const active =
    top?.kind === "mission" ? board.value?.active.find(({ id }) => id === top.missionId) : undefined
  const waitingForDelivery =
    board.rereading === true &&
    step?.kind !== "answer" &&
    active?.ready === true &&
    actionLabel(active) === "交付"
  const feedback = useActionFeedback(waitingForDelivery)
  const { unlessBusy } = feedback
  const [levelUp, setLevelUp] = useState<LevelUpReport | null>(null)
  const serial = useRef(0)
  // 離開後才回來的結果不再處理
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const askedMission =
    step?.kind === "question"
      ? (board.value?.active.find(
          ({ id, ready }) => id === step.missionId && (step.ask !== "handOver" || ready),
        ) ?? null)
      : null
  // 委託已不在手邊或重讀後已不可交付，收起舊的確認卡
  if (step?.kind === "question" && askedMission === null) setStep(null)

  const speechOf = (): Speech<MissionAction> | null => {
    if (step?.kind === "answer") return step
    if (step?.kind === "question") {
      return askedMission === null ? null : questionSpeech(step.ask, askedMission)
    }
    // 取負數，才不會跟動作結果的編號相同；相同的話對話框不會再晃一次
    if (board.failure !== null) return { talk: loadFailureTalk, serial: -board.failure }
    return step === null ? null : { talk: greetingTalk(board.value), serial: 0 }
  }
  const speech = speechOf()
  const isGreeting = step?.kind === "greeting" && board.failure === null
  // 說完之後內容留著，淡出的過程才不會變空
  const [lastSpeech, setLastSpeech] = useState<Speech<MissionAction>>({
    talk: greetingTalk(null),
    serial: 0,
  })

  const stopTalking = () => {
    setLastSpeech(speech ?? lastSpeech)
    setStep(null)
  }

  // 等待時前層照舊；成功換成回傳的任務板、回到清單，失敗留在同一張委託並重讀
  const send = async (mission: Mission, request: () => Promise<Done>) => {
    const accept = board.expectNewer()
    const sent = await feedback.run(request)
    if (!alive.current) return
    if (sent.ok) {
      const { board: latest, ...answer } = sent.value
      accept(latest)
      setOpenedPlaces([])
      setTab(mission.daily ? "daily" : "regular")
      serial.current += 1
      setStep({ kind: "answer", ...answer, serial: serial.current })
      return
    }
    const refusal = sent.error instanceof ApiError ? sent.error : null
    // 登入過期時外層會回標題
    if (refusal?.status === 401) return
    if (refusal !== null) board.reread()
    const activeLimit = board.value?.activeLimit ?? MaxActiveMissions
    const talk = failureAnswer(mission, activeLimit, refusal?.reasons ?? null)
    serial.current += 1
    setStep({ kind: "answer", talk, serial: serial.current, levelUp: null })
  }

  const accept = (mission: Mission) =>
    send(mission, async () => ({
      board: await api.acceptMission(mission.id),
      talk: acceptedAnswer(mission),
      levelUp: null,
    }))
  const abandon = (mission: Mission) =>
    send(mission, async () => ({
      board: await api.abandonMission(mission.id),
      talk: abandonedAnswer,
      levelUp: null,
    }))
  const complete = (mission: Mission) =>
    send(mission, async () => {
      const completion = await api.completeMission(mission.id)
      if (alive.current) onCharacterChange(completion.character)
      return {
        board: completion.board,
        talk: completedAnswer,
        card: <CompletionCard mission={mission} completion={completion} />,
        levelUp: completion.levelUp,
      }
    })

  const select = (action: MissionAction) => {
    switch (action) {
      case "abandon":
        return askedMission !== null && void abandon(askedMission)
      case "handOver":
        return askedMission !== null && void complete(askedMission)
      case "stable":
        return onOpenStable()
      case "retry":
        setLastSpeech(speech ?? lastSpeech)
        return board.retry()
      case "leave":
        return onBack()
      case "close":
        // 招呼要等資料到了才點得掉
        if (board.value === null) return
        if (step?.kind === "answer") setLevelUp(step.levelUp)
        stopTalking()
    }
  }

  const renderPlace = (place: MissionPlace, isTop: boolean) => {
    if (board.value === null) return null
    if (place.kind === "completed")
      return <CompletedPanel board={board.value} open={isTop} onSelect={openMission} />
    const mission = findMission(board.value, place.missionId)?.mission
    const page = missionPage(board.value, place.missionId, new Date())
    if (mission === undefined || page === null) return null
    const ask = (question: Question["ask"]) =>
      unlessBusy(() => {
        setLastSpeech(questionSpeech(question, mission))
        setStep({ kind: "question", ask: question, missionId: mission.id })
      })
    return (
      <MissionPage
        page={page}
        open={isTop}
        onAccept={() => void accept(mission)}
        onAbandon={ask("abandon")}
        // 交出去的寵物不會回來，先問一次
        onComplete={mission.deliverPet === null ? () => void complete(mission) : ask("handOver")}
        onOpenSource={(destination) => unlessBusy(() => onOpenSource(destination))()}
      />
    )
  }

  return (
    <PutAway when={away}>
      <div
        className={`absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)] ${away ? "invisible" : ""}`}
        inert={away}
      >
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
            <BackButton label={missionBackLabel(places)} onClick={unlessBusy(goBack)} />
          </TopBar>
        </div>
        <ClerkTalk
          open={speech !== null}
          dimmed={!isGreeting}
          speech={speech ?? lastSpeech}
          onSelect={(action) => unlessBusy(() => select(action))()}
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
        {levelUp !== null && <LevelUpPopup report={levelUp} onClose={() => setLevelUp(null)} />}
        <ActionWait feedback={feedback} />
      </div>
    </PutAway>
  )
}
