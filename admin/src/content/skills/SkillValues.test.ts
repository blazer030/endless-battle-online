import { describe, expect, it } from "vitest"
import { skillsOfEveryShape } from "./skillsOfEveryShape"
import { SkillConverter, type SkillDto } from "./SkillConverter"
import { skillFromValues, skillToValues } from "./skillFormValues"
import { skillDto, skillLevel } from "./testData"

it("SkillValues_PreserveEffectsAndStrikes", () => {
  const dto = skillDto({
    role: "Attack",
    maxLevel: 1,
    levels: [
      skillLevel(1, {
        effects: [
          {
            kind: "Restore",
            resource: "HitPoints",
            target: "Ally",
            percentOfDamage: 35,
            rounds: 0,
            when: "AnyStrikeHit",
          },
        ],
        strikes: [
          {
            source: "BothDamage",
            physicalPercent: 85,
            magicPercent: 40,
            modifiers: [{ kind: "HitRate", amount: 8 }],
            onHit: [{ kind: "Stun", chance: 25, rounds: 2 }],
          },
        ],
      }),
    ],
  })

  const values = skillToValues(SkillConverter.toVo(dto))
  const level = values.levels[0]!
  expect(level.effects).toEqual([
    {
      kind: "Restore",
      resource: "HitPoints",
      recipient: "Ally",
      mode: "percentOfDamage",
      percentOfDamage: 35,
      rounds: 0,
      when: "AnyStrikeHit",
    },
  ])
  expect(level.strikes).toEqual([
    {
      source: "BothDamage",
      physicalPercent: 85,
      magicPercent: 40,
      percent: null,
      hits: 1,
      damageType: "Physical",
      judgedAs: "Physical",
      modifiers: [{ kind: "HitRate", amount: 8 }],
      onHit: [{ kind: "Stun", chance: 25, rounds: 2 }],
    },
  ])
  expect(SkillConverter.toDto(skillFromValues(values))).toEqual(dto)
})

// 每種欄位組合都來回一次；用假資料，不讀正式內容
describe("skill round trips", () => {
  it("goes through the converter unchanged for every shape of part", () => {
    const vos = skillsOfEveryShape.map((dto) => SkillConverter.toVo(dto))

    expect(vos).toHaveLength(8)
    expect(vos.map((vo) => SkillConverter.toDto(vo))).toEqual(skillsOfEveryShape)
  })

  it("goes through the form values unchanged for every shape of part", () => {
    const values = skillsOfEveryShape.map((dto) => skillToValues(SkillConverter.toVo(dto)))

    expect(values).toHaveLength(8)
    expect(values.map((value) => SkillConverter.toDto(skillFromValues(value)))).toEqual(
      skillsOfEveryShape,
    )
  })
})

type StrikeDto = NonNullable<SkillDto["levels"][number]["strikes"]>[number]
const attackSkill = (levels: SkillDto["levels"]) =>
  skillDto({ role: "Attack", maxLevel: levels.length, levels })

describe("skill level strikes of the swordsman parts", () => {
  const strike: StrikeDto = { source: "PhysicalDamage", percent: 150, damageType: "True" }
  const waiting: StrikeDto = { ...strike, when: "AllPreviousStrikesHit" }
  it("SkillValues_WriteNoWaitOnTheFirstEntry", () => {
    const values = skillToValues(
      SkillConverter.toVo(attackSkill([skillLevel(1, { strikes: [strike, waiting] })])),
    )
    const [, second] = values.levels[0]!.strikes

    const skill = skillFromValues({
      ...values,
      levels: [{ ...values.levels[0]!, strikes: [second!] }],
    })

    expect(skill.levels[0]!.strikes).toEqual([{ ...strike }])
  })
})

describe("skill level strikes of the fighter parts", () => {
  const meteor: StrikeDto = {
    source: "PhysicalDamage",
    percent: 64,
    hits: 5,
    damageType: "Physical",
    countsAsNormalAttack: true,
  }
  const sixth: StrikeDto = {
    source: "PhysicalDamage",
    percent: 150,
    damageType: "Physical",
    when: "AllPreviousStrikesHit",
    countsAsNormalAttack: true,
  }

  it("SkillForm_KeepsTheFlagThroughTheFormValues", () => {
    const dto = attackSkill([skillLevel(1, { strikes: [meteor, sixth] })])

    expect(SkillConverter.toDto(skillFromValues(skillToValues(SkillConverter.toVo(dto))))).toEqual(
      dto,
    )
  })
})
