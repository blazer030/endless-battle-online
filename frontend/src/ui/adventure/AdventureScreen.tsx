import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react"
import type { ApiClient } from "../../api/client"
import {
  BattlePlayback,
  gainsMastery,
  stageEventsOf,
  type PlaybackItem,
} from "../../game/battlePlayback"
import type { AdvanceVo, AdventureOfflineVo, LevelUpReport, MoveVo } from "../../game/battleEvents"
import { offlineSummary } from "../../game/offlineSummary"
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
import { locationTitle, readyDescription, type CurrentAreaStars } from "../../game/world"
import {
  LiberationReadyPulseMilliseconds,
  MovedToastMilliseconds,
  ToastInMilliseconds,
} from "../../motion/timings"
import { BackButton } from "../companions/BackButton"
import { TownBonuses } from "../town/TownBonuses"
import { adventureLayout } from "../../game/adventureScreen"
import { PutAway } from "../stage/PutAway"
import { useStage } from "../stage/stageContext"
import { InkDots } from "../title/InkDots"
import { AdventureLog } from "./AdventureLog"
import { AdventureMap } from "./AdventureMap"
import { AdventureSettings } from "./AdventureSettings"
import { AdventureSkillSlot } from "./AdventureSkillSlot"
import { OfflineSummaryPopup } from "./OfflineSummaryPopup"
import { LevelUpPopup } from "../feedback/LevelUpPopup"
import { AdventureSkillRail } from "./AdventureSkillRail"
import { AdventureStage } from "./AdventureStage"
import { MarchBackground } from "./MarchBackground"
import { MissionPlaque } from "./MissionPlaque"
import { useBattleLog } from "./useBattleLog"
import { useMissionPlaque } from "./useMissionPlaque"
import { useStageMarks } from "./useStageMarks"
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
  | "updateSettings"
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

type Sheet = "map" | "settings" | { slot: SlotNumber }

type LoopProps = {
  api: AdventureApi
  playback: BattlePlayback
  onItems: (items: PlaybackItem[]) => void
  onResponse: (response: AdvanceVo) => void
  // 交出「移動成功」的通知，移動前送出的請求回來時整包丟掉
  movedSignalRef: RefObject<(waitSecondsLeft: number) => void>
  // 交出「先結算再說」：存設定前用，送哪個請求由輪詢決定
  settleRef: RefObject<() => Promise<void>>
  keptOffline: AdventureOfflineVo | null
  // 離線結算（這次進場或回到前景的、留存的）練滿取得了奧義
  onMasteryGained: () => void
}

