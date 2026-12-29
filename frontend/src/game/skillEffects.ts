import {
  EffectBreathFadeMilliseconds,
  EffectDimInMilliseconds,
  EffectDimOutMilliseconds,
  EffectDimStrength,
  EffectImpactMilliseconds,
  EffectShakeDistance,
  EffectShakeMilliseconds,
  EffectShotLeavesMilliseconds,
  EffectSupportMilliseconds,
  EffectTrailMilliseconds,
  StrikeImpactDelayMilliseconds,
} from "../motion/timings"
import { stageTarget, type AttackEvent, type SkillEvent, type StageTarget } from "./battleEvents"
import {
  HeroStandingX,
  MonsterStandingX,
  PetGuardX,
  petPlacement,
  SpriteScale,
  type SpriteSheet,
} from "./battleSprites"
import {
  DefaultCastingPoint,
  FallbackMagicLook,
  FallbackPhysicalLook,
  FallbackSupportLook,
  type BreathPoint,
  type CastingPoint,
  type EffectElement,
  type MagicLook,
  type PhysicalLook,
  type SkillEffectTable,
  type SupportLook,
  type Trail,
} from "./skillEffectTable"

// 普通攻擊的法術外觀看誰出手：主角的職業、怪物與寵物的屬性編號
export type Attackers = {
  readonly jobId: string
  readonly monsterElement: number
  readonly petElement: number | null
}

// 一下的一面：hit 是這一面有沒有打中（沒打中不播命中）
export type StrikeLook =
  | { readonly kind: "Physical"; readonly look: PhysicalLook; readonly hit: boolean }
  | { readonly kind: "Magic"; readonly look: MagicLook; readonly hit: boolean }

const normalMagicLook = (
  table: SkillEffectTable,
  attacker: AttackEvent["attacker"],
  { jobId, monsterElement, petElement }: Attackers,
): MagicLook | undefined => {
  switch (attacker) {
    case "Player":
      return table.jobMagicAttacks[jobId]
    case "Monster":
      return table.elementMagicAttacks[monsterElement]
    case "Pet":
      return petElement === null ? undefined : table.elementMagicAttacks[petElement]
  }
}

// 這一下要播的外觀，物理在前、法術疊上；表裡沒有的用後備
export const strikeLooks = (
  table: SkillEffectTable,
  event: AttackEvent,
  attackers: Attackers,
): StrikeLook[] => {
  if (event.stunned) return []
  const skill = event.skillId === null ? null : table.attackSkills[event.skillId]
  const looks: StrikeLook[] = []
  const physical = event.parts.filter(({ kind }) => kind === "Physical")
  if (physical.length > 0) {
    looks.push({
      kind: "Physical",
      look: skill?.physical ?? FallbackPhysicalLook,
      hit: physical.some(({ hit }) => hit),
    })
  }
  const magic = event.parts.filter(({ kind }) => kind === "Magic")
  if (magic.length > 0) {
    const look = skill === null ? normalMagicLook(table, event.attacker, attackers) : skill?.magic
    looks.push({
      kind: "Magic",
      look: look ?? FallbackMagicLook,
      hit: magic.some(({ hit }) => hit),
    })
  }
  return looks
}

// 同一次施放的第幾下（從 0 起）輪到哪一種刀光
export const trailOf = ({ trails }: PhysicalLook, strike: number): Trail =>
  trails[strike % trails.length] ?? trails[0]

// 一下的一面要播的外觀：從誰到誰、同一次施放的第幾下
export type StrikeEffect = {
  readonly type: "strike"
  readonly source: StageTarget
  readonly target: StageTarget
  readonly strike: number
  readonly hit: boolean
} & (
  | { readonly kind: "Physical"; readonly look: PhysicalLook; readonly trail: Trail }
  | { readonly kind: "Magic"; readonly look: MagicLook }
)

export const strikeEffects = (
  table: SkillEffectTable,
  event: AttackEvent,
  attackers: Attackers,
  strike: number,
): StrikeEffect[] => {
  const shared = {
    type: "strike" as const,
    source: stageTarget(event.attacker),
    target: stageTarget(event.target),
    strike,
  }
  return strikeLooks(table, event, attackers).map((part) =>
    part.kind === "Physical"
      ? { ...shared, ...part, trail: trailOf(part.look, strike) }
      : { ...shared, ...part },
  )
}

// 事件後的毫秒
type Span = { readonly from: number; readonly to: number }

// travel 是法術的送法或物理的刀光，impact 是命中；沒打中的沒有命中
export type StrikeStages = {
  readonly travel: Span
  readonly impact: Span | null
  readonly endsAt: number
}

const travelOf = (effect: StrikeEffect): Span => {
  if (effect.kind === "Magic") return { from: 0, to: StrikeImpactDelayMilliseconds }
  if (effect.trail === "shot")
    return { from: EffectShotLeavesMilliseconds, to: StrikeImpactDelayMilliseconds }
  return {
    from: StrikeImpactDelayMilliseconds,
    to: StrikeImpactDelayMilliseconds + EffectTrailMilliseconds,
  }
}

