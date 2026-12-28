import { useEffect, useMemo, useRef, useState } from "react"
import type { BattleEvent } from "../../game/battleEvents"
import type { SimulationRow } from "../../game/simulationLog"
import { applyToStage, initialStageState, type StageState } from "../../game/stageModel"
import { SimulationActionMilliseconds, SimulationLastHitMilliseconds } from "../../motion/timings"

type StageMarksPlayer = {
  show: (events: readonly BattleEvent[], options: { staysAfter: boolean }) => void
  jumpTo: (past: readonly BattleEvent[]) => void
}

// 第 first 到第 last 個事件，同一個時間的一起播；after 是離這個動作開始多久。回合事件跟著動作的第一批
const batchesOf = (events: readonly BattleEvent[], first: number, last: number) => {
  const played = events.slice(first, last + 1)
  const startsAt = played.find(({ type }) => type !== "round")?.atSeconds ?? 0
  const batches = new Map<number, number[]>()
  played.forEach(({ atSeconds }, offset) => {
    const after = Math.max(0, atSeconds - startsAt)
    batches.set(after, [...(batches.get(after) ?? []), first + offset])
  })
  return [...batches].map(([after, indexes]) => ({ after: after * 1000, indexes }))
}

// 每個事件之後的舞台
const stagesAfter = (events: readonly BattleEvent[]) => {
  let stage = initialStageState
  return events.map((event) => (stage = applyToStage(stage, event)))
}

// 一個動作接一個動作播，插在連打中間的別列（反射）跟著連打一起播、不再另外播一次：current 是正在播（或停在）的那一個，stage 跟著它的每一批事件走
export const useSimulationPlayback = (
  events: readonly BattleEvent[],
  rows: readonly SimulationRow[],
  marks: StageMarksPlayer,
) => {
  const stages = useMemo(() => stagesAfter(events), [events])
  // 每播一次就是新的一份，同一個動作重播也重新計時
  const [position, setPosition] = useState({ index: 0, milliseconds: SimulationActionMilliseconds })
  const [playing, setPlaying] = useState(true)
  const [stage, setStage] = useState<StageState>(initialStageState)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const last = rows.length - 1
  const current = position.index
  // 下一個還沒播過的動作；沒有時 -1
  const following = rows.findIndex(
    ({ lastEvent }, index) => index > current && lastEvent > rows[current].lastEvent,
  )

  const stopTimers = () => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current = []
  }

  // 接著前一個動作播時不收掉前面還在飄的數字
  const playRow = (index: number, continues: boolean) => {
    stopTimers()
    const first = continues ? rows[current].lastEvent + 1 : rows[index].events[0]
    if (!continues) marks.jumpTo(events.slice(0, first))
    const batches = batchesOf(events, first, rows[index].lastEvent)
    const lastAfter = Math.max(...batches.map(({ after }) => after))
    setPosition({
      index,
      milliseconds: Math.max(
        SimulationActionMilliseconds,
        lastAfter + SimulationLastHitMilliseconds,
      ),
    })
    for (const { after, indexes } of batches) {
      const run = () => {
        setStage(stages[Math.max(...indexes)])
        marks.show(
          indexes.map((event) => events[event]),
          { staysAfter: true },
        )
      }
      if (after === 0) run()
      else timers.current.push(setTimeout(run, after))
    }
  }

  const latestPlay = useRef(playRow)
  useEffect(() => {
    latestPlay.current = playRow
  })
  useEffect(() => {
    latestPlay.current(0, false)
    return stopTimers
  }, [])
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      if (following < 0) setPlaying(false)
      else latestPlay.current(following, true)
    }, position.milliseconds)
    return () => clearTimeout(timer)
  }, [playing, position, following])

  // 跳到那個動作、播一次就停
  const goTo = (index: number) => {
    setPlaying(false)
    playRow(Math.min(last, Math.max(0, index)), false)
  }
  const togglePlaying = () => {
    if (playing) {
      setPlaying(false)
      return
    }
    playRow(Math.max(0, following), following >= 0)
    setPlaying(true)
  }
  return {
    current,
    playing,
    stage,
    // 這個動作結束後的舞台：冷卻一律照它
    settled: stages[rows[current].lastEvent],
    goTo,
    togglePlaying,
  }
}
