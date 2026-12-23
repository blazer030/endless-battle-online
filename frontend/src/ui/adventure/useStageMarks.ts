import { useEffect, useRef, useState } from "react"
import type { BattleEvent } from "../../game/battleEvents"
import type { AttackKind } from "../../game/character"
import { playOnHero, restingHero } from "../../game/heroPose"
import { freshMarch, playOnMarch } from "../../game/march"
import { playOnMonster, restingMonster } from "../../game/monsterPose"
import { stageCuesForBatch, type StageCue } from "../../game/stageModel"
import {
  AdventureActionMilliseconds,
  DamageLineStaggerMilliseconds,
  DamageNumberMilliseconds,
  DropFloatMilliseconds,
  LevelUpMilliseconds,
  RibbonMilliseconds,
  SkillSealGlowMilliseconds,
  FightIntervalMilliseconds,
} from "../../motion/timings"
import type { StageMark, StageMotions } from "./AdventureStage"

// 出手與技能名留一個動作；傷害數字留到最後一行淡完；飄字留到飄完（掉落從延後結束起算）
const markMilliseconds = (cue: StageCue) => {
  switch (cue.type) {
    case "damage":
      return (
        cue.delayMilliseconds +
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
    default:
      return AdventureActionMilliseconds
  }
}

// 剛進舞台或剛換地點：主角等速走
const freshMotions = (): StageMotions => ({
  hero: restingHero,
  monster: restingMonster,
  march: freshMarch(performance.now()),
})

// 舞台的一次性提示（傷害數字、牌子、飄字）：播出時加上，時間到自己收掉；
// 主角與怪物的動作、行進另外排進時間軸，播出的那一刻起算。dominantAttackKind 是角色的職業偏哪一邊
export const useStageMarks = (dominantAttackKind: AttackKind) => {
  const [motions, setMotions] = useState(freshMotions)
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
    for (const cue of stageCuesForBatch(events, dominantAttackKind)) add(cue)
    const now = performance.now()
    setMotions((current) =>
      events.reduce<StageMotions>(
        ({ hero, monster, march }, event) => ({
          hero: playOnHero(hero, event, dominantAttackKind, now),
          monster: playOnMonster(monster, event, dominantAttackKind, now),
          march: playOnMarch(march, event, now),
        }),
        current,
      ),
    )
  }
  // 移動後舊地區的提示與動作全部收掉
  const clear = () => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current.clear()
    setMarks([])
    setMotions(freshMotions())
  }
  return { marks, motions, show, clear }
}
