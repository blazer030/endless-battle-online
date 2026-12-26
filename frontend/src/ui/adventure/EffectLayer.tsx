import { useRef } from "react"
import { adventureLayout } from "../../game/adventureScreen"
import { StageWidth } from "../../game/battleSprites"
import type { EffectFigures } from "../../game/skillEffects"
import type { EffectCue } from "../../game/stageModel"
import {
  drawEffect,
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
const MaximumResolution = 3

type Props = {
  layer: EffectLayerName
  effects: readonly PlayingEffect[]
  figures: EffectFigures
}

// 戰鬥特效的一層：前層在戰鬥圖上，後層在戰鬥圖後。每一幀清掉重畫；沒有特效在播時整層收起
export const EffectLayer = ({ layer, effects, figures }: Props) => {
  const stage = useStage()
  const { stageHeight: height, groundLine } = adventureLayout(stage.height)
  const resolution = Math.min(MaximumResolution, window.devicePixelRatio * stage.scale)
  const canvas = useRef<HTMLCanvasElement>(null)
  const colors = useRef<EffectColors | null>(null)
  const playing = effects.length > 0
  useEachFrame((now) => {
    const context = canvas.current?.getContext("2d")
    if (canvas.current === null || !context) return
    colors.current ??= readEffectColors(canvas.current)
    context.setTransform(resolution, 0, 0, resolution, 0, 0)
    context.clearRect(0, 0, StageWidth, height)
    context.translate(0, groundLine)
    for (const { cue, startedAt } of effects) {
      drawEffect(context, cue, {
        figures,
        sky: 0 - groundLine,
        elapsed: now - startedAt,
        layer,
        colors: colors.current,
      })
    }
  }, playing)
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
