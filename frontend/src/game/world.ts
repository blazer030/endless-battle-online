import { knownErrorText } from "./errorText"
import { formatNumber } from "./format"
import type { CharacterVo } from "./character"

// 世界地圖（來自 /api/world），由 api/worldData.ts 轉換
export const recommendations = ["Recommended", "TooHard", "TooEasy"] as const
// 只是提示，移動不看等級
export type Recommendation = (typeof recommendations)[number]

export const monsterFrequencies = ["Common", "Rare"] as const
export type MonsterFrequency = (typeof monsterFrequencies)[number]

export type PlaceMonster = {
  readonly monsterId: string
  readonly name: string
  readonly minimumLevel: number
  readonly maximumLevel: number
  readonly frequency: MonsterFrequency
}

// monsters 是這個小地區會出現的怪物
export type SubPlace = {
  readonly index: number
  readonly name: string
  readonly monsters: readonly PlaceMonster[]
}

export type LevelRange = { readonly minimum: number; readonly maximum: number }

// monsters 是沒選小地區時整個地點會出現的怪物
export type WorldPlace = {
  readonly id: number
  readonly name: string
  readonly subPlaces: readonly SubPlace[]
  readonly recommended: LevelRange
  readonly current: boolean
  readonly recommendation: Recommendation
  readonly monsters: readonly PlaceMonster[]
}

// 第 stars 顆星：那個星數下怪物的加級與經驗倍率
export type AreaStar = {
  readonly stars: number
  readonly levelBonus: number
  readonly experienceMultiplier: number
}

// selected 是目前選的星數，unlocked 是已解放的上限；levels 每顆星一筆
export type AreaStars = {
  readonly selected: number
  readonly unlocked: number
  readonly levels: readonly AreaStar[]
}

// minimumMonsterLevel 是 null 時不限等級
export type LiberationKill = {
  readonly monsterId: string
  readonly monsterName: string
  readonly count: number
  readonly minimumMonsterLevel: number | null
  readonly placeName: string
  readonly progress: number
}

export type LiberationDelivery = {
  readonly itemId: string
  readonly itemName: string
  readonly quantity: number
  readonly owned: number
}

// 解放第 stars 顆星的任務；ready 表示可以解放
export type Liberation = {
  readonly stars: number
  readonly title: string
  readonly kills: readonly LiberationKill[]
  readonly deliver: readonly LiberationDelivery[]
  readonly ready: boolean
}

// selected 選中、liberated 已解放未選、next 下一顆（有解放任務）、locked 更後面還不能碰
export type AreaStarState = "selected" | "liberated" | "next" | "locked"

export type AreaStarView = {
  readonly stars: number
  readonly state: AreaStarState
  // 目前選的就是這個星數
  readonly current: boolean
  readonly label: string
}

// 角色所在大區的星數：結算、移動、換星數與解放的回應都帶；total 是那個大區共有幾顆星
export type CurrentAreaStars = {
  readonly selected: number
  readonly total: number
  readonly liberationReady: boolean
}

type WorldAreaVoParams = {
  id: string
  name: string
  stars: AreaStars
  liberation: Liberation | null
  places: WorldPlace[]
}

export class WorldAreaVo {
  readonly id: string
  readonly name: string
  readonly stars: AreaStars
  // 下一顆星的解放任務；全部解放時 null
  readonly liberation: Liberation | null
  readonly places: readonly WorldPlace[]

  private constructor(params: WorldAreaVoParams) {
    this.id = params.id
    this.name = params.name
    this.stars = params.stars
    this.liberation = params.liberation
    this.places = params.places
  }

  static create(params: WorldAreaVoParams): WorldAreaVo {
    return new WorldAreaVo(params)
  }
}

// 可以解放的星、分頁與地點條給輔助技術的說明
export const readyDescription = "可以解放"

// 地圖上的星；只有一顆星的大區不顯示
export const areaStarViews = ({
  stars: { selected, unlocked, levels },
  liberation,
}: Pick<WorldAreaVo, "stars" | "liberation">): AreaStarView[] => {
  if (levels.length < 2) return []
  const stateOf = (stars: number): AreaStarState => {
    if (stars <= selected) return "selected"
    if (stars <= unlocked) return "liberated"
    return stars === unlocked + 1 && liberation !== null ? "next" : "locked"
  }
  return levels.map(({ stars }) => ({
    stars,
    state: stateOf(stars),
    current: stars === selected,
    label: stars > unlocked ? `${stars} 星，未解放` : `${stars} 星`,
  }))
}

