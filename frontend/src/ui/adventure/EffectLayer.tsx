import { useLayoutEffect, useRef } from "react"
import { adventureLayout } from "../../game/adventureScreen"
import { StageWidth } from "../../game/battleSprites"
import type { EffectFigures } from "../../game/skillEffects"
import type { EffectCue } from "../../game/stageModel"
import {
  drawEffect,
  drawsOn,
  readEffectColors,
  type EffectColors,
  type EffectLayerName,
} from "../../render/skillEffects"
import { useStage } from "../stage/stageContext"
import { useEachFrame } from "./useEachFrame"

// startedAt 是 performance.now()
export type PlayingEffect = {
  readonly id: number
  readonly cue: EffectCue
  readonly startedAt: number
}

// 後備解析度最多幾倍，免得大螢幕的畫布太大
const MaximumResolution = 2
const StackedResolution = 1.5
const NativeResolution = 1

type Props = {
  layer: EffectLayerName
  effects: readonly PlayingEffect[]
  figures: EffectFigures
}

// 戰鬥特效的一層：前層在戰鬥圖上，後層在戰鬥圖後。每一幀清掉重畫；沒有特效在播時整層收起
export const EffectLayer = ({ layer, effects, figures }: Props) => {
  const stage = useStage()
  const { stageHeight: height, groundLine } = adventureLayout(stage.height)
  const canvas = useRef<HTMLCanvasElement>(null)
  const colors = useRef<EffectColors | null>(null)
  const playing = effects.length > 0
  const visible = effects.filter(({ cue }) => drawsOn(cue, layer))
  const active = visible.length > 0
  // 輔助技常同時佔用前後兩張畫布。三道以上重疊時，繁忙的圖層只畫到舞台原尺寸。
  // 光環不計為另一道輔助技，單招與連擊仍各自沿用原本的解析度。
  const crowded = visible.length >= 3
  const denseSupport = crowded && effects.filter(({ cue }) => cue.type === "support").length >= 3
  // 空的後層或只有腳下柔光時，原尺寸就夠了。加入護盾、治療或其他細節時再回到高解析度。
  const groundOnly =
    layer === "back" &&
    visible.every(({ cue }) => cue.type === "aura" && cue.subtle && !cue.invocation)
  // 巨掌同時跨前後層，三擊共用相同解析度，避免連擊時反覆重設兩張畫布。
  const grasp = visible.some(
    ({ cue }) =>
      (cue.type === "strike" && cue.kind === "Physical" && cue.trail === "grasp") ||
      (cue.type === "aura" && cue.invocation === "eclipse"),
  )
  const limit =
    denseSupport || groundOnly || (grasp && layer === "back")
      ? NativeResolution
      : crowded || grasp
        ? StackedResolution
        : MaximumResolution
  const resolution = Math.min(limit, window.devicePixelRatio * stage.scale)
  // 另一層還在播時，空下來的這層只清一次，隨即停止排幀。
  useLayoutEffect(() => {
    const surface = canvas.current
    if (!active || !surface) return
    return () => {
      const context = surface.getContext("2d")
      context?.resetTransform()
      context?.clearRect(0, 0, surface.width, surface.height)
    }
  }, [active])
  useEachFrame((now) => {
    const context = canvas.current?.getContext("2d")
    if (canvas.current === null || !context) return
    colors.current ??= readEffectColors(canvas.current)
    context.setTransform(resolution, 0, 0, resolution, 0, 0)
    context.clearRect(0, 0, StageWidth, height)
    context.translate(0, groundLine)
    for (const { cue, startedAt } of visible) {
      drawEffect(context, cue, {
        figures,
        sky: 0 - groundLine,
        elapsed: now - startedAt,
        layer,
        colors: colors.current,
      })
    }
  }, active)
  return (
    <canvas
      ref={canvas}
      className={`adventure-effects adventure-effects--${layer}`}
      aria-hidden="true"
      hidden={!playing}
      width={Math.round(StageWidth * resolution)}
      height={Math.round(height * resolution)}
      style={{ width: StageWidth, height }}
    />
  )
}
