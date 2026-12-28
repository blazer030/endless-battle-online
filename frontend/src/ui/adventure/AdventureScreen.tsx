import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react"
import type { ApiClient } from "../../api/client"
import {
  BattlePlayback,
  gainsMastery,
  stageEventsOf,
  type PlaybackItem,
} from "../../game/battlePlayback"
import type { AdvanceVo, AdventureOfflineVo, MoveVo } from "../../game/battleEvents"
import {
  awayLine,
  awaySteps,
  levelUpLine,
  potionsLoadFailureTalk,
  type AwayStep,
} from "../../game/adventureTalk"
import { describePlaybackItem, type LogEntry } from "../../game/battleLog"
import type { CharacterVo } from "../../game/character"
import type { SkillOverviewVo } from "../../game/skillOverview"
import { skillRail, type SlotNumber } from "../../game/skills"
import {
  applyToStage,
  initialStageState,
  stageAfterMove,
  type StageState,
} from "../../game/stageModel"
import { locationTitle, type CurrentAreaStars } from "../../game/world"
import { TalkScrimMilliseconds } from "../../motion/timings"
import { BackButton } from "../kit/BackButton"
import { useBehindTalk } from "../kit/behindTalk"
import { plainButton } from "../kit/classes"
import { GearIcon } from "../kit/icons"
import { TopBar } from "../kit/TopBar"
import { useBonuses } from "../town/useBonuses"
import { adventureLayout } from "../../game/adventureScreen"
import { BackLayer } from "../stage/BackLayer"
import { PutAway } from "../stage/PutAway"
import { useStage } from "../stage/stageContext"
import { InkDots } from "../title/InkDots"
import { AdventureBonuses, BonusList } from "./AdventureBonuses"
import { AdventureLog } from "./AdventureLog"
import { AdventureMap } from "./AdventureMap"
import { AdventureSettings } from "./AdventureSettings"
import { AdventureSkillPage } from "./AdventureSkillPage"
import { AwayCard } from "./AwayCard"
import { AwayLevelUpCard } from "./AwayLevelUpCard"
import { Capsule } from "./Capsule"
import { useCapsule } from "./useCapsule"
import { HeroTalk, type HeroSpeech } from "./HeroTalk"
import { LocationBar } from "./LocationBar"
import { AdventureSkillRail } from "./AdventureSkillRail"
import { AdventureStage } from "./AdventureStage"
import { MarchBackground } from "./MarchBackground"
import { MissionList, MissionPlaque } from "./MissionPlaque"
import { useFailureTalk } from "./useFailureTalk"
import { useBattleLog } from "./useBattleLog"
import { useMissionPlaque } from "./useMissionPlaque"
import { heroCast, useStageMarks } from "./useStageMarks"
import { AdventureStatus } from "./AdventureStatus"
import { useAdventureLoop } from "../useAdventureLoop"
import "./AdventureScreen.css"

export type AdventureApi = Pick<
  ApiClient,
  | "enterAdventure"
  | "advance"
  | "getBuffs"
  | "getInn"
  | "getSkills"
  | "getWorld"
  | "moveTo"
  | "selectStars"
  | "liberate"
  | "simulateBattle"
  | "updateSettings"
  | "getAdventurePotions"
  | "setSkillSlots"
>

type Props = {
  api: AdventureApi
  character: CharacterVo
  // 進來前（背包用道具時）結算好、留到這次進場才顯示的離開期間報告；那段戰鬥不上舞台
  keptOffline?: AdventureOfflineVo | null
  // 伺服器回傳的角色；收回城鎮後才回來的回應也會交出
  onCharacterChange: (character: CharacterVo) => void
  // 地圖上的動作先結算的報告：留到下次進冒險畫面
  onAdventureSettled: (report: AdventureOfflineVo) => void
  onBack: () => void
}

// 蓋在主畫面上的那一頁
type Page = "map" | "settings" | { slot: SlotNumber }

// 上面兩排按下去展開的清單，同時只開一個
type List = "bonuses" | "missions"