export const strikeStages = (effect: StrikeEffect): StrikeStages => {
  const travel = travelOf(effect)
  const impact = effect.hit
    ? {
        from: StrikeImpactDelayMilliseconds,
        to: StrikeImpactDelayMilliseconds + EffectImpactMilliseconds,
      }
    : null
  // 噴出的一道在命中後才散掉
  const travelGone =
    effect.kind === "Magic" && effect.look.delivery === "breath"
      ? travel.to + EffectBreathFadeMilliseconds
      : travel.to
  return { travel, impact, endsAt: Math.max(travelGone, impact?.to ?? 0) }
}

// 舞台座標：x 從舞台左緣起，y 從地面線起、往上是負的
export type EffectPoint = { readonly x: number; readonly y: number }

// 特效眼中的一個人：站位、腳底、身體中央、出手點、吐息從哪裡噴出，以及身高與半寬（護罩與光點照它的大小）
export type EffectFigure = {
  readonly x: number
  readonly feet: number
  readonly body: number
  readonly casting: EffectPoint
  readonly breath: EffectPoint
  readonly tall: number
  readonly wide: number
}
export type EffectFigures = Readonly<Record<StageTarget, EffectFigure>>

// 身體中央在腳底上多高；矮的人在一半高
const BodyHeight = 46
// 怪物與寵物的出手點：往對手多遠、在圖高的幾成、最高到哪裡
const CastingReach = 34
const CastingShare = 0.63
const CastingHeightLimit = 80
// 表裡沒有嘴巴位置的怪物與寵物，吐息起點不管哪一張圖都是身體前方多遠、在圖高的幾成；圖高最多算到 TallLimit
const BreathReach = 30
const BreathShare = 0.6
// 輔助特效照圖的大小，最大到哪裡
const TallLimit = 150
const WideShare = 0.66
const WideLimit = 70

const figureOf = (
  sheet: SpriteSheet,
  scale: number,
  x: number,
  ground: number,
  points: { readonly casting?: CastingPoint; readonly breath?: BreathPoint },
  facing: 1 | -1,
): EffectFigure => {
  const drawnHeight = sheet.idleHeight * scale
  const [left, right] = sheet.frameReach[0]
  const feet = ground - sheet.hover * scale
  const casting = points.casting ?? {
    x: CastingReach,
    y: 0 - Math.min(CastingHeightLimit, drawnHeight * CastingShare),
  }
  const at = ({ x: forward, y }: EffectPoint) => ({ x: x + facing * forward, y: feet + y })
  // 主角的吐息從出手點噴出
  const breath =
    points.casting ??
    (points.breath
      ? { x: points.breath.forward * scale, y: 0 - points.breath.up * scale }
      : { x: BreathReach, y: 0 - Math.min(TallLimit, drawnHeight) * BreathShare })
  return {
    x,
    feet: ground,
    body: feet - Math.min(BodyHeight, drawnHeight / 2),
    casting: at(casting),
    breath: at(breath),
    tall: Math.min(TallLimit, drawnHeight) + sheet.hover * scale,
    wide: Math.min(WideLimit, (left + right) * scale * WideShare),
  }
}

// 出手點看職業與性別（2 是女性，其餘照男性，跟戰鬥圖一樣）
const heroCastingPoint = (table: SkillEffectTable, jobId: string, sex: number | null) =>
  table.castingPoints[jobId]?.[sex === 2 ? "female" : "male"] ?? DefaultCastingPoint

// 換成通用圖時，表裡量在原圖上的吐息點就不能用
type MonsterSheet = SpriteSheet & { readonly generic: boolean }

export const effectFigures = (
  table: SkillEffectTable,
  {
    hero,
    heroSheet,
    monsterId,
    monsterSheet,
    petMonsterId,
    petSheet,
  }: {
    hero: { readonly jobId: string; readonly sex: number | null }
    heroSheet: SpriteSheet
    monsterId: string | null
    monsterSheet: MonsterSheet
    petMonsterId: string | null
    petSheet: MonsterSheet
  },
): EffectFigures => {
  const pet = petPlacement(petSheet)
  const breathOf = (id: string | null, { generic }: MonsterSheet) => ({
    breath: id === null || generic ? undefined : table.breathPoints[id],
  })
  return {
    hero: figureOf(
      heroSheet,
      SpriteScale,
      HeroStandingX,
      0,
      { casting: heroCastingPoint(table, hero.jobId, hero.sex) },
      1,
    ),
    monster: figureOf(
      monsterSheet,
      SpriteScale,
      MonsterStandingX,
      0,
      breathOf(monsterId, monsterSheet),
      -1,
    ),
    pet: figureOf(petSheet, pet.scale, pet.x, 0 - pet.feet, breathOf(petMonsterId, petSheet), 1),
  }
}

// 從哪裡到哪裡；direction 是 -1 時（怪物出手）畫法左右鏡射
export type StrikePath = {
  readonly from: EffectPoint
  readonly to: EffectPoint
  readonly direction: 1 | -1
}

