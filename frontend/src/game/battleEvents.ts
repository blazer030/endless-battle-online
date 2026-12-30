// 冒險推進的結果（來自 /api/adventure/advance），由 api/adventureData.ts 轉換
import type { AttackKind, BaseStats, CharacterVo, DamageType } from "./character"
import type { ActiveMission } from "./missions"
import type { CurrentAreaStars } from "./world"

export const combatSides = ["Player", "Monster", "Pet"] as const

export type CombatSide = (typeof combatSides)[number]

// 舞台上的三個位置
export type StageTarget = "hero" | "monster" | "pet"

export const stageTarget = (side: CombatSide): StageTarget =>
  side === "Player" ? "hero" : side === "Monster" ? "monster" : "pet"

// atSeconds 是相對於這批事件起點的秒數
type EventBase<Type extends string> = { readonly type: Type; readonly atSeconds: number }

// 寵物的六欄只在帶寵物出戰時才有值；寵物每場從場外開始，petOnField 是 false；
// monsterElement、petElement 是屬性編號（0 無，1～6 地水火木風毒）
export type EncounterEvent = EventBase<"encounter"> & {
  readonly monsterId: string
  readonly monsterName: string
  readonly monsterLevel: number
  readonly monsterHealthPoints: number
  readonly monsterMaxHealthPoints: number
  readonly playerHealthPoints: number
  readonly playerMaxHealthPoints: number
  readonly playerManaPoints: number
  readonly playerMaxManaPoints: number
  readonly petName: string | null
  readonly petMonsterId: string | null
  readonly petLevel: number | null
  readonly petMaxHealthPoints: number | null
  readonly petOnField: boolean | null
  readonly monsterElement: number
  readonly petElement: number | null
}

// skillCooldowns 是主角這一回合因為冷卻不能發動的技能，照欄位順序
export type RoundEvent = EventBase<"round"> & {
  readonly round: number
  readonly skillCooldowns: readonly SkillCooldown[]
}

// skillId 是打這一場時裝在那個欄位的技能；remainingRounds 含這一回合；totalRounds 是那一級的冷卻
export type SkillCooldown = {
  readonly slot: number
  readonly skillId: string
  readonly remainingRounds: number
  readonly totalRounds: number
}

// 減冷卻的效果對一招實際減掉的回合數
export type CooldownReduction = {
  readonly slot: number
  readonly skillId: string
  readonly rounds: number
}

// 一次出手的一份：kind 是判定的那一面（命中、暴擊照它），damageType 是造成的類型；
// 未命中時 damage 為 0，resisted 是魔法被抵抗、傷害減半；trueDamage 是 damage 裡不過護甲的真實傷害，沒有時 0
export type StrikePart = {
  readonly kind: AttackKind
  readonly damageType: DamageType
  readonly hit: boolean
  readonly critical: boolean
  readonly resisted: boolean
  readonly damage: number
  readonly trueDamage: number
}

// damage 是各份的合計；stunned 表示攻方暈眩、這次沒有出手，parts 是空的；targetHealthPointsAfter 是 target 的 HP；
// targetManaPointsLoss 是這一下改扣 target SP 的量，沒有時為 0；skillId 是打出這一下的技能，普通攻擊與暈眩時 null；
// nextHit 表示這次出手吃到下一擊，同一次出手的每一下都是 true
export type AttackEvent = EventBase<"attack"> & {
  readonly attacker: CombatSide
  readonly target: CombatSide
  readonly parts: readonly StrikePart[]
  readonly damage: number
  readonly elementMultiplier: number
  readonly targetHealthPointsAfter: number
  readonly targetManaPointsLoss: number
  readonly stunned: boolean
  readonly skillId: string | null
  readonly nextHit: boolean
}

// 觸發的技能事件是哪一種：普通攻擊命中後的追擊、HP 歸零時撐住、反射、斬殺、HP 低時回復、施放時的放大、延後的出手落下、
// 倒下的寵物回場；其他為 null
export const skillTriggerKinds = [
  "FollowUp",
  "Endured",
  "Reflected",
  "Executed",
  "Rescued",
  "Amplified",
  "Delayed",
  "PetRevived",
] as const
export type SkillTriggerKind = (typeof skillTriggerKinds)[number]

