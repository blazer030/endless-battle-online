import { expect, test } from "vitest"
import type { AttackEvent, CombatSide, SkillEvent } from "./battleEvents"
import type { AttackKind } from "./character"
import type { SpriteSheet } from "./battleSprites"
import {
  strikeEffects,
  strikeLooks,
  strikePath,
  strikeStages,
  supportEffects,
  trailOf,
  dimStrength,
  effectFigures,
  effectMilliseconds,
  shakeOffset,
} from "./skillEffects"
import {
  FallbackMagicLook,
  FallbackPhysicalLook,
  FallbackSupportLook,
  type MagicLook,
  type PhysicalLook,
  type SkillEffectTable,
  type SupportLook,
} from "./skillEffectTable"

const chop: PhysicalLook = { trails: ["chop"], impact: "heavy", color: "amber", size: "L" }
const slash: PhysicalLook = { trails: ["slash"], impact: "spark", color: "arcane", size: "M" }
const blade: MagicLook = {
  delivery: "onTarget",
  element: "arcane",
  shape: "blade",
  impact: "burst",
  size: "M",
}
const jobOrb: MagicLook = { ...FallbackMagicLook, element: "holy" }
const fire: MagicLook = { ...FallbackMagicLook, element: "fire", shape: "flame" }

const ward: SupportLook = { kind: "ward", element: "arcane", shape: "orb" }
const curse: SupportLook = { kind: "curse", element: "dark", shape: "blade" }
const heal: SupportLook = { kind: "heal", element: "holy", shape: "orb" }
const petPower: SupportLook = { kind: "power", element: "star", shape: "star", onPet: true }

const table: SkillEffectTable = {
  attackSkills: { "skill-701": { physical: chop }, "skill-791": { physical: slash, magic: blade } },
  supportSkills: { ward: [ward], curse: [curse], heal: [heal], call: [heal, petPower] },
  jobMagicAttacks: { sorcerer: jobOrb },
  elementMagicAttacks: { 3: fire },
  breathPoints: { drake: { forward: 60, up: 120 } },
  castingPoints: { sorcerer: { male: { x: 58, y: -103 }, female: { x: 66, y: -107 } } },
}

const attack = (
  attacker: CombatSide,
  skillId: string | null,
  kinds: readonly AttackKind[],
  overrides: Partial<AttackEvent> = {},
): AttackEvent => ({
  type: "attack",
  atSeconds: 1,
  attacker,
  target: attacker === "Monster" ? "Player" : "Monster",
  parts: kinds.map((kind) => ({
    kind,
    damageType: kind,
    hit: true,
    critical: false,
    resisted: false,
    damage: 10,
    trueDamage: 0,
  })),
  damage: 10 * kinds.length,
  elementMultiplier: 1,
  targetHealthPointsAfter: 50,
  targetManaPointsLoss: 0,
  stunned: false,
  skillId,
  nextHit: false,
  ...overrides,
})

const attackers = { jobId: "sorcerer", monsterElement: 3, petElement: 3 }
const looksOf = (event: AttackEvent, jobId = "sorcerer") =>
  strikeLooks(table, event, { ...attackers, jobId }).map(({ look }) => look)

// 規格「Which look a strike plays」的例表「Looks by event」
test.each<[string, AttackEvent, readonly (PhysicalLook | MagicLook)[], string?]>([
  ["a skill's physical look", attack("Player", "skill-701", ["Physical"]), [chop]],
  [
    "both looks of a skill, physical first",
    attack("Player", "skill-791", ["Physical", "Magic"]),
    [slash, blade],
  ],
  ["the job's magic normal attack", attack("Player", null, ["Magic"]), [jobOrb]],
  ["a job without a magic look", attack("Player", null, ["Magic"]), [FallbackMagicLook], "warrior"],
  ["a physical normal attack", attack("Player", null, ["Physical"]), [FallbackPhysicalLook]],
  ["a skill not in the table", attack("Player", "skill-9", ["Magic"]), [FallbackMagicLook]],
  [
    "a skill without a look of that kind",
    attack("Player", "skill-701", ["Magic"]),
    [FallbackMagicLook],
  ],
  ["the monster's element", attack("Monster", null, ["Magic"]), [fire]],
  [
    "the monster's physical normal attack",
    attack("Monster", null, ["Physical"]),
    [FallbackPhysicalLook],
  ],
  ["the pet's element", attack("Pet", null, ["Magic"]), [fire]],
  ["a stunned attack", attack("Player", "skill-701", ["Physical"], { stunned: true }), []],
])("%s", (_, event, looks, jobId) => {
  expect(looksOf(event, jobId)).toEqual(looks)
})

