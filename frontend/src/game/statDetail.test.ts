import { describe, expect, it } from "vitest"
import type { JobBonusTarget } from "./jobBonus"
import { StatBreakdownVo, type DamageBreakdown, type StatBreakdownValue } from "./statBreakdown"
import { statDetailSections, type StatDetailLine, type StatDetailRow } from "./statDetail"

// 規格 character-screen「Stat detail page」
const targets: readonly JobBonusTarget[] = [
  "Strength",
  "Intelligence",
  "Agility",
  "Spirit",
  "Hit",
  "Evasion",
  "PhysicalCritical",
  "MagicCritical",
  "PhysicalCriticalResistance",
  "MagicCriticalResistance",
  "MagicResistance",
  "StatusResistance",
  "PhysicalArmor",
  "MagicArmor",
]

const zero = (target: JobBonusTarget): StatBreakdownValue => ({
  target,
  terms: [],
  base: 0,
  equipment: 0,
  jobFlat: 0,
  proficiencyFlat: 0,
  subtotal: 0,
  jobPercent: 0,
  proficiencyPercent: 0,
  value: 0,
  floored: false,
})

const physical: DamageBreakdown = {
  terms: [
    { stat: "strength", value: 430, weight: 1.2, product: 516 },
    { stat: "agility", value: 171, weight: 0.4, product: 68.4 },
  ],
  baseDamage: 584.4000000000001,
  multiplier: 1,
  equipmentAttack: 30,
  maximum: 760,
  stability: 75,
  minimum: 570,
}

const breakdownWith = (
  overrides: Partial<Record<JobBonusTarget, Partial<StatBreakdownValue>>>,
  damage: { physicalDamage?: DamageBreakdown | null; magicDamage?: DamageBreakdown | null } = {},
) =>
  StatBreakdownVo.create({
    values: targets.map((target) => ({ ...zero(target), ...overrides[target] })),
    physicalDamage: damage.physicalDamage === undefined ? physical : damage.physicalDamage,
    magicDamage: damage.magicDamage ?? null,
  })

// 左邊（項目與算式）和右邊的值之間用全形空白隔開，對照規格的寫法
const lineText = (line: StatDetailLine) =>
  [
    [line.label, line.formula].filter((part) => part !== null && part !== "").join(" "),
    line.value,
  ].join("\u3000")

const rowNamed = (rows: readonly StatDetailRow[], name: string) => {
  const row = rows.find((candidate) => candidate.name === name)
  if (row === undefined) throw new Error(`沒有 ${name}`)
  return row
}

const allRows = (breakdown: StatBreakdownVo) => {
  const sections = statDetailSections(breakdown)
  return [...sections.stats, ...sections.combat]
}

const linesOf = (breakdown: StatBreakdownVo, name: string) =>
  rowNamed(allRows(breakdown), name).lines.map(lineText)