export const strikePath = (effect: StrikeEffect, figures: EffectFigures): StrikePath => {
  const target = figures[effect.target]
  // 替主角擋下來的寵物已經跳到主角前面
  const to = { x: effect.target === "pet" ? PetGuardX : target.x, y: target.body }
  const source = figures[effect.source]
  // 舉盾從施放者身前衝出，聖光命中後的回復光點沿反方向回到施放者身上。
  let from = to
  if (effect.kind === "Magic") {
    from = effect.look.delivery === "breath" ? source.breath : source.casting
    if (effect.look.radiance === "sanctuary") from = { x: source.x, y: source.body }
  } else if (effect.trail === "shot") from = source.casting
  else if (effect.trail === "shield" || effect.trail === "vampire")
    from = { x: source.x, y: source.body }
  return {
    from,
    to,
    direction: effect.source === "monster" ? -1 : 1,
  }
}

export type SupportEffect = {
  readonly type: "support"
  readonly look: SupportLook
  readonly on: StageTarget
  readonly source: StageTarget
}

// 削弱落在誰身上：事件沒寫時，怪物的對手是主角，主角與寵物的是怪物
const cursed = ({ opponent, caster }: SkillEvent) =>
  opponent ?? (caster === "Monster" ? "Player" : "Monster")

// 施放（輔助技能的動作）與回復寵物的那一筆觸發事件要播的外觀；petOnField 是施放時寵物在不在場。
// 回復畫在回報有回復的那一方，沒有人回復就不畫；削弱畫在對手身上
export const supportEffects = (
  table: SkillEffectTable,
  event: SkillEvent,
  petOnField: boolean,
): SupportEffect[] => {
  if (event.lasting) return []
  const looks = table.supportSkills[event.skillId]
  const source = stageTarget(event.caster)
  const on = (look: SupportLook, place: StageTarget): SupportEffect => ({
    type: "support",
    look,
    on: place,
    source,
  })
  if (event.triggered) {
    if (event.caster !== "Pet" || event.heal <= 0) return []
    return (looks ?? []).filter(({ kind }) => kind === "heal").map((look) => on(look, "pet"))
  }
  if (event.role !== "Support") return []
  return (looks ?? [FallbackSupportLook]).flatMap((look) => {
    if (look.kind === "heal") return event.heal > 0 ? [on(look, source)] : []
    if (look.kind === "curse") return [on(look, stageTarget(cursed(event)))]
    if (look.onPet) return petOnField ? [on(look, "pet")] : []
    return [on(look, source)]
  })
}

// 施放時腳下光環的元素：技能的法術外觀或輔助外觀的；一般物理招式沒有光環，表裡沒有的用後備的
export const auraElement = (table: SkillEffectTable, event: SkillEvent): EffectElement | null => {
  if (event.role === "Support")
    return (table.supportSkills[event.skillId]?.[0] ?? FallbackSupportLook).element
  const looks = table.attackSkills[event.skillId]
  if (looks?.physical?.trails[0] === "grasp") return "dark"
  return looks === undefined ? FallbackMagicLook.element : (looks.magic?.element ?? null)
}

// 腳下的光環：亮一個動作
export type AuraEffect = {
  readonly type: "aura"
  readonly on: "hero" | "monster"
  readonly subtle?: true
  readonly invocation?: "sanctuary" | "plumes" | "meteor" | "eclipse"
  readonly element: EffectElement
  readonly endsAt: number
}

// 背景壓暗：continues 是接著前一段繼續暗，不重新漸暗
export type DimEffect = {
  readonly type: "dim"
  readonly continues: boolean
  readonly endsAt: number
}

// 特效從事件起留多久，之後舞台就不用再畫它
export const effectMilliseconds = (
  effect: StrikeEffect | SupportEffect | AuraEffect | DimEffect,
): number => {
  switch (effect.type) {
    case "strike":
      return strikeStages(effect).endsAt
    case "support":
      return EffectSupportMilliseconds
    case "aura":
      return effect.endsAt
    case "dim":
      return effect.endsAt + EffectDimOutMilliseconds
  }
}

// 背景此刻壓多暗
export const dimStrength = ({ continues, endsAt }: DimEffect, elapsed: number) => {
  const dimmed = continues ? 1 : between(elapsed / EffectDimInMilliseconds)
  return EffectDimStrength * dimmed * (1 - between((elapsed - endsAt) / EffectDimOutMilliseconds))
}

const between = (value: number) => Math.min(1, Math.max(0, value))

export const shakesStage = (effect: StrikeEffect) =>
  effect.hit && (effect.look.impact === "heavy" || effect.look.impact === "meteor")

// 重擊打中時舞台上下震多少（舞台 px）
export const shakeOffset = (effect: StrikeEffect, elapsed: number) => {
  const since = elapsed - StrikeImpactDelayMilliseconds
  if (!shakesStage(effect) || since < 0 || since >= EffectShakeMilliseconds) return 0
  const crushing = effect.kind === "Physical" && effect.trail === "grasp" && effect.strike === 2
  return Math.sin(since * 0.09) * EffectShakeDistance * (crushing ? 1.75 : 1)
}
