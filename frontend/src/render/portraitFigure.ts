// R2 立繪是 800×1200 的畫布，人物頭頂在 y 80、腳底在 y 1180（tools/assets 的 composePortrait）；
// 板子用的是裁到人物邊緣的原圖，所以先排出跟板子一樣大的人物框，再把整張畫布放進框裡
const CanvasWidth = 800
const CanvasHeight = 1200
const FigureTop = 80
const FigureRows = 1101

// 各張立繪人物的左右邊界（畫布座標、含兩端），量圖得到；換圖要重量
const figureBounds: Record<string, readonly [number, number]> = {
  "job-6-male": [32, 754],
  "job-6-female": [164, 607],
  "job-7-male": [130, 610],
  "job-7-female": [73, 662],
  "job-8-male": [193, 636],
  "job-8-female": [25, 754],
  "job-9-male": [123, 643],
  "job-9-female": [184, 631],
  "job-11-female": [61, 685],
}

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
