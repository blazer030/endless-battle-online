import { OfflineSummaryMinimumSeconds } from "../motion/timings"
import type {
  AdvanceSummary,
  AdventureOfflineVo,
  MercenaryReport,
  OfflineReport,
} from "./battleEvents"
import { formatNumber } from "./format"

// tone 決定數值的顏色；muted 是灰字的附註列（丟掉的道具、傭兵解僱）
export type OfflineSummaryRow = {
  label: string
  value: string
  tone: "plain" | "gain" | "loss"
  muted: boolean
}

export type OfflineSummarySection = { title: string; rows: OfflineSummaryRow[] }

export type OfflineSummary = {
  // 標題的離開時間與被上限截掉時的附註
  away: string
  capNote: string
  fights: string
  wins: string
  // 敗＝敗場減逃跑（逃跑也算敗場）
  losses: string
  timeouts: string
  escapes: string
  // 沒升級為 null
  level: { from: number; to: number } | null
  // 沒有內容的段不列
  sections: OfflineSummarySection[]
}

const row = (
  label: string,
  value: string,
  tone: OfflineSummaryRow["tone"] = "plain",
  muted = false,
): OfflineSummaryRow => ({ label, value, tone, muted })

const gainRows = (gains: [string, number][]) =>
  gains
    .filter(([, value]) => value > 0)
    .map(([label, value]) => row(label, `+${formatNumber(value)}`, "gain"))

const costRows = (summary: AdvanceSummary): OfflineSummaryRow[] => [
  ...(summary.rests > 0
    ? [
        summary.restCost > 0
          ? row(
              `住宿 ${formatNumber(summary.rests)} 次`,
              `−${formatNumber(summary.restCost)}`,
              "loss",
            )
          : row(`住宿 ${formatNumber(summary.rests)} 次`, ""),
      ]
    : []),
  ...(summary.restPenalties > 0
    ? [row("付不起住宿", `經驗減少 ${formatNumber(summary.restPenalties)} 次`, "loss")]
    : []),
  ...(summary.potionsUsed > 0
    ? [row("用掉恢復道具", `${formatNumber(summary.potionsUsed)} 個`)]
    : []),
]

// 同名不同編號的道具照後端給的分列，不合併
const itemRows = (offline: OfflineReport): OfflineSummaryRow[] => [
  ...offline.items.map((item) => row(item.name, `×${formatNumber(item.quantity)}`)),
  ...(offline.discardedItems > 0
    ? [row("背包滿，丟掉", `${formatNumber(offline.discardedItems)} 件`, "loss", true)]
    : []),
]

const missionRows = (offline: OfflineReport): OfflineSummaryRow[] =>
  offline.missions.map((mission) => {
    const progress = `${formatNumber(mission.progress)}/${formatNumber(mission.required)}`
    return mission.targetsMet
      ? row(mission.title, `${progress} 達成`, "gain")
      : row(mission.title, progress)
  })

const captureRows = (offline: OfflineReport): OfflineSummaryRow[] =>
  offline.captured.map((capture) =>
    row(capture.name, `${formatNumber(capture.quantity)} 隻`, "gain"),
  )

const mercenaryRows = (report: MercenaryReport): OfflineSummaryRow[] => [
  row(`戰鬥 ${formatNumber(report.fights)} 場`, `勝 ${formatNumber(report.wins)}`),
  row("金錢", `+${formatNumber(report.money)}`, "gain"),
  row("經驗", `+${formatNumber(report.experience)}`, "gain"),
  ...(report.dismissed ? [row("次數用完，已解僱", "", "plain", true)] : []),
]

const awayText = (awaySeconds: number, capped: boolean) => {
  if (capped) return "24 小時"
  const totalMinutes = Math.floor(awaySeconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) return `${minutes} 分`
  return minutes === 0 ? `${hours} 小時` : `${hours} 小時 ${minutes} 分`
}

// 離開不到門檻、或沒有任何戰鬥與傭兵戰報（例如通行證早就到期）時不跳
export const offlineSummary = (vo: AdventureOfflineVo): OfflineSummary | null => {
  const { offline, summary } = vo
  if (offline.awaySeconds < OfflineSummaryMinimumSeconds) return null
  if (summary.fights === 0 && vo.mercenary === null) return null
  return {
    away: awayText(offline.awaySeconds, offline.capped),
    capNote: offline.capped ? "（最多結算 24 小時）" : "",
    fights: formatNumber(summary.fights),
    wins: formatNumber(summary.wins),
    losses: formatNumber(summary.losses - summary.escapes),
    timeouts: formatNumber(summary.timeouts),
    escapes: formatNumber(summary.escapes),
    level:
      vo.character.level > offline.levelBefore
        ? { from: offline.levelBefore, to: vo.character.level }
        : null,
    sections: [
      {
        title: "獲得",
        rows: gainRows([
          ["經驗", summary.experience],
          ["金錢", summary.money],
          ["熟練度", summary.jobExperience],
        ]),
      },
      { title: "花費", rows: costRows(summary) },
      { title: "道具", rows: itemRows(offline) },
      { title: "任務", rows: missionRows(offline) },
      { title: "捕捉", rows: captureRows(offline) },
      ...(vo.mercenary === null
        ? []
        : [{ title: `傭兵・${vo.mercenary.name}`, rows: mercenaryRows(vo.mercenary) }]),
    ].filter((section) => section.rows.length > 0),
  }
}