// 技能的角色：舞台用來選施放的動作
export const skillRoles = ["Attack", "Support"] as const
export type SkillRole = (typeof skillRoles)[number]

// opponentHealthPointsAfter 在沒有傷害時為 null；lasting 表示持續效果（持續傷害、每回合回復）的結算；
// opponent 是這次被做了事的一方（opponentHealthPointsAfter 是它的 HP），什麼都沒對對手做時 null；
// silenceRounds 是對它掛上的封鎖回合數；manaPointsAfter、heal 是施放者的
export type SkillEvent = EventBase<"skill"> & {
  readonly caster: CombatSide
  readonly skillId: string
  readonly skillName: string
  readonly role: SkillRole
  readonly level: number
  readonly manaPointsAfter: number
  readonly heal: number
  readonly damage: number
  readonly opponentHealthPointsAfter: number | null
  readonly healthPointsCost: number
  readonly manaPointsCost: number
  readonly moneyCost: number
  readonly opponentManaPointsLoss: number
  readonly manaPointsGain: number
  readonly lasting: boolean
  // 持續傷害與削減目前 HP：不看護甲的真實傷害
  readonly trueDamage: boolean
  // 出手命中後或打完後觸發的效果結算，不是技能的發動
  readonly triggered: boolean
  readonly triggerKind: SkillTriggerKind | null
  readonly opponent: CombatSide | null
  readonly silenceRounds: number
  // 持續傷害的這一跳有沒有暴擊
  readonly critical: boolean
  // 疊層持續傷害的這一跳是當下的層數，其他事件 null
  readonly layers: number | null
  // 主角新發動的技能所在的欄位與那一級的冷卻（沒有冷卻是 0），其他事件 null
  readonly slot: number | null
  readonly cooldownRounds: number | null
  // 主角的減冷卻效果這次減了哪些技能，照欄位順序；其他事件是空清單
  readonly cooldownReductions: readonly CooldownReduction[]
}

// healthPoints、manaPoints 是實際回復量；remaining 是喝完後的剩餘數量
export type PotionEvent = EventBase<"potion"> & {
  readonly itemId: string
  readonly name: string
  readonly healthPoints: number
  readonly manaPoints: number
  readonly remaining: number
}

export type DefeatEvent = EventBase<"defeat"> & { readonly loser: CombatSide }

export type TimeoutEvent = EventBase<"timeout"> & {
  readonly rounds: number
  readonly damageDealt: number
}

// discarded 表示背包該分類已滿而被丟棄
export type Drop = {
  readonly itemId: string
  readonly name: string
  readonly quantity: number
  readonly discarded: boolean
}

export type RewardEvent = EventBase<"reward"> & {
  readonly experience: number
  readonly money: number
  readonly drops: readonly Drop[]
}

// maxHealthPointsGrowth、maxManaPointsGrowth：這一級加到基礎 HP、SP 上限的量；
// proficiency：這一級加到現職的熟練度；masterySkillName 只在這一級把職業練滿、而且職業有奧義時有值
export type LevelUpEvent = EventBase<"levelUp"> & {
  readonly newLevel: number
  readonly growth: BaseStats
  readonly maxHealthPointsGrowth: number
  readonly maxManaPointsGrowth: number
  readonly proficiency: number
  readonly jobName: string
  readonly proficiencyLevelBefore: number
  readonly proficiencyLevelAfter: number
  readonly masterySkillName: string | null
}

// 一次請求升的級合成一份回報（冒險推進、進冒險頁、用道具、完成任務）；熟練度都加在現職
export type LevelUpReport = {
  readonly levelBefore: number
  readonly levelAfter: number
  readonly growth: BaseStats
  readonly maxHealthPointsGrowth: number
  readonly maxManaPointsGrowth: number
  readonly jobId: string
  readonly jobName: string
  readonly proficiency: number
  readonly proficiencyLevelBefore: number
  readonly proficiencyLevelAfter: number
  readonly masterySkillName: string | null
}

// defeated：住宿開始時已倒下，舞台的主角躺著、休息牌寫「倒下了」
export type RestEvent = EventBase<"rest"> & {
  readonly cost: number
  readonly experiencePenalty: boolean
  readonly waitSeconds: number
  readonly defeated: boolean
}

