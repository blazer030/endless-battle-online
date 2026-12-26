import { RestAfterBatchSeconds } from "../motion/timings"
import type {
  AdvanceSummary,
  AdvanceVo,
  BattleEvent,
  LevelUpEvent,
  MercenaryReport,
  WaitEvent,
} from "./battleEvents"
import type { CharacterVo } from "./character"
import type { ActiveMission } from "./missions"

// 升級事件一律合成 levelUp 那一種，不會單獨成為 event
export type PlaybackItem =
  | { kind: "event"; event: Exclude<BattleEvent, LevelUpEvent> }
  // 同一場戰鬥連升的級（回應裡連著的 levelUp 事件）合成一筆：戰報一格、舞台演出一次、等級直接到最後
  | { kind: "levelUp"; events: readonly LevelUpEvent[] }
  // 傭兵在角色的冒險之前結算，排在該批最前面
  | { kind: "mercenary"; report: MercenaryReport }
  | {
      kind: "summary"
      fights: number
      wins: number
      experience: number
      money: number
      levels: number
      missionKills: number
    }

// 項目播出時角色數值的增量；尚未播出的增量從已確認的角色資料扣回
type Gain = { experience: number; money: number; levels: number }

interface ScheduledItem {
  item: PlaybackItem
  gain: Gain
  dueMilliseconds: number
  order: number
}

// 升級播出前，等級與經驗條停在升級前的值，期間播出的經驗往上加
type LevelBaseline = { experience: number; nextLevelExperience: number; gainedExperience: number }

const noGain: Gain = { experience: 0, money: 0, levels: 0 }

const gainOf = (event: BattleEvent): Gain => {
  switch (event.type) {
    case "reward":
      return { experience: event.experience, money: event.money, levels: 0 }
    case "rest":
      return { experience: 0, money: -event.cost, levels: 0 }
    case "levelUp":
      return { experience: 0, money: 0, levels: 1 }
    default:
      return noGain
  }
}

const sumGains = (gains: Gain[]): Gain =>
  gains.reduce(
    (total, gain) => ({
      experience: total.experience + gain.experience,
      money: total.money + gain.money,
      levels: total.levels + gain.levels,
    }),
    noGain,
  )

export type ResumedWait = { wait: WaitEvent | null; secondsLeft: number }

// 只寫進戰報、不上舞台的行
const logOnly = (item: PlaybackItem) => item.kind === "mercenary" || item.kind === "summary"

export class BattlePlayback {
  private confirmedCharacter: CharacterVo
  private pending: ScheduledItem[] = []
  private levelBaseline: LevelBaseline | null = null
  private timelineEnd = 0
  // 舞台上的東西播到哪裡：只帶傭兵戰報或摘要的那批不算（只寫進戰報），進場的等待照樣能接上
  private stageEnd = 0
  private nextOrder = 0
  private lastReceivedWait: WaitEvent | null = null
  // 還沒顯示的委託現況：排在 beforeOrder 之前的項目都播完才交出
  private queuedMissions: { missions: readonly ActiveMission[]; beforeOrder: number }[] = []

  constructor(character: CharacterVo) {
    this.confirmedCharacter = character
  }

  enqueue(response: AdvanceVo, receivedAtMilliseconds: number): void {
    this.enqueueEvents(response, receivedAtMilliseconds)
    this.queueMissions(response.activeMissions)
  }

  // 結算後的委託現況：等已經在排隊的戰鬥都播完，才不會提前看到還沒播的戰果
  queueMissions(missions: readonly ActiveMission[]): void {
    this.queuedMissions.push({ missions, beforeOrder: this.nextOrder })
  }

  // 該換上的委託現況（同時有幾份時是最後一份）；沒有是 null
  takeMissions(): readonly ActiveMission[] | null {
    const firstPending = Math.min(...this.pending.map(({ order }) => order))
    const isDue = ({ beforeOrder }: { beforeOrder: number }) => beforeOrder <= firstPending
    const due = this.queuedMissions.filter(isDue)
    this.queuedMissions = this.queuedMissions.filter((queued) => !isDue(queued))
    return due[due.length - 1]?.missions ?? null
  }

