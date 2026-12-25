const preventOnImage = (event: Event) => {
  if (event.target instanceof HTMLImageElement) event.preventDefault()
}

const preventTouchMenu = (event: MouseEvent) => {
  if ((event as Partial<PointerEvent>).pointerType === "touch") preventOnImage(event)
}

// 全遊戲的圖片不能拖拉，手指長按也不跳存圖選單。CSS 的 -webkit-user-drag 在 Firefox 無效、
// -webkit-touch-callout 只管 iOS，所以在這裡擋；回傳取消監聽
export const preventImageGestures = (page: Document) => {
  page.addEventListener("dragstart", preventOnImage)
  page.addEventListener("contextmenu", preventTouchMenu)
  return () => {
    page.removeEventListener("dragstart", preventOnImage)
    page.removeEventListener("contextmenu", preventTouchMenu)
  }
}
