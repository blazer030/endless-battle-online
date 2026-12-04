import { useRef, useState } from "react"
import { MaxLogLines, type LogEntry, type LogLine } from "../../game/battleLog"

// 戰報的行：照播出的順序接在後面，超過上限丟最舊的
export const useBattleLog = () => {
  const [lines, setLines] = useState<readonly LogLine[]>([])
  const nextId = useRef(0)
  const append = (entries: readonly LogEntry[]) => {
    if (entries.length === 0) return
    const added = entries.map((entry) => {
      nextId.current += 1
      return { id: nextId.current, ...entry }
    })
    setLines((previous) => [...previous, ...added].slice(-MaxLogLines))
  }
  return { lines, append }
}
