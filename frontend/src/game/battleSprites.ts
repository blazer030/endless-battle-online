// 戰鬥圖的格子資料（格內 px）。idleHeight 是待機格最高的不透明列到腳底線的距離，
// rightReach 是所有格裡最右的不透明欄到格中線的距離，hover 是飄浮的高度
export type SpriteSheet = {
  readonly cellWidth: number
  readonly cellHeight: number
  readonly columns: number
  readonly frames: number
  readonly anchorY: number
  readonly hover: number
  readonly idleHeight: number
  readonly rightReach: number
}

// 站位（舞台寬 390）與縮放：全部同一個縮放，不依格高縮放
export const StageWidth = 390
export const SpriteScale = 0.5
export const HeroStandingX = 124
const MonsterStandingX = 292
const StageEdgeGap = 4
// 名牌頂邊在地面線上的高度；待機的頭頂太高就往上推，最多推到 230
const PlateTopMinimum = 194
const PlateTopMaximum = 230
const PlateHeadGap = 50
const PlateLeftOfMonster = 70

// 一格在舞台上的框：格中線對站位、腳底那一列對地面線
export const frameBox = (sheet: SpriteSheet, standingX: number, groundLine: number) => {
  const width = sheet.cellWidth * SpriteScale
  return {
    left: standingX - width / 2,
    top: groundLine - sheet.cellHeight * sheet.anchorY * SpriteScale,
    width,
    height: sheet.cellHeight * SpriteScale,
  }
}

// 這一格在整張圖裡的位移（background-position）；加 0 免得出現 -0
export const frameOffset = (sheet: SpriteSheet, frame: number) => ({
  x: 0 - (frame % sheet.columns) * sheet.cellWidth * SpriteScale,
  y: 0 - Math.floor(frame / sheet.columns) * sheet.cellHeight * SpriteScale,
})

// 太大的怪物往左站，任何一格都不超出舞台右緣；名牌跟著怪物，plateTop 是在地面線上的高度
export const monsterPlacement = (sheet: SpriteSheet) => {
  const x = Math.min(MonsterStandingX, StageWidth - StageEdgeGap - sheet.rightReach * SpriteScale)
  const head = (sheet.hover + sheet.idleHeight) * SpriteScale + PlateHeadGap
  return {
    x,
    plateTop: Math.max(PlateTopMinimum, Math.min(PlateTopMaximum, head)),
    plateLeft: x - PlateLeftOfMonster,
  }
}