// 輪詢放在子元件：按「城鎮」就卸載，收回動畫期間不再送請求；連線不穩的膠囊浮在狀態框上方
const AdventureLoop = ({
  api,
  playback,
  onItems,
  onResponse,
  movedSignalRef,
  settleRef,
  keptOffline,
  onMasteryGained,
}: LoopProps) => {
  const { error, offline, onMoved, settle } = useAdventureLoop({
    api,
    playback,
    onItems,
    onResponse,
  })
  // 掛載時讀的技能總覽可能比進場的結算先回來，結算裡取得的奧義不在清單上
  useEffect(() => {
    if (offline?.levelUp?.masterySkillName != null) onMasteryGained()
  }, [offline, onMasteryGained])
  useEffect(() => {
    if (keptOffline?.levelUp?.masterySkillName != null) onMasteryGained()
  }, [keptOffline, onMasteryGained])
  useEffect(() => {
    movedSignalRef.current = onMoved
    settleRef.current = settle
  })
  // 按過「確定」的那次結算不再跳；回到前景重新結算是新的一次
  const [closedOffline, setClosedOffline] = useState<AdventureOfflineVo | null>(null)
  // 保存的那份先跳；關掉後，這次進場的結算也符合就接著跳
  const [kept, setKept] = useState(keptOffline)
  // 離開期間關掉後，那份回報有升級就接著跳升級彈窗；它關掉前下一份摘要等著
  const [levelUp, setLevelUp] = useState<LevelUpReport | null>(null)
  const keptSummary = kept === null ? null : offlineSummary(kept)
  const summary =
    keptSummary ?? (offline === null || offline === closedOffline ? null : offlineSummary(offline))
  const closeSummary = () => {
    const shown = keptSummary === null ? offline : kept
    if (keptSummary === null) setClosedOffline(offline)
    else setKept(null)
    setLevelUp(shown?.levelUp ?? null)
  }
  return (
    <>
      {error !== null && (
        <div className="adventure-unstable" role="status">
          <i />
          <i />
          <i />
          {error}
        </div>
      )}
      {levelUp !== null ? (
        <LevelUpPopup report={levelUp} onClose={() => setLevelUp(null)} />
      ) : (
        summary !== null && (
          <OfflineSummaryPopup
            key={keptSummary === null ? "settled" : "kept"}
            summary={summary}
            onClose={closeSummary}
          />
        )
      )}
    </>
  )
}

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
  // 「已前往 …」膠囊
  const [toast, setToast] = useState<{ text: string; serial: number } | null>(null)
  useEffect(() => {
    if (toast === null) return
    const timer = setTimeout(() => setToast(null), MovedToastMilliseconds)
    return () => clearTimeout(timer)
  }, [toast])
  const castSkillId = marks.reduce<string | null>(
    (latest, mark) =>
      mark.cue.type === "skill" && mark.cue.caster === "hero" ? mark.cue.skillId : latest,
    null,
  )
  // 同時只開一張：地圖、設定或技能欄位
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const [bonusOpen, setBonusOpen] = useState(false)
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
    setSheet(null)
    setToast((current) => ({
      text: `已前往 ${locationTitle(move.character)}`,
      serial: (current?.serial ?? 0) + 1,
    }))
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
  // 版位由舞台高決定：戰報、狀態框、舞台圖與地面線
  const frame = {
    "--adventure-log-height": `${layout.logHeight}px`,
    "--adventure-status-top": `${layout.statusTop}px`,
    "--adventure-picture-height": `${layout.stageHeight}px`,
    "--adventure-ground-line": `${layout.groundLine}px`,
    "--adventure-toast-duration": `${ToastInMilliseconds}ms`,
    "--adventure-ready-duration": `${LiberationReadyPulseMilliseconds}ms`,
  } as CSSProperties

  return (
    <div className="adventure-screen" style={frame}>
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
      {!leaving && (
        <AdventureLoop
          api={api}
          playback={playback}
          movedSignalRef={movedSignalRef}
          settleRef={settleRef}
          keptOffline={keptOffline}
          onMasteryGained={readSkillsAgain}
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
      {/* 面板打開時背後的控制項滑鼠與鍵盤都碰不到，改到一半的設定才不會從背後離開而不見；彈窗不放進來，要按得掉 */}
      <PutAway when={sheet !== null}>
        <div className="adventure-controls" inert={sheet !== null}>
          <BackButton label="城鎮" onClick={back} />
          <button
            type="button"
            className="adventure-location"
            aria-label="開啟地圖"
            onClick={() => setSheet("map")}
          >
            <span className="adventure-location__place">
              <svg aria-hidden="true" width="13" height="15" viewBox="0 0 14 18">
                <path d="M7 17s6-6.2 6-10.2A6 6 0 0 0 1 6.8C1 10.8 7 17 7 17z" />
                <circle cx="7" cy="7" r="2.2" />
              </svg>
              {locationTitle(shown)}
              {areaStars !== null && areaStars.total > 1 && (
                <span
                  className={`adventure-location__stars${areaStars.liberationReady ? " adventure-location__stars--ready" : ""}`}
                  role="img"
                  aria-label={`${areaStars.selected} 星${areaStars.liberationReady ? `，${readyDescription}` : ""}`}
                >
                  {areaStars.selected}
                </span>
              )}
              <svg
                aria-hidden="true"
                className="adventure-location__chevron"
                width="12"
                height="12"
                viewBox="0 0 24 24"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </span>
          </button>
          <button
            type="button"
            className="adventure-gear"
            aria-label="冒險設定"
            onClick={() => setSheet("settings")}
          />
          <MissionPlaque rows={missions.rows} bounce={missions.bounce} flash={missions.flash} />
          <AdventureStatus
            character={shown}
            stage={stage}
            loaded={loaded}
            levelGlowing={marks.some((mark) => mark.cue.type === "levelUp")}
          >
            <AdventureSkillRail
              seals={skillRail(skills)}
              castSkillId={castSkillId}
              cooldowns={stage.skillCooldowns}
              readySeals={stage.readySeals}
              loaded={loaded}
              onPick={(slot) => {
                // 技能總覽讀不到時不開
                if (skills !== null) setSheet({ slot })
              }}
            />
          </AdventureStatus>
          <AdventureLog lines={lines} loaded={loaded} />
          {toast !== null && (
            <div key={toast.serial} className="adventure-toast" role="status">
              {toast.text}
            </div>
          )}
          {/* 面板打開時不顯示加成列 */}
          <TownBonuses
            api={api}
            className="adventure-bonuses"
            hidden={sheet !== null}
            open={bonusOpen}
            onToggle={() => setBonusOpen((current) => !current)}
            onClose={() => setBonusOpen(false)}
          />
        </div>
      </PutAway>
      {sheet === "settings" && (
        <AdventureSettings
          api={api}
          character={shown}
          settle={() => settleRef.current()}
          onCharacterChange={settingsSaved}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "map" && (
        <AdventureMap
          api={api}
          character={shown}
          backLabel="冒險"
          onClose={() => setSheet(null)}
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
      {skills !== null && typeof sheet === "object" && sheet !== null && (
        <AdventureSkillSlot
          api={api}
          overview={skills}
          slot={sheet.slot}
          onOverviewChange={setSkills}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  )
}