// 份的順序不影響：物理在前，法術疊上
test("the physical look comes first whatever the order of the parts", () => {
  expect(looksOf(attack("Player", "skill-791", ["Magic", "Physical"]))).toEqual([slash, blade])
})

// 規格「Several trails take turns」
test("several trails take turns", () => {
  const look: PhysicalLook = { ...chop, trails: ["chop", "sweep", "slash"] }

  expect([0, 1, 2, 3].map((strike) => trailOf(look, strike))).toEqual([
    "chop",
    "sweep",
    "slash",
    "chop",
  ])
})

// 站位：主角 x 104、怪物 x 304、寵物擋怪物的位置 x 164。戰鬥圖照 0.5 畫
type BattleSheet = SpriteSheet & { readonly generic: boolean }
const sheet = (overrides: Partial<BattleSheet> = {}): BattleSheet => ({
  generic: false,
  cellWidth: 300,
  cellHeight: 300,
  columns: 5,
  frames: 5,
  anchorY: 1,
  hover: 0,
  idleHeight: 200,
  frameReach: [[50, 50]],
  ...overrides,
})

const figures = (
  hero: { jobId: string; sex: number | null } = { jobId: "sorcerer", sex: 1 },
  monster = sheet(),
  species: { monsterId?: string; petMonsterId?: string } = {},
) =>
  effectFigures(table, {
    hero,
    heroSheet: sheet(),
    monsterId: null,
    monsterSheet: monster,
    petMonsterId: null,
    petSheet: sheet(),
    ...species,
  })

const only = (event: AttackEvent, strike = 0) => strikeEffects(table, event, attackers, strike)[0]

// 規格「Stages of a magic strike by the hero」：身體中央在腳底上 46
test("a magic strike by the hero runs from the casting point to the monster", () => {
  const effect = only(attack("Player", null, ["Magic"]))

  expect(strikeStages(effect)).toEqual({
    travel: { from: 0, to: 225 },
    impact: { from: 225, to: 545 },
    endsAt: 545,
  })
  expect(strikePath(effect, figures())).toEqual({
    from: { x: 104 + 58, y: -103 },
    to: { x: 304, y: -46 },
    direction: 1,
  })
})

// 規格「The monster's look is mirrored」：圖高 200 × 0.5 = 100，出手點在 0.63 高、最多 80，往主角 34
test("the monster's look is mirrored", () => {
  const effect = only(attack("Monster", null, ["Magic"]))

  expect(strikePath(effect, figures())).toEqual({
    from: { x: 304 - 34, y: -63 },
    to: { x: 104, y: -46 },
    direction: -1,
  })
})

test("returning light ends at the caster's body instead of the projectile origin", () => {
  const cue = {
    ...only(attack("Player", null, ["Magic"])),
    kind: "Magic" as const,
    look: { ...FallbackMagicLook, element: "holy" as const, radiance: "sanctuary" as const },
  }
  const pose = figures()
  expect(strikePath(cue, pose).from).toEqual({ x: pose.hero.x, y: pose.hero.body })
})

const breathOf = (attacker: CombatSide, radiance?: MagicLook["radiance"]) => ({
  ...only(attack(attacker, null, ["Magic"])),
  kind: "Magic" as const,
  look: { ...fire, delivery: "breath" as const, radiance },
})

// 規格「A monster with a breath point in the table breathes from it」：格內 60 前、120 上，照 0.5 畫。
// 圖高 400，固定點會在 90 高，跟表裡的分得開
test("a monster with a breath point in the table breathes from it", () => {
  const drake = figures(undefined, sheet({ idleHeight: 400 }), { monsterId: "drake" })
  expect(strikePath(breathOf("Monster"), drake).from).toEqual({ x: 274, y: -60 })
})