describe("statDetailSections", () => {
  it("兩段的列與順序，結果用千分位", () => {
    const sections = statDetailSections(
      breakdownWith({
        Hit: {
          terms: [{ stat: "agility", value: 3420, weight: 1, product: 3420 }],
          base: 3420,
          value: 3420,
        },
      }),
    )

    expect(sections.stats.map((row) => row.name)).toEqual(["力量", "智力", "敏捷", "精神"])
    expect(sections.combat.map((row) => row.name)).toEqual([
      "物理傷害",
      "物理護甲",
      "魔法護甲",
      "物理暴擊",
      "魔法暴擊",
      "物理暴擊抵抗",
      "魔法暴擊抵抗",
      "命中",
      "迴避",
      "魔法抵抗",
      "異常狀態抵抗",
    ])
    expect(rowNamed(sections.combat, "命中").result).toBe("3,420")
    expect(rowNamed(sections.combat, "物理傷害").result).toBe("760")
  })

  // 情境「A stat with flat and percent parts」
  it("力量：基礎、裝備、熟練度獎勵，小計後乘百分比", () => {
    const breakdown = breakdownWith({
      Strength: {
        base: 340,
        equipment: 21,
        proficiencyFlat: 30,
        subtotal: 391,
        jobPercent: 10,
        value: 430,
      },
    })

    expect(linesOf(breakdown, "力量")).toEqual([
      "基礎　340",
      "裝備　+21",
      "熟練度獎勵　+30",
      "小計　391",
      "職業補正　+10%",
      "391 × 110%　430",
    ])
    expect(rowNamed(allRows(breakdown), "力量").lines.map((line) => line.kind)).toEqual([
      "item",
      "item",
      "item",
      "subtotal",
      "item",
      "result",
    ])
  })

  // Example「which lines a row shows」
  it.each<[string, string, Partial<Record<JobBonusTarget, Partial<StatBreakdownValue>>>, string[]]>(
    [
      [
        "魔法暴擊只有一行",
        "魔法暴擊",
        {
          MagicCritical: {
            terms: [{ stat: "spirit", value: 168, weight: 1, product: 168 }],
            base: 168,
            subtotal: 168,
            value: 168,
          },
        },
        ["精神 168 × 1　168"],
      ],
      [
        "命中兩項加合計",
        "命中",
        {
          Hit: {
            terms: [
              { stat: "strength", value: 430, weight: 0.3, product: 129 },
              { stat: "agility", value: 171, weight: 0.7, product: 119.69999999999999 },
            ],
            base: 249,
            subtotal: 249,
            value: 249,
          },
        },
        ["力量 430 × 0.3　129", "敏捷 171 × 0.7　119.7", "合計　249"],
      ],
      [
        "智力沒有百分比，加合計",
        "智力",
        { Intelligence: { base: 90, equipment: 6, subtotal: 96, value: 96 } },
        ["基礎　90", "裝備　+6", "合計　96"],
      ],
      [
        "精神的職業補正是負的",
        "精神",
        { Spirit: { base: 150, equipment: 10, subtotal: 160, jobPercent: -10, value: 144 } },
        ["基礎　150", "裝備　+10", "小計　160", "職業補正　−10%", "160 × 90%　144"],
      ],
      [
        "物理護甲兩種百分比",
        "物理護甲",
        {
          PhysicalArmor: {
            terms: [{ stat: "strength", value: 430, weight: 0.2, product: 86 }],
            base: 86,
            equipment: 785,
            subtotal: 871,
            jobPercent: 10,
            proficiencyPercent: 2,
            value: 976,
          },
        },
        [
          "力量 430 × 0.2　86",
          "裝備　+785",
          "小計　871",
          "職業補正　+10%",
          "熟練度獎勵　+2%",
          "871 × 112%　976",
        ],
      ],
      // 48.2＋15.9 在浮點是 64.10000000000001，算式只寫一位小數
      [
        "百分比有一位小數",
        "力量",
        {
          Strength: {
            base: 200,
            subtotal: 200,
            jobPercent: 48.2,
            proficiencyPercent: 15.9,
            value: 328,
          },
        },
        ["基礎　200", "小計　200", "職業補正　+48.2%", "熟練度獎勵　+15.9%", "200 × 164.1%　328"],
      ],
      [
        "魔法護甲小計是負的",
        "魔法護甲",
        {
          MagicArmor: {
            terms: [{ stat: "spirit", value: 10, weight: 0.1, product: 1 }],
            base: 1,
            equipment: -21,
            subtotal: -20,
            jobPercent: -10,
            value: -22,
          },
        },
        ["精神 10 × 0.1　1", "裝備　−21", "小計　−20", "職業補正　−10%", "−20 ＋ 20 × −10%　−22"],
      ],
      ["魔法護甲全是 0", "魔法護甲", {}, ["基礎　0"]],
    ],
  )("%s", (_, name, overrides, expected) => {
    expect(linesOf(breakdownWith(overrides), name)).toEqual(expected)
  })

  // 規格「the page does not recompute」：小計與每項傷害的乘積都照回應寫，不用其他欄位自己加或乘
  // （這裡故意給和其他欄位對不上的數字，證明前端沒有重算）
  it("小計與傷害各項照回應，不自己算", () => {
    const breakdown = breakdownWith(
      { Spirit: { base: 150, equipment: 10, subtotal: 161, jobPercent: -10, value: 145 } },
      {
        physicalDamage: {
          ...physical,
          terms: [{ stat: "strength", value: 430, weight: 1.2, product: 516.4 }],
        },
      },
    )

    expect(linesOf(breakdown, "精神")).toContain("小計　161")
    expect(linesOf(breakdown, "精神").at(-1)).toBe("161 × 90%　145")
    expect(linesOf(breakdown, "物理傷害")[0]).toBe("力量 430 × 1.2　516.4")
  })

  // 能力與戰鬥值算出來低於 0 時是 0（回應的 floored）：帳目寫到實際的小計，最後一行「最低 0」
  it.each<[string, string, Partial<Record<JobBonusTarget, Partial<StatBreakdownValue>>>, string[]]>(
    [
      [
        "沒有百分比",
        "敏捷",
        { Agility: { base: 171, equipment: -400, subtotal: -229, value: 0, floored: true } },
        ["基礎　171", "裝備　−400", "小計　−229", "最低　0"],
      ],
      [
        "有百分比",
        "精神",
        {
          Spirit: {
            base: 15,
            equipment: -100,
            subtotal: -85,
            jobPercent: -10,
            value: 0,
            floored: true,
          },
        },
        ["基礎　15", "裝備　−100", "小計　−85", "職業補正　−10%", "最低　0"],
      ],
      [
        "戰鬥值只有一項",
        "迴避",
        {
          Evasion: {
            terms: [{ stat: "agility", value: 0, weight: 1, product: 0 }],
            proficiencyFlat: -30,
            subtotal: -30,
            value: 0,
            floored: true,
          },
        },
        ["熟練度獎勵　−30", "小計　−30", "最低　0"],
      ],
    ],
  )("壓到 0：%s", (_, name, overrides, expected) => {
    const breakdown = breakdownWith(overrides)

    expect(linesOf(breakdown, name)).toEqual(expected)
    expect(rowNamed(allRows(breakdown), name).lines.at(-1)?.kind).toBe("result")
  })

  it("負的結果寫在列上也用減號", () => {
    const breakdown = breakdownWith({ MagicArmor: { equipment: -20, jobPercent: -10, value: -22 } })

    expect(rowNamed(allRows(breakdown), "魔法護甲").result).toBe("−22")
  })

  // Example「damage lines」
  it("物理職業的傷害", () => {
    const breakdown = breakdownWith({})

    expect(linesOf(breakdown, "物理傷害")).toEqual([
      "力量 430 × 1.2　516",
      "敏捷 171 × 0.4　68.4",
      "基礎傷害　584.4",
      "裝備物理攻擊　+30%",
      "上限 584.4 × 130%　760",
      "下限 760 × 穩定度 75%　570",
    ])
    expect(rowNamed(allRows(breakdown), "物理傷害").lines.map((line) => line.kind)).toEqual([
      "item",
      "item",
      "subtotal",
      "item",
      "result",
      "minimum",
    ])
  })

  it("職業倍率不是 1 時列出倍率並寫進上限", () => {
    const breakdown = breakdownWith(
      {},
      {
        physicalDamage: {
          terms: [
            { stat: "strength", value: 411, weight: 1.2, product: 493.2 },
            { stat: "spirit", value: 168, weight: 0.3, product: 50.4 },
          ],
          baseDamage: 543.6,
          multiplier: 0.9,
          equipmentAttack: 30,
          maximum: 636,
          stability: 85,
          minimum: 541,
        },
      },
    )

    expect(linesOf(breakdown, "物理傷害").slice(2)).toEqual([
      "基礎傷害　543.6",
      "職業倍率　×0.9",
      "裝備物理攻擊　+30%",
      "上限 543.6 × 0.9 × 130%　636",
      "下限 636 × 穩定度 85%　541",
    ])
  })

  it("倍率 1 又沒有攻擊時上限只寫基礎傷害", () => {
    const breakdown = breakdownWith(
      {},
      {
        physicalDamage: {
          terms: [{ stat: "strength", value: 83, weight: 1.2, product: 99.6 }],
          baseDamage: 107.6,
          multiplier: 1,
          equipmentAttack: 0,
          maximum: 108,
          stability: 75,
          minimum: 81,
        },
      },
    )

    expect(linesOf(breakdown, "物理傷害").slice(1)).toEqual([
      "基礎傷害　107.6",
      "上限 107.6　108",
      "下限 108 × 穩定度 75%　81",
    ])
  })

  it("魔法傷害是 null 時沒有魔法傷害列，有時寫裝備魔法攻擊", () => {
    expect(allRows(breakdownWith({})).map((row) => row.name)).not.toContain("魔法傷害")

    const magic: DamageBreakdown = { ...physical, equipmentAttack: 40, maximum: 818 }
    const rows = allRows(breakdownWith({}, { physicalDamage: null, magicDamage: magic }))

    expect(rows.map((row) => row.name)).not.toContain("物理傷害")
    expect(
      linesOf(breakdownWith({}, { physicalDamage: null, magicDamage: magic }), "魔法傷害"),
    ).toContain("裝備魔法攻擊　+40%")
  })
})
