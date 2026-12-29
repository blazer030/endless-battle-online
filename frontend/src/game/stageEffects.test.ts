import { describe, expect, test } from "vitest"
import type { BattleEvent, CombatSide } from "./battleEvents"
import {
  FallbackMagicLook,
  FallbackPhysicalLook,
  type MagicLook,
  type SkillEffectTable,
} from "./skillEffectTable"
import { initialEffectState, stageEffectsForBatch, type EffectCue } from "./stageModel"
import { attack, encounter as encounterEvent, heroSkill } from "../ui/adventure/testing"

const fire: MagicLook = { ...FallbackMagicLook, element: "fire" }
const table: SkillEffectTable = {
  attackSkills: {
    blaze: { magic: fire },
    stone: { magic: { ...FallbackMagicLook, element: "star", delivery: "fall", impact: "meteor" } },
    rays: { magic: { ...FallbackMagicLook, element: "holy", radiance: "sanctuary" } },
    wings: { magic: { ...FallbackMagicLook, element: "holy", radiance: "plumes" } },
    fist: {
      physical: { ...FallbackPhysicalLook, trails: ["grasp"], color: "dark", impact: "heavy" },
    },
    chop: { physical: { ...FallbackPhysicalLook, trails: ["chop", "sweep"] } },
  },
  supportSkills: {
    ward: [{ kind: "ward", element: "ice", shape: "orb" }],
    song: [{ kind: "heal", motion: "melody", element: "life", shape: "note" }],
  },
  jobMagicAttacks: {},
  elementMagicAttacks: { 5: { ...FallbackMagicLook, element: "thunder" } },
  castingPoints: {},
  breathPoints: {},
}

const round: BattleEvent = { type: "round", atSeconds: 0, round: 1, skillCooldowns: [] }
const cast = (caster: CombatSide, skillId: string, role: "Attack" | "Support" = "Attack") =>
  heroSkill({ caster, skillId, role })
const encounter = encounterEvent({ monsterElement: 5 })

// 一個事件接一個事件播，留下每個事件放上舞台的提示
const cuesByEvent = (events: readonly BattleEvent[]) => {
  let state = initialEffectState
  return events.map((event) => {
    const played = stageEffectsForBatch(state, [event], "warrior", table)
    state = played.state
    return played.cues
  })
}
const auras = (cues: readonly EffectCue[]) => cues.filter(({ type }) => type === "aura")
const dims = (cues: readonly EffectCue[]) => cues.filter(({ type }) => type === "dim")

