import type { CSSProperties } from "react"

// 店長立繪高 410、中線 x 100、頂端 y 46；對話框 190×100，尾巴尖端在高度 51%（同 ShopFit 的 kpos／bpos）
// aspect：立繪寬高比；mouthY：嘴的高度比例；faceX：臉右緣的寬度比例；bubbleX／Y、keeperX／Y：逐張微調
type KeeperLayout = {
  readonly aspect: number
  readonly mouthY: number
  readonly faceX: number
  readonly bubbleX?: number
  readonly bubbleY?: number
  readonly keeperX?: number
  readonly keeperY?: number
}

const KeeperHeight = 410
const KeeperCenter = 100
const KeeperTop = 46
const BubbleTailY = 51
const BubbleGap = 16

const layouts: Record<number, KeeperLayout> = {
  1: { aspect: 0.5928, mouthY: 0.124, faceX: 0.6, bubbleX: 3, bubbleY: 16 },
  2: { aspect: 0.6236, mouthY: 0.161, faceX: 0.58, bubbleY: 1 },
  3: { aspect: 0.4654, mouthY: 0.124, faceX: 0.48, bubbleX: -2, bubbleY: 2, keeperX: -2 },
  4: { aspect: 0.4857, mouthY: 0.124, faceX: 0.645, bubbleX: 2, bubbleY: 4, keeperX: -14 },
  5: {
    aspect: 0.4673,
    mouthY: 0.315,
    faceX: 0.7,
    bubbleX: -4,
    bubbleY: -14,
    keeperX: -5,
    keeperY: -10,
  },
  6: { aspect: 0.556, mouthY: 0.13, faceX: 0.54, bubbleX: 9, bubbleY: 11, keeperX: -8, keeperY: 2 },
  7: { aspect: 0.5974, mouthY: 0.124, faceX: 0.65 },
}

const layoutOf = (level: number) => layouts[level] ?? layouts[1]

export const keeperStyle = (level: number): CSSProperties => {
  const layout = layoutOf(level)
  return {
    left: Math.round(KeeperCenter - (KeeperHeight * layout.aspect) / 2 + (layout.keeperX ?? 0)),
    top: KeeperTop + (layout.keeperY ?? 0),
  }
}

export const bubbleStyle = (level: number): CSSProperties => {
  const layout = layoutOf(level)
  const tipX =
    KeeperCenter +
    (layout.faceX - 0.5) * KeeperHeight * layout.aspect +
    BubbleGap +
    (layout.keeperX ?? 0)
  const tipY = KeeperTop + layout.mouthY * KeeperHeight + (layout.keeperY ?? 0)
  return {
    left: Math.round(tipX + (layout.bubbleX ?? 0)),
    top: Math.round(tipY - BubbleTailY + (layout.bubbleY ?? 0)),
  }
}
