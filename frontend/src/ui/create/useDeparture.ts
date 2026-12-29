import { useEffect, useEffectEvent, useState } from "react"
import type { CharacterVo } from "../../game/character"
import { arrive, depart, speak, tapDeparture, unguard, type Departure } from "../../game/departure"
import { timeOfDay } from "../../game/timeOfDay"
import {
  DepartureArriveMilliseconds,
  DepartureDialogueMilliseconds,
  DepartureGuardMilliseconds,
  WarmLightCoverMilliseconds,
} from "../../motion/timings"
import { preloadImages } from "../stage/preloadImages"
import { townImages } from "../stage/screenImages"

type Journey = { character: CharacterVo; state: Departure }

// 建立角色之後的過場；最後一點之後暖光蓋滿才交出角色
export const useDeparture = (onEnter: (character: CharacterVo) => void) => {
  const [journey, setJourney] = useState<Journey | null>(null)
  const phase = journey?.state.phase ?? null
  const isAway = phase !== null && phase !== "walking"
  const isCut = journey?.state.isCut ?? false

  const change = (next: (state: Departure) => Departure) =>
    setJourney((current) => current && { ...current, state: next(current.state) })
  const enter = useEffectEvent(() => {
    if (journey !== null) onEnter(journey.character)
  })

  useEffect(() => {
    const after = (milliseconds: number, act: () => void) => {
      const timer = setTimeout(act, milliseconds)
      return () => clearTimeout(timer)
    }
    if (phase === "walking") {
      // 走路的這段時間先把城鎮的圖載好
      void preloadImages(townImages(timeOfDay(new Date().getHours())))
      return after(DepartureArriveMilliseconds, () => change(arrive))
    }
    if (phase === "arriving") return after(DepartureDialogueMilliseconds, () => change(speak))
    if (phase === "entering") return after(WarmLightCoverMilliseconds, () => enter())
    return undefined
  }, [phase])

  // 點一下跳到結尾時，從那一下重新算
  useEffect(() => {
    if (!isAway) return
    const timer = setTimeout(() => change(unguard), DepartureGuardMilliseconds)
    return () => clearTimeout(timer)
  }, [isAway, isCut])

  return {
    journey,
    begin: (character: CharacterVo) => setJourney({ character, state: depart }),
    tap: () => change(tapDeparture),
  }
}
