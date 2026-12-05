import { useEffect, useRef, useState } from "react"
import type { BattleEvent } from "../../game/battleEvents"
import { stageCuesFor, type StageCue } from "../../game/stageModel"
import {
  AdventureActionMilliseconds,
  DropFloatIntervalMilliseconds,
  DropFloatMilliseconds,
  LevelUpMilliseconds,
  PetRetireMilliseconds,
  RibbonMilliseconds,
  SkillSealGlowMilliseconds,
  FightIntervalMilliseconds,
} from "../../motion/timings"
import type { StageMark } from "./AdventureStage"

// 出手、技能牌留一回合；飄字留到飄完
const markMilliseconds = (cue: StageCue) => {
  switch (cue.type) {
    case "drop":
      return DropFloatMilliseconds
    case "levelUp":
      return LevelUpMilliseconds
    case "skill":
      return SkillSealGlowMilliseconds
    case "timeout":
      return FightIntervalMilliseconds
    case "ribbon":
      return RibbonMilliseconds
    // 退場的那一下留到寵物淡出完
    case "petGuard":
      return cue.retired ? PetRetireMilliseconds : AdventureActionMilliseconds
    default:
      return AdventureActionMilliseconds
  }
}

// 舞台的一次性提示（傷害數字、牌子、飄字）：播出時加上，時間到自己收掉
export const useStageMarks = () => {
  const [marks, setMarks] = useState<readonly StageMark[]>([])
  const nextId = useRef(0)
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
  useEffect(() => {
    const pending = timers.current
    return () => {
      for (const timer of pending) clearTimeout(timer)
    }
  }, [])
  const later = (milliseconds: number, run: () => void) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      run()
    }, milliseconds)
    timers.current.add(timer)
  }
  const add = (cue: StageCue) => {
    nextId.current += 1
    const id = nextId.current
    setMarks((current) => [...current, { id, cue }])
    later(markMilliseconds(cue), () =>
      setMarks((current) => current.filter((mark) => mark.id !== id)),
    )
  }
  const show = (events: readonly BattleEvent[]) => {
    // 同一批的掉落依序出現、往下排：分頁從背景回來一次交出好幾場時，後一場接著前一場排，不疊在一起
    let drops = 0
    for (const event of events) {
      for (const cue of stageCuesFor(event)) {
        if (cue.type !== "drop") add(cue)
        else {
          const ordered = { ...cue, order: drops }
          if (drops === 0) add(ordered)
          else later(drops * DropFloatIntervalMilliseconds, () => add(ordered))
          drops += 1
        }
      }
    }
  }
  // 移動後舊地區的提示全部收掉
  const clear = () => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current.clear()
    setMarks([])
  }
  return { marks, show, clear }
}
