import { errorText } from "./errorText"
import type { CharacterVo } from "./character"

// 世界地圖（來自 /api/world），由 api/worldData.ts 轉換
export const recommendations = ["Recommended", "TooHard", "TooEasy", "None"] as const
// 只是提示，移動不看等級；禁區為 None
export type Recommendation = (typeof recommendations)[number]

export const monsterFrequencies = ["Common", "Rare"] as const
export type MonsterFrequency = (typeof monsterFrequencies)[number]

export type PlaceMonster = {
  readonly monsterId: string
  readonly name: string
  readonly level: number
  readonly frequency: MonsterFrequency
}

// monsters 是這個小地區會出現的怪物
export type SubPlace = {
  readonly index: number
  readonly name: string
  readonly monsters: readonly PlaceMonster[]
}

export type LevelRange = { readonly minimum: number; readonly maximum: number }

// keys 是背包裡這個地區的鑰匙數，passExpiresAt 是通行證到期時刻（可能已過期），兩者只有禁區才有意義；
// monsters 是沒選小地區時整個地點會出現的怪物
export type WorldPlace = {
  readonly id: number
  readonly name: string
  readonly subPlaces: readonly SubPlace[]
  readonly recommended: LevelRange
  readonly restricted: boolean
  readonly current: boolean
  readonly recommendation: Recommendation
  readonly keys: number
  readonly passExpiresAt: Date | null
  readonly monsters: readonly PlaceMonster[]
}

type WorldAreaVoParams = { id: string; name: string; places: WorldPlace[] }

export class WorldAreaVo {
  readonly id: string
  readonly name: string
  readonly places: readonly WorldPlace[]

  private constructor(params: WorldAreaVoParams) {
    this.id = params.id
    this.name = params.name
    this.places = params.places
  }

  static create(params: WorldAreaVoParams): WorldAreaVo {
    return new WorldAreaVo(params)
  }
}

export type RecommendationTone = "recommended" | "too-hard" | "too-easy"
export type RecommendationLabel = { text: string; tone: RecommendationTone }

const labels: Record<Recommendation, RecommendationLabel | null> = {
  Recommended: { text: "推薦", tone: "recommended" },
  TooHard: { text: "偏難", tone: "too-hard" },
  TooEasy: { text: "偏易", tone: "too-easy" },
  None: null,
}

export const recommendationLabel = (recommendation: Recommendation) => labels[recommendation]

const moveReasonTexts: Record<string, string> = {
  UNKNOWN_PLACE: "地區不存在",
  RESTRICTED: "需用鑰匙開啟地區",
  SUB_PLACE_NOT_ALLOWED: "此地區沒有子地區",
  SUB_PLACE_REQUIRED: "請選擇子地區",
  SUB_PLACE_OUT_OF_RANGE: "子地區不存在",
  SAME_PLACE: "你已經在這裡",
}

export const moveReasonText = (code: string) => moveReasonTexts[code] ?? errorText(code)

export const locationTitle = ({
  placeName,
  subPlaceName,
}: Pick<CharacterVo, "placeName" | "subPlaceName">) =>
  subPlaceName === null ? placeName : `${placeName}・${subPlaceName}`

const MillisecondsPerMinute = 60_000

export const passActive = (passExpiresAt: Date | null, now: Date) =>
  passExpiresAt !== null && passExpiresAt.getTime() > now.getTime()

const twoDigits = (value: number) => String(value).padStart(2, "0")

// 禁區：通行證未到期免費進入，否則持有鑰匙才能進入（進入時扣一把）
export const placeAccess = (
  place: Pick<WorldPlace, "restricted" | "keys" | "passExpiresAt">,
  now: Date,
): { open: boolean; label: string | null } => {
  if (!place.restricted) return { open: true, label: null }
  const until = place.passExpiresAt
  if (until !== null && passActive(until, now)) {
    return {
      open: true,
      label: `通行至 ${twoDigits(until.getHours())}:${twoDigits(until.getMinutes())}`,
    }
  }
  return place.keys > 0
    ? { open: true, label: `需要鑰匙（持有 ${place.keys}）` }
    : { open: false, label: "需要鑰匙" }
}

// 冒險頁地點標題下的禁區通行狀態；剩餘分鐘無條件進位
export const passStatus = (areaPassExpiresAt: Date | null, now: Date): string | null => {
  if (areaPassExpiresAt === null) return null
  if (!passActive(areaPassExpiresAt, now)) return "禁區通行時間已結束，請到地圖用鑰匙再次進入"
  const remaining = areaPassExpiresAt.getTime() - now.getTime()
  return `禁區通行剩 ${Math.ceil(remaining / MillisecondsPerMinute)} 分`
}
