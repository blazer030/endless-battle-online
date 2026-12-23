// 一格的中線到圖案最左、最右的距離（格內 px）；沒跨過中線的那一邊是負數
export type FrameReach = readonly [left: number, right: number]

// 戰鬥圖的格子資料（格內 px）。idleHeight 是待機格最高的不透明列到腳底線的距離，
// frameReach 是每格的左伸與右伸，rightReach 是所有格裡最右的不透明欄到格中線的距離，hover 是飄浮的高度
export type SpriteSheet = {
  readonly cellWidth: number
  readonly cellHeight: number
  readonly columns: number
  readonly frames: number
  readonly anchorY: number
  readonly hover: number
  readonly idleHeight: number
  readonly frameReach?: readonly FrameReach[]
  readonly rightReach: number
}

// 站位（舞台寬 390）與縮放：全部同一個縮放，不依格高縮放
const StageWidth = 390
export const SpriteScale = 0.5
export const HeroStandingX = 124
const MonsterStandingX = 292
const StageEdgeGap = 4
// 名牌在怪物腳邊：左緣在怪物左邊多遠、頂邊在地面線上多高
const PlateLeftOfMonster = 74
const PlateTop = 22
// 技能名中心在地面線上的高度；怪物的頭頂太高就往上讓
const SkillNameHeight = 150
const SkillNameHeadGap = 22
// 怪物站在 292 時主角技能名的中心
const HeroSkillNameX = 130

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

// 太大的怪物往左站，任何一格都不超出舞台右緣；名牌跟著怪物，主角的技能名往左讓一樣多。
// 高度都是在地面線上多高，技能名的位置是字的中心
export const monsterPlacement = (sheet: SpriteSheet) => {
  const x = Math.min(MonsterStandingX, StageWidth - StageEdgeGap - sheet.rightReach * SpriteScale)
  const head = (sheet.hover + sheet.idleHeight) * SpriteScale
  return {
    x,
    plateLeft: x - PlateLeftOfMonster,
    plateTop: PlateTop,
    monsterSkillNameHeight: Math.max(SkillNameHeight, head + SkillNameHeadGap),
    heroSkillNameX: HeroSkillNameX - (MonsterStandingX - x),
  }
}

const SkillNameSize = 30
const LongSkillNameSize = 26
const LongSkillNameLength = 5

// 技能名的字級（px），字多就小一點
export const skillNameSize = (name: string) =>
  [...name].length >= LongSkillNameLength ? LongSkillNameSize : SkillNameSize