type LoopProps = {
  api: AdventureApi
  playback: BattlePlayback
  onItems: (items: PlaybackItem[]) => void
  onResponse: (response: AdvanceVo) => void
  // 交出「移動成功」的通知，移動前送出的請求回來時整包丟掉
  movedSignalRef: RefObject<(waitSecondsLeft: number) => void>
  // 交出「先結算再說」：存設定前用，送哪個請求由輪詢決定
  settleRef: RefObject<() => Promise<void>>
  // 進場或回到前景的離線結算
  onOffline: (offline: AdventureOfflineVo) => void
  // 上次離開後留下來、還沒說過的結算
  keptOffline: AdventureOfflineVo | null
  onMasteryGained: () => void
  // 主畫面上沒有別的短訊息時才寫連線不穩
  quiet: boolean
}

// 輪詢放在子元件：按「城鎮」就卸載，收回動畫期間不再送請求
const AdventureLoop = ({
  api,
  playback,
  onItems,
  onResponse,
  movedSignalRef,
  settleRef,
  onOffline,
  keptOffline,
  onMasteryGained,
  quiet,
}: LoopProps) => {
  const { error, offline, onMoved, settle } = useAdventureLoop({
    api,
    playback,
    onItems,
    onResponse,
  })
  const reportOffline = useEffectEvent(onOffline)
  useEffect(() => {
    if (offline !== null) reportOffline(offline)
  }, [offline])
  // 掛載時讀的技能總覽可能比結算先回來，結算裡取得的奧義不在清單上
  useEffect(() => {
    if (keptOffline?.levelUp?.masterySkillName != null) onMasteryGained()
  }, [keptOffline, onMasteryGained])
  useEffect(() => {
    if (offline?.levelUp?.masterySkillName != null) onMasteryGained()
  }, [offline, onMasteryGained])
  useEffect(() => {
    movedSignalRef.current = onMoved
    settleRef.current = settle
  })
  return <Capsule text={quiet ? null : error} />
}

const Scene = ({ children }: { children: ReactNode }) => (
  <div
    className="kit-scene absolute inset-0 isolate"
    style={{ "--focus": `${TalkScrimMilliseconds}ms` } as CSSProperties}
    {...useBehindTalk()}
  >
    {children}
  </div>
)

// 別頁開著時藏起來的主畫面部分：淡出、滑鼠鍵盤都碰不到
const whenShown = (shown: boolean) =>
  `transition-[opacity,visibility] duration-200 ${shown ? "" : "invisible opacity-0"}`

const MainPanel = ({ top, children }: { top: number; children: ReactNode }) => (
  <div
    className="kit-panel absolute inset-x-[8px] bottom-[8px] flex flex-col rounded-[10px] bg-black/76 text-secondary-50"
    style={{ top, "--focus": `${TalkScrimMilliseconds}ms` } as CSSProperties}
    {...useBehindTalk()}
  >
    {children}
  </div>
)

// order：第幾步；連著兩份摘要時卡片各自從頂端開始
const speechOf = (step: AwayStep, order: number, onAdvance: () => void): HeroSpeech =>
  step.kind === "away"
    ? {
        line: awayLine(step.summary.fights),
        card: <AwayCard key={order} summary={step.summary} />,
        reportCard: true,
        onAdvance,
      }
    : { line: levelUpLine, card: <AwayLevelUpCard report={step.report} />, onAdvance }

