// R2 立繪是 1200×1200 的畫布，人物頭頂在 y 80、腳底在 y 1180（tools/assets 的 composePortrait）；
// 板子用的是裁到人物邊緣的原圖，所以先排出跟板子一樣大的人物框，再把整張畫布放進框裡
const CanvasWidth = 1200
const CanvasHeight = 1200
const FigureTop = 80
const FigureRows = 1101

export const figureRows = { top: FigureTop, rows: FigureRows }

// 各張立繪人物的左右邊界（畫布座標、含兩端），量圖得到；換圖要重量
export const figureBounds: Record<string, readonly [number, number]> = {
  "job-6-male": [232, 954],
  "job-6-female": [364, 807],
  "job-7-male": [330, 810],
  "job-7-female": [273, 862],
  "job-8-male": [393, 836],
  "job-8-female": [225, 954],
  "job-9-male": [258, 846],
  "job-9-female": [384, 831],
  "job-10-male": [176, 761],
  "job-10-female": [169, 859],
  "job-11-male": [316, 908],
  "job-11-female": [163, 828],
  "job-12-male": [299, 900],
  "job-12-female": [307, 885],
  "job-13-male": [276, 880],
  "job-13-female": [307, 866],
  "job-14-male": [393, 782],
  "job-14-female": [303, 817],
  "job-15-male": [369, 840],
  "job-15-female": [273, 898],
  "job-16-male": [298, 876],
  "job-16-female": [373, 899],
  "job-17-male": [402, 980],
  "job-17-female": [390, 946],
  "job-18-male": [116, 946],
  "job-18-female": [374, 951],
  "job-19-male": [233, 803],
  "job-19-female": [293, 855],
}

// 各張立繪的身體中心（畫布的 x；腳底中心與軀幹中心的平均，不算武器），量圖得到；換圖要重量
const bodyCenters: Record<string, number> = {
  "job-6-male": 576,
  "job-6-female": 595,
  "job-7-male": 611,
  "job-7-female": 630,
  "job-8-male": 594,
  "job-8-female": 606,
  "job-9-male": 597,
  "job-9-female": 595,
  "job-10-male": 594,
  "job-10-female": 644,
  "job-11-male": 656,
  "job-11-female": 624,
  "job-12-male": 640,
  "job-12-female": 632,
  "job-13-male": 633,
  "job-13-female": 635,
  "job-14-male": 614,
  "job-14-female": 636,
  "job-15-male": 618,
  "job-15-female": 597,
  "job-16-male": 582,
  "job-16-female": 614,
  "job-17-male": 603,
  "job-17-female": 601,
  "job-18-male": 652,
  "job-18-female": 609,
  "job-19-male": 612,
  "job-19-female": 603,
}

// 量過人物邊界的立繪
export const measuredPortraitKeys: readonly string[] = Object.keys(figureBounds)

// 量過身體中心的立繪
export const bodyCenteredKeys: readonly string[] = Object.keys(bodyCenters)

export type PortraitFigure = {
  // 人物框的寬，高就是傳進來的 height
  readonly width: number
  // 整張畫布相對人物框的位置與高
  readonly imageLeft: number
  readonly imageTop: number
  readonly imageHeight: number
}

export const portraitFigure = (portraitKey: string, height: number): PortraitFigure => {
  const [left, right] = figureBounds[portraitKey] ?? [0, CanvasWidth - 1]
  const scale = height / FigureRows
  return {
    width: (right - left + 1) * scale,
    imageLeft: left === 0 ? 0 : -left * scale,
    imageTop: -FigureTop * scale,
    imageHeight: CanvasHeight * scale,
  }
}

// 城門口的主角：身體中心站在基準全景的這個 x，武器伸到哪一邊都一樣；
// 馴獸師靠左一點，老鷹才不會被「同伴」紙籤蓋住
const TownBodyLeft = 160
const TownTamerBodyLeft = 105

// 人物框左緣在舞台上的位置（scale 是全景的縮放）；沒量過身體中心的是 null
export const townHeroLeft = (portraitKey: string, height: number, scale: number) => {
  const bounds = figureBounds[portraitKey]
  const center = bodyCenters[portraitKey]
  if (bounds === undefined || center === undefined) return null
  const target = portraitKey.startsWith("job-17-") ? TownTamerBodyLeft : TownBodyLeft
  return target * scale - ((center - bounds[0]) * height) / FigureRows
}
