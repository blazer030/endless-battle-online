// R2 立繪是 1200×1200 的畫布，人物頭頂在 y 80、腳底在 y 1180（tools/assets 的 composePortrait）；
// 板子用的是裁到人物邊緣的原圖，所以先排出跟板子一樣大的人物框，再把整張畫布放進框裡
const CanvasWidth = 1200
const CanvasHeight = 1200
const FigureTop = 80
const FigureRows = 1101

// 各張立繪人物的左右邊界（畫布座標、含兩端），量圖得到；換圖要重量
const figureBounds: Record<string, readonly [number, number]> = {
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

// 量過人物邊界的立繪
export const measuredPortraitKeys: readonly string[] = Object.keys(figureBounds)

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
