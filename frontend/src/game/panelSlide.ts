// 角色頁的面板往上滑：整頁只有一個捲動位置，前面一段抬面板、抬到頂之後才捲內容

export type PanelPosition = {
  // 面板抬了多少，0（靜止）～最大偏移（到頂）
  readonly offset: number
  // 面板裡的內容捲了多少
  readonly content: number
}

// 面板抬到頂時離舞台頂多少，剛好在返回鍵下面
export const PanelRaisedTop = 56

export const fullOffsetOf = (panelTop: number) => panelTop - PanelRaisedTop

// 瀏覽器的捲動位置會取整，差不到 1px 也算到頂
const RoundingAllowance = 1

// 捲動位置拆成面板偏移與內容位置
export const panelAt = (
  position: number,
  fullOffset: number,
): PanelPosition & { readonly raised: boolean } => ({
  offset: Math.min(Math.max(position, 0), fullOffset),
  content: Math.max(0, position - fullOffset),
  raised: position > fullOffset - RoundingAllowance,
})

export type PanelFade = { readonly summary: number; readonly portrait: number }

// 面板抬起來時左邊資料與立繪的不透明度：資料先淡完，立繪到頂時剩三成
export const panelFade = (offset: number, fullOffset: number): PanelFade => {
  const raised = offset / fullOffset
  return { summary: Math.max(0, 1 - raised * 1.6), portrait: 1 - raised * 0.7 }
}