  private enqueueEvents(response: AdvanceVo, receivedAtMilliseconds: number): void {
    const before = this.displayedCharacter
    this.confirmedCharacter = response.character
    const events = response.events
    const waits = events.filter(
      (event): event is WaitEvent => event.type === "interval" || event.type === "rest",
    )
    if (waits.length > 0) this.lastReceivedWait = waits[waits.length - 1]
    // 沒在看時結算的場次沒有事件，由回應的摘要交代
    const showSummary = response.summary.fights > 0 && !response.eventsCoverAll
    const mercenary = response.mercenary
    if (events.length === 0 && !showSummary && mercenary === null) return

    const batchStart = Math.max(receivedAtMilliseconds, this.timelineEnd)
    if (mercenary !== null) {
      this.schedule(
        { kind: "mercenary", report: mercenary },
        {
          experience: mercenary.experience,
          money: mercenary.money,
          levels: mercenary.levelsGained,
        },
        batchStart,
      )
    }
    if (showSummary) {
      this.schedule(
        this.summarize(response.summary),
        this.skippedGain(response.summary, events),
        batchStart,
      )
    }

    // 摘要之後緊接著播這次開的那一場（請求失敗拖太久時同一個回應兩者都有），不必等到它原本的時間點
    const offset = showSummary && events.length > 0 ? events[0].atSeconds : 0
    const shifted = <Event extends BattleEvent>(event: Event): Event =>
      offset === 0 ? event : { ...event, atSeconds: event.atSeconds - offset }
    for (const group of groupLevelUps(events)) {
      if (group.kind === "levelUp") {
        const first = group.events[0]
        this.schedule(
          { kind: "levelUp", events: group.events.map(shifted) },
          sumGains(group.events.map(gainOf)),
          batchStart + (first.atSeconds - offset) * 1000,
        )
      } else {
        const event = shifted(group.event)
        this.schedule(
          { kind: "event", event },
          gainOf(group.event),
          batchStart + event.atSeconds * 1000,
        )
      }
    }
    const last = events.length > 0 ? events[events.length - 1] : null
    const lastSeconds = last === null ? 0 : last.atSeconds - offset
    // 最後是間隔或住宿時，等待落在兩批之間：下一批要等它走完才開始，跟後端的時間接上
    const closingWait =
      last?.type === "interval" || last?.type === "rest" ? last.waitSeconds : RestAfterBatchSeconds
    // 只有傭兵戰報或摘要行時不佔時間線：接著來的那一場照收到的時間播，也沒有新的結尾要送請求
    if (events.length > 0) {
      this.timelineEnd = batchStart + (lastSeconds + closingWait) * 1000
      this.stageEnd = this.timelineEnd
    }

    if (this.levelBaseline === null && this.pendingGain().levels > 0) {
      this.levelBaseline = {
        experience: before.experience,
        nextLevelExperience: before.nextLevelExperience,
        gainedExperience: 0,
      }
    }
  }

  // 戰鬥以外的操作（轉職、學技能）回傳的最新角色資料；尚未播出的增量照樣扣回
  confirm(character: CharacterVo): void {
    this.confirmedCharacter = character
  }

  takeDue(nowMilliseconds: number): PlaybackItem[] {
    const due = this.pending
      .filter((scheduled) => scheduled.dueMilliseconds <= nowMilliseconds)
      .sort((a, b) => a.dueMilliseconds - b.dueMilliseconds || a.order - b.order)
    this.pending = this.pending.filter((scheduled) => scheduled.dueMilliseconds > nowMilliseconds)
    if (this.levelBaseline !== null) {
      this.levelBaseline.gainedExperience += sumGains(
        due.map((scheduled) => scheduled.gain),
      ).experience
      if (this.pendingGain().levels === 0) this.levelBaseline = null
    }
    return due.map((scheduled) => scheduled.item)
  }

  // 最後收到的間隔或住宿（播過或還在佇列都算）；移動後丟掉佇列仍留著，舞台靠它判斷是不是還在住宿
  get lastWait(): WaitEvent | null {
    return this.lastReceivedWait
  }

  // 收到的事件與最後的等待走完的時間；0 表示還沒有可接的時間線
  get timelineEndsAt(): number {
    return this.timelineEnd
  }

