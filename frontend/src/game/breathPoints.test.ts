import { expect, test } from "vitest"
import { monstersWithoutBreathPoint } from "./breathPoints"
import type { MagicLook, SkillEffectTable } from "./skillEffectTable"

const orb: MagicLook = {
  delivery: "shoot",
  element: "fire",
  shape: "orb",
  impact: "burst",
  size: "M",
}
const table: SkillEffectTable = {
  attackSkills: {
    flame: { magic: { ...orb, delivery: "breath" } },
    fireball: { magic: orb },
    slash: { physical: { trails: ["slash"], impact: "spark", color: "white", size: "S" } },
  },
  supportSkills: {
    chill: [
      { kind: "power", element: "ice", shape: "flake" },
      { kind: "curse", element: "ice", shape: "flake", motion: "frost" },
    ],
    dreamEater: [{ kind: "curse", element: "arcane", shape: "bubble", motion: "devour" }],
    roar: [{ kind: "power", element: "fury", shape: "orb", motion: "roar" }],
  },
  jobMagicAttacks: {},
  elementMagicAttacks: {},
  castingPoints: {},
  breathPoints: { drake: { forward: 60, up: 120 } },
}

// 規格「Every monster that breathes has a breath point」
test.each(["flame", "chill", "dreamEater"])(
  "a monster with the breathing skill %s and no breath point is reported",
  (skillId) => {
    expect(monstersWithoutBreathPoint(table, [{ monsterId: "slime", skillId }])).toEqual(["slime"])
  },
)

test("a monster with a breath point is not reported", () => {
  expect(monstersWithoutBreathPoint(table, [{ monsterId: "drake", skillId: "flame" }])).toEqual([])
})

test.each(["fireball", "slash", "roar", "unlisted"])(
  "a monster whose skill %s is no breath needs no breath point",
  (skillId) => {
    expect(monstersWithoutBreathPoint(table, [{ monsterId: "slime", skillId }])).toEqual([])
  },
)

test("a monster with two breathing skills is reported once", () => {
  expect(
    monstersWithoutBreathPoint(table, [
      { monsterId: "slime", skillId: "flame" },
      { monsterId: "slime", skillId: "chill" },
    ]),
  ).toEqual(["slime"])
})
