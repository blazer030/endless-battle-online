// 菜單、帳簿共用的翻書狀態：闔著 → 開書中 → 翻開 → 闔書中；翻開時換頁會先進翻頁中
// 動畫中（開書、闔書、翻頁）不接受操作；沒有動畫時（PixiJS 起不來）直接到結果

export type BookState =
  | { readonly phase: "closed" | "opening" | "open" | "closing"; readonly page: number }
  | { readonly phase: "turning"; readonly page: number; readonly target: number }

export type BookEvent =
  | { readonly type: "open" }
  | { readonly type: "close" }
  | { readonly type: "turn"; readonly page: number }
  | { readonly type: "finished" }

export const closedBook: BookState = { phase: "closed", page: 0 }

const finish = (state: BookState): BookState => {
  switch (state.phase) {
    case "opening":
      return { phase: "open", page: state.page }
    case "closing":
      return closedBook
    case "turning":
      return { phase: "open", page: state.target }
    default:
      return state
  }
}

export const nextBook = (state: BookState, event: BookEvent, animated: boolean): BookState => {
  const settle = (next: BookState) => (animated ? next : finish(next))
  switch (event.type) {
    case "open":
      return state.phase === "closed" ? settle({ phase: "opening", page: state.page }) : state
    case "close":
      return state.phase === "open" ? settle({ phase: "closing", page: state.page }) : state
    case "turn":
      return state.phase === "open" && event.page !== state.page
        ? settle({ phase: "turning", page: state.page, target: event.page })
        : state
    case "finished":
      return finish(state)
  }
}

export type BookLines = {
  readonly greeting: string
  readonly openLine: string
  readonly closeLine: string
}

// 對話框：翻開（含翻頁）時隱藏
export const bookLine = (state: BookState, lines: BookLines): string | null => {
  switch (state.phase) {
    case "closed":
      return lines.greeting
    case "opening":
      return lines.openLine
    case "closing":
      return lines.closeLine
    default:
      return null
  }
}
