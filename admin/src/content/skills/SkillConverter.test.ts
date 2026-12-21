import { describe, expect, it } from "vitest"
import { ContentParseError } from "../shared/parse"
import { SkillConverter, type SkillDto } from "./SkillConverter"
import { skillFromValues, skillToValues } from "./skillFormValues"
import { effectToRow } from "./skillEffectRows"
import { skillDto, skillLevel } from "./testData"

const convert = (dto: unknown) => SkillConverter.toVo(dto as SkillDto, "skills[0]")

describe("SkillConverter", () => {
  // 技能每一級的熟練度已從內容移除：學技能只花金幣
  it("has no proficiency on a level", () => {
    const dto = skillDto({ levels: [{ ...skillLevel(1), proficiencyRequired: 10 } as never] })

    const level = SkillConverter.toDto(convert(dto)).levels[0]

    expect("proficiencyRequired" in level).toBe(false)
  })

  it("keeps every field through toVo and toDto", () => {
    const dto = skillDto({ prerequisite: { skillId: "skill-9", level: 3 } })

    expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
  })

  // 規格 content-draft「Skill records carry the knight parts」：反射（含與不含回復）與單次傷害上限原樣往返
  it("keeps the knight parts through toVo, the form values and toDto", () => {
    const dto = skillDto({
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          effects: [
            { kind: "Reflect", percent: 30, rounds: 2 },
            { kind: "Reflect", percent: 60, rounds: 4, restore: { percentOfMaximumHitPoints: 3 } },
            { kind: "DamageCap", percentOfMaximumHitPoints: 25 },
          ],
        }),
      ],
    })

    expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
    expect(SkillConverter.toDto(skillFromValues(skillToValues(convert(dto))))).toEqual(dto)
  })

  // 規格 content-draft「Skill records carry the assassin parts」：開場回合、必定命中／暴擊、斬殺、傷害倍率的門檻原樣往返
  it("keeps the assassin parts through toVo, the form values and toDto", () => {
    const dto = skillDto({
      role: "Attack",
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          effects: [
            {
              kind: "StatChange",
              target: "Opponent",
              stat: "HitRating",
              percent: -15,
              rounds: 0,
              openingRounds: 3,
            },
            { kind: "Stun", chance: 100, rounds: 0, openingRounds: 1 },
            {
              kind: "GuaranteedStrike",
              alwaysHit: true,
              alwaysCritical: false,
              rounds: 0,
              trigger: "Evaded",
            },
            { kind: "Execute", opponentHitPointsBelow: 15, rounds: 0, trigger: "CriticalHit" },
          ],
          strikes: [
            {
              source: "PhysicalDamage",
              percent: 210,
              damageType: "Physical",
              modifiers: [
                { kind: "AlwaysCritical" },
                { kind: "DamageMultiplier", percent: 130, opponentHitPointsBelow: 30 },
              ],
            },
          ],
        }),
      ],
    })

    expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
    expect(SkillConverter.toDto(skillFromValues(skillToValues(convert(dto))))).toEqual(dto)
  })

  // 規格 content-draft「Skill records carry the priest parts」：低血加倍、常駐以最大值比例的持續回復、解除減益、低血回復、看雙方 HP 比例的傷害倍率原樣往返
  it("keeps the priest parts through toVo and toDto", () => {
    const dto = skillDto({
      role: "Attack",
      maxLevel: 2,
      levels: [
        skillLevel(1, {
          effects: [{ kind: "Cleanse", count: 1, rounds: 0 }],
          strikes: [
            {
              source: "MagicDamage",
              percent: 100,
              damageType: "Magic",
              modifiers: [
                { kind: "DamageMultiplier", percent: 125, opponentHitPointsShareAboveOwn: true },
              ],
              onHit: [
                {
                  kind: "Restore",
                  resource: "HitPoints",
                  percentOfDamage: 22,
                  rounds: 0,
                  lowHitPoints: { below: 50, multiplier: 2 },
                },
              ],
            },
          ],
        }),
        skillLevel(2, {
          conditions: [],
          effects: [
            { kind: "RestoreOverTime", resource: "SkillPoints", percentOfMaximum: 2, rounds: 0 },
            {
              kind: "Rescue",
              hitPointsBelow: 25,
              percentOfMaximumHitPoints: 40,
              uses: 1,
              rounds: 0,
            },
          ],
        }),
      ],
    })

    expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
  })

  // 規格 content-draft「Skill records carry the swordsman parts」：出手的 when、延長、無視護甲（含累加）、減少冷卻原樣往返
  it("keeps the swordsman parts through toVo, the form values and toDto", () => {
    const dto = skillDto({
      role: "Attack",
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          effects: [
            {
              kind: "StatChange",
              target: "Caster",
              stat: "PhysicalDamage",
              percent: 40,
              rounds: 4,
              extension: { trigger: "AttackSkillHit", rounds: 1, maximum: 2 },
            },
            { kind: "ArmorIgnore", percent: 2, stacking: { trigger: "AttackHit", maximum: 5 } },
            { kind: "ReduceCooldown", role: "Attack", amount: 1, trigger: "NormalAttackHit" },
          ],
          strikes: [
            { source: "PhysicalDamage", percent: 150, damageType: "Physical" },
            {
              source: "PhysicalDamage",
              percent: 75,
              damageType: "Physical",
              when: "AllPreviousStrikesHit",
            },
          ],
        }),
      ],
    })

    expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
    expect(SkillConverter.toDto(skillFromValues(skillToValues(convert(dto))))).toEqual(dto)
  })

  // 規格 content-draft「Skill records carry the mage parts」：延遲出手、縮短冷卻、改用另一種護甲、傷害改扣 SP 原樣往返
  it("keeps the mage parts through toVo, the form values and toDto", () => {
    const meteor = skillDto({
      role: "Attack",
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          cooldown: 10,
          effects: [{ kind: "ShortenCooldown", percent: 50, when: "AnyStrikeCritical" }],
          strikes: [{ source: "MagicDamage", percent: 400, damageType: "Magic" }],
          strikeDelayRounds: 2,
        }),
      ],
    })
    const shield = skillDto({
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          effects: [
            { kind: "ArmorSubstitution", damageType: "Physical", armor: "MagicArmor", rounds: 4 },
            { kind: "DamageToSkillPoints", percent: 50.5, rounds: 4 },
          ],
        }),
      ],
    })

    for (const dto of [meteor, shield]) {
      expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
      expect(SkillConverter.toDto(skillFromValues(skillToValues(convert(dto))))).toEqual(dto)
    }
  })

  // 規格 content-draft「Skill records carry the elemental swordsman parts」：SP 低於、下一擊、隨機屬性與排除劣勢、一部分轉真實傷害原樣往返
  it("ElementalSwordsmanParts_ConvertBothWays", () => {
    const drain = skillDto({
      maxLevel: 3,
      levels: [
        skillLevel(1, {
          conditions: [{ kind: "SkillPointsBelow", percent: 50 }],
          effects: [{ kind: "NextHit", damagePercent: 30 }],
        }),
        skillLevel(2, {
          conditions: [{ kind: "SkillPointsBelow", percent: 50 }],
          effects: [{ kind: "NextHit", alwaysCritical: true }],
        }),
        skillLevel(3, {
          conditions: [{ kind: "SkillPointsBelow", percent: 50 }],
          effects: [{ kind: "NextHit", damagePercent: 12.5, alwaysCritical: false }],
        }),
      ],
    })
    const guard = skillDto({
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          effects: [
            { kind: "AttackElement", element: "Random", rounds: 0 },
            { kind: "DefenseElement", element: "Random", excludeDisadvantaged: true, rounds: 0 },
            { kind: "DefenseElement", element: "Fire", rounds: 0 },
          ],
        }),
      ],
    })
    const slash = skillDto({
      role: "Attack",
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          strikes: [
            {
              source: "PhysicalDamage",
              percent: 150,
              damageType: "Physical",
              modifiers: [{ kind: "TrueDamageShare", percent: 30 }],
            },
          ],
        }),
      ],
    })

    for (const dto of [drain, guard, slash]) {
      expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
      expect(SkillConverter.toDto(skillFromValues(skillToValues(convert(dto))))).toEqual(dto)
    }
  })

  // 規格 content-draft「Skill records carry the hexer parts」：疊層的持續傷害、強化持續傷害與技能發動機率經過轉換與表單值都不變
  it("HexerParts_ConvertBothWays", () => {
    const poison = skillDto({
      role: "Attack",
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          strikes: [
            {
              source: "MagicDamage",
              percent: 70,
              damageType: "Magic",
              onHit: [
                {
                  kind: "DamageOverTime",
                  scaling: [{ basis: "MagicDamage", ratio: 0.1 }],
                  rounds: 4,
                  layers: { perApplication: 1, maximum: 5 },
                },
              ],
            },
          ],
        }),
      ],
    })
    const mastery = skillDto({
      maxLevel: 2,
      levels: [
        skillLevel(1, {
          conditions: [],
          effects: [{ kind: "DamageOverTimeBoost", critical: true, rounds: 0 }],
        }),
        skillLevel(2, {
          conditions: [],
          effects: [{ kind: "DamageOverTimeBoost", percent: 12.5, critical: false, rounds: 0 }],
        }),
      ],
    })
    const mark = skillDto({
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          effects: [
            {
              kind: "StatChange",
              target: "Opponent",
              stat: "SkillActivationChance",
              percent: -50,
              rounds: 5,
            },
          ],
        }),
      ],
    })

    for (const dto of [poison, mastery, mark]) {
      expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
      expect(SkillConverter.toDto(skillFromValues(skillToValues(convert(dto))))).toEqual(dto)
    }
  })

  // 規格 content-draft「Skill records carry the ally parts」：條件與三種 target Ally 原樣往返；沒寫 target 的維持沒寫
  it("AllyParts_ConvertBothWays", () => {
    const dto = skillDto({
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          conditions: [{ kind: "AllyHitPointsBelow", percent: 60 }],
          effects: [
            {
              kind: "Restore",
              resource: "HitPoints",
              scaling: [{ basis: "Intelligence", ratio: 6 }],
              rounds: 0,
              lowHitPoints: { below: 30, multiplier: 1.5 },
              target: "Ally",
            },
            { kind: "Cleanse", count: 1, rounds: 0, target: "Ally" },
            {
              kind: "RestoreOverTime",
              resource: "HitPoints",
              scaling: [{ basis: "Spirit", ratio: 0.3 }],
              rounds: 3,
              target: "Ally",
            },
            { kind: "Cleanse", count: 1, rounds: 0 },
          ],
        }),
      ],
    })

    expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
    expect(SkillConverter.toDto(skillFromValues(skillToValues(convert(dto))))).toEqual(dto)
  })

  it("refuses a target other than the ally", () => {
    const dto = skillDto({
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          effects: [{ kind: "Cleanse", count: 1, rounds: 0, target: "Pet" as never }],
        }),
      ],
    })

    expect(() => convert(dto)).toThrow(ContentParseError)
  })

  // 效果的屬性沒有無屬性（與後端相同）
  it("refuses an effect element of None", () => {
    const dto = skillDto({
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          effects: [{ kind: "DefenseElement", element: "None", rounds: 0 } as never],
        }),
      ],
    })

    expect(() => convert(dto)).toThrow("skills[0].levels[0].effects[0].element")
  })

  it.each([
    [
      { kind: "ArmorSubstitution", damageType: "Fire", armor: "MagicArmor", rounds: 4 },
      "damageType",
    ],
    [{ kind: "ArmorSubstitution", damageType: "Physical", armor: "Shield", rounds: 4 }, "armor"],
  ])("refuses an armor substitution with an unknown value", (effect, field) => {
    const dto = skillDto({ maxLevel: 1, levels: [skillLevel(1, { effects: [effect as never] })] })

    expect(() => convert(dto)).toThrow(ContentParseError)
    expect(() => convert(dto)).toThrow(`skills[0].levels[0].effects[0].${field}`)
  })

  // 規格 skill-strikes「A strike entry can wait for the earlier entries」：等前面全部暴擊的一筆原樣往返
  it("keeps a strike that waits for critical hits", () => {
    const dto = skillDto({
      role: "Attack",
      maxLevel: 1,
      levels: [
        skillLevel(1, {
          strikes: [
            { source: "MagicDamage", percent: 75, hits: 4, damageType: "Magic" },
            {
              source: "MagicDamage",
              percent: 75,
              damageType: "Magic",
              when: "AllPreviousStrikesCritical",
            },
          ],
        }),
      ],
    })

    expect(SkillConverter.toDto(convert(dto))).toEqual(dto)
    expect(SkillConverter.toDto(skillFromValues(skillToValues(convert(dto))))).toEqual(dto)
  })

  // 缺陷：低血加倍兩格只填一格時整個被默默丟掉；現在照樣送出、缺的給 0，由後端擋下（同 extension、stacking）
  it.each([
    [
      { below: 50, multiplier: null },
      { below: 50, multiplier: 0 },
    ],
    [
      { below: null, multiplier: 2 },
      { below: 0, multiplier: 2 },
    ],
    [{ below: null, multiplier: null }, undefined],
  ])("sends a half-filled low-HP heal %o", (row, sent) => {
    const values = skillToValues(
      convert(
        skillDto({
          maxLevel: 1,
          levels: [
            skillLevel(1, {
              effects: [
                {
                  kind: "Restore",
                  resource: "HitPoints",
                  percentOfMaximum: 10,
                  rounds: 0,
                } as never,
              ],
            }),
          ],
        }),
      ),
    )
    values.levels[0].effects[0].lowHitPoints = row

    const effect = SkillConverter.toDto(skillFromValues(values)).levels[0].effects[0] as {
      lowHitPoints?: unknown
    }

    expect(effect.lowHitPoints).toEqual(sent)
  })

  it("reports the path of a missing learning cost", () => {
    const level: Partial<ReturnType<typeof skillLevel>> = skillLevel(1)
    delete level.learningCost

    expect(() => convert(skillDto({ levels: [level as never] }))).toThrow(ContentParseError)
    expect(() => convert(skillDto({ levels: [level as never] }))).toThrow(
      "skills[0].levels[0].learningCost",
    )
  })

  it.each([
    [
      "condition kind",
      { conditions: [{ kind: "Luck" }] },
      "skills[0].levels[0].conditions[0].kind",
    ],
    ["cost kind", { costs: [{ kind: "Gold" }] }, "skills[0].levels[0].costs[0].kind"],
    [
      "effect kind",
      { effects: [{ kind: "Teleport", rounds: 1 }] },
      "skills[0].levels[0].effects[0].kind",
    ],
    [
      "effect value",
      { effects: [{ kind: "Silence", rounds: 1 }] },
      "skills[0].levels[0].effects[0].chance",
    ],
    [
      "stat",
      { conditions: [{ kind: "StatAbove", stat: "Luck" }] },
      "skills[0].levels[0].conditions[0].stat",
    ],
    [
      "scaling",
      { effects: [{ kind: "DamageOverTime", scaling: [{ basis: "Level" }], rounds: 1 }] },
      "skills[0].levels[0].effects[0].scaling[0].ratio",
    ],
  ])("reports the path of a wrong %s", (_name, overrides, path) => {
    expect(() => convert(skillDto({ levels: [skillLevel(1, overrides as never)] }))).toThrow(path)
  })

  // tier-one-job-skills 的零件：讀得進、經過表單值也存得回（設定與清除的控制項在 5.2）
  it.each([
    [
      "whileHitPointsBelow",
      skillDto({
        slotType: "Passive",
        levels: [
          skillLevel(1, {
            conditions: [],
            costs: [],
            effects: [
              {
                kind: "DamageReduction",
                attackKind: "Physical",
                percent: 8,
                rounds: 0,
                whileHitPointsBelow: 30,
              },
            ],
          } as never),
        ],
        maxLevel: 1,
      }),
    ],
    [
      "trigger",
      skillDto({
        slotType: "Passive",
        levels: [
          skillLevel(1, {
            conditions: [],
            costs: [],
            effects: [
              {
                kind: "StatChange",
                target: "Caster",
                stat: "HitRate",
                amount: 20,
                rounds: 0,
                trigger: "Evaded",
              },
            ],
          } as never),
        ],
        maxLevel: 1,
      }),
    ],
    [
      "ResetCooldown with AnyStrikeCritical",
      skillDto({
        role: "Attack",
        levels: [
          skillLevel(1, {
            cooldown: 4,
            effects: [{ kind: "ResetCooldown", when: "AnyStrikeCritical" }],
            strikes: [{ source: "PhysicalDamage", percent: 95, hits: 2, damageType: "Physical" }],
          } as never),
        ],
        maxLevel: 1,
      }),
    ],
    [
      "a share of the current SP with a maximum",
      skillDto({
        levels: [
          skillLevel(1, {
            costs: [{ kind: "SkillPoints", percentOfCurrent: 10, maximum: 50 }],
          } as never),
        ],
        maxLevel: 1,
      }),
    ],
    [
      "a share of the current SP without a maximum",
      skillDto({
        levels: [
          skillLevel(1, {
            costs: [{ kind: "SkillPoints", percentOfCurrent: 10 }],
          } as never),
        ],
        maxLevel: 1,
      }),
    ],
    [
      "DamagePerSkillPointSpent",
      skillDto({
        role: "Attack",
        levels: [
          skillLevel(1, {
            cooldown: 4,
            effects: [],
            strikes: [
              {
                source: "MagicDamage",
                percent: 100,
                damageType: "Magic",
                modifiers: [{ kind: "DamagePerSkillPointSpent", percent: 1.4 }],
              },
            ],
          } as never),
        ],
        maxLevel: 1,
      }),
    ],
    [
      "AfterMagicHit with a critical multiplier",
      skillDto({
        slotType: "Passive",
        timing: "AfterMagicHit",
        levels: [
          skillLevel(1, {
            conditions: [],
            costs: [],
            effects: [
              {
                kind: "Restore",
                resource: "SkillPoints",
                percentOfDamage: 2,
                criticalMultiplier: 2,
                rounds: 0,
              },
            ],
          } as never),
        ],
        maxLevel: 1,
      } as never),
    ],
    [
      "a restore over rounds",
      skillDto({
        levels: [
          skillLevel(1, {
            effects: [
              {
                kind: "RestoreOverTime",
                resource: "HitPoints",
                scaling: [{ basis: "Spirit", ratio: 0.3 }],
                rounds: 3,
              },
            ],
          } as never),
        ],
        maxLevel: 1,
      } as never),
    ],
    [
      "a strike from the normal attack",
      skillDto({
        role: "Attack",
        levels: [
          skillLevel(1, {
            cooldown: 4,
            effects: [],
            strikes: [{ source: "NormalAttack", percent: 20 }],
          } as never),
        ],
        maxLevel: 1,
      }),
    ],
    [
      "a follow-up skill after the normal attack",
      skillDto({
        slotType: "Passive",
        timing: "AfterNormalAttackHit",
        levels: [
          skillLevel(1, {
            conditions: [],
            costs: [],
            effects: [],
            strikes: [
              {
                source: "NormalAttack",
                percent: 20,
                onHit: [{ kind: "Stun", chance: 50, rounds: 1 }],
              },
            ],
          } as never),
        ],
        maxLevel: 1,
      } as never),
    ],
    [
      "an endure",
      skillDto({
        slotType: "Passive",
        levels: [
          skillLevel(1, {
            conditions: [],
            costs: [],
            effects: [{ kind: "Endure", uses: 1, rounds: 0 }],
          } as never),
        ],
        maxLevel: 1,
      } as never),
    ],
    [
      "free skill points",
      skillDto({
        levels: [
          skillLevel(1, {
            effects: [{ kind: "FreeSkillPoints", rounds: 3 }],
          } as never),
        ],
        maxLevel: 1,
      } as never),
    ],
    [
      "acting first",
      skillDto({
        slotType: "Passive",
        levels: [
          skillLevel(1, {
            conditions: [],
            costs: [],
            effects: [{ kind: "ActsFirst", rounds: 0 }],
          } as never),
        ],
        maxLevel: 1,
      } as never),
    ],
    [
      "a buff amplify",
      skillDto({
        slotType: "Passive",
        levels: [
          skillLevel(1, {
            conditions: [],
            costs: [],
            effects: [{ kind: "BuffAmplify", percent: 10, rounds: 0 }],
          } as never),
        ],
        maxLevel: 1,
      } as never),
    ],
  ])("keeps %s through the converter and the form values", (_name, dto) => {
    const vo = convert(dto)

    expect(SkillConverter.toDto(vo)).toEqual(dto)
    expect(SkillConverter.toDto(skillFromValues(skillToValues(vo)))).toEqual(dto)
  })

  // 表單的回合欄是必填：沒有回合的效果在表單裡是 0，存回時不寫
  it("gives a ResetCooldown row rounds 0 for the required field", () => {
    expect(effectToRow({ kind: "ResetCooldown", when: "AnyStrikeCritical" }).rounds).toBe(0)
  })

  it("ignores fields it does not know", () => {
    const vo = convert({ ...skillDto(), rarity: 3 })

    expect("rarity" in vo).toBe(false)
  })
})
