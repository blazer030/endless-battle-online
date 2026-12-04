import { errorText, knownErrorText } from "./errorText"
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

// 移動失敗彈窗的字：第一個認得的原因，沒有就是連線失敗
export const moveFailureText = (reasons: readonly string[] | null) =>
  reasons
    ?.map((code) => moveReasonTexts[code] ?? knownErrorText(code))
    .find((text) => text !== undefined) ?? "連線失敗"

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

// 回應帶回的禁區通行證，以及當時角色所在的位置
export type AreaPass = { expiresAt: Date | null; placeId: number; subPlace: number | null }

export const areaPassLine = (
  pass: AreaPass | null,
  character: Pick<CharacterVo, "placeId" | "subPlace">,
  now: Date,
): { text: string; expired: boolean } | null => {
  if (pass === null || pass.expiresAt === null) return null
  // 移動前送出的輪詢可能在移動後才回來，只認目前位置的通行證
  if (pass.placeId !== character.placeId || pass.subPlace !== character.subPlace) return null
  if (!passActive(pass.expiresAt, now)) return { text: "通行證已到期", expired: true }
  const remaining = pass.expiresAt.getTime() - now.getTime()
  return { text: `禁區通行剩 ${Math.ceil(remaining / MillisecondsPerMinute)} 分`, expired: false }
}

// open：通行證有效；locked：沒有鑰匙進不去；keys：要用鑰匙
export type PassRow = { text: string; tone: "open" | "locked" | "keys" }

export type PlacePanel = {
  passRow: PassRow | null
  // here 是角色所在的小地區（「目前所在」）
  subPlaces: { index: number; name: string; selected: boolean; here: boolean }[]
  // 選中小地區的怪物（沒有小地區用地點的清單）
  monstersTitle: string
  monsters: { name: string; level: number; frequency: string; rare: boolean }[]
  go: { enabled: boolean; text: string; note: string | null }
}

// 禁區的通行列：通行證有效免費進出；到期而人還在裡面、有鑰匙時寫到期；其他有鑰匙時進入用掉一把
const passRow = (
  place: WorldPlace,
  character: Pick<CharacterVo, "placeId">,
  now: Date,
): PassRow | null => {
  if (!place.restricted) return null
  const until = place.passExpiresAt
  if (until !== null && passActive(until, now))
    return {
      text: `通行至 ${twoDigits(until.getHours())}:${twoDigits(until.getMinutes())}・免費進出`,
      tone: "open",
    }
  if (place.keys === 0) return { text: "沒有禁區鑰匙", tone: "locked" }
  if (until !== null && place.id === character.placeId)
    return { text: `通行證已到期・鑰匙 ${place.keys} 把`, tone: "keys" }
  return { text: `鑰匙 ${place.keys} 把・進入用掉 1 把`, tone: "keys" }
}

const locked = (place: WorldPlace, now: Date) =>
  place.restricted && !passActive(place.passExpiresAt, now) && place.keys === 0

export const placePanel = (
  place: WorldPlace,
  selectedSubPlace: number | null,
  character: Pick<CharacterVo, "placeId" | "subPlace">,
  now: Date,
): PlacePanel => {
  const inPlace = place.id === character.placeId
  const hereSelected =
    inPlace && (place.subPlaces.length === 0 || character.subPlace === selectedSubPlace)
  // 通行證到期、人還在裡面而且有鑰匙：自己所在的小地區也能再進入
  const reEnter =
    hereSelected &&
    place.passExpiresAt !== null &&
    !passActive(place.passExpiresAt, now) &&
    place.keys > 0
  const go = locked(place, now)
    ? { enabled: false, text: "鎖住了", note: null }
    : hereSelected && !reEnter
      ? { enabled: false, text: "前往", note: "目前在這裡" }
      : { enabled: true, text: "前往", note: null }
  const selected = place.subPlaces.find((subPlace) => subPlace.index === selectedSubPlace)
  return {
    passRow: passRow(place, character, now),
    monstersTitle: selected === undefined ? "出現的怪物" : `${selected.name}・出現的怪物`,
    monsters: (selected?.monsters ?? place.monsters).map((monster) => ({
      name: monster.name,
      level: monster.level,
      frequency: monster.frequency === "Rare" ? "稀有" : "常見",
      rare: monster.frequency === "Rare",
    })),
    subPlaces: place.subPlaces.map((subPlace) => ({
      index: subPlace.index,
      name: subPlace.name,
      selected: subPlace.index === selectedSubPlace,
      here: inPlace && subPlace.index === character.subPlace,
    })),
    go,
  }
}

// 打開目前地點時選自己所在的小地區，其他地點選第一個；沒有小地區為 null
export const initialSubPlace = (
  place: WorldPlace,
  character: Pick<CharacterVo, "placeId" | "subPlace">,
): number | null => {
  if (place.subPlaces.length === 0) return null
  if (place.id === character.placeId && character.subPlace !== null) return character.subPlace
  return place.subPlaces[0].index
}

// 地圖預設停在目前地點所屬的大陸（找不到就第一個）
export const initialArea = (
  areas: readonly WorldAreaVo[],
  character: Pick<CharacterVo, "placeId">,
): string | null =>
  (areas.find((area) => area.places.some((place) => place.id === character.placeId)) ?? areas[0])
    ?.id ?? null