// 規格「Casting aura and dimming」的例表「Aura and dimming by event」：
// 壓暗撐到帶同一個 skillId 的最後一下播完（命中後 320 毫秒，事件後 545）
describe("aura and dimming by event", () => {
  test("the hero's magic attack skill, then two strikes", () => {
    const [, , skill, first, second] = cuesByEvent([
      encounter,
      round,
      cast("Player", "blaze"),
      attack({ skillId: "blaze", kind: "Magic" }),
      attack({ skillId: "blaze", kind: "Magic" }),
    ])

    expect(auras(skill)).toEqual([{ type: "aura", on: "hero", element: "fire", endsAt: 500 }])
    expect(dims(skill)).toEqual([{ type: "dim", continues: false, endsAt: 500 }])
    expect(dims(first)).toEqual([{ type: "dim", continues: true, endsAt: 545 }])
    expect(dims(second)).toEqual([{ type: "dim", continues: true, endsAt: 545 }])
    expect([...auras(first), ...auras(second)]).toEqual([])
  })

  test("the caster gets one special windup before the strikes, regardless of hit count", () => {
    const [, hero, monster, first, second] = cuesByEvent([
      encounter,
      cast("Player", "rays"),
      cast("Monster", "wings"),
      attack({ attacker: "Monster", skillId: "wings", kind: "Magic" }),
      attack({ attacker: "Monster", skillId: "wings", kind: "Magic" }),
    ])
    expect(auras(hero)).toMatchObject([{ on: "hero", invocation: "sanctuary", endsAt: 500 }])
    expect(auras(monster)).toMatchObject([{ on: "monster", invocation: "plumes", endsAt: 500 }])
    expect([...auras(first), ...auras(second)]).toEqual([])
    expect([...first, ...second].filter((cue) => cue.type === "strike")).toMatchObject([
      { strike: 0, look: { radiance: "plumes" } },
      { strike: 1, look: { radiance: "plumes" } },
    ])
  })

  test("the eclipse appears once and the three grips keep their physical strike numbers", () => {
    const hit = attack({ attacker: "Monster", skillId: "fist", kind: "Physical" })
    const [, start, ...hits] = cuesByEvent([encounter, cast("Monster", "fist"), hit, hit, hit])
    expect(auras(start)).toMatchObject([{ on: "monster", element: "dark", invocation: "eclipse" }])
    for (const [strike, cues] of hits.entries()) {
      expect(auras(cues)).toHaveLength(0)
      expect(cues).toContainEqual(
        expect.objectContaining({ type: "strike", kind: "Physical", trail: "grasp", strike }),
      )
    }
  })

  test.each([
    ["Monster", "fist", "Physical", "dark", "eclipse"],
    ["Player", "stone", "Magic", "star", "meteor"],
  ] as const)(
    "%s casting %s opens with the skill's own figure and darkens until the last strike has finished",
    (attacker, skillId, kind, element, invocation) => {
      const hit = attack({ attacker, skillId, kind })
      const [, start, first, last] = cuesByEvent([encounter, cast(attacker, skillId), hit, hit])

      expect(auras(start)).toMatchObject([{ element, invocation, endsAt: 500 }])
      expect(dims(start)).toEqual([{ type: "dim", continues: false, endsAt: 500 }])
      for (const cues of [first, last])
        expect(dims(cues)).toEqual([{ type: "dim", continues: true, endsAt: 545 }])
    },
  )

  test("a delayed meteor keeps its impact after the summoning aura and dimming end", () => {
    const [, start, , , trigger, hit] = cuesByEvent([
      encounter,
      cast("Player", "stone"),
      attack(),
      { ...round, round: 3 },
      { ...cast("Player", "stone"), triggered: true, triggerKind: "Delayed" },
      attack({ skillId: "stone", kind: "Magic" }),
    ])
    expect(auras(start)).toMatchObject([{ on: "hero", invocation: "meteor" }])
    expect(trigger).toEqual([])
    expect(hit).toMatchObject([{ type: "strike", kind: "Magic", look: { impact: "meteor" } }])
  })

  test("the monster's support skill", () => {
    const [, skill, struck] = cuesByEvent([
      encounter,
      cast("Monster", "ward", "Support"),
      attack({ attacker: "Monster" }),
    ])

    expect(auras(skill)).toEqual([{ type: "aura", on: "monster", element: "ice", endsAt: 500 }])
    expect(dims(skill)).toEqual([{ type: "dim", continues: false, endsAt: 500 }])
    expect([...auras(struck), ...dims(struck)]).toEqual([])
  })

  test("only an active support motion replaces the ground seal with soft light", () => {
    const song = heroSkill({ role: "Support", skillId: "song", heal: 0 })
    const [silent, healing] = cuesByEvent([song, { ...song, heal: 10 }])
    expect(auras(silent)).toEqual([{ type: "aura", on: "hero", element: "life", endsAt: 500 }])
    expect(auras(healing)).toEqual([
      { type: "aura", on: "hero", element: "life", endsAt: 500, subtle: true },
    ])
    expect(dims(silent)).toEqual(dims(healing))
  })

  test("a skill with only a physical look darkens without an aura", () => {
    const [skill, struck] = cuesByEvent([cast("Player", "chop"), attack({ skillId: "chop" })])

    expect(auras(skill)).toEqual([])
    expect(dims(skill)).toHaveLength(1)
    expect(dims(struck)).toEqual([{ type: "dim", continues: true, endsAt: 545 }])
  })

  test("a strike landing in a later round does not darken again", () => {
    const [skill, now, , landing] = cuesByEvent([
      cast("Player", "blaze"),
      attack(),
      { ...round, round: 2 },
      attack({ skillId: "blaze", kind: "Magic" }),
    ])

    expect([auras(skill).length, dims(skill).length]).toEqual([1, 1])
    expect([...dims(now), ...dims(landing)]).toEqual([])
  })

  test("a normal attack and a pet's cast show neither", () => {
    const [struck, pet] = cuesByEvent([attack(), cast("Pet", "ward", "Support")])

    for (const cues of [struck, pet]) expect([...auras(cues), ...dims(cues)]).toEqual([])
  })

  test("a skill not in the table has an arcane aura", () => {
    const [offense, support] = cuesByEvent([
      cast("Player", "unknown"),
      cast("Player", "unknown", "Support"),
    ])

    for (const cues of [offense, support])
      expect(auras(cues)).toMatchObject([{ element: "arcane" }])
  })

  test("a triggered or lasting event shows neither", () => {
    const events = [{ triggered: true }, { lasting: true }].map((flags) =>
      heroSkill({ skillId: "ward", role: "Support", ...flags }),
    )

    expect(cuesByEvent(events).flat()).toEqual([])
  })
})

