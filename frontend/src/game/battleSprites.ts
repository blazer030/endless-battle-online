import type { Pose } from "./poseTimeline"

// 一格的中線到圖案最左、最右的距離（格內 px）；沒跨過中線的那一邊是負數
export type FrameReach = readonly [left: number, right: number]

// 戰鬥圖的格子資料（格內 px）。idleHeight 是待機格最高的不透明列到腳底線的距離，
// frameReach 是每格的左伸與右伸，hover 是飄浮的高度
export type SpriteSheet = {
  readonly cellWidth: number
  readonly cellHeight: number
  readonly columns: number
  readonly frames: number
  readonly anchorY: number
  readonly hover: number
  readonly idleHeight: number
  readonly frameReach: readonly FrameReach[]
}

// 站位（舞台寬 390）與縮放：全部同一個縮放，不依格高縮放
export const StageWidth = 390
export const SpriteScale = 0.5
export const HeroStandingX = 104
const MonsterStandingX = 304
export const StageEdgeGap = 4
// 名牌在怪物腳邊：左緣在怪物左邊多遠、頂邊在地面線上多高
const PlateLeftOfMonster = 74
const PlateTop = 22
// 技能名中心在地面線上的高度；怪物的頭頂太高就往上讓
const SkillNameHeight = 150
const SkillNameHeadGap = 22
// 站位只看平常會停著的兩格：待機與施法
const StandingFrames = [0, 2]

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

// 一格的圖案不超出舞台右緣時，格中線最右能到哪裡；scaleX 是姿勢的橫向放大
const rightmostCenter = (sheet: SpriteSheet, frame: number, scaleX = 1) =>
  StageWidth - StageEdgeGap - sheet.frameReach[frame][1] * SpriteScale * scaleX

// 待機或施法格太寬的怪物往左站，名牌跟著站位。
// 高度都是在地面線上多高，技能名的位置是字的中心
export const monsterPlacement = (sheet: SpriteSheet) => {
  const x = Math.min(
    MonsterStandingX,
    ...StandingFrames.map((frame) => rightmostCenter(sheet, frame)),
  )
  const head = (sheet.hover + sheet.idleHeight) * SpriteScale
  return {
    x,
    plateLeft: x - PlateLeftOfMonster,
    plateTop: PlateTop,
    monsterSkillNameHeight: Math.max(SkillNameHeight, head + SkillNameHeadGap),
  }
}

// 太寬的格只在顯示的那一刻往左移，圖案不超出舞台右緣；dx 是動作的位移。
// 影子只跟著格本身太寬的左移，不跟動作的位移與放大
export const clampMonsterFrame = (
  sheet: SpriteSheet,
  { frame, dx, scaleX }: Pick<Pose, "frame" | "dx" | "scaleX">,
) => {
  const { x } = monsterPlacement(sheet)
  return {
    dx: Math.min(dx, rightmostCenter(sheet, frame, scaleX) - x),
    shadowX: Math.min(x, rightmostCenter(sheet, frame)),
  }
}

const StandOffStep = 12

// 膠著時怪物往後退多遠：右邊剩多少就退多少，已經貼著右緣就不退
export const monsterStandOffStep = (sheet: SpriteSheet) =>
  Math.min(StandOffStep, Math.max(0, rightmostCenter(sheet, 0) - monsterPlacement(sheet).x))

const SkillNameSize = 30
const LongSkillNameSize = 26
const LongSkillNameLength = 5

const isLongSkillName = (name: string) => [...name].length >= LongSkillNameLength

// 技能名的字級（px），字多就小一點
export const skillNameSize = (name: string) =>
  isLongSkillName(name) ? LongSkillNameSize : SkillNameSize

const HeroSkillNameX = HeroStandingX + 6
// 怪物的技能名彈出來放大時不超出舞台右緣，中心最右能到哪裡；三個字以內不會超出
const FourCharacterNameRightmost = 301
const LongNameRightmost = 292

// 技能名中心的 x：主角的固定在頭上，怪物的跟著站位、字多就往左讓
export const skillNameX = (caster: "hero" | "monster", name: string, monsterX: number) => {
  if (caster === "hero") return HeroSkillNameX
  if (isLongSkillName(name)) return Math.min(monsterX, LongNameRightmost)
  return [...name].length === 4 ? Math.min(monsterX, FourCharacterNameRightmost) : monsterX
}
