import { describe, expect, it } from "vitest"
import type { BalanceReport } from "../api/report"
import { matchupTable, sensitivityTable, wearLevelTable } from "./compare"

type Matchup = BalanceReport["matchups"][number]

const matchup = (
  placeId: number,
  placeName: string,
  jobId: string,
  jobName: string,
  values: Partial<Matchup> = {},
): Matchup => ({
  placeId,
  placeName,
  restricted: false,
  statTotal: placeId * 5,
  jobId,
  jobName,
  winRate: 0.5,
  damagePerSecond: 10,
  roundsSurvived: 8,
  expPerHour: 1200,
  ...values,
})

function sensitivity(
  jobId: string,
  jobName: string,
  stat: string,
  damagePerSecondChange: number | null,
  roundsSurvivedChange: number | null,
  winRateChange: number | null,
): BalanceReport["sensitivities"][number] {
  return { jobId, jobName, stat, damagePerSecondChange, roundsSurvivedChange, winRateChange }
}

const official: BalanceReport = {
  assumptions: {
    allocation: { strength: 4, intelligence: 4, life: 1, agility: 1 },
    seed: 1,
    simulatedHours: 8,
    maxReportedLevel: 100,
    skillLevel: "Max",
    duelsPerMonster: 100,
    sensitivityDuelsPerMonster: 50,
    statIncrease: 0.1,
    statProfile: "balanced",
    statProfiles: ["balanced", "strength"],
  },
  shopLevels: [1, 2],
  wearLevels: [
    {
      jobId: "warrior",
      jobName: "戰士",
      stat: "strength",
      cells: [
        { shopLevel: 1, required: 10, level: 1 },
        { shopLevel: 2, required: 30, level: 8 },
      ],
    },
  ],
  matchups: [
    matchup(1, "平原", "warrior", "戰士", {
      winRate: 1,
      damagePerSecond: 25.04,
      roundsSurvived: null,
    }),
    matchup(1, "平原", "sorcerer", "術士", {
      winRate: 0.75,
      damagePerSecond: 30,
      roundsSurvived: 12.25,
    }),
    matchup(17, "禁地", "warrior", "戰士", { restricted: true, winRate: 0, expPerHour: 0.4 }),
    matchup(17, "禁地", "sorcerer", "術士", { restricted: true, winRate: 0.05, expPerHour: 99.6 }),
  ],
  sensitivities: [
    sensitivity("warrior", "戰士", "strength", 0.1234, null, 0.015),
    sensitivity("warrior", "戰士", "faith", 0, 0, 0),
    sensitivity("sorcerer", "術士", "strength", -0.05, -0.0004, null),
    sensitivity("sorcerer", "術士", "faith", null, null, null),
  ],
}

describe("wearLevelTable", () => {
  it("marks only the cell whose level differs from the official report", () => {
    const draft: BalanceReport = {
      ...official,
      wearLevels: [
        {
          ...official.wearLevels[0],
          cells: [official.wearLevels[0].cells[0], { shopLevel: 2, required: 34, level: 10 }],
        },
      ],
    }

    const [row] = wearLevelTable(draft, official)

    expect(row.cells.map((cell) => [cell.value, cell.before])).toEqual([
      ["1", undefined],
      ["10", "8"],
    ])
  })

  it("shows unreachable levels as a dash and stats without requirements as blank", () => {
    const draft: BalanceReport = {
      ...official,
      wearLevels: [
        {
          ...official.wearLevels[0],
          cells: [
            { shopLevel: 1, required: null, level: null },
            { shopLevel: 2, required: 400, level: null },
          ],
        },
      ],
    }

    expect(wearLevelTable(draft).map((row) => row.cells.map((cell) => cell.value))).toEqual([
      ["", "—"],
    ])
  })
})