describe("effects of a batch", () => {
  test("a cast and its two strikes give the looks, the aura and the darkening", () => {
    const { cues } = stageEffectsForBatch(
      initialEffectState,
      [encounter, cast("Player", "chop"), attack({ skillId: "chop" }), attack({ skillId: "chop" })],
      "warrior",
      table,
    )

    expect(
      cues.map((cue) => (cue.type === "strike" && cue.kind === "Physical" ? cue.trail : cue.type)),
    ).toEqual(["dim", "chop", "dim", "sweep", "dim"])
  })

  test("a new cast of the same skill starts its trails again", () => {
    const strikes = cuesByEvent([
      cast("Player", "chop"),
      attack({ skillId: "chop" }),
      round,
      cast("Player", "chop"),
      attack({ skillId: "chop" }),
    ])

    expect(strikes[1][0]).toMatchObject({ trail: "chop" })
    expect(strikes[4][0]).toMatchObject({ trail: "chop" })
  })

  test("the monster's element comes from the encounter", () => {
    const [, struck] = cuesByEvent([encounter, attack({ attacker: "Monster", kind: "Magic" })])

    expect(struck).toMatchObject([{ kind: "Magic", look: { element: "thunder" } }])
  })

  test("the support looks follow whether the pet is on the field", () => {
    const petWard: SkillEffectTable = {
      ...table,
      supportSkills: { call: [{ kind: "power", element: "star", shape: "star", onPet: true }] },
    }
    const call = cast("Player", "call", "Support")
    const looks = (events: readonly BattleEvent[]) =>
      stageEffectsForBatch(initialEffectState, [...events, call], "warrior", petWard).cues.filter(
        ({ type }) => type === "support",
      ).length
    const petEnter: BattleEvent = {
      type: "petEnter",
      atSeconds: 0,
      petName: "小白",
      healthPoints: 10,
      maxHealthPoints: 10,
    }

    expect(looks([encounter])).toBe(0)
    expect(looks([encounter, petEnter])).toBe(1)
    expect(looks([encounter, petEnter, { type: "petDefeat", atSeconds: 1, petName: "小白" }])).toBe(
      0,
    )
  })

  // 分頁從背景回來時好幾場擠在同一批：上一場的特效不留到下一場
  test("the effects of an earlier fight in the same batch are dropped", () => {
    const { cues } = stageEffectsForBatch(
      initialEffectState,
      [encounter, attack(), attack(), encounter, attack()],
      "warrior",
      table,
    )

    expect(cues).toHaveLength(1)
  })

  // 離開戰鬥之後才放上舞台的話，刀光與壓暗會播在行進、床或 NPC 上
  test.each<BattleEvent>([
    { type: "interval", atSeconds: 1, waitSeconds: 5 },
    {
      type: "rest",
      atSeconds: 1,
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 5,
      defeated: false,
    },
    { type: "npc", atSeconds: 1, monsterId: "traveller", name: "旅人", message: null },
    { type: "escape", atSeconds: 1 },
  ])("the effects of a fight are dropped when $type follows in the same batch", (leaving) => {
    const { cues } = stageEffectsForBatch(
      initialEffectState,
      [encounter, cast("Player", "blaze"), attack({ skillId: "blaze" }), leaving],
      "warrior",
      table,
    )

    expect(cues).toEqual([])
  })
})
