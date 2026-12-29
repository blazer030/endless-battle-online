import { useEffect, useRef, useState } from "react"
import type { BattleEvent } from "../../game/battleEvents"
import type { AttackKind } from "../../game/character"
import { playOnHero, restingHero } from "../../game/heroPose"
import {
  cancelStart,
  freshMarch,
  playOnMarch,
  resumeMarch,
  standingMarch,
  stopMarching,
} from "../../game/march"
import { playOnMonster, restingMonster } from "../../game/monsterPose"
import { playOnPet, restingPet } from "../../game/petPose"
import { fighting, playOnFightEnd } from "../../game/fightEnd"
import { bedAtOnce, bedShown, noBed, playOnBed, type RestBed } from "../../game/restBed"
import { effectMilliseconds } from "../../game/skillEffects"
import {
  initialEffectState,
  leavesFight,
  stageCuesForBatch,
  stageEffectsForBatch,
  type StageCue,
} from "../../game/stageModel"
import {
  AdventureActionMilliseconds,
  DamageLineStaggerMilliseconds,
  DamageNumberMilliseconds,
  DamagePushMilliseconds,
  DropFloatMilliseconds,
  LevelUpMilliseconds,
  PetHealMotesMilliseconds,
  SkillSealGlowMilliseconds,
  StandOffSealMilliseconds,
} from "../../motion/timings"
import type { StageBed, StageMark, StageMotions } from "./AdventureStage"
import type { PlayingEffect } from "./EffectLayer"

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
    case "petHeal":
      return PetHealMotesMilliseconds
    default:
      return AdventureActionMilliseconds
  }
}

// 主角正在施展的那一招：技能列那一格發光
export const heroCast = (marks: readonly StageMark[]) =>
  marks.reduce<string | null>(
    (latest, { cue }) => (cue.type === "skill" && cue.caster === "hero" ? cue.skillId : latest),
    null,
  )

// 早就演完：比任何一段動作都久
const LongAgoMilliseconds = 60_000

// 打完就不再起步
const endsFight = ({ type }: BattleEvent) =>
  type === "defeat" || type === "timeout" || type === "escape"

// 剛進舞台或剛換地點：主角等速走
const freshMotions = (): StageMotions => ({
  hero: restingHero,
  monster: restingMonster,
  pet: restingPet,
  fight: fighting,
  march: freshMarch(performance.now()),
})

// 每一筆依序排進各自的時間軸，都從 now 起算
const playOnMotions = (
  motions: StageMotions,
  events: readonly BattleEvent[],
  dominantAttackKind: AttackKind,
  now: number,
) =>
  events.reduce<StageMotions>(
    ({ hero, monster, pet, fight, march }, event, index) => ({
      hero: playOnHero(hero, event, dominantAttackKind, now),
      monster: playOnMonster(monster, event, dominantAttackKind, now),
      pet: playOnPet(pet, event, events[index - 1] ?? null, now),
      fight: playOnFightEnd(fight, event, now),
      march: playOnMarch(march, event, now),
    }),
    motions,
  )

// 舞台的一次性提示（傷害數字、牌子、飄字）：播出時加上，時間到自己收掉；
// 主角、怪物與寵物的動作、收場、行進另外排進時間軸，播出的那一刻起算。dominantAttackKind 是角色的職業偏哪一邊，
// jobId 決定主角法術普攻的特效
export const useStageMarks = (dominantAttackKind: AttackKind, jobId: string) => {
  const [motions, setMotions] = useState(freshMotions)
  const [marks, setMarks] = useState<readonly StageMark[]>([])
  const [effects, setEffects] = useState<readonly PlayingEffect[]>([])
  const effectState = useRef(initialEffectState)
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
    if (cue.type === "damage") {
      const landsAt = performance.now() + cue.delayMilliseconds
      // 先掛上跳字，等快命中才讓前一組滑開。保持節點順序，才不會重播其他行的動畫。
      setMarks((current) => [...current, { id, cue, landsAt: null }])
      later(cue.delayMilliseconds - DamagePushMilliseconds, () =>
        setMarks((current) =>
          current.map((mark) => (mark.id === id ? { ...mark, landsAt } : mark)),
        ),
      )
    } else {
      setMarks((current) => [...current, { id, cue }])
    }
    later(markMilliseconds(cue), () =>
      setMarks((current) => current.filter((mark) => mark.id !== id)),
    )
  }
  // 離開戰鬥：兩層馬上清空，壓暗從這一刻起亮回來
  const endEffects = (now: number) =>
    setEffects((current) =>
      current.flatMap(({ cue, ...effect }) =>
        cue.type === "dim"
          ? [{ ...effect, cue: { ...cue, endsAt: Math.min(cue.endsAt, now - effect.startedAt) } }]
          : [],
      ),
    )
  // 特效各播各的，新的一下不切斷還在播的
  const playEffects = (events: readonly BattleEvent[], startedAt: number) => {
    const { state, cues } = stageEffectsForBatch(effectState.current, events, jobId)
    effectState.current = state
    if (events.some(leavesFight)) endEffects(startedAt)
    if (cues.length === 0) return
    const started = cues.map((cue): PlayingEffect => {
      nextId.current += 1
      return { id: nextId.current, cue, startedAt }
    })
    setEffects((current) => [...current, ...started])
    for (const { id, cue } of started) {
      later(effectMilliseconds(cue), () =>
        setEffects((current) => current.filter((effect) => effect.id !== id)),
      )
    }
  }
  // 一批的提示一起放上舞台；掉落的先後由 CSS 延後，計時器擠在一起時也不會同時飄起
  // staysAfter：打完站在原地，不接著往前走
  const show = (events: readonly BattleEvent[], { staysAfter = false } = {}) => {
    for (const cue of stageCuesForBatch(events, dominantAttackKind)) add(cue)
    const now = performance.now()
    playEffects(events, now)
    changeBed(
      events.reduce((bed, event) => playOnBed(bed, event, now), latestBed.current),
      now,
    )
    setMotions((current) => {
      const played = playOnMotions(current, events, dominantAttackKind, now)
      return staysAfter && events.some(endsFight)
        ? { ...played, march: cancelStart(played.march, now) }
        : played
    })
  }
  // 移動後舊地區的提示與動作全部收掉；還在住宿（resting）就直接是床、停著
  const clear = (resting: boolean) => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current.clear()
    setMarks([])
    setEffects([])
    effectState.current = initialEffectState
    const now = performance.now()
    const cleared = freshMotions()
    setMotions(resting ? { ...cleared, march: standingMarch(now) } : cleared)
    changeBed(resting ? bedAtOnce(now) : noBed, now)
  }
  // 跳到一場的某一刻：past 是在那之前的事件，當成早就演完；一筆都沒有就是從頭走進來
  const jumpTo = (past: readonly BattleEvent[]) => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current.clear()
    setMarks([])
    setEffects([])
    effectState.current = stageEffectsForBatch(initialEffectState, past, jobId).state
    const now = performance.now()
    setMotions(({ march }) =>
      past.length === 0
        ? freshMotions()
        : {
            ...playOnMotions(freshMotions(), past, dominantAttackKind, now - LongAgoMilliseconds),
            march: stopMarching(march, now),
          },
    )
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
  return { marks, effects, motions, bed, show, clear, jumpTo, resume }
}
