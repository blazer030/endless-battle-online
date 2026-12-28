import { figureBounds, figureRows } from "./portraitFigure"

type PortraitPoints = { readonly headX: number; readonly feetX: number; readonly feetY: number }

// 各張立繪的頭中心 x 與兩腳中心（1200×1200 畫布的座標，不算武器）；換圖要重量
const points: Record<string, PortraitPoints> = {
  "job-6-male": { headX: 566, feetX: 597, feetY: 1126 },
  "job-7-male": { headX: 602, feetX: 630, feetY: 1131 },
  "job-8-male": { headX: 566, feetX: 595, feetY: 1126 },
  "job-9-male": { headX: 593, feetX: 598, feetY: 1126 },
  "job-10-male": { headX: 574, feetX: 604, feetY: 1124 },
  "job-11-male": { headX: 622, feetX: 653, feetY: 1124 },
  "job-12-male": { headX: 624, feetX: 645, feetY: 1129 },
  "job-13-male": { headX: 618, feetX: 649, feetY: 1129 },
  "job-14-male": { headX: 603, feetX: 602, feetY: 1126 },
  "job-15-male": { headX: 594, feetX: 627, feetY: 1115 },
  "job-16-male": { headX: 596, feetX: 588, feetY: 1129 },
  "job-17-male": { headX: 590, feetX: 612, feetY: 1129 },
  "job-18-male": { headX: 641, feetX: 669, feetY: 1129 },
  "job-19-male": { headX: 600, feetX: 609, feetY: 1126 },
  "job-6-female": { headX: 616, feetX: 599, feetY: 1129 },
  "job-7-female": { headX: 643, feetX: 619, feetY: 1136 },
  "job-8-female": { headX: 611, feetX: 597, feetY: 1129 },
  "job-9-female": { headX: 622, feetX: 604, feetY: 1136 },
  "job-10-female": { headX: 669, feetX: 660, feetY: 1126 },
  "job-11-female": { headX: 634, feetX: 615, feetY: 1126 },
  "job-12-female": { headX: 635, feetX: 637, feetY: 1140 },
  "job-13-female": { headX: 651, feetX: 648, feetY: 1147 },
  "job-14-female": { headX: 576, feetX: 628, feetY: 1133 },
  "job-15-female": { headX: 536, feetX: 616, feetY: 1103 },
  "job-16-female": { headX: 576, feetX: 622, feetY: 1129 },
  "job-17-female": { headX: 572, feetX: 593, feetY: 1129 },
  "job-18-female": { headX: 582, feetX: 612, feetY: 1115 },
  "job-19-female": { headX: 588, feetX: 600, feetY: 1131 },
}

const CanvasSize = 1200
const canvasCenter: PortraitPoints = { headX: 600, feetX: 600, feetY: 1130 }

// 量過頭與腳的立繪
export const pointedPortraitKeys: readonly string[] = Object.keys(points)

const pointsOf = (portraitKey: string) => points[portraitKey] ?? canvasCenter

// 畫布畫成 size 見方時的左緣，頭中心落在 at
export const headAlignedLeft = (portraitKey: string, size: number, at: number) =>
  at - (pointsOf(portraitKey).headX * size) / CanvasSize

// 立繪畫布畫成 size 見方、頭中心在 headX 時，人物框的高、左緣，與它的上緣離畫布上緣多遠
export const figureOnCanvas = (portraitKey: string, size: number, headX: number) => {
  const scale = size / CanvasSize
  return {
    height: figureRows.rows * scale,
    left: headAlignedLeft(portraitKey, size, headX) + (figureBounds[portraitKey]?.[0] ?? 0) * scale,
    top: figureRows.top * scale,
  }
}

const SpeakerCanvas = 640
const SpeakerHeadAt = 108
const SpeakerCanvasAboveBottom = 470

// 角色頁上說話的主角：畫布 640 見方、頭中心在 x 108、上緣離舞台底 470
export const speakerFigure = (portraitKey: string) => {
  const { height, left, top } = figureOnCanvas(portraitKey, SpeakerCanvas, SpeakerHeadAt)
  return { height, left, aboveBottom: SpeakerCanvasAboveBottom - top }
}

const StageWidth = 390
const StageEdge = 8
const LargestCeremonySize = 420
const CeremonyRestHeight = 350
const FeetAboveBottom = 262

export type CeremonyStand = {
  readonly size: number
  readonly left: number
  readonly bottom: number
  // 兩腳中心、法陣與光柱的 x
  readonly center: number
}

// 轉生演出：兩腳中心站在舞台正中間；人物會超出左右 8 時，法陣與光柱跟著人一起移
export const ceremonyStand = (portraitKey: string, stageHeight: number): CeremonyStand => {
  const { feetX, feetY } = pointsOf(portraitKey)
  const [leftEdge, rightEdge] = figureBounds[portraitKey] ?? [feetX, feetX]
  const size = Math.min(LargestCeremonySize, stageHeight - CeremonyRestHeight)
  const scale = size / CanvasSize
  const middle = StageWidth / 2
  const left = middle - (feetX - leftEdge) * scale
  const right = middle + (rightEdge - feetX) * scale
  const shift =
    left < StageEdge
      ? StageEdge - left
      : right > StageWidth - StageEdge
        ? StageWidth - StageEdge - right
        : 0
  const center = middle + shift
  return {
    size,
    left: center - feetX * scale,
    bottom: FeetAboveBottom - (CanvasSize - feetY) * scale,
    center,
  }
}
