// 退回一步要做的事；blocked 是這一層現在不能退（等待中、停用的返回鍵），也不讓下面那一層退
export type BackStep = (() => void) | "blocked"

// 頁面的返回鍵永遠在層底下：跟頁面一起出現的層可能先登記，不能只看先後
export type BackKind = "screen" | "layer"

export type BackSteps = ReturnType<typeof createBackSteps>

// 裝置的返回鍵要問誰（規格 device-back-key）：有層就只問最後出現的那一層，沒有層才問最後出現的頁面
export const createBackSteps = () => {
  let entries: readonly { readonly read: () => BackStep; readonly kind: BackKind }[] = []
  let holds = 0
  const listeners = new Set<() => void>()
  const change = (next: typeof entries) => {
    entries = next
    for (const listener of listeners) listener()
  }
  return {
    // 按下時才讀要做什麼：內容換了，位置不變。回傳取消登記
    register: (read: () => BackStep, kind: BackKind = "layer") => {
      const entry = { read, kind }
      change([...entries, entry])
      return () => change(entries.filter((other) => other !== entry))
    },
    // 整個先不能退，不管最上面是誰（展開與收回的動畫）。回傳放開
    hold: () => {
      holds += 1
      return () => {
        holds -= 1
      }
    },
    pressBack: (): "done" | "blocked" | "none" => {
      if (holds > 0) return "blocked"
      const top = entries.findLast(({ kind }) => kind === "layer") ?? entries.at(-1)
      const step = top?.read()
      if (step === undefined) return "none"
      if (step === "blocked") return "blocked"
      step()
      return "done"
    },
    isEmpty: () => entries.length === 0,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