// 解放紙條的一行；met 是這個目標滿了
export type LiberationRow = {
  readonly text: string
  readonly note: string | null
  readonly amount: string
  readonly met: boolean
}

const amountText = (have: number, need: number) => `${formatNumber(have)} / ${formatNumber(need)}`

// 擊殺在前、繳交在後，照任務的順序；持有超過需要時寫到需要的數量
export const liberationRows = ({ kills, deliver }: Liberation): LiberationRow[] => [
  ...kills.map(({ monsterName, placeName, minimumMonsterLevel, progress, count }) => ({
    text: `擊敗 ${monsterName}`,
    note:
      minimumMonsterLevel === null ? placeName : `Lv ${minimumMonsterLevel} 以上\u3000${placeName}`,
    amount: amountText(progress, count),
    met: progress >= count,
  })),
  ...deliver.map(({ itemName, quantity, owned }) => ({
    text: `交付 ${itemName}`,
    note: null,
    amount: amountText(Math.min(owned, quantity), quantity),
    met: owned >= quantity,
  })),
]

export type RecommendationTone = "recommended" | "too-hard" | "too-easy"
export type RecommendationLabel = { text: string; tone: RecommendationTone }

const labels: Record<Recommendation, RecommendationLabel> = {
  Recommended: { text: "推薦", tone: "recommended" },
  TooHard: { text: "偏難", tone: "too-hard" },
  TooEasy: { text: "偏易", tone: "too-easy" },
}

export const recommendationLabel = (recommendation: Recommendation) => labels[recommendation]

const mapReasonTexts: Record<string, string> = {
  UNKNOWN_PLACE: "地區不存在",
  SUB_PLACE_NOT_ALLOWED: "此地區沒有子地區",
  SUB_PLACE_REQUIRED: "請選擇子地區",
  SUB_PLACE_OUT_OF_RANGE: "子地區不存在",
  SAME_PLACE: "你已經在這裡",
  OBJECTIVE_INCOMPLETE: "目標還沒達成",
  ITEMS_MISSING: "道具不夠",
  STARS_ALL_LIBERATED: "已經全部解放",
}

// 地圖上失敗彈窗的字：第一個認得的原因，沒有就是連線失敗
export const mapFailureText = (reasons: readonly string[] | null) =>
  reasons
    ?.map((code) => mapReasonTexts[code] ?? knownErrorText(code))
    .find((text) => text !== undefined) ?? "連線失敗"

export const locationTitle = ({
  placeName,
  subPlaceName,
}: Pick<CharacterVo, "placeName" | "subPlaceName">) =>
  subPlaceName === null ? placeName : `${placeName}・${subPlaceName}`

export type PlacePanel = {
  // here 是角色所在的小地區（「目前所在」）
  subPlaces: { index: number; name: string; selected: boolean; here: boolean }[]
  // 選中小地區的怪物（沒有小地區用地點的清單）
  monstersTitle: string
  monsters: { monsterId: string; name: string; level: number; frequency: string; rare: boolean }[]
  go: { enabled: boolean; text: string; note: string | null }
}

export const placePanel = (
  place: WorldPlace,
  selectedSubPlace: number | null,
  character: Pick<CharacterVo, "placeId" | "subPlace">,
): PlacePanel => {
  const inPlace = place.id === character.placeId
  const hereSelected =
    inPlace && (place.subPlaces.length === 0 || character.subPlace === selectedSubPlace)
  const selected = place.subPlaces.find((subPlace) => subPlace.index === selectedSubPlace)
  return {
    monstersTitle: selected === undefined ? "出現的怪物" : `${selected.name}・出現的怪物`,
    monsters: (selected?.monsters ?? place.monsters).map((monster) => ({
      monsterId: monster.monsterId,
      name: monster.name,
      level: monster.minimumLevel,
      frequency: monster.frequency === "Rare" ? "稀有" : "常見",
      rare: monster.frequency === "Rare",
    })),
    subPlaces: place.subPlaces.map((subPlace) => ({
      index: subPlace.index,
      name: subPlace.name,
      selected: subPlace.index === selectedSubPlace,
      here: inPlace && subPlace.index === character.subPlace,
    })),
    go: hereSelected
      ? { enabled: false, text: "前往", note: "目前在這裡" }
      : { enabled: true, text: "前往", note: null },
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
