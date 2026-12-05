import type { AdventureOfflineVo } from "./battleEvents"
import { offlineSummary } from "./offlineSummary"

// 使用道具前先結算的離開期間報告：留到下次進冒險頁時跳摘要。只在記憶體裡，重新整理網頁就沒了
// 只留會跳摘要的那份（同冒險頁的條件）；已有一份時，新的離開時間較長才換（不合併）
export class KeptOfflineReport {
  private kept: AdventureOfflineVo | null = null

  keep(report: AdventureOfflineVo): void {
    if (offlineSummary(report) === null) return
    if (this.kept !== null && report.offline.awaySeconds <= this.kept.offline.awaySeconds) return
    this.kept = report
  }

  // 取出後清空：同一份只顯示一次
  take(): AdventureOfflineVo | null {
    const report = this.kept
    this.kept = null
    return report
  }

  clear(): void {
    this.kept = null
  }
}
