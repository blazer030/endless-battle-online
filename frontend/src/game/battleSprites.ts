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
  // 施法格的吐息起點（格內 px），以腳底中線為原點，往前、往上為正。
  readonly breathPoint?: readonly [forward: number, height: number]
}

// 站位（舞台寬 390）與縮放：主角與怪物都是同一個縮放，不依格高縮放
export const StageWidth = 390
export const SpriteScale = 0.5
export const HeroStandingX = 104
export const MonsterStandingX = 304
export const StageEdgeGap = 4
// 名牌在怪物腳邊：左緣在怪物左邊多遠、頂邊在地面線上多高
const PlateLeftOfMonster = 74
const PlateTop = 22
// 技能名中心在地面線上的高度；怪物的頭頂太高就往上讓
const SkillNameHeight = 150
const SkillNameHeadGap = 22

// 一格在舞台上的框：格中線對站位、腳底那一列對地面線
export const frameBox = (
  sheet: SpriteSheet,
  standingX: number,
  groundLine: number,
  scale = SpriteScale,
) => {
  const width = sheet.cellWidth * scale
  return {
    left: standingX - width / 2,
    top: groundLine - sheet.cellHeight * sheet.anchorY * scale,
    width,
    height: sheet.cellHeight * scale,
  }
}

// 這一格在整張圖裡的位移（background-position）；加 0 免得出現 -0
export const frameOffset = (sheet: SpriteSheet, frame: number, scale = SpriteScale) => ({
  x: 0 - (frame % sheet.columns) * sheet.cellWidth * scale,
  y: 0 - Math.floor(frame / sheet.columns) * sheet.cellHeight * scale,
})

// 圖再寬也站在同一個地方（才不會離主角太近），超出舞台右緣的部分由冒險頁裁掉；名牌跟著站位。
// 高度都是在地面線上多高，技能名的位置是字的中心
export const monsterPlacement = (sheet: SpriteSheet) => {
  const head = (sheet.hover + sheet.idleHeight) * SpriteScale
  return {
    x: MonsterStandingX,
    plateLeft: MonsterStandingX - PlateLeftOfMonster,
    plateTop: PlateTop,
    monsterSkillNameHeight: Math.max(SkillNameHeight, head + SkillNameHeadGap),
  }
}

// 寵物比當怪物時小，再寬再高都收在這個大小裡；站在主角身後，待機格不碰到舞台左緣
const PetShare = 0.72
const PetWidthLimit = 78
const PetHeightLimit = 84
const PetStandingX = 44
// 替主角擋怪物時站在主角前面
export const PetGuardX = HeroStandingX + 60
// 腳底在地面線上多高
const PetFeet = 6

// scale 是整張圖的縮放，x 是站位（腳底中線），offStageX 是往左離開時整隻看不到的地方，lift 是會飛的浮多高，headHeight 是頭頂在地面線上多高
export const petPlacement = (sheet: SpriteSheet) => {
  const [leftReach, rightReach] = sheet.frameReach[0]
  const scale =
    SpriteScale *
    Math.min(
      PetShare,
      PetWidthLimit / ((leftReach + rightReach) * SpriteScale),
      PetHeightLimit / (sheet.idleHeight * SpriteScale),
    )
  return {
    scale,
    x: Math.max(PetStandingX, StageEdgeGap + rightReach * scale),
    offStageX: 0 - StageEdgeGap - rightReach * scale,
    feet: PetFeet,
    lift: sheet.hover * scale,
    headHeight: PetFeet + (sheet.idleHeight + sheet.hover) * scale,
  }
}

export type PetPlacement = ReturnType<typeof petPlacement>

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