// 規格「A breath starts from the same fixed point on a monster the table does not list」：圖照 0.5 畫，
// 前方 30、畫出高度的 0.6，高度最多算到 150
test.each([
  ["100 high", sheet({ idleHeight: 200 }), -60],
  ["200 high", sheet({ idleHeight: 400 }), -90],
])(
  "a breath starts from the same fixed point on a monster the table does not list: %s",
  (_, monster, y) => {
    const other = figures(undefined, monster, { monsterId: "slime" })
    expect(strikePath(breathOf("Monster"), other).from).toEqual({ x: 274, y })
  },
)

test("a breath rises with the monster's hover", () => {
  const hovering = figures(undefined, sheet({ hover: 40 }))
  expect(strikePath(breathOf("Monster"), hovering).from).toEqual({ x: 274, y: -80 })
})

test("a breath point in the table rises with the monster's hover", () => {
  const drake = figures(undefined, sheet({ idleHeight: 400, hover: 40 }), { monsterId: "drake" })
  expect(strikePath(breathOf("Monster"), drake).from).toEqual({ x: 274, y: -80 })
})

// 寵物照 0.36 畫，腳底在地面線上 6
test("a pet hatched as a listed monster breathes from the table's point at its own scale", () => {
  const { x, y } = strikePath(
    breathOf("Pet"),
    figures(undefined, undefined, { petMonsterId: "drake" }),
  ).from
  expect(x).toBeCloseTo(44 + 21.6)
  expect(y).toBeCloseTo(-6 - 43.2)
})

// 寵物照 0.36 畫：站在 x 44、腳底在地面線上 6，圖高 72
test("a pet's breath starts from the point worked out the same way", () => {
  const { x, y } = strikePath(breathOf("Pet"), figures()).from
  expect(x).toBe(44 + 30)
  expect(y).toBeCloseTo(-6 - 43.2)
})

// 表裡的點量在原本那張圖上，換成通用圖就對不上了
test("a listed monster or pet drawn with the generic sprite breathes from the fixed point", () => {
  // 照原圖算是往前 50、上 100，跟固定點（往前 30、上 60）分得開
  const listed = { ...table, breathPoints: { drake: { forward: 100, up: 200 } } }
  const generic = sheet({ generic: true })
  const shown = effectFigures(listed, {
    hero: { jobId: "sorcerer", sex: 1 },
    heroSheet: sheet(),
    monsterId: "drake",
    monsterSheet: generic,
    petMonsterId: "drake",
    petSheet: generic,
  })
  expect(shown.monster.breath).toEqual(figures().monster.breath)
  expect(shown.pet.breath).toEqual(figures().pet.breath)
})

test("the hero's breath starts from the casting point", () => {
  expect(strikePath(breathOf("Player"), figures()).from).toEqual({ x: 104 + 58, y: -103 })
})

test("a sanctuary starts from the caster's body even as a breath", () => {
  expect(strikePath(breathOf("Monster", "sanctuary"), figures()).from).toEqual({ x: 304, y: -46 })
})

// 飄浮的怪物：出手點與身體都跟著浮高 20（格內 40）；很高的怪物出手點停在 80
test("a hovering monster casts and is hit higher up", () => {
  const hovering = figures(undefined, sheet({ hover: 40, idleHeight: 400 }))

  expect(strikePath(only(attack("Monster", null, ["Magic"])), hovering).from).toEqual({
    x: 270,
    y: -100,
  })
  expect(strikePath(only(attack("Player", null, ["Magic"])), hovering).to).toEqual({
    x: 304,
    y: -66,
  })
})

// 規格「A physical strike that misses」；物理的外觀就畫在目標身上
test("a physical strike that misses has a trail and no impact", () => {
  const missed = attack("Player", "skill-701", ["Physical"])
  const effect = only({ ...missed, parts: missed.parts.map((part) => ({ ...part, hit: false })) })

  expect(strikeStages(effect)).toEqual({
    travel: { from: 225, to: 425 },
    impact: null,
    endsAt: 425,
  })
  expect(strikeStages(only(missed))).toEqual({
    travel: { from: 225, to: 425 },
    impact: { from: 225, to: 545 },
    endsAt: 545,
  })
  const { from, to } = strikePath(effect, figures())
  expect(from).toEqual(to)
})

