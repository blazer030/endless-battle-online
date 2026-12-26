import {
  strikePath,
  strikeStages,
  type EffectFigures,
  type EffectPoint,
} from "../../game/skillEffects"
import type { EffectCue } from "../../game/stageModel"
import { Brush } from "./brush"
import type { EffectColors } from "./colors"
import { drawMagic } from "./magic"
import { drawPhysical } from "./physical"
import { drawAura, drawSupport, type EffectLayerName } from "./support"

export { readEffectColors, type EffectColors } from "./colors"
export { supportProgress, type EffectLayerName } from "./support"

type Span = { readonly from: number; readonly to: number }

const progressIn = (span: Span | null, elapsed: number) =>
  span === null || elapsed < span.from || elapsed >= span.to
    ? null
    : (elapsed - span.from) / (span.to - span.from)

// 把原點搬到 origin，direction 是 -1 時左右鏡射，畫完還原
const drawAt = (
  context: CanvasRenderingContext2D,
  { x, y }: EffectPoint,
  direction: 1 | -1,
  draw: (brush: Brush) => void,
) => {
  context.save()
  context.translate(x, y)
  context.scale(direction, 1)
  draw(new Brush(context))
  context.restore()
}

// 一個特效在這一層、這一刻的樣子。context 的原點在舞台左緣、地面線上；sky 是舞台頂端的 y；
// elapsed 是特效開始後的毫秒
export const drawEffect = (
  context: CanvasRenderingContext2D,
  cue: EffectCue,
  {
    figures,
    sky,
    elapsed,
    layer,
    colors,
  }: {
    figures: EffectFigures
    sky: number
    elapsed: number
    layer: EffectLayerName
    colors: EffectColors
  },
) => {
  switch (cue.type) {
    case "strike": {
      if (layer === "back") return
      const { from, to, direction } = strikePath(cue, figures)
      const { travel, impact } = strikeStages(cue)
      const frame = {
        source: { x: (from.x - to.x) * direction, y: from.y },
        body: to.y,
        travel: progressIn(travel, elapsed),
        impact: progressIn(impact, elapsed),
      }
      drawAt(context, { x: to.x, y: 0 }, direction, (brush) => {
        if (cue.kind === "Physical") drawPhysical(brush, cue, frame, colors)
        else drawMagic(brush, cue, { ...frame, sky, elapsed }, colors)
      })
      return
    }
    case "support": {
      const figure = figures[cue.on]
      drawAt(context, { x: figure.x, y: figure.feet }, cue.source === "monster" ? -1 : 1, (brush) =>
        drawSupport(brush, cue, figure, elapsed, layer, colors),
      )
      return
    }
    case "aura": {
      if (layer === "front") return
      const figure = figures[cue.on]
      drawAt(context, { x: figure.x, y: figure.feet }, 1, (brush) =>
        drawAura(brush, cue, figure, elapsed, colors),
      )
      return
    }
    // 壓暗是背景上的一層，不在畫布裡
    case "dim":
      return
  }
}