  // 回應沒有事件、還要等，而收到的都已播完：時間線接到等待結尾，交出在等什麼（只有住宿有牌子；null 是伺服器沒說）。
  // 舞台上還有東西在播或在等時不接，舞台照播放的事件走；只剩傭兵戰報或摘要那行時照樣接
  resumeWait(response: AdvanceVo, nowMilliseconds: number): ResumedWait | null {
    const secondsLeft = response.waitSecondsLeft
    if (response.events.length > 0 || secondsLeft <= 0) return null
    if (this.pending.some((scheduled) => !logOnly(scheduled.item))) return null
    if (this.stageEnd > nowMilliseconds) return null
    this.timelineEnd = nowMilliseconds + secondsLeft * 1000
    this.stageEnd = this.timelineEnd
    if (response.waitEvent !== null) this.lastReceivedWait = response.waitEvent
    return { wait: response.waitEvent, secondsLeft }
  }

  // 移動後還要等的時間：下一批從這裡接上，走完就該要下一批
  waitUntil(milliseconds: number): void {
    this.timelineEnd = milliseconds
    this.stageEnd = milliseconds
  }

  // 移動後舊地區的戰鬥不再播；增量已含在已確認的角色資料裡，顯示值直接等於它
  discardQueued(): number {
    const discarded = this.pending.length
    this.pending = []
    this.queuedMissions = []
    this.levelBaseline = null
    this.timelineEnd = 0
    this.stageEnd = 0
    return discarded
  }

  // 顯示值 = 已確認的角色資料減去尚未播出的增量，數字隨戰報行逐步變化
  get displayedCharacter(): CharacterVo {
    const pending = this.pendingGain()
    const confirmed = this.confirmedCharacter
    const money = Math.max(0, confirmed.money - pending.money)
    // 跨等級時經驗會歸零重算，無法單純扣回，改用升級前的經驗條
    if (pending.levels > 0 && this.levelBaseline !== null) {
      const { experience, nextLevelExperience, gainedExperience } = this.levelBaseline
      return {
        ...confirmed,
        level: confirmed.level - pending.levels,
        experience: Math.min(experience + gainedExperience, nextLevelExperience),
        nextLevelExperience,
        money,
      }
    }
    return {
      ...confirmed,
      experience: Math.max(0, confirmed.experience - pending.experience),
      money,
    }
  }

  private pendingGain(): Gain {
    return sumGains(this.pending.map((scheduled) => scheduled.gain))
  }

  private schedule(item: PlaybackItem, gain: Gain, dueMilliseconds: number): void {
    this.pending.push({ item, gain, dueMilliseconds, order: this.nextOrder++ })
  }

  private summarize(summary: AdvanceSummary): PlaybackItem {
    return {
      kind: "summary",
      fights: summary.fights,
      wins: summary.wins,
      experience: summary.experience,
      money: summary.money,
      levels: summary.levelsGained,
      missionKills: summary.missionKills,
    }
  }

  // 摘要涵蓋整段的獎勵與升級，扣掉之後還會逐筆播出的部分，避免重複計算
  private skippedGain(summary: AdvanceSummary, shownEvents: readonly BattleEvent[]): Gain {
    const shown = sumGains(
      shownEvents
        .filter((event) => event.type === "reward" || event.type === "levelUp")
        .map(gainOf),
    )
    return {
      experience: summary.experience - shown.experience,
      money: summary.money - shown.money,
      levels: summary.levelsGained - shown.levels,
    }
  }
}

// 連著的 levelUp 事件合成一組，其他事件各自一組
const groupLevelUps = (events: readonly BattleEvent[]) => {
  const groups: (
    | { kind: "event"; event: Exclude<BattleEvent, LevelUpEvent> }
    | { kind: "levelUp"; events: LevelUpEvent[] }
  )[] = []
  for (const event of events) {
    const last = groups[groups.length - 1]
    if (event.type !== "levelUp") groups.push({ kind: "event", event })
    else if (last?.kind === "levelUp") last.events.push(event)
    else groups.push({ kind: "levelUp", events: [event] })
  }
  return groups
}

// 這一批有沒有取得奧義：升級組裡任何一個事件帶奧義名稱（練滿那一級不一定是最後一個）
export const gainsMastery = (items: readonly PlaybackItem[]): boolean =>
  items.some(
    (item) =>
      item.kind === "levelUp" && item.events.some((event) => event.masterySkillName !== null),
  )

// 交給舞台的事件：連升多級只交最後一個 levelUp，演出只播一次
export const stageEventsOf = (items: readonly PlaybackItem[]): BattleEvent[] =>
  items.flatMap((item): BattleEvent[] => {
    switch (item.kind) {
      case "event":
        return [item.event]
      case "levelUp":
        return [item.events[item.events.length - 1]]
      default:
        return []
    }
  })