test.each(["shield", "vampire"] as const)("a %s trail starts at the attacker's body", (trail) => {
  const shield: PhysicalLook = { ...chop, trails: [trail] }
  const [effect] = strikeEffects(
    { ...table, attackSkills: { bash: { physical: shield } } },
    attack("Player", "bash", ["Physical"]),
    attackers,
    0,
  )
  expect(strikePath(effect, figures())).toEqual({
    from: { x: 104, y: -46 },
    to: { x: 304, y: -46 },
    direction: 1,
  })
  expect(strikeStages(effect).travel).toEqual({ from: 225, to: 425 })
})

// 飛射例外：從出手點飛過去，命中的那一刻到
test("a shot flies from the attacker's casting point", () => {
  const shot: PhysicalLook = { ...slash, trails: ["shot"] }
  const effect = strikeEffects(
    { ...table, attackSkills: { arrow: { physical: shot } } },
    attack("Player", "arrow", ["Physical"]),
    attackers,
    0,
  )[0]

  expect(strikeStages(effect).travel).toEqual({ from: 75, to: 225 })
  expect(strikePath(effect, figures()).from).toEqual({ x: 162, y: -103 })
})

test("the hero's casting point depends on the job and the gender", () => {
  const from = (jobId: string, sex: number | null) =>
    strikePath(only(attack("Player", null, ["Magic"])), figures({ jobId, sex })).from

  expect(from("sorcerer", 2)).toEqual({ x: 104 + 66, y: -107 })
  expect(from("sorcerer", null)).toEqual({ x: 104 + 58, y: -103 })
  expect(from("warrior", 1)).toEqual({ x: 104 + 50, y: -82 })
})

// 打在寵物身上時，寵物已經跳到主角前面擋；寵物的圖縮小成高 72，腳底在地面線上 6
test("a strike on the pet lands where it guards", () => {
  const effect = only(attack("Monster", null, ["Physical"], { target: "Pet" }))

  expect(strikePath(effect, figures()).to).toEqual({ x: 164, y: -42 })
})

test("the strike's place in the cast picks its trail", () => {
  const turns = {
    ...table,
    attackSkills: { x: { physical: { ...chop, trails: ["chop", "sweep"] } } },
  } as const
  const effect = strikeEffects(turns, attack("Player", "x", ["Physical"]), attackers, 1)[0]

  expect(effect).toMatchObject({ kind: "Physical", trail: "sweep", strike: 1 })
})

const cast = (skillId: string, overrides: Partial<SkillEvent> = {}): SkillEvent => ({
  type: "skill",
  atSeconds: 1,
  caster: "Player",
  skillId,
  skillName: skillId,
  role: "Support",
  level: 1,
  manaPointsAfter: 10,
  heal: 0,
  damage: 0,
  opponentHealthPointsAfter: null,
  healthPointsCost: 0,
  manaPointsCost: 0,
  moneyCost: 0,
  opponentManaPointsLoss: 0,
  manaPointsGain: 0,
  lasting: false,
  trueDamage: false,
  triggered: false,
  triggerKind: null,
  opponent: null,
  silenceRounds: 0,
  critical: false,
  layers: null,
  slot: null,
  cooldownRounds: null,
  cooldownReductions: [],
  ...overrides,
})

// 規格「Support skill looks」的例表「Looks of support casts」：畫哪個外觀、畫在誰身上、誰放的（怪物放的鏡射）
test.each<
  [string, SkillEvent, boolean, readonly { look: SupportLook; on: string; source: string }[]]
>([
  ["ward on the caster", cast("ward"), true, [{ look: ward, on: "hero", source: "hero" }]],
  ["the hero's curse", cast("curse"), true, [{ look: curse, on: "monster", source: "hero" }]],
  [
    "the monster's curse",
    cast("curse", { caster: "Monster" }),
    true,
    [{ look: curse, on: "hero", source: "monster" }],
  ],
  [
    "a curse the event says fell on the pet",
    cast("curse", { caster: "Monster", opponent: "Pet" }),
    true,
    [{ look: curse, on: "pet", source: "monster" }],
  ],
  [
    "the pet's curse",
    cast("curse", { caster: "Pet" }),
    true,
    [{ look: curse, on: "monster", source: "pet" }],
  ],
  [
    "heal on the restored caster",
    cast("heal", { heal: 120 }),
    true,
    [{ look: heal, on: "hero", source: "hero" }],
  ],
  ["a cast that restores nobody", cast("heal"), true, []],
  [
    "heal on the restored pet",
    cast("heal", { caster: "Pet", triggered: true, heal: 300 }),
    true,
    [{ look: heal, on: "pet", source: "pet" }],
  ],
  [
    "a look marked as the pet's",
    cast("call"),
    true,
    [{ look: petPower, on: "pet", source: "hero" }],
  ],
  ["a look marked as the pet's while it is off the field", cast("call"), false, []],
  [
    "a support skill not in the table",
    cast("unknown"),
    true,
    [{ look: FallbackSupportLook, on: "hero", source: "hero" }],
  ],
  ["a lasting event", cast("curse", { caster: "Monster", lasting: true }), true, []],
  ["a triggered event of the hero", cast("heal", { triggered: true, heal: 50 }), true, []],
  ["an attack skill", cast("skill-701", { role: "Attack" }), true, []],
])("%s", (_, event, petOnField, effects) => {
  expect(supportEffects(table, event, petOnField)).toEqual(
    effects.map((effect) => ({ type: "support", ...effect })),
  )
})

