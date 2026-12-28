import {
  BattleSimulationVo,
  type BattleSnapshot,
  type BattleStatus,
  type CombatRatings,
  type SideSnapshot,
  type SimulatedSide,
} from "../game/battleSimulation"
import type { BattleEvent, RoundEvent } from "../game/battleEvents"
import { encounter } from "../ui/adventure/testing"

export const makeRatings = (overrides: Partial<CombatRatings> = {}): CombatRatings => ({
  physicalDamage: 96,
  magicDamage: 58,
  physicalArmor: 64,
  magicArmor: 45,
  physicalCritical: 30,
  magicCritical: 26,
  physicalCriticalResistance: 31,
  magicCriticalResistance: 27,
  physicalCriticalDamage: 150,
  magicCriticalDamage: 130,
  hit: 60,
  evasion: 32,
  magicResistance: 25,
  statusResistance: 24,
  armorPenetration: 0,
  stability: 70,
  ...overrides,
})

export const makeStatus = (overrides: Partial<BattleStatus> = {}): BattleStatus => ({
  skillId: "skill-1",
  skillName: "爆氣",
  kind: "debuff",
  remainingRounds: 2,
  untilNextHit: false,
  stacks: null,
  effects: ["物理護甲 −20%"],
  added: false,
  ...overrides,
})

export const makeSide = (overrides: Partial<SideSnapshot> = {}): SideSnapshot => ({
  healthPoints: 600,
  maxHealthPoints: 600,
  manaPoints: 106,
  maxManaPoints: 106,
  defenceElement: 0,
  ratings: makeRatings(),
  statuses: [],
  ...overrides,
})

const simulated = (overrides: Partial<SimulatedSide> = {}): SimulatedSide => ({
  name: "收尾者",
  level: 9,
  element: 0,
  strength: 41,
  intelligence: 22,
  agility: 33,
  spirit: 28,
  entryRatings: makeRatings(),
  ...overrides,
})

export const round = (number: number, overrides: Partial<RoundEvent> = {}): RoundEvent => ({
  type: "round",
  atSeconds: 1,
  round: number,
  skillCooldowns: [],
  ...overrides,
})

type SidePatches = { player?: Partial<SideSnapshot>; monster?: Partial<SideSnapshot> }
// 一個事件，或事件與它之後雙方變成的樣子（沒給的沿用前一個事件的）
type Step = BattleEvent | readonly [BattleEvent, SidePatches]

const isPair = (step: Step): step is readonly [BattleEvent, SidePatches] => Array.isArray(step)

// 遇到史萊姆（Lv 14）打一場：開頭的遭遇自動加上
export const makeSimulation = (
  steps: readonly Step[],
  sides: {
    player?: Partial<SimulatedSide>
    monster?: Partial<SimulatedSide>
    subPlace?: number | null
  } = {},
): BattleSimulationVo => {
  const entry: BattleSnapshot = {
    player: makeSide(),
    monster: makeSide({ healthPoints: 120, maxHealthPoints: 120 }),
  }
  const pairs = steps.map((step) => (isPair(step) ? step : ([step, {}] as const)))
  const snapshots = pairs.reduce<BattleSnapshot[]>(
    (done, [, patch]) => {
      const last = done[done.length - 1]
      return [
        ...done,
        {
          player: { ...last.player, ...patch.player },
          monster: { ...last.monster, ...patch.monster },
        },
      ]
    },
    [entry],
  )
  return BattleSimulationVo.create({
    placeId: 1,
    subPlace: sides.subPlace === undefined ? 1 : sides.subPlace,
    stars: 2,
    player: simulated(sides.player),
    monster: simulated({ name: "史萊姆", level: 14, element: 1, ...sides.monster }),
    events: [
      encounter({
        monsterLevel: sides.monster?.level ?? 14,
        playerHealthPoints: 600,
        playerManaPoints: 106,
      }),
      ...pairs.map(([event]) => event),
    ],
    entry,
    snapshots,
  })
}
