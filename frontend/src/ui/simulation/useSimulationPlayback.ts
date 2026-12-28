import { useEffect, useMemo, useRef, useState } from "react"
import type { BattleEvent } from "../../game/battleEvents"
import type { SimulationRow } from "../../game/simulationLog"
import { applyToStage, initialStageState, type StageState } from "../../game/stageModel"
import { SimulationActionMilliseconds } from "../../motion/timings"

type StageMarksPlayer = {
  show: (events: readonly BattleEvent[], options: { staysAfter: boolean }) => void
  jumpTo: (past: readonly BattleEvent[]) => void
}

// 同一個時間的事件一起播；after 是離這個動作開始多久。回合事件跟著動作的第一批
const batchesOf = (events: readonly BattleEvent[], row: SimulationRow) => {
  const own = row.events.filter((index) => events[index].type !== "round")
  const startsAt = events[own[0]].atSeconds
  const batches = new Map<number, number[]>()
  for (const index of row.events) {
    const after = Math.max(0, events[index].atSeconds - startsAt)
    batches.set(after, [...(batches.get(after) ?? []), index])
  }
  return [...batches].map(([after, indexes]) => ({ after: after * 1000, indexes }))
}

// 每個事件之後的舞台
const stagesAfter = (events: readonly BattleEvent[]) => {
  let stage = initialStageState
  return events.map((event) => (stage = applyToStage(stage, event)))
}

// 一個動作接一個動作播：current 是正在播（或停在）的那一個，stage 跟著它的每一批事件走
export const useSimulationPlayback = (
  events: readonly BattleEvent[],
  rows: readonly SimulationRow[],
  marks: StageMarksPlayer,
) => {
  const stages = useMemo(() => stagesAfter(events), [events])
  // 每播一次就是新的一份，同一個動作重播也重新計時
  const [position, setPosition] = useState({ index: 0 })
  const [playing, setPlaying] = useState(true)
  const [stage, setStage] = useState<StageState>(initialStageState)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const last = rows.length - 1
  const current = position.index

  const stopTimers = () => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current = []
  }

  // 接著前一個動作播時不收掉前面還在飄的數字
  const playRow = (index: number, continues: boolean) => {
    stopTimers()
    const before = index === 0 ? -1 : rows[index - 1].lastEvent
    if (!continues) marks.jumpTo(events.slice(0, before + 1))
    setPosition({ index })
    for (const { after, indexes } of batchesOf(events, rows[index])) {
      const run = () => {
        setStage(stages[Math.max(before, ...indexes)])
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
      if (position.index >= last) setPlaying(false)
      else latestPlay.current(position.index + 1, true)
    }, SimulationActionMilliseconds)
    return () => clearTimeout(timer)
  }, [playing, position, last])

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
    const isAtEnd = current === last
    playRow(isAtEnd ? 0 : current + 1, !isAtEnd)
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
