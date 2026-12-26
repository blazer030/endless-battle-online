import { useRef } from "react"
import type { StageTarget } from "../../game/battleEvents"
import { dimStrength, shakeOffset } from "../../game/skillEffects"
import { supportProgress } from "../../render/skillEffects"
import type { PlayingEffect } from "./EffectLayer"
import { useEachFrame } from "./useEachFrame"

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

// 特效裡不畫在畫布上的部分：背景壓暗（dim）、重擊打中時整個舞台震一下（stage）、身影變淡（veilOn）
export const useEffectMotion = (effects: readonly PlayingEffect[]) => {
  const stage = useRef<HTMLDivElement>(null)
  const dim = useRef<HTMLDivElement>(null)
  useEachFrame((now) => {
    if (stage.current === null || dim.current === null) return
    let [darkness, shake] = [0, 0]
    for (const { cue, startedAt } of effects) {
      if (cue.type === "dim") darkness = Math.max(darkness, dimStrength(cue, now - startedAt))
      if (cue.type === "strike") shake += shakeOffset(cue, now - startedAt)
    }
    dim.current.style.opacity = String(darkness)
    // 用 top 移動，不用 transform，免得疊放順序變掉
    stage.current.style.top = shake === 0 || prefersReducedMotion() ? "" : `${shake}px`
  })
  const veilOn = (place: StageTarget) => (now: number) => {
    const veil = effects.findLast(
      ({ cue }) => cue.type === "support" && cue.look.kind === "veil" && cue.on === place,
    )
    return veil === undefined ? null : supportProgress(now - veil.startedAt)
  }
  return { stage, dim, veilOn }
}