describe("matchupTable", () => {
  it("shows the stat total of each place", () => {
    const report: BalanceReport = {
      ...official,
      matchups: [
        matchup(1, "平原", "warrior", "戰士", { statTotal: 123 }),
        matchup(1, "平原", "sorcerer", "術士", { statTotal: 123 }),
      ],
    }

    expect(matchupTable(report, "winRate").rows.map((row) => row.label)).toEqual([["平原", "123"]])
  })

  it("pivots places by jobs for one metric", () => {
    const table = matchupTable(official, "winRate")

    expect(table.columns).toEqual([
      { key: "warrior", label: "戰士" },
      { key: "sorcerer", label: "術士" },
    ])
    expect(table.rows.map((row) => [row.label, row.cells.map((cell) => cell.value)])).toEqual([
      [
        ["平原", "5"],
        ["100%", "75%"],
      ],
      [
        ["禁地（禁區）", "85"],
        ["0%", "5%"],
      ],
    ])
    expect(
      matchupTable(official, "damagePerSecond").rows[0].cells.map((cell) => cell.value),
    ).toEqual(["25.0", "30.0"])
    expect(
      matchupTable(official, "roundsSurvived").rows[0].cells.map((cell) => cell.value),
    ).toEqual(["∞", "12.3"])
    expect(matchupTable(official, "expPerHour").rows[1].cells.map((cell) => cell.value)).toEqual([
      "0",
      "100",
    ])
  })

  it("marks the best cell of each row", () => {
    const best = (metric: Parameters<typeof matchupTable>[1]) =>
      matchupTable(official, metric).rows.map((row) =>
        row.cells.filter((cell) => cell.best).map((cell) => cell.key),
      )

    expect(best("winRate")).toEqual([["warrior"], ["sorcerer"]])
    // 沒損血（∞）算最高；整列一樣時不標
    expect(best("roundsSurvived")).toEqual([["warrior"], []])
    expect(best("damagePerSecond")).toEqual([["sorcerer"], []])
  })

  it("marks every cell that displays the best value", () => {
    const report: BalanceReport = {
      ...official,
      matchups: [
        matchup(1, "平原", "warrior", "戰士", { winRate: 1, damagePerSecond: 30.04 }),
        matchup(1, "平原", "sorcerer", "術士", { winRate: 0.9957, damagePerSecond: 29.96 }),
        matchup(1, "平原", "thief", "盜賊", { winRate: 0.5, damagePerSecond: 12 }),
      ],
    }

    const best = (metric: Parameters<typeof matchupTable>[1]) =>
      matchupTable(report, metric)
        .rows[0].cells.filter((cell) => cell.best)
        .map((cell) => cell.key)

    // 都顯示 100%、30.0
    expect(best("winRate")).toEqual(["warrior", "sorcerer"])
    expect(best("damagePerSecond")).toEqual(["warrior", "sorcerer"])
  })

  it("marks cells that differ from the compared report", () => {
    const baseline: BalanceReport = {
      ...official,
      matchups: official.matchups.map((row) =>
        row.placeId === 1 && row.jobId === "sorcerer" ? { ...row, winRate: 0.6 } : row,
      ),
    }

    const table = matchupTable(official, "winRate", baseline)

    expect(
      table.rows.flatMap((row) =>
        row.cells
          .filter((cell) => cell.before !== undefined)
          .map((cell) => [row.key, cell.key, cell.before, cell.value]),
      ),
    ).toEqual([["1", "sorcerer", "60%", "75%"]])
  })
})

describe("sensitivityTable", () => {
  it("formats signed percentages and absent values", () => {
    const values = (metric: Parameters<typeof sensitivityTable>[1]) =>
      sensitivityTable(official, metric).rows.map((row) => [
        row.label,
        row.cells.map((cell) => cell.value),
      ])

    expect(sensitivityTable(official, "damagePerSecondChange").columns).toEqual([
      { key: "strength", label: "strength" },
      { key: "faith", label: "faith" },
    ])
    expect(values("damagePerSecondChange")).toEqual([
      [["戰士"], ["+12.3%", "0.0%"]],
      [["術士"], ["-5.0%", ""]],
    ])
    expect(values("roundsSurvivedChange")).toEqual([
      [["戰士"], ["", "0.0%"]],
      [["術士"], ["0.0%", ""]],
    ])
    // 勝率是百分點
    expect(values("winRateChange")).toEqual([
      [["戰士"], ["+1.5pt", "0.0pt"]],
      [["術士"], ["", ""]],
    ])
  })
})
