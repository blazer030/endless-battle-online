import { expect, test } from "vitest"
import {
  strikeCritical,
  strikeHit,
  strikeKind,
  type AttackEvent,
  type StrikePart,
} from "./battleEvents"

const part = (overrides: Partial<StrikePart>): StrikePart => ({
  kind: "Physical",
  hit: true,
  critical: false,
  resisted: false,
  damage: 9,
  trueDamage: 0,
  ...overrides,
  damageType: overrides.damageType ?? overrides.kind ?? "Physical",
})

const strike = (parts: StrikePart[]): AttackEvent => ({
  type: "attack",
  atSeconds: 0,
  attacker: "Player",
  target: "Monster",
  parts,
  damage: parts.reduce((total, each) => total + each.damage, 0),
  elementMultiplier: 1,
  targetHealthPointsAfter: 12,
  targetManaPointsLoss: 0,
  stunned: parts.length === 0,
  skillId: null,
  nextHit: false,
})

// 戰報的合計：任一份命中就算命中、任一份暴擊就算暴擊，種類取第一份
test("Strike_SummarizesItsParts", () => {
  const mixed = strike([part({}), part({ kind: "Magic", critical: true, damage: 90 })])

  expect([strikeHit(mixed), strikeCritical(mixed), strikeKind(mixed)]).toEqual([
    true,
    true,
    "Physical",
  ])
})

test.each([
  [[false, false], false],
  [[false, true], true],
])("Strike_HitsWhenAnyPartHits %j", (hits, hit) => {
  const parts = hits.map((partHit, index) =>
    part({ kind: index === 0 ? "Physical" : "Magic", hit: partHit, damage: partHit ? 9 : 0 }),
  )

  expect(strikeHit(strike(parts))).toBe(hit)
})

// 暈眩沒有出手：沒有任何一份，當成沒中的物理
test("Strike_StunnedHasNoParts", () => {
  const stunned = strike([])

  expect([strikeHit(stunned), strikeCritical(stunned), strikeKind(stunned)]).toEqual([
    false,
    false,
    "Physical",
  ])
})