// 等下一場：戰鬥結束或 NPC 遭遇後等 waitSeconds 才有下一個遭遇；接著住宿時沒有這個事件
export type IntervalEvent = EventBase<"interval"> & { readonly waitSeconds: number }

export type MissionProgressEvent = EventBase<"mission"> & {
  readonly missionId: string
  readonly title: string
  readonly monsterId: string
  readonly monsterName: string
  readonly progress: number
  readonly required: number
  readonly requiresDelivery: boolean
  readonly completed: boolean
  readonly skillTooLow: boolean
}

// message 是原版訊息，可以沒有
export type NpcEncounterEvent = EventBase<"npc"> & {
  readonly monsterId: string
  readonly name: string
  readonly message: string | null
}

// 寵物登場（登場的擲骰擲中）
export type PetEnterEvent = EventBase<"petEnter"> & {
  readonly petName: string
  readonly healthPoints: number
  readonly maxHealthPoints: number
}

// 寵物這回合不動：活力沒過（stunned false），或延續的暈眩在寵物步驟暈住（stunned true）
export type PetIdleEvent = EventBase<"petIdle"> & {
  readonly petName: string
  readonly stunned: boolean
}

// 寵物的 HP 到 0、這一場退場；戰鬥的輸贏仍只看主角與怪物
export type PetDefeatEvent = EventBase<"petDefeat"> & { readonly petName: string }

export type EscapeEvent = EventBase<"escape">

// 戰報的合計：任一份命中就算命中、任一份暴擊就算暴擊，種類取第一份
export const strikeHit = (event: AttackEvent) => event.parts.some((part) => part.hit)
export const strikeCritical = (event: AttackEvent) => event.parts.some((part) => part.critical)
export const strikeKind = (event: AttackEvent): AttackKind => event.parts[0]?.kind ?? "Physical"

// 技能對誰做了事；舊資料沒有 opponent 時，主角的對手是怪物，其他是主角
export const skillOpponent = (event: SkillEvent): CombatSide =>
  event.opponent ?? (event.caster === "Player" ? "Monster" : "Player")

export type BattleEvent =
  | EncounterEvent
  | RoundEvent
  | AttackEvent
  | SkillEvent
  | PotionEvent
  | DefeatEvent
  | TimeoutEvent
  | RewardEvent
  | LevelUpEvent
  | RestEvent
  | IntervalEvent
  | MissionProgressEvent
  | NpcEncounterEvent
  | PetEnterEvent
  | PetIdleEvent
  | PetDefeatEvent
  | EscapeEvent

export type AdvanceSummary = {
  readonly fights: number
  readonly wins: number
  readonly losses: number
  readonly timeouts: number
  readonly experience: number
  readonly money: number
  // 這段期間實際加到現職的熟練度（含傭兵戰鬥造成的升級）
  readonly proficiency: number
  readonly levelsGained: number
  readonly skillsCast: number
  readonly drops: number
  readonly potionsUsed: number
  readonly missionKills: number
  readonly escapes: number
  // 住宿次數、住宿總花費、付不起住宿而扣經驗的次數
  readonly rests: number
  readonly restCost: number
  readonly restPenalties: number
}

export type MercenaryFight = {
  readonly at: Date
  readonly monsterId: string
  readonly monsterName: string
  readonly won: boolean
  readonly experience: number
  readonly money: number
}

// fights 是這次推進的場數；recent 是最後 5 場；dismissed 表示次數用完、已解除僱用
export type MercenaryReport = {
  readonly name: string
  readonly fights: number
  readonly wins: number
  readonly experience: number
  readonly money: number
  readonly levelsGained: number
  readonly remaining: number
  readonly dismissed: boolean
  readonly recent: readonly MercenaryFight[]
}

type AdvanceVoParams = {
  events: BattleEvent[]
  summary: AdvanceSummary
  eventsCoverAll: boolean
  character: CharacterVo
  mercenary: MercenaryReport | null
  waitSecondsLeft: number
  waitEvent: WaitEvent | null
  levelUp: LevelUpReport | null
  areaStars: CurrentAreaStars
  activeMissions: readonly ActiveMission[]
}

