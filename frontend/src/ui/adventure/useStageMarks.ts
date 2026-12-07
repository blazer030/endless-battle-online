import { useEffect, useRef, useState } from "react"
import type { BattleEvent } from "../../game/battleEvents"
import { stageCuesForBatch, type StageCue } from "../../game/stageModel"
import {
  AdventureActionMilliseconds,
  DamageLineStaggerMilliseconds,
  DamageNumberDelayMilliseconds,
  DamageNumberMilliseconds,
  DropFloatMilliseconds,
  LevelUpMilliseconds,
  PetRetireMilliseconds,
  RibbonMilliseconds,
  SkillSealGlowMilliseconds,
  FightIntervalMilliseconds,
} from "../../motion/timings"
import type { StageMark } from "./AdventureStage"

// 出手、技能牌留一回合；傷害數字留到最後一行淡完；飄字留到飄完（掉落從延後結束起算）
const markMilliseconds = (cue: StageCue) => {
  switch (cue.type) {
    case "damage":
      return (
        DamageNumberDelayMilliseconds +
        DamageLineStaggerMilliseconds * (cue.lines.length - 1) +
        DamageNumberMilliseconds
      )
    case "drop":
      return cue.delayMilliseconds + DropFloatMilliseconds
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
  // 一批的提示一起放上舞台；掉落的先後由 CSS 延後，計時器擠在一起時也不會同時飄起
  const show = (events: readonly BattleEvent[]) => {
    for (const cue of stageCuesForBatch(events)) add(cue)
  }
  // 移動後舊地區的提示全部收掉
  const clear = () => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current.clear()
    setMarks([])
  }
  return { marks, show, clear }
}
