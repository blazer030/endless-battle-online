import type { BalanceReport } from "../api/report"

// before 只在和對照的報告不同時才有值（對照報告沒有這一格時是空字串）
// best：職業對照裡這一列最高的格子
export type ComparedCell = { key: string; value: string; before?: string; best?: boolean }

export type ComparedRow = { key: string; label: string[]; cells: ComparedCell[] }

const compare = (key: string, value: string, before: string | undefined): ComparedCell =>
  before === undefined || before === value ? { key, value } : { key, value, before }

function wearCells(row: BalanceReport["wearLevels"][number]) {
  return new Map(
    row.cells.map((cell) => [
      String(cell.shopLevel),
      cell.required === null ? "" : cell.level === null ? "—" : String(cell.level),
    ]),
  )
}

export function wearLevelTable(report: BalanceReport, against?: BalanceReport): ComparedRow[] {
  const rowKey = (row: BalanceReport["wearLevels"][number]) => `${row.jobId}/${row.stat}`
  const others = new Map(against?.wearLevels.map((row) => [rowKey(row), wearCells(row)]))
  return report.wearLevels.map((row) => {
    const other = others.get(rowKey(row))
    return {
      key: rowKey(row),
      label: [row.jobName, row.stat],
      cells: [...wearCells(row)].map(([shopLevel, value]) =>
        compare(shopLevel, value, against ? (other?.get(shopLevel) ?? "") : undefined),
      ),
    }
  })
}

type MatchupRow = BalanceReport["matchups"][number]

export const matchupMetrics = [
  "winRate",
  "damagePerSecond",
  "roundsSurvived",
  "expPerHour",
] as const

export type MatchupMetric = (typeof matchupMetrics)[number]

export type PivotColumn = { key: string; label: string }

export type PivotTable = { columns: PivotColumn[]; rows: ComparedRow[] }

function formatMatchup(row: MatchupRow, metric: MatchupMetric): string {
  switch (metric) {
    case "winRate":
      return `${Math.round(row.winRate * 100)}%`
    case "damagePerSecond":
      return row.damagePerSecond.toFixed(1)
    case "roundsSurvived":
      return row.roundsSurvived === null ? "∞" : row.roundsSurvived.toFixed(1)
    case "expPerHour":
      return String(Math.round(row.expPerHour))
  }
}

function bestMarked<T>(items: readonly T[], value: (item: T) => number) {
  const values = items.map(value)
  const highest = Math.max(...values)
  const allSame = values.every((each) => each === highest)
  return items.map((item, index) => ({ item, best: !allSame && values[index] === highest }))
}

const distinctBy = <T>(items: readonly T[], key: (item: T) => string) => [
  ...new Map(items.map((item) => [key(item), item])).values(),
]

// 用畫面上顯示的值比大小，顯示一樣的格子一起標；沒損血（∞）算最大
const displayedNumber = (row: MatchupRow, metric: MatchupMetric) => {
  const shown = formatMatchup(row, metric)
  return shown === "∞" ? Infinity : Number.parseFloat(shown)
}

// 職業對照：一列一個地區、一格一個職業，一次看一個指標；每列最高的格子標 best，整列一樣時不標
export function matchupTable(
  report: BalanceReport,
  metric: MatchupMetric,
  against?: BalanceReport,
): PivotTable {
  const cellKey = (row: MatchupRow) => `${row.placeId}/${row.jobId}`
  const others = new Map(against?.matchups.map((row) => [cellKey(row), formatMatchup(row, metric)]))
  const columns = distinctBy(report.matchups, (row) => row.jobId).map((row) => ({
    key: row.jobId,
    label: row.jobName,
  }))
  const places = distinctBy(report.matchups, (row) => String(row.placeId))
  return {
    columns,
    rows: places.map((place) => ({
      key: String(place.placeId),
      label: [
        place.restricted ? `${place.placeName}（禁區）` : place.placeName,
        String(place.statTotal),
      ],
      cells: bestMarked(
        report.matchups.filter((row) => row.placeId === place.placeId),
        (row) => displayedNumber(row, metric),
      ).map(({ item: row, best }) => ({
        ...compare(
          row.jobId,
          formatMatchup(row, metric),
          against ? (others.get(cellKey(row)) ?? "") : undefined,
        ),
        ...(best ? { best } : {}),
      })),
    })),
  }
}

type SensitivityRow = BalanceReport["sensitivities"][number]

export const sensitivityMetrics = [
  "damagePerSecondChange",
  "roundsSurvivedChange",
  "winRateChange",
] as const

export type SensitivityMetric = (typeof sensitivityMetrics)[number]

// 帶正負號、一位小數；四捨五入後是 0 時不帶符號；算不出來時空白
function signed(value: number | null, unit: string): string {
  if (value === null) {
    return ""
  }
  const rounded = Math.round(value * 1000) / 10
  return rounded === 0 ? `0.0${unit}` : `${rounded > 0 ? "+" : ""}${rounded.toFixed(1)}${unit}`
}

// 每秒傷害、能撐幾回合是相對變化（%），勝率是差值（百分點）
const formatSensitivity = (row: SensitivityRow, metric: SensitivityMetric) =>
  signed(row[metric], metric === "winRateChange" ? "pt" : "%")

// 能力敏感度：一列一個職業、一格一項能力，一次看一個指標
export function sensitivityTable(
  report: BalanceReport,
  metric: SensitivityMetric,
  against?: BalanceReport,
): PivotTable {
  const cellKey = (row: SensitivityRow) => `${row.jobId}/${row.stat}`
  const others = new Map(
    against?.sensitivities.map((row) => [cellKey(row), formatSensitivity(row, metric)]),
  )
  const columns = distinctBy(report.sensitivities, (row) => row.stat).map((row) => ({
    key: row.stat,
    label: row.stat,
  }))
  const jobs = distinctBy(report.sensitivities, (row) => row.jobId)
  return {
    columns,
    rows: jobs.map((job) => ({
      key: job.jobId,
      label: [job.jobName],
      cells: report.sensitivities
        .filter((row) => row.jobId === job.jobId)
        .map((row) =>
          compare(
            row.stat,
            formatSensitivity(row, metric),
            against ? (others.get(cellKey(row)) ?? "") : undefined,
          ),
        ),
    })),
  }
}
