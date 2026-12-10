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
  1: { aspect: 0.5378, mouthY: 0.147, faceX: 0.59 },
  2: { aspect: 0.6291, mouthY: 0.157, faceX: 0.52, bubbleY: -20 },
  3: { aspect: 0.4411, mouthY: 0.134, faceX: 0.574, bubbleY: -4 },
  4: { aspect: 0.5258, mouthY: 0.129, faceX: 0.62 },
  5: { aspect: 0.4529, mouthY: 0.275, faceX: 0.69 },
  6: { aspect: 0.3785, mouthY: 0.151, faceX: 0.655, bubbleY: -4 },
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
