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
import { areaPassLine, locationTitle, type AreaPass } from "../../game/world"
import {
  CountdownTickMilliseconds,
  MovedToastMilliseconds,
  ToastInMilliseconds,
} from "../../motion/timings"
import { BackButton } from "../companions/BackButton"
import { TownBonuses } from "../town/TownBonuses"
import { adventureLayout } from "../../game/adventureScreen"
import { useStage } from "../stage/stageContext"
import { InkDots } from "../title/InkDots"
import { useContentArtUrl } from "../useContentArtUrl"
import { AdventureLog } from "./AdventureLog"
import { AdventureMap } from "./AdventureMap"
import { AdventureSettings } from "./AdventureSettings"
import { AdventureSkillSlot } from "./AdventureSkillSlot"
import { OfflineSummaryPopup } from "./OfflineSummaryPopup"
import { LevelUpPopup } from "../feedback/LevelUpPopup"
import { AdventureSkillRail } from "./AdventureSkillRail"
import { AdventureStage } from "./AdventureStage"
import { useBattleLog } from "./useBattleLog"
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
  // 舞台的一次性提示；主角施展的技能那一格印章跟著技能牌發光
  const { marks, show, clear: clearMarks } = useStageMarks()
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
    (latest, mark) => (mark.cue.type === "skill" ? mark.cue.skillId : latest),
    null,
  )
  // 同時只開一張：地圖、設定或技能欄位
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const [bonusOpen, setBonusOpen] = useState(false)
  // 最近一次回應的禁區通行證與它所屬的地點；剩餘分鐘用本機時鐘倒數
  const [areaPass, setAreaPass] = useState<AreaPass | null>(null)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), CountdownTickMilliseconds)
    return () => clearInterval(timer)
  }, [])

  // 移動成功：舊地區還沒播的戰鬥與舞台都清掉，下一場遭遇才出怪物；
  // 還要等時把等待放回舞台接著倒數：移動回應帶的優先，其次是移動前最後收到的
  const moved = ({ character, waitSecondsLeft, waitEvent }: MoveVo) => {
    playback.discardQueued()
    movedSignalRef.current(waitSecondsLeft)
    playback.confirm(character)
    const restored = stageAfterMove(waitEvent ?? playback.lastWait, waitSecondsLeft)
    latestStage.current = restored
    setStage(restored)
    clearMarks()
    onCharacterChange(character)
    setShown(playback.displayedCharacter)
    setSheet(null)
    setToast((current) => ({
      text: `已前往 ${locationTitle(character)}`,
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

  // 推進的回應（輪詢或存設定前）：角色交給外層、記下禁區通行證
  // 存好的設定要進播放模型，畫面與下次打開的設定才看得到
  const settingsSaved = (character: CharacterVo) => {
    playback.confirm(character)
    setShown(playback.displayedCharacter)
    onCharacterChange(character)
  }

  const received = (response: AdvanceVo) => {
    // 沒有事件、還在等（進場、回到前景、輪詢）而手上的都播完了：照移動後的樣子接著倒數，走完就要下一批
    const resumed = playback.resumeWait(response, Date.now())
    if (resumed !== null) {
      const restored = stageAfterMove(resumed.wait, resumed.secondsLeft)
      latestStage.current = restored
      setStage(restored)
    }
    onCharacterChange(response.character)
    setLoaded(true)
    setShown(playback.displayedCharacter)
    setAreaPass({
      expiresAt: response.areaPassExpiresAt,
      placeId: response.character.placeId,
      subPlace: response.character.subPlace,
    })
  }

  const passLine = areaPassLine(areaPass, shown, now)
  const layout = adventureLayout(useStage().height)
  const background = useContentArtUrl("battlefields", String(shown.placeId))
  // 版位由舞台高決定：戰報、狀態框、舞台圖與地面線
  const frame = {
    "--adventure-log-height": `${layout.logHeight}px`,
    "--adventure-status-top": `${layout.statusTop}px`,
    "--adventure-picture-height": `${layout.stageHeight}px`,
    "--adventure-ground-line": `${layout.groundLine}px`,
    "--adventure-toast-duration": `${ToastInMilliseconds}ms`,
  } as CSSProperties

  return (
    <div
      className={`adventure-screen${passLine === null ? "" : " adventure-screen--pass"}`}
      style={frame}
    >
      <div
        className="adventure-picture"
        style={{ backgroundImage: `url("${background}")` } as CSSProperties}
      />
      <div className="adventure-lower" />
      {/* 讀取中舞台只有背景 */}
      {loaded ? (
        <AdventureStage
          state={stage}
          marks={marks}
          passExpired={passLine?.expired === true}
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
            if (gainsMastery(items)) readSkillsAgain()
            append(entries)
            setShown(playback.displayedCharacter)
          }}
          onResponse={received}
        />
      )}
      <BackButton label="城鎮" onClick={back} />
      <button
        type="button"
        className={`adventure-location${passLine?.expired === true ? " adventure-location--expired" : ""}`}
        aria-label="開啟地圖"
        onClick={() => setSheet("map")}
      >
        <span className="adventure-location__place">
          <svg aria-hidden="true" width="13" height="15" viewBox="0 0 14 18">
            <path d="M7 17s6-6.2 6-10.2A6 6 0 0 0 1 6.8C1 10.8 7 17 7 17z" />
            <circle cx="7" cy="7" r="2.2" />
          </svg>
          {locationTitle(shown)}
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
        {passLine !== null && (
          <span className="adventure-location__pass">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24">
              <circle cx="8" cy="8" r="4.5" />
              <path d="M11.5 11.5L20 20M16 16l2.5-2.5M18.5 18.5l2-2" />
            </svg>
            {passLine.text}
          </span>
        )}
      </button>
      <button
        type="button"
        className="adventure-gear"
        aria-label="冒險設定"
        onClick={() => setSheet("settings")}
      />
      <AdventureStatus
        character={shown}
        stage={stage}
        loaded={loaded}
        levelGlowing={marks.some((mark) => mark.cue.type === "levelUp")}
      >
        <AdventureSkillRail
          seals={skillRail(skills)}
          castSkillId={castSkillId}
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
          now={now}
          onClose={() => setSheet(null)}
          onMoved={moved}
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
