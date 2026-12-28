// 退回一步要做的事；blocked 是這一層現在不能退（等待中、停用的返回鍵），也不讓下面那一層退
export type BackStep = (() => void) | "blocked"

export type BackSteps = ReturnType<typeof createBackSteps>

// 裝置的返回鍵要問誰（規格 device-back-key）：後出現的層蓋在先出現的上面，只問最後登記的那一個
export const createBackSteps = () => {
  let entries: readonly { readonly read: () => BackStep }[] = []
  let holds = 0
  const listeners = new Set<() => void>()
  const change = (next: typeof entries) => {
    entries = next
    for (const listener of listeners) listener()
  }
  return {
    // 按下時才讀要做什麼：內容換了，位置不變。回傳取消登記
    register: (read: () => BackStep) => {
      const entry = { read }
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
      const step = entries.at(-1)?.read()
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
