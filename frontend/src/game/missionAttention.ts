import { needsAttention, type MissionBoardVo } from "./missions"

// 城鎮任務板名牌紅點的上一次結果：城鎮每次顯示都重新讀任務板，讀到之前沿用這裡的結果。只在記憶體裡
export class MissionAttention {
  private last = false

  get shown(): boolean {
    return this.last
  }

  read(board: MissionBoardVo): void {
    this.last = needsAttention(board)
  }

  // 讀不到就不亮，也不留上一次的結果
  fail(): void {
    this.last = false
  }
}
