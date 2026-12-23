// 戰鬥圖的格子資料（格內 px）。idleHeight 是待機格最高的不透明列到腳底線的距離，
// rightReach 是所有格裡最右的不透明欄到格中線的距離，hover 是飄浮的高度
export type SpriteSheet = {
  readonly cellWidth: number
  readonly cellHeight: number
  readonly columns: number
  readonly frames: number
  readonly anchorY: number
  readonly hover: number
  readonly idleHeight: number
  readonly rightReach: number
}