export const AdventureScreen = ({
  api,
  character,
  keptOffline = null,
  onCharacterChange,
  onAdventureSettled,
  onBack,
}: Props) => {
  const [playback] = useState(() => new BattlePlayback(character))
  const [shown, setShown] = useState(character)
  // 舞台狀態跟著播出的事件走：怪物、雙方 HP、主角 SP
  const [stage, setStage] = useState<StageState>(initialStageState)
  // 一批裡逐項推進，戰報的句子要用當下對戰的怪物名
  const latestStage = useRef<StageState>(initialStageState)
  const { lines, append } = useBattleLog()
  const [leaving, setLeaving] = useState(false)
  // 第一個離開期間結算回來前，數字與金錢空白
  const [loaded, setLoaded] = useState(false)
  // 目前大區的星數：照最近一次結算、移動、換星數或解放的回應
  const [areaStars, setAreaStars] = useState<CurrentAreaStars | null>(null)
  // 技能總覽：打開時讀一次，取得奧義後再讀（skillsReads 加一）；讀不到時維持手上的那份，一開始是空白印章
  const [skills, setSkills] = useState<SkillOverviewVo | null>(null)
  const [skillsReads, setSkillsReads] = useState(0)
  const readSkillsAgain = useCallback(() => setSkillsReads((reads) => reads + 1), [])
  useEffect(() => {
    let isCurrent = true
    api.getSkills().then(
      (overview) => {
        if (isCurrent) setSkills(overview)
      },
      () => {},
    )
    return () => {
      isCurrent = false
    }
  }, [api, skillsReads])
  // 舞台的一次性提示；主角施展的技能那一格印章跟著技能名發光
  const {
    marks,
    effects,
    motions,
    bed,
    show,
    clear: clearMarks,
    resume: resumeMarks,
  } = useStageMarks(shown.dominantAttackKind, shown.jobId)
  const movedSignalRef = useRef<(waitSecondsLeft: number) => void>(() => {})
  const settleRef = useRef<() => Promise<void>>(() => Promise.resolve())
  const capsule = useCapsule()
  const failure = useFailureTalk()
  // 離開回來要說的，一次一步；留存的那份先說
  const [steps, setSteps] = useState(() => (keptOffline === null ? [] : awaySteps(keptOffline)))
  const [toldSteps, setToldSteps] = useState(0)
  const lastOffline = useRef<AdventureOfflineVo | null>(null)
  const settledOffline = (offline: AdventureOfflineVo) => {
    if (offline === lastOffline.current) return
    lastOffline.current = offline
    setSteps((current) => [...current, ...awaySteps(offline)])
  }
  const castSkillId = heroCast(marks)
  // 同時只開一頁：地圖、設定或選技能
  const [page, setPage] = useState<Page | null>(null)
  const [openedList, setOpenedList] = useState<List | null>(null)
  const openPage = (next: Page) => {
    setOpenedList(null)
    setPage(next)
  }
  // 冒險設定的藥水清單讀不到時，重讀的方法
  const [rereadPotions, setRereadPotions] = useState<(() => void) | null>(null)
  const toggleList = (list: List) => setOpenedList((current) => (current === list ? null : list))
  const bonuses = useBonuses(api)
  const missions = useMissionPlaque()
  // 進場與第一個 advance 可能在同一次繪製前回來，所以不看 loaded
  const missionsShown = useRef(false)
  // 播到哪裡，就換上那之前結算的委託現況
  const showDueMissions = () => {
    const due = playback.takeMissions()
    if (due !== null) missions.replace(due)
  }
  // 移動或換所在大陸的星數成功：舊地區還沒播的戰鬥與舞台都清掉，下一場遭遇才出怪物；
  // 還在住宿就回到床與住宿牌，其他等待主角繼續走、放下一場的牌子。在等什麼先看移動的回應，其次是移動前最後收到的
  const restartBattle = ({ character, waitSecondsLeft, waitEvent, areaStars, offline }: MoveVo) => {
    setAreaStars(areaStars)
    playback.discardQueued()
    missions.replace(offline.activeMissions)
    movedSignalRef.current(waitSecondsLeft)
    playback.confirm(character)
    const restored = stageAfterMove(waitEvent ?? playback.lastWait, waitSecondsLeft)
    latestStage.current = restored
    setStage(restored)
    clearMarks(restored.rest !== null)
    onCharacterChange(character)
    setShown(playback.displayedCharacter)
  }

  const moved = (move: MoveVo) => {
    restartBattle(move)
    setPage(null)
    capsule.show(`已前往 ${locationTitle(move.character)}`)
  }

  const back = () => {
    // 還沒播的戰鬥不再播，顯示值就等於伺服器最新的角色
    playback.discardQueued()
    onCharacterChange(playback.displayedCharacter)
    setLeaving(true)
    onBack()
  }

  // 存好的設定要進播放模型，畫面與下次打開的設定才看得到
  const settingsSaved = (character: CharacterVo) => {
    playback.confirm(character)
    setShown(playback.displayedCharacter)
    onCharacterChange(character)
    setRereadPotions(null)
    setPage(null)
    capsule.show("設定好了")
  }

  // 推進的回應（輪詢或存設定前）：角色交給外層
  const received = (response: AdvanceVo) => {
    // 沒有事件、還在等（進場、回到前景、輪詢）而手上的都播完了：住宿回到床與住宿牌，其他等待主角繼續走、放下一場的牌子；等待走完就要下一批
    const resumed = playback.resumeWait(response, Date.now())
    if (resumed !== null) {
      const restored = stageAfterMove(resumed.wait, resumed.secondsLeft)
      latestStage.current = restored
      setStage(restored)
      resumeMarks(restored.rest !== null)
    }
    onCharacterChange(response.character)
    setAreaStars(response.areaStars)
    // 進頁後的第一份立刻顯示，之後的等播完
    if (!missionsShown.current) missions.replace(response.activeMissions)
    missionsShown.current = true
    showDueMissions()
    setLoaded(true)
    setShown(playback.displayedCharacter)
  }

  const layout = adventureLayout(useStage().height)
  // 版位由舞台高決定：舞台圖與地面線
  const frame = {
    "--adventure-picture-height": `${layout.stageHeight}px`,
    "--adventure-ground-line": `${layout.groundLine}px`,
  } as CSSProperties
  const step = leaving ? undefined : steps[0]
  const potionsUnread: HeroSpeech | null =
    rereadPotions === null
      ? null
      : {
          ...potionsLoadFailureTalk,
          options: [
            {
              label: "再試一次",
              kind: "primary",
              onSelect: () => {
                setRereadPotions(null)
                rereadPotions()
              },
            },
            {
              label: "返回",
              isWayBack: true,
              onSelect: () => {
                setRereadPotions(null)
                setPage(null)
              },
            },
          ],
        }
  const speech =
    failure.speech ??
    potionsUnread ??
    (step === undefined
      ? null
      : speechOf(step, toldSteps, () => {
          setSteps((current) => current.slice(1))
          setToldSteps((count) => count + 1)
        }))
  const list =
    openedList === "bonuses" && bonuses.length > 0
      ? { label: "加成", rows: <BonusList rows={bonuses} /> }
      : openedList === "missions" && missions.rows.length > 0
        ? { label: "任務", rows: <MissionList rows={missions.rows} flash={missions.flash} /> }
        : null
  const onMain = page === null

  return (
    <div className="adventure-screen" style={frame}>
      <HeroTalk character={shown} speech={speech} serial={failure.serial}>
        <Scene>
          <div className="adventure-picture">
            <MarchBackground
              placeId={shown.placeId}
              march={motions.march}
              groundLine={layout.groundLine}
            />
          </div>
          <div className="adventure-lower" />
          {/* 讀取中舞台只有背景 */}
          {loaded ? (
            <AdventureStage
              state={stage}
              marks={marks}
              effects={effects}
              motions={motions}
              bed={bed}
              hero={{ jobId: shown.jobId, sex: shown.sex }}
              location={{ place: shown.placeName, subPlace: shown.subPlaceName }}
            />
          ) : (
            <InkDots className="adventure-waiting" label="讀取中" />
          )}
        </Scene>
        {!leaving && (
          <AdventureLoop
            api={api}
            playback={playback}
            movedSignalRef={movedSignalRef}
            settleRef={settleRef}
            onOffline={settledOffline}
            keptOffline={keptOffline}
            onMasteryGained={readSkillsAgain}
            quiet={!onMain || capsule.text !== null}
            onItems={(items) => {
              const entries: LogEntry[] = []
              let state = latestStage.current
              for (const item of items) {
                for (const event of stageEventsOf([item])) state = applyToStage(state, event)
                entries.push(
                  ...describePlaybackItem(
                    item,
                    state.monsterId === null ? null : state.monsterName,
                    playback.displayedCharacter.name,
                    state.petName,
                  ),
                )
              }
              latestStage.current = state
              setStage(state)
              show(stageEventsOf(items))
              missions.play(stageEventsOf(items), playback.takeMissions())
              if (gainsMastery(items)) readSkillsAgain()
              append(entries)
              setShown(playback.displayedCharacter)
            }}
            onResponse={received}
          />
        )}
        {/* 別頁開著時主畫面的鈕滑鼠與鍵盤都碰不到 */}
        <PutAway when={!onMain}>
          <div className={`absolute inset-0 isolate ${whenShown(onMain)}`} inert={!onMain}>
            <MainPanel top={layout.panelTop}>
              <AdventureStatus
                character={shown}
                stage={stage}
                loaded={loaded}
                levelGlowing={marks.some((mark) => mark.cue.type === "levelUp")}
              />
              <AdventureSkillRail
                className="px-[14px] pt-[6px] pb-[8px]"
                seals={skillRail(skills)}
                castSkillId={castSkillId}
                cooldowns={stage.skillCooldowns}
                readySeals={stage.readySeals}
                loaded={loaded}
                onPick={(slot) => {
                  // 技能總覽讀不到時不開
                  if (skills !== null) openPage({ slot })
                }}
              />
              <AdventureLog lines={lines} loaded={loaded} />
            </MainPanel>
            <TopBar>
              <BackButton label="城鎮" onClick={back} />
              <button
                type="button"
                className={`${plainButton} relative grid size-[36px] flex-none place-items-center rounded-full bg-black/55 text-secondary-50 transition-colors duration-100 after:absolute after:-inset-[6px] hover:bg-black/70 active:bg-black/85`}
                aria-label="冒險設定"
                onClick={() => openPage("settings")}
              >
                <GearIcon />
              </button>
            </TopBar>
            {/* 跟頂列同一排，對齊舞台正中間 */}
            <div className="pointer-events-none absolute inset-x-0 top-[8px] flex h-[44px] items-center justify-center *:pointer-events-auto">
              <LocationBar
                title={locationTitle(shown)}
                areaStars={areaStars}
                onOpen={() => openPage("map")}
              />
            </div>
            <div className="absolute inset-x-[12px] top-[58px] flex items-start gap-[8px]">
              <AdventureBonuses
                rows={bonuses}
                open={openedList === "bonuses"}
                onToggle={() => toggleList("bonuses")}
              />
              <MissionPlaque
                rows={missions.rows}
                bounce={missions.bounce}
                flash={missions.flash}
                open={openedList === "missions"}
                onToggle={() => toggleList("missions")}
              />
            </div>
            {list !== null && (
              <section
                className="absolute inset-x-[12px] top-[108px] overflow-y-auto rounded-[10px] bg-black/84 px-[10px] py-[2px] text-secondary-50 transition-opacity duration-150 [scrollbar-width:none] starting:opacity-0"
                style={{ maxHeight: `calc(100% - 116px)` }}
                aria-label={list.label}
              >
                <BackLayer onBack={() => setOpenedList(null)} />
                {list.rows}
              </section>
            )}
          </div>
        </PutAway>
        <Capsule text={capsule.text} />
        {page === "settings" && (
          <AdventureSettings
            api={api}
            character={shown}
            settle={() => settleRef.current()}
            onSaved={settingsSaved}
            onFailure={failure.fail}
            onPotionsUnread={(retry) => setRereadPotions(() => retry)}
            onClose={() => setPage(null)}
          />
        )}
        {page === "map" && (
          <AdventureMap
            api={api}
            character={shown}
            backLabel="冒險"
            onClose={() => setPage(null)}
            onMoved={moved}
            onBattleRestarted={restartBattle}
            onAreaStarsChange={setAreaStars}
            onAdventureSettled={(report) => {
              // 換別的大陸的星數、解放時戰鬥照播，播完才換上這次結算的委託
              playback.queueMissions(report.activeMissions)
              showDueMissions()
              onAdventureSettled(report)
            }}
          />
        )}
        {skills !== null && typeof page === "object" && page !== null && (
          <AdventureSkillPage
            api={api}
            overview={skills}
            character={shown}
            slot={page.slot}
            onOverviewChange={setSkills}
            onFailure={failure.fail}
            onClose={() => setPage(null)}
          />
        )}
      </HeroTalk>
    </div>
  )
}
