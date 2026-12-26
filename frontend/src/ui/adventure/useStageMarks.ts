import { useEffect, useRef, useState } from "react"
import type { BattleEvent } from "../../game/battleEvents"
import type { AttackKind } from "../../game/character"
import { playOnHero, restingHero } from "../../game/heroPose"
import { freshMarch, playOnMarch, resumeMarch, standingMarch } from "../../game/march"
import { playOnMonster, restingMonster } from "../../game/monsterPose"
import { playOnPet, restingPet } from "../../game/petPose"
import { fighting, playOnFightEnd } from "../../game/fightEnd"
import { bedAtOnce, bedShown, noBed, playOnBed, type RestBed } from "../../game/restBed"
import { stageCuesForBatch, type StageCue } from "../../game/stageModel"
import {
  AdventureActionMilliseconds,
  DamageLineStaggerMilliseconds,
  DamageNumberMilliseconds,
  DropFloatMilliseconds,
  LevelUpMilliseconds,
  PetHealMotesMilliseconds,
  RibbonMilliseconds,
  SkillSealGlowMilliseconds,
  StandOffSealMilliseconds,
} from "../../motion/timings"
import type { StageBed, StageMark, StageMotions } from "./AdventureStage"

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
      return StandOffSealMilliseconds
    case "ribbon":
      return RibbonMilliseconds
    case "petHeal":
      return PetHealMotesMilliseconds
    default:
      return AdventureActionMilliseconds
  }
}

// 剛進舞台或剛換地點：主角等速走
const freshMotions = (): StageMotions => ({
  hero: restingHero,
  monster: restingMonster,
  pet: restingPet,
  fight: fighting,
  march: freshMarch(performance.now()),
})

// 舞台的一次性提示（傷害數字、牌子、飄字）：播出時加上，時間到自己收掉；
// 主角、怪物與寵物的動作、收場、行進另外排進時間軸，播出的那一刻起算。dominantAttackKind 是角色的職業偏哪一邊
export const useStageMarks = (dominantAttackKind: AttackKind) => {
  const [motions, setMotions] = useState(freshMotions)
  const [marks, setMarks] = useState<readonly StageMark[]>([])
  // 主角的位置此刻是不是床；要等主角演完時，到點才換
  const [bed, setBed] = useState<StageBed>({ shown: false, fadesIn: true })
  const latestBed = useRef(noBed)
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
  const changeBed = (next: RestBed, now: number) => {
    if (next === latestBed.current) return
    latestBed.current = next
    const { shownFrom, fadesIn } = next
    setBed({ shown: bedShown(next, now), fadesIn })
    if (shownFrom === null || shownFrom <= now) return
    later(shownFrom - now, () => {
      // 等待中換了一場就不換床
      if (latestBed.current === next) setBed({ shown: true, fadesIn })
    })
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
    changeBed(
      events.reduce((bed, event) => playOnBed(bed, event, now), latestBed.current),
      now,
    )
    setMotions((current) =>
      events.reduce<StageMotions>(
        ({ hero, monster, pet, fight, march }, event, index) => ({
          hero: playOnHero(hero, event, dominantAttackKind, now),
          monster: playOnMonster(monster, event, dominantAttackKind, now),
          pet: playOnPet(pet, event, events[index - 1] ?? null, now),
          fight: playOnFightEnd(fight, event, now),
          march: playOnMarch(march, event, now),
        }),
        current,
      ),
    )
  }
  // 移動後舊地區的提示與動作全部收掉；還在住宿（resting）就直接是床、停著
  const clear = (resting: boolean) => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current.clear()
    setMarks([])
    const now = performance.now()
    const cleared = freshMotions()
    setMotions(resting ? { ...cleared, march: standingMarch(now) } : cleared)
    changeBed(resting ? bedAtOnce(now) : noBed, now)
  }
  // 進頁面、回到前景時接回等待：走過的距離留著，怪物已經不在
  const resume = (resting: boolean) => {
    const now = performance.now()
    setMotions(({ march }) => ({
      hero: restingHero,
      monster: restingMonster,
      pet: restingPet,
      fight: fighting,
      march: resumeMarch(march, now, resting),
    }))
    changeBed(resting ? bedAtOnce(now) : noBed, now)
  }
  return { marks, motions, bed, show, clear, resume }
}
