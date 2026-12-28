import {
  buffKinds,
  buffLabel,
  remainingText,
  secondsLeft,
  type BuffKind,
  type BuffVo,
} from "./buffs"
import { clampToStart, roomEffect, type InnRoom, type Lodging } from "./inn"

// 城鎮全景三段：0 城門口、1 市集、2 公會前
export type TownSegment = 0 | 1 | 2
export const townSegments: readonly TownSegment[] = [0, 1, 2]

// 城鎮上可以點的設施；點了接到舊外殼的對應分頁
export type TownFacility =
  | "character"
  | "bag"
  | "companions"
  | "adventure"
  | "inn"
  | "shop"
  | "forge"
  | "honour"
  | "missions"
  | "temple"

// 全景原圖 1344×756，以舞台高等比縮放（kp）；立繪與羅盤仍照舊比例 k＝舞台高 / 844
const PanoramaHeight = 756
const PanoramaWidth = 1344
const FigureHeight = 844
const StageWidth = 390

export const panoramaScale = (stageHeight: number) => stageHeight / PanoramaHeight

export const figureScale = (stageHeight: number) => stageHeight / FigureHeight

// 每段往左平移多少（未取整）：市集把全景 x 735 對到舞台中線；公會前貼全景右緣
const exactOffsets = (stageHeight: number): readonly [number, number, number] => {
  const scale = panoramaScale(stageHeight)
  return [0, 735 * scale - StageWidth / 2, PanoramaWidth * scale - StageWidth]
}

export const panoramaOffsets = (stageHeight: number): readonly [number, number, number] => {
  const [gate, market, guild] = exactOffsets(stageHeight)
  return [gate, Math.round(market), Math.round(guild)]
}

// 設施名牌：圖釘（名牌上緣中點）釘在全景座標上，名牌本身不縮放、高 38
export type FacilitySignKey = "inn" | "shop" | "forge" | "honour" | "missions" | "temple"

type FacilityPin = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly segment: TownSegment
}

const FacilitySignHeight = 38

const facilityPins: Readonly<Record<FacilitySignKey, FacilityPin>> = {
  inn: { x: 612, y: 290, width: 104, segment: 1 },
  shop: { x: 710, y: 375, width: 123, segment: 1 },
  forge: { x: 850, y: 435, width: 138, segment: 1 },
  honour: { x: 1052, y: 277, width: 86, segment: 2 },
  missions: { x: 1033, y: 504, width: 86, segment: 2 },
  temple: { x: 1242, y: 417, width: 140, segment: 2 },
}

export type FacilitySign = {
  readonly segment: TownSegment
  readonly width: number
  // 該段顯示時名牌在舞台上的左上角（取整）
  readonly left: number
  readonly top: number
  // 名牌中心（未取整），圓形展開從這裡開始
  readonly centerX: number
  readonly centerY: number
}

// 位置用未取整的平移算，與設計板的數值一致
export const facilitySign = (key: FacilitySignKey, stageHeight: number): FacilitySign => {
  const pin = facilityPins[key]
  const scale = panoramaScale(stageHeight)
  const pinX = pin.x * scale - exactOffsets(stageHeight)[pin.segment]
  const pinY = pin.y * scale
  return {
    segment: pin.segment,
    width: pin.width,
    left: Math.round(pinX - pin.width / 2),
    top: Math.round(pinY),
    centerX: pinX,
    centerY: pinY + FacilitySignHeight / 2,
  }
}

// 從名牌展開的設施：圓形展開的圓心＝名牌中心（舞台座標）
export const facilitySignCenter = (key: FacilitySignKey, stageHeight: number) => {
  const sign = facilitySign(key, stageHeight)
  return { x: sign.centerX, y: sign.centerY }
}

// 水平距離（舞台 px）至少 40 且大於垂直距離才算滑動；往左滑到下一段，兩端不動
const SwipeThreshold = 40