// 規格「Support skill looks」：動作只換畫法，畫在誰身上、從何時到何時都不變
test("a motion changes neither whom a support look is drawn on nor how long it lasts", () => {
  const effectOf = (look: SupportLook) =>
    supportEffects(
      { ...table, supportSkills: { curse: [look] } },
      cast("curse", { caster: "Monster" }),
      true,
    )[0]
  const still = effectOf(curse)
  const moving = effectOf({ ...curse, motion: "frost" })

  expect([moving.on, moving.source]).toEqual([still.on, still.source])
  // 一個動作 500，加上淡出的 100
  expect([moving, still].map(effectMilliseconds)).toEqual([600, 600])
})

// 規格「A `heavy` impact that hits SHALL also … shake the stage once」：命中後 160 毫秒內震動，沒打中不震
test("a heavy impact shakes the stage only when it hits", () => {
  const heavy = attack("Player", "skill-701", ["Physical"])
  const missed = { ...heavy, parts: heavy.parts.map((part) => ({ ...part, hit: false })) }
  const during = [240, 260, 300]
  const shakes = (event: AttackEvent, times = during) =>
    times.some((elapsed) => shakeOffset(only(event), elapsed) !== 0)

  expect(shakes(heavy)).toBe(true)
  expect(shakes(heavy, [0, 224, 386, 500])).toBe(false)
  expect(shakes(missed)).toBe(false)
  expect(shakes(attack("Player", null, ["Physical"]))).toBe(false)
})

test("a meteor shares the heavy hit shake window but ordinary magic stays still", () => {
  const ordinary = only(attack("Player", null, ["Magic"]))
  const meteor = {
    ...ordinary,
    kind: "Magic" as const,
    look: { ...FallbackMagicLook, impact: "meteor" as const },
  }
  expect(shakeOffset(ordinary, 240)).toBe(0)
  expect(shakeOffset(meteor, 240)).not.toBe(0)
  expect(shakeOffset({ ...meteor, hit: false }, 240)).toBe(0)
  expect(shakeOffset(meteor, 224)).toBe(0)
  expect(shakeOffset(meteor, 386)).toBe(0)
})

test("the third grasp of a cast shakes the stage 1.75 times as far", () => {
  const grasps = {
    ...table,
    attackSkills: { fist: { physical: { ...chop, trails: ["grasp"] } } },
  } as const
  const hit = attack("Monster", "fist", ["Physical"])
  const shake = (strike: number) =>
    shakeOffset(strikeEffects(grasps, hit, attackers, strike)[0], 240)

  expect(shake(0)).not.toBe(0)
  expect(shake(1)).toBe(shake(0))
  expect(shake(2)).toBeCloseTo(shake(0) * 1.75)
})

// 壓暗：漸暗、撐到 endsAt、再恢復；接著前一段的一開始就是全暗，中間不會閃亮
test("the darkening holds until its end and does not flicker between two", () => {
  const cast = { type: "dim", continues: false, endsAt: 500 } as const

  expect([0, 60, 500].map((elapsed) => dimStrength(cast, elapsed))).toEqual([0, 0.28, 0.28])
  expect(dimStrength(cast, 620)).toBe(0)
  expect(dimStrength({ ...cast, continues: true }, 0)).toBe(0.28)
  expect(effectMilliseconds(cast)).toBe(620)
})