export class AdvanceVo {
  // 只含這次 advance 開的那一場（進場與回到前景時沒有事件）；沒在看時結算的場次只計入 summary
  readonly events: readonly BattleEvent[]
  readonly summary: AdvanceSummary
  // false 表示有戰鬥被略去
  readonly eventsCoverAll: boolean
  readonly character: CharacterVo
  // 只在這次推進有傭兵戰鬥時才有值
  readonly mercenary: MercenaryReport | null
  // 到下一場遭遇可以開始的秒數；沒有等待時 0
  readonly waitSecondsLeft: number
  // 正在等的間隔或住宿：這次事件收尾的那一個，沒有事件時是先前存下來的；沒有剩餘秒數時 null
  readonly waitEvent: WaitEvent | null
  // 整段結算升的級；沒升級是 null
  readonly levelUp: LevelUpReport | null
  readonly areaStars: CurrentAreaStars
  // 結算完的手邊委託；戰鬥還沒播，要等播完才顯示
  readonly activeMissions: readonly ActiveMission[]

  protected constructor(params: AdvanceVoParams) {
    this.events = params.events
    this.summary = params.summary
    this.eventsCoverAll = params.eventsCoverAll
    this.character = params.character
    this.mercenary = params.mercenary
    this.waitSecondsLeft = params.waitSecondsLeft
    this.waitEvent = params.waitEvent
    this.levelUp = params.levelUp
    this.areaStars = params.areaStars
    this.activeMissions = params.activeMissions
  }

  static create(params: AdvanceVoParams): AdvanceVo {
    return new AdvanceVo(params)
  }
}

// 正在等的那一段：間隔或住宿
export type WaitEvent = IntervalEvent | RestEvent

type MoveVoParams = {
  character: CharacterVo
  waitSecondsLeft: number
  waitEvent: WaitEvent | null
  areaStars: CurrentAreaStars
  offline: AdventureOfflineVo
}

// 移動、換星數與解放的回應
export class MoveVo {
  readonly character: CharacterVo
  // 到下一場遭遇可以開始的秒數；沒有等待時 0
  readonly waitSecondsLeft: number
  // 移動那次結算以間隔或住宿收尾時的那個事件
  readonly waitEvent: WaitEvent | null
  readonly areaStars: CurrentAreaStars
  // 改變之前先結算的那段時間；裡面的角色還在原本的地點
  readonly offline: AdventureOfflineVo

  protected constructor(params: MoveVoParams) {
    this.character = params.character
    this.waitSecondsLeft = params.waitSecondsLeft
    this.waitEvent = params.waitEvent
    this.areaStars = params.areaStars
    this.offline = params.offline
  }

  static create(params: MoveVoParams): MoveVo {
    return new MoveVo(params)
  }
}

export type OfflineItem = {
  readonly itemId: string
  readonly name: string
  readonly quantity: number
}

// progress、required 是各目標的合計；targetsMet 表示每個目標都滿了
export type OfflineMission = {
  readonly missionId: string
  readonly title: string
  readonly progress: number
  readonly required: number
  readonly targetsMet: boolean
}

// awaySeconds 是還沒回報過的時間從哪裡開始、到現在的秒數（不受 24 小時上限影響）；capped 表示超過上限、上限之後的時間被捨棄；
// caughtUp 是 false 時還沒結算到現在，內容是到目前為止的累計，要再請求一次；
// items 同名不同編號的道具分開列
export type OfflineReport = {
  readonly awaySeconds: number
  readonly capped: boolean
  readonly caughtUp: boolean
  readonly items: readonly OfflineItem[]
  readonly discardedItems: number
  readonly missions: readonly OfflineMission[]
}

// 進冒險頁時的離線結算（來自 /api/adventure/offline）：推進的全部欄位加上離開期間報告
export class AdventureOfflineVo extends AdvanceVo {
  readonly offline: OfflineReport

  private constructor(params: AdvanceVoParams & { offline: OfflineReport }) {
    super(params)
    this.offline = params.offline
  }

  static override create(params: AdvanceVoParams & { offline: OfflineReport }): AdventureOfflineVo {
    return new AdventureOfflineVo(params)
  }
}