export const isSwipe = (deltaX: number, deltaY: number) =>
  Math.abs(deltaX) >= SwipeThreshold && Math.abs(deltaX) > Math.abs(deltaY)

export const swipeTarget = (segment: TownSegment, deltaX: number, deltaY: number): TownSegment => {
  if (!isSwipe(deltaX, deltaY)) return segment
  const next = segment + (deltaX < 0 ? 1 : -1)
  return next < 0 || next > 2 ? segment : (next as TownSegment)
}

// 不到 10 分鐘就提醒
export const isEndingSoon = (endsAt: Date, now: Date) => secondsLeft(endsAt, now) < 600

export type BonusRow = {
  readonly key: string
  readonly kind: BuffKind
  readonly isLodging: boolean
  readonly name: string
  // 第二行；舊資料不知道喝了哪瓶時名稱已是「種類 ×倍率」，沒有第二行
  readonly effect: string | null
  readonly itemId: string | null
  readonly roomId: string | null
  readonly remaining: string
  readonly endingSoon: boolean
  // 剩餘比例 0～1
  readonly progress: number
}

// 「經驗 ×1.10」拆成種類與倍率
export const effectParts = (effect: string) => {
  const [name, value = ""] = effect.split(" ")
  return { name, value }
}

const isActive = (endsAt: Date, now: Date) => endsAt.getTime() > now.getTime()

const progressOf = (startsAt: Date, endsAt: Date, now: Date) => {
  const total = endsAt.getTime() - startsAt.getTime()
  if (total <= 0) return 0
  return Math.min(1, Math.max(0, (endsAt.getTime() - now.getTime()) / total))
}

const timing = (startsAt: Date, endsAt: Date, now: Date) => ({
  remaining: remainingText(endsAt, now),
  endingSoon: isEndingSoon(endsAt, now),
  progress: progressOf(startsAt, endsAt, now),
})

// 住宿排第一，密藥依種類順序；已到期或房型已不存在的不列
export const bonusRows = (
  buffs: readonly BuffVo[],
  lodging: Lodging | null,
  rooms: readonly InnRoom[],
  now: Date,
): BonusRow[] => {
  const room =
    lodging !== null && isActive(lodging.endsAt, now)
      ? rooms.find((candidate) => candidate.id === lodging.roomId)
      : undefined
  const lodgingRows: BonusRow[] =
    room === undefined || lodging === null
      ? []
      : [
          {
            key: `lodging-${room.id}`,
            kind: room.kind,
            isLodging: true,
            name: room.name,
            effect: roomEffect(room),
            itemId: null,
            roomId: room.id,
            ...timing(lodging.startsAt, lodging.endsAt, clampToStart(lodging, now)),
          },
        ]
  const elixirRows = buffs
    .filter((buff) => isActive(buff.endsAt, now))
    .toSorted((a, b) => buffKinds.indexOf(a.kind) - buffKinds.indexOf(b.kind))
    .map((buff): BonusRow => {
      const effect = `${buffLabel(buff.kind)} ×${buff.multiplier}`
      return {
        key: `elixir-${buff.kind}`,
        kind: buff.kind,
        isLodging: false,
        name: buff.itemName ?? effect,
        effect: buff.itemName === null ? null : effect,
        itemId: buff.itemId,
        roomId: null,
        ...timing(buff.startsAt, buff.endsAt, now),
      }
    })
  return [...lodgingRows, ...elixirRows]
}

// 讀進來時還有效、現在已到期 → 要重新讀取；讀進來時就已到期的不算，免得每次倒數都重讀
export const expiredSince = (
  buffs: readonly BuffVo[],
  lodging: Lodging | null,
  since: Date,
  now: Date,
) =>
  [...buffs.map((buff) => buff.endsAt), ...(lodging === null ? [] : [lodging.endsAt])].some(
    (endsAt) => isActive(endsAt, since) && !isActive(endsAt, now),
  )
