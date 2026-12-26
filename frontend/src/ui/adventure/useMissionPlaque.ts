import { useEffect, useRef, useState } from "react"
import type { BattleEvent } from "../../game/battleEvents"
import type { ActiveMission } from "../../game/missions"
import {
  emptyPlaque,
  nextExpiry,
  plaqueRows,
  playTogether,
  replaceMissions,
  type MissionPlaque,
} from "../../game/missionPlaque"
import {
  PlaqueAdvanceDelayMilliseconds,
  PlaqueFlashMilliseconds,
  PlaquePlusFadeInMilliseconds,
  PlaquePlusFadeOutMilliseconds,
  PlaquePlusHoldMilliseconds,
} from "../../motion/timings"
import type { PlaqueFlash } from "./MissionPlaque"

const BounceShownMilliseconds =
  PlaqueAdvanceDelayMilliseconds +
  PlaquePlusFadeInMilliseconds +
  PlaquePlusHoldMilliseconds +
  PlaquePlusFadeOutMilliseconds
const FlashShownMilliseconds = PlaqueAdvanceDelayMilliseconds + PlaqueFlashMilliseconds

// 任務掛牌的現況與正在播的彈跳、金框：播完自己收掉；每日任務到期就從牌上拿掉
export const useMissionPlaque = () => {
  const [plaque, setPlaque] = useState<MissionPlaque>(emptyPlaque)
  // 同一次繪製前可能改好幾次，要接著上一步算
  const latest = useRef(emptyPlaque)
  const [now, setNow] = useState(() => new Date())
  const [bounce, setBounce] = useState<number | null>(null)
  const [flash, setFlash] = useState<PlaqueFlash | null>(null)

  useEffect(() => {
    if (bounce === null) return
    const timer = setTimeout(() => setBounce(null), BounceShownMilliseconds)
    return () => clearTimeout(timer)
  }, [bounce])
  useEffect(() => {
    if (flash === null) return
    const timer = setTimeout(() => setFlash(null), FlashShownMilliseconds)
    return () => clearTimeout(timer)
  }, [flash])
  useEffect(() => {
    const expiry = nextExpiry(plaque, now)
    if (expiry === null) return
    const timer = setTimeout(() => setNow(new Date()), Math.max(0, expiry.getTime() - Date.now()))
    return () => clearTimeout(timer)
  }, [plaque, now])

  const change = (next: MissionPlaque, at: Date) => {
    const previous = latest.current
    if (next === previous) return
    latest.current = next
    setPlaque(next)
    setNow(at)
    if (next.advances !== previous.advances) setBounce(next.advances)
    if (next.flashes !== previous.flashes)
      setFlash({ serial: next.flashes, missionIds: next.flashed })
  }
  // settled 是播完這些就要換上的現況，還沒輪到是 null
  const play = (events: readonly BattleEvent[], settled: readonly ActiveMission[] | null) => {
    const at = new Date()
    const progress = events.filter((event) => event.type === "mission")
    change(playTogether(latest.current, progress, settled, at), at)
  }
  const replace = (missions: readonly ActiveMission[]) => {
    const at = new Date()
    change(replaceMissions(latest.current, missions, at), at)
  }
  return { rows: plaqueRows(plaque, now), bounce, flash, play, replace }
}
