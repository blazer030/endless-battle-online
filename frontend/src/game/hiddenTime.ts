import { LongHiddenSeconds } from "../motion/timings"

// 頁面隱藏了多久（規格 title-and-character-creation「A long time hidden returns to the welcome」）
export class HiddenTime {
  private since: number | null = null

  hide(nowMilliseconds: number): void {
    this.since ??= nowMilliseconds
  }

  // 再顯示：回傳是不是隱藏很久了
  show(nowMilliseconds: number): boolean {
    const since = this.since
    this.since = null
    return since !== null && nowMilliseconds - since >= LongHiddenSeconds * 1000
  }
}
