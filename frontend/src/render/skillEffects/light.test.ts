import { afterEach, beforeEach, expect, test, vi } from "vitest"
import {
  FallbackMagicLook,
  FallbackPhysicalLook,
  type MagicLook,
  type Radiance,
  type SupportMotion,
  type Trail,
} from "../../game/skillEffectTable"
import type { StrikeEffect } from "../../game/skillEffects"
import { EffectSupportMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import { supportMotions } from "./boons"
import { Brush } from "./brush"
import { drawEffect, drawsOn, readEffectColors } from "./index"
import { sparks } from "./light"
import { mist } from "./atmosphere"
import { crescent } from "./motifs"
import { lion } from "./lion"
import { fireBreath } from "./fire"

const figure = {
  x: 0,
  feet: 0,
  body: -40,
  casting: { x: 20, y: -64 },
  breath: { x: 20, y: -64 },
  tall: 80,
  wide: 35,
}
const figures = { hero: figure, pet: figure, monster: { ...figure, x: 200 } }
const punch: StrikeEffect = {
  type: "strike",
  source: "hero",
  target: "monster",
  strike: 0,
  hit: true,
  kind: "Physical",
  trail: "fist",
  look: { ...FallbackPhysicalLook, trails: ["fist"], impact: "spark" },
}

const canvas = () => ({
  createLinearGradient: () => ({ addColorStop: vi.fn() }),
  getImageData: () => ({ data: new Uint8ClampedArray(256 * 4).fill(255) }),
  createImageData: (width: number, height: number) => ({
    width,
    height,
    data: new Uint8ClampedArray(width * height * 4),
  }),
  putImageData: vi.fn(),
  createRadialGradient: () => ({ addColorStop: vi.fn() }),
  save: vi.fn(),
  restore: vi.fn(),
  translate: vi.fn(),
  rotate: vi.fn(),
  scale: vi.fn(),
  beginPath: vi.fn(),
  closePath: vi.fn(),
  clip: vi.fn(),
  fillRect: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
  ellipse: vi.fn(),
  arc: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  quadraticCurveTo: vi.fn(),
  drawImage: vi.fn(),
})

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => canvas() as unknown as CanvasRenderingContext2D,
  )
})
afterEach(() => {
  vi.restoreAllMocks()
})

const sample = (cue: StrikeEffect, elapsed: number, layer: "front" | "back" = "front") => {
  const ctx = canvas()
  drawEffect(ctx as unknown as CanvasRenderingContext2D, cue, {
    figures,
    sky: -294,
    elapsed,
    layer,
    colors: readEffectColors(document.body),
  })
  return ctx
}

test("punch trails reach the target at contact, and only successful hits emit a shock ring", () => {
  const at = StrikeImpactDelayMilliseconds
  expect(sample(punch, 0).drawImage).not.toHaveBeenCalled()
  const windup = sample(punch, at - 40)
  const contact = sample(punch, at)
  expect(windup.quadraticCurveTo).toHaveBeenCalled()
  expect(windup.ellipse).not.toHaveBeenCalled()
  expect(contact.ellipse).toHaveBeenCalled()
  expect(sample({ ...punch, hit: false }, at).ellipse).not.toHaveBeenCalled()
  expect(sample({ ...punch, strike: 1 }, at).ellipse.mock.calls).not.toEqual(
    contact.ellipse.mock.calls,
  )
})

test("a missed projectile has no residual light at contact or on late frames", () => {
  const shot: StrikeEffect = {
    type: "strike",
    source: "hero",
    target: "monster",
    strike: 0,
    hit: false,
    kind: "Magic",
    look: FallbackMagicLook,
  }
  const at = StrikeImpactDelayMilliseconds
  expect(sample(shot, at - 1).drawImage).toHaveBeenCalled()
  expect(sample(shot, at).drawImage).not.toHaveBeenCalled()
  expect(sample(shot, at + 1).drawImage).not.toHaveBeenCalled()
  expect(sample({ ...shot, hit: true }, at + 1).drawImage).toHaveBeenCalled()
})

const holy = (radiance: Radiance, strike = 0): StrikeEffect => ({
  type: "strike",
  kind: "Magic",
  source: radiance === "plumes" ? "monster" : "hero",
  target: radiance === "plumes" ? "hero" : "monster",
  strike,
  hit: true,
  look: { ...FallbackMagicLook, element: "holy", radiance },
})

test("holy attacks have distinct impacts and no residual light on a miss", () => {
  const impacts = new Set<string>()
  const at = StrikeImpactDelayMilliseconds
  for (const style of ["prayer", "chord", "sanctuary", "plumes"] as const) {
    const cue = holy(style)
    const contact = sample(cue, at + 85)
    const sunDisk = contact.ellipse.mock.calls.some(([, y]) => y < -150)
    expect(sunDisk).toBe(style === "sanctuary")
    expect(contact.drawImage).toHaveBeenCalled()
    impacts.add(JSON.stringify([contact.translate.mock.calls, contact.moveTo.mock.calls]))
    expect(sample({ ...cue, hit: false }, at).drawImage).not.toHaveBeenCalled()
  }
  expect(impacts.size).toBe(4)
})

test("feathers approach from alternating sides and converge on the third strike", () => {
  const incoming = (strike: number) => {
    const ctx = sample(holy("plumes", strike), StrikeImpactDelayMilliseconds * 0.5)
    return ctx.translate.mock.calls.slice(1).map(([x]) => Math.sign(x))
  }
  expect(new Set(incoming(0))).toEqual(new Set([-1]))
  expect(new Set(incoming(1))).toEqual(new Set([1]))
  expect(new Set(incoming(2))).toEqual(new Set([-1, 1]))
})

test("spark trajectories depend on elapsed time, with constant stroke count as more sparks fly", () => {
  const draw = (age: number, count: number) => {
    const ctx = canvas()
    const brush = new Brush(ctx as unknown as CanvasRenderingContext2D)
    sparks(
      brush,
      readEffectColors(document.body).element("fire"),
      [0, -36],
      age,
      1,
      11,
      -1,
      2,
      count,
    )
    return ctx
  }
  const first = draw(0.23, 8)
  const many = draw(0.23, 23)
  expect(first.lineTo).toHaveBeenCalledTimes(8)
  expect(many.lineTo).toHaveBeenCalledTimes(23)
  expect(first.stroke).toHaveBeenCalledTimes(2)
  expect(many.stroke).toHaveBeenCalledTimes(2)
  expect(draw(0.31, 8).lineTo.mock.calls).not.toEqual(first.lineTo.mock.calls)
  expect(draw(0.23, 8).lineTo.mock.calls).toEqual(first.lineTo.mock.calls)
  expect(draw(1, 8).stroke).not.toHaveBeenCalled()
})

test("the jet advects heat, reuses the surface and only flares up on a hit", () => {
  const ctx = canvas()
  const brush = new Brush(ctx as unknown as CanvasRenderingContext2D)
  const colors = readEffectColors(document.body)
  const frames: Uint8ClampedArray[] = []
  const fireCanvas = canvas()
  fireCanvas.putImageData.mockImplementation((image: ImageData) => {
    frames.push(image.data.slice())
  })
  vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValueOnce(
    fireCanvas as unknown as CanvasRenderingContext2D,
  )
  const draw = (progress: number, since: number, hit: boolean) =>
    fireBreath(brush, colors, [-170, -44], [2, -46], 1, progress, since, hit, 1)
  draw(0.3, -0.6, true)
  draw(0.9, -0.1, true)
  draw(0.9, -0.1, false)
  draw(1.4, 0.35, false)
  draw(1.4, 0.35, true)
  draw(2.2, 1, true)
  expect(frames).toHaveLength(5)
  expect(new Set(fireCanvas.putImageData.mock.calls.map(([image]) => image)).size).toBe(1)
  const lit = frames.map((frame) =>
    frame.reduce((total, v, i) => (i % 4 === 3 ? total + v : total), 0),
  )
  expect(lit[1]).toBeGreaterThan(lit[0])
  expect(lit[2]).toBe(lit[1])
  expect(lit[4]).toBeGreaterThan(lit[3])
})

test("lightning follows the same leader on replay and a miss never draws the return stroke", () => {
  const cue: StrikeEffect = {
    type: "strike",
    source: "monster",
    target: "hero",
    strike: 0,
    hit: true,
    kind: "Magic",
    look: { ...FallbackMagicLook, delivery: "fall", element: "thunder", shape: "bolt" },
  }
  const at = StrikeImpactDelayMilliseconds
  const leader = sample(cue, at - 16)
  expect(leader.lineTo.mock.calls).toEqual(sample(cue, at - 16).lineTo.mock.calls)
  expect(leader.lineTo.mock.calls.length).toBeGreaterThan(
    sample(cue, at - 80).lineTo.mock.calls.length,
  )
  expect(sample(cue, at).stroke).toHaveBeenCalled()
  expect(sample({ ...cue, hit: false }, at).stroke).not.toHaveBeenCalled()
})

test("drifting mist reuses its noise mask between frames and keeps each palette separate", () => {
  const context = canvas()
  const brush = new Brush(context as unknown as CanvasRenderingContext2D)
  const colors = readEffectColors(document.body)
  mist(brush, colors.element("smoke"), 1, -40, 80, 50, 0.7, 1)
  mist(brush, colors.element("smoke"), 20, -65, 115, 84, 0.5, 2)
  mist(brush, colors.element("poison"), 20, -65, 115, 84, 0.5, 2)
  mist(brush, colors.element("ice"), 20, -65, 115, 84, 0, 2)
  const [first, drift, changed] = context.drawImage.mock.calls
  expect(context.drawImage).toHaveBeenCalledTimes(3)
  expect(first[0]).toBe(drift[0])
  expect(first[0]).not.toBe(changed[0])
  expect(first.slice(1)).not.toEqual(drift.slice(1))
})

test("every physical trail and impact leaves moving light, with no late impact on misses", () => {
  const at = StrikeImpactDelayMilliseconds
  const trails = [
    "slash",
    "chop",
    "sweep",
    "thrust",
    "fist",
    "bite",
    "claw",
    "shot",
    "ram",
    "shield",
    "snipe",
    "cleave",
    "cross",
  ] as const
  for (const trail of trails) {
    const cue: StrikeEffect = {
      ...punch,
      trail,
      look: {
        ...FallbackPhysicalLook,
        trails: [trail],
        impact: trail === "ram" ? "heavy" : trail === "slash" ? "debris" : "spark",
      },
    }
    const start = trail === "shot" ? at - 76 : at + 20
    expect(sample(cue, start).drawImage).toHaveBeenCalled()
    expect(sample(cue, start).translate.mock.calls).not.toEqual(
      sample(cue, start + 41).translate.mock.calls,
    )
    expect(sample({ ...cue, hit: false }, at + 240).drawImage).not.toHaveBeenCalled()
  }
})

test("all support kinds animate on the target and finish without leaving a stamp", () => {
  const colors = readEffectColors(document.body)
  for (const kind of ["heal", "ward", "power", "veil", "curse"] as const) {
    const draw = (elapsed: number) => {
      const ctx = canvas()
      drawEffect(
        ctx as unknown as CanvasRenderingContext2D,
        {
          type: "support",
          on: "pet",
          source: "hero",
          look: { kind, element: "smoke", shape: "note" },
        },
        { figures, colors, sky: -280, elapsed, layer: "front" },
      )
      return ctx.drawImage.mock.calls
    }
    const start = draw(146)
    expect(start.length).toBeGreaterThan(0)
    expect(draw(146)).toEqual(start)
    expect(draw(319)).not.toEqual(start)
    expect(draw(800)).toHaveLength(0)
  }
})

test("elemental impacts evolve after contact and never appear on a missed cast", () => {
  const hitAt = StrikeImpactDelayMilliseconds
  for (const element of ["ice", "star", "fire", "dark", "poison", "arcane", "holy"] as const) {
    const cue: StrikeEffect = {
      type: "strike",
      source: "hero",
      target: "monster",
      hit: true,
      strike: 1,
      kind: "Magic",
      look: {
        ...FallbackMagicLook,
        delivery: "onTarget",
        element,
        impact: element === "ice" ? "shatter" : element === "poison" ? "erupt" : "burst",
      },
    }
    const contact = sample(cue, hitAt + 102)
    expect(contact.drawImage).toHaveBeenCalled()
    expect(contact.drawImage.mock.calls.map((call) => call.slice(1))).not.toEqual(
      sample(cue, hitAt + 173).drawImage.mock.calls.map((call) => call.slice(1)),
    )
    expect(sample({ ...cue, hit: false }, hitAt + 102).drawImage).not.toHaveBeenCalled()
  }
})

test("paired blade trails meet at contact, a miss has no burst, and normal strikes shed fewer shards", () => {
  const slash: StrikeEffect = {
    type: "strike",
    kind: "Magic",
    source: "hero",
    target: "monster",
    strike: 0,
    hit: true,
    look: {
      ...FallbackMagicLook,
      delivery: "onTarget",
      shape: "blade",
      element: "elemental",
      size: "M",
    },
  }
  const at = StrikeImpactDelayMilliseconds
  const miss = { ...slash, hit: false }
  const flight = sample(slash, at - 64)
  expect(flight.quadraticCurveTo).toHaveBeenCalled()
  expect(flight.quadraticCurveTo.mock.calls).toEqual(
    sample(miss, at - 64).quadraticCurveTo.mock.calls,
  )
  expect(sample(miss, at).drawImage).not.toHaveBeenCalled()
  const burst = sample(slash, at + 105)
  const normalCue: StrikeEffect = { ...slash, look: { ...slash.look, impact: "edge", size: "S" } }
  expect(sample(normalCue, at - 1).drawImage).not.toHaveBeenCalled()
  expect(sample({ ...normalCue, hit: false }, at + 50).drawImage).not.toHaveBeenCalled()
  const normal = sample(normalCue, at + 105)
  expect(sample(normalCue, at + 25).quadraticCurveTo.mock.calls).not.toEqual(
    normal.quadraticCurveTo.mock.calls,
  )
  expect(normal.drawImage).toHaveBeenCalled()
  expect(normal.drawImage.mock.calls.length).toBeLessThan(burst.drawImage.mock.calls.length)
})

test("a meteor grows as it falls and only fractures the ground on a hit", () => {
  const cue: StrikeEffect = {
    type: "strike",
    kind: "Magic",
    source: "hero",
    target: "monster",
    strike: 0,
    hit: true,
    look: {
      ...FallbackMagicLook,
      element: "star",
      shape: "star",
      delivery: "fall",
      impact: "meteor",
      size: "L",
    },
  }
  const at = StrikeImpactDelayMilliseconds
  const rockWidth = (elapsed: number) => {
    const images = sample(cue, elapsed).drawImage.mock.calls
    const rock = images.find(([image]) => image.width === 160)
    expect(rock).toBeDefined()
    return rock?.[3]
  }
  expect(rockWidth(at - 12)).toBeGreaterThan(rockWidth(at / 3))
  const land = sample(cue, at + 80)
  expect(land.ellipse).toHaveBeenCalled()
  expect(land.lineTo.mock.calls).toEqual(sample(cue, at + 80).lineTo.mock.calls)
  expect(sample({ ...cue, hit: false }, at).drawImage).not.toHaveBeenCalled()
  expect(sample({ ...cue, hit: false }, at + 80).ellipse).not.toHaveBeenCalled()
})

test("infusion gathers six streams on both layers and ends at the caster's weapon", () => {
  const colors = readEffectColors(document.body)
  const palette = vi.spyOn(colors, "element")
  const draw = (layer: "front" | "back", elapsed: number, x: number) => {
    const ctx = canvas()
    drawEffect(
      ctx as unknown as CanvasRenderingContext2D,
      {
        type: "support",
        on: "hero",
        source: "hero",
        look: { kind: "power", element: "elemental", shape: "blade" },
      },
      {
        figures: { ...figures, hero: { ...figure, casting: { x, y: -64 } } },
        colors,
        sky: -294,
        elapsed,
        layer,
      },
    )
    return ctx
  }
  for (const layer of ["front", "back"] as const) {
    expect(draw(layer, 160, 43).quadraticCurveTo).toHaveBeenCalled()
  }
  expect(new Set(palette.mock.calls.map(([name]) => name))).toEqual(
    new Set(["star", "fire", "ice", "life", "elemental", "poison"]),
  )
  // 六股光還在匯聚時各自有起點；注滿後，整把光刃都應跟著武器移動。
  const charged = EffectSupportMilliseconds * 0.86
  const first = draw("front", charged, 43).moveTo.mock.calls
  const shifted = draw("front", charged, 62).moveTo.mock.calls
  expect(first.length).toBeGreaterThan(0)
  expect(shifted).toHaveLength(first.length)
  first.forEach(([x, y], i) => {
    expect(shifted[i][0] - x).toBeCloseTo(19)
    expect(shifted[i][1]).toBeCloseTo(y)
  })
  expect(draw("front", 800, 43).drawImage).not.toHaveBeenCalled()
})

test("the shield closes the gap before contact and the sight converges on the target", () => {
  const at = StrikeImpactDelayMilliseconds
  const bash: StrikeEffect = {
    ...punch,
    trail: "shield",
    look: { ...punch.look, trails: ["shield"], impact: "heavy" },
  }
  const aim: StrikeEffect = { ...punch, trail: "snipe", look: { ...punch.look, trails: ["snipe"] } }
  const raised = sample(bash, at * 0.4)
  const landed = sample(bash, at)
  const firstX = (ctx: ReturnType<typeof canvas>) => ctx.translate.mock.calls[1][0]
  expect(firstX(raised)).toBeLessThan(firstX(landed))
  expect(landed.ellipse).toHaveBeenCalled()
  expect(sample({ ...bash, hit: false }, at).ellipse).not.toHaveBeenCalled()
  const zoom = sample(aim, at * 0.17).ellipse.mock.calls[0]
  const lock = sample(aim, at * 0.81).ellipse.mock.calls[0]
  expect(zoom[2]).toBeGreaterThan(lock[2])
  expect(lock[0]).toBe(0)
  const hit = sample(aim, at + 52)
  const miss = sample({ ...aim, hit: false }, at + 52)
  expect(hit.lineTo.mock.calls.length).toBeGreaterThan(miss.lineTo.mock.calls.length)
})

test.each(["frost", "devour"] as const)(
  "%s runs between the caster's breath point and the target",
  (motion) => {
    const at = (x: number) => {
      const ctx = canvas()
      drawEffect(
        ctx as unknown as CanvasRenderingContext2D,
        {
          type: "support",
          on: "hero",
          source: "monster",
          look: { kind: "curse", motion, element: "ice", shape: "flake" },
        },
        {
          figures: { ...figures, monster: { ...figures.monster, breath: { x, y: -76 } } },
          colors: readEffectColors(document.body),
          sky: -294,
          elapsed: 0.28 * EffectSupportMilliseconds,
          layer: "front",
        },
      )
      return ctx.translate.mock.calls
    }
    expect(at(168)).not.toEqual(at(122))
  },
)

test("frost travels from the breath point towards the target and leaves the ice at their feet", () => {
  const colors = readEffectColors(document.body)
  const paint = (progress: number, breathX: number, layer: "front" | "back" = "front") => {
    const ctx = canvas()
    const monster = {
      ...figures.monster,
      breath: { x: breathX, y: -76 },
    }
    drawEffect(
      ctx as unknown as CanvasRenderingContext2D,
      {
        type: "support",
        on: "hero",
        source: "monster",
        look: { kind: "curse", motion: "frost", element: "ice", shape: "flake" },
      },
      {
        figures: { ...figures, monster },
        colors,
        sky: -294,
        elapsed: progress * EffectSupportMilliseconds,
        layer,
      },
    )
    return ctx
  }
  const plume = paint(0.28, 168)
  expect(plume.scale).toHaveBeenCalledWith(-1, 1)
  // 從右往左吹，鏡射前的霧團位於負 x。
  const path = plume.translate.mock.calls
  expect(path.some(([x]) => x < -110)).toBe(true)
  expect(path).not.toEqual(paint(0.28, 122).translate.mock.calls)
  const ice = paint(0.88, 168)
  expect(ice.drawImage).toHaveBeenCalled()
  expect(ice.translate.mock.calls).toEqual(paint(0.88, 122).translate.mock.calls)
  expect(paint(0.28, 168, "back").drawImage).not.toHaveBeenCalled()
  expect(paint(1, 168).drawImage).not.toHaveBeenCalled()
})

test("support motions with one palette use distinct geometry and end on time", () => {
  const colors = readEffectColors(document.body)
  const motions = Object.keys(supportMotions) as SupportMotion[]
  const paths = new Set<string>()
  for (const motion of motions) {
    const draw = (elapsed: number) => {
      const ctx = canvas()
      for (const layer of ["front", "back"] as const) {
        drawEffect(
          ctx as unknown as CanvasRenderingContext2D,
          {
            type: "support",
            source: "monster",
            on: "monster",
            look: { kind: "power", motion, element: "star", shape: "orb" },
          },
          { figures, colors, sky: -294, elapsed, layer },
        )
      }
      return ctx
    }
    const ctx = draw(EffectSupportMilliseconds * 0.41)
    expect(ctx.scale).toHaveBeenCalledWith(-1, 1)
    expect(ctx.drawImage.mock.calls.length, motion).toBeGreaterThan(0)
    const shape = [ctx.moveTo, ctx.lineTo, ctx.quadraticCurveTo, ctx.ellipse, ctx.translate].map(
      (fn) => fn.mock.calls,
    )
    expect(shape.flat(2).every(Number.isFinite), motion).toBe(true)
    paths.add(JSON.stringify(shape))
    expect(draw(EffectSupportMilliseconds).drawImage, motion).not.toHaveBeenCalled()
  }
  expect(paths.size).toBe(motions.length)
})

test("the lion reuses its face while the jaw opens and its mane moves", () => {
  const colors = readEffectColors(document.body)
  const draw = (jaw: number, t: number) => {
    const ctx = canvas()
    lion(new Brush(ctx as unknown as CanvasRenderingContext2D), colors, colors.element("fury"), {
      at: (x, y) => [x, y],
      scale: 1,
      alpha: 1,
      jaw,
      t,
    })
    const face = ctx.drawImage.mock.calls.find(([, , , width, height]) => width === height)
    return {
      face,
      curves: ctx.quadraticCurveTo.mock.calls,
      lowest: Math.max(...ctx.lineTo.mock.calls.map(([, y]) => y)),
    }
  }
  const closed = draw(0, 0.15)
  const open = draw(1, 0.48)
  expect(open.face).toBeDefined()
  expect(open.face?.[0]).toBe(closed.face?.[0])
  expect(open.lowest).toBeGreaterThan(closed.lowest)
  expect(draw(1, 0.67).curves).not.toEqual(open.curves)
})

test("the moon is cached and its two circular edges meet at both horns", () => {
  const ctx = canvas()
  vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValueOnce(
    ctx as unknown as CanvasRenderingContext2D,
  )
  const c = readEffectColors(document.body).element("star")
  const moon = crescent(c)
  expect(crescent(c)).toBe(moon)
  expect(ctx.arc).toHaveBeenCalledTimes(2)
  const [outside, inside] = ctx.arc.mock.calls
  const point = ([x, y, r, start, end]: number[], first: boolean) => {
    const angle = first ? start : end
    return [x + r * Math.cos(angle), y + r * Math.sin(angle)]
  }
  for (const first of [true, false]) {
    const [x, y] = point(outside, first)
    const [ix, iy] = point(inside, !first)
    expect(ix).toBeCloseTo(x)
    expect(iy).toBeCloseTo(y)
  }
  expect(inside[5]).toBe(true)
})

test("a grip wraps around the target, with a rupture only on the last successful crush", () => {
  const first: StrikeEffect = {
    ...punch,
    source: "monster",
    target: "hero",
    trail: "grasp",
    look: { ...punch.look, trails: ["grasp"], impact: "heavy", color: "dark" },
  }
  const last = { ...first, strike: 2 }
  const at = StrikeImpactDelayMilliseconds
  expect(drawsOn(first, "back")).toBe(true)
  expect(drawsOn(first, "front")).toBe(true)
  const palm = sample(first, at - 85, "back")
  const fingers = sample(first, at - 85)
  expect(palm.drawImage).toHaveBeenCalled()
  expect(fingers.drawImage).toHaveBeenCalled()
  expect(palm.translate.mock.calls).not.toEqual(fingers.translate.mock.calls)
  expect(fingers.rotate.mock.calls).not.toEqual(sample(first, at).rotate.mock.calls)
  const after = at + 109
  const shattered = sample(last, after)
  expect(shattered.lineTo.mock.calls.length).toBeGreaterThan(
    sample(first, after).lineTo.mock.calls.length,
  )
  expect(sample({ ...last, hit: false }, after).lineTo).not.toHaveBeenCalled()
  for (const layer of ["front", "back"] as const) {
    expect(sample(last, at + 350, layer).drawImage).not.toHaveBeenCalled()
  }
})

test("rare spells move before contact, only hits release the shards or sparks", () => {
  const at = StrikeImpactDelayMilliseconds
  const forms = new Set<string>()
  for (const impact of ["starfall", "pulse", "inferno", "riddle"] as const) {
    const cue: StrikeEffect = {
      type: "strike",
      kind: "Magic",
      strike: 2,
      hit: true,
      source: "monster",
      target: "hero",
      look: { ...FallbackMagicLook, impact },
    }
    const windup = sample(cue, at - 45)
    expect(windup.drawImage, impact).toHaveBeenCalled()
    forms.add(JSON.stringify([windup.moveTo.mock.calls, windup.ellipse.mock.calls]))
    const hit = sample(cue, at + 91)
    expect(hit.drawImage, impact).toHaveBeenCalled()
    expect(hit.moveTo.mock.calls).not.toEqual(windup.moveTo.mock.calls)
    const miss = sample({ ...cue, hit: false }, at + 91)
    expect(miss.drawImage).not.toHaveBeenCalled()
    expect(miss.stroke).not.toHaveBeenCalled()
  }
  expect(forms.size).toBe(4)
})

test("monster weapons wind up before the hit, and misses leave no impact", () => {
  const at = StrikeImpactDelayMilliseconds
  const silhouettes = new Set<string>()
  for (const trail of [
    "spear",
    "stinger",
    "skitter",
    "silence",
    "shadow",
    "scimitar",
    "tail",
    "gauntlet",
    "finalHour",
    "vampire",
  ] as const) {
    const cue: StrikeEffect = {
      ...punch,
      source: "monster",
      target: "hero",
      trail,
      look: {
        ...punch.look,
        trails: [trail],
        impact: trail === "tail" || trail === "gauntlet" ? "heavy" : "spark",
      },
    }
    const raised = sample(cue, at - 26)
    expect(raised.scale).toHaveBeenCalledWith(-1, 1)
    expect(raised.moveTo).toHaveBeenCalled()
    const landed = sample(cue, at + 33)
    expect(raised.moveTo.mock.calls).not.toEqual(landed.moveTo.mock.calls)
    silhouettes.add(JSON.stringify(landed.moveTo.mock.calls))
    const late = sample({ ...cue, hit: false }, at + 210)
    expect(late.stroke).not.toHaveBeenCalled()
    expect(late.drawImage).not.toHaveBeenCalled()
  }
  expect(silhouettes.size).toBe(10)
})

test("the two balls rotate about the chain and move together towards the target", () => {
  const cue: StrikeEffect = {
    ...punch,
    source: "monster",
    target: "hero",
    trail: "shot",
    look: { ...punch.look, projectile: "chain", trails: ["shot"] },
  }
  const pairAt = (elapsed: number) => {
    const ctx = sample(cue, elapsed)
    const pair = ctx.ellipse.mock.calls.filter(([, , r]) => r === 13)
    expect(pair).toHaveLength(2)
    const [[x, y], [endX, endY]] = pair
    return { center: (x + endX) / 2, angle: Math.atan2(y - endY, x - endX) }
  }
  const first = pairAt(133)
  const second = pairAt(198)
  expect(second.center).toBeGreaterThan(first.center)
  expect(second.angle).not.toBeCloseTo(first.angle)
})

test("ranged attacks have their own flight paths and no impact on a miss", () => {
  const paths = new Set<string>()
  const sampleFlight = (cue: StrikeEffect) => {
    const early = sample(cue, 116)
    const late = sample(cue, 192)
    const coords = (ctx: ReturnType<typeof canvas>) =>
      [ctx.moveTo, ctx.lineTo, ctx.quadraticCurveTo, ctx.ellipse, ctx.translate].map(
        (fn) => fn.mock.calls,
      )
    expect(coords(early)).not.toEqual(coords(late))
    paths.add(JSON.stringify(coords(late)))
    expect(
      sample({ ...cue, hit: false }, StrikeImpactDelayMilliseconds).drawImage,
    ).not.toHaveBeenCalled()
  }
  for (const projectile of ["arrow", "volley", "chain", "ballista"] as const)
    sampleFlight({
      ...punch,
      source: "monster",
      target: "hero",
      trail: "shot",
      look: { ...punch.look, trails: ["shot"], projectile },
    })
  for (const flight of ["mistBlades", "siren", "whispers", "glob"] as const)
    sampleFlight({
      type: "strike",
      kind: "Magic",
      source: "monster",
      target: "hero",
      strike: 0,
      hit: true,
      look: { ...FallbackMagicLook, delivery: "shoot", flight },
    })
  expect(paths.size).toBe(8)
})

// 規格「Which look a strike plays」：表裡每一種元素與命中都畫得出來
const magicLooks: Partial<MagicLook>[] = [
  ...(
    [
      "elemental",
      "arcane",
      "poison",
      "ice",
      "star",
      "fire",
      "thunder",
      "holy",
      "dark",
      "life",
      "fury",
      "smoke",
    ] as const
  ).map((element) => ({ element })),
  ...(
    [
      "burst",
      "shatter",
      "erupt",
      "meteor",
      "edge",
      "pulse",
      "riddle",
      "starfall",
      "inferno",
    ] as const
  ).map((impact) => ({ impact })),
]
// 命中後 60 毫秒畫了什麼。用 onTarget 送法：命中後不留飛行物，畫出來的都是命中效果
const landing = (part: Partial<MagicLook>, hit = true) => {
  const ctx = sample(
    {
      type: "strike",
      kind: "Magic",
      source: "hero",
      target: "monster",
      strike: 0,
      hit,
      look: { ...FallbackMagicLook, delivery: "onTarget", ...part },
    },
    StrikeImpactDelayMilliseconds + 60,
  )
  // 第一次 translate 只是把原點搬到目標，不算畫面；圖章只留位置與大小
  const [, ...stamped] = ctx.translate.mock.calls
  const paths = [ctx.moveTo, ctx.lineTo, ctx.quadraticCurveTo].map((drawn) => drawn.mock.calls)
  return [ctx.drawImage.mock.calls.map(([, ...place]) => place), stamped, ...paths]
}
test.each(magicLooks)("a magic look with %o is drawn when it lands", (part) => {
  expect(landing(part)).not.toEqual(landing(part, false))
})
// 命中時共用的閃光之外，還有自己的樣子
test.each<[Partial<MagicLook>, Partial<MagicLook>]>([
  [{ impact: "burst" }, { impact: "erupt" }],
  [
    { impact: "shatter", element: "ice" },
    { impact: "erupt", element: "ice" },
  ],
  [
    { impact: "erupt", element: "poison" },
    { impact: "burst", element: "poison" },
  ],
  ...(["arcane", "poison", "ice", "star", "fire", "thunder", "holy", "dark"] as const).map(
    (element): [Partial<MagicLook>, Partial<MagicLook>] => [
      { impact: "erupt", element },
      { impact: "erupt", element: "life" },
    ],
  ),
])("the impact of %o does not look like that of %o", (part, plain) => {
  expect(landing(part)).not.toEqual(landing(plain))
})

// 同上：送法在命中前就看得到，而且各走各的路
test("every delivery is drawn before the strike lands, each on a path of its own", () => {
  const deliveries = ["shoot", "fall", "rise", "onTarget", "breath"] as const
  const paths = deliveries.map((delivery) => {
    const ctx = sample(
      {
        type: "strike",
        kind: "Magic",
        source: "hero",
        target: "monster",
        strike: 0,
        hit: true,
        look: { ...FallbackMagicLook, delivery },
      },
      StrikeImpactDelayMilliseconds - 60,
    )
    // 每張圖章的中心：轉了角度的寫在 translate（第一次是把原點搬到目標），沒轉的寫在 drawImage
    const stamps = [
      ...ctx.translate.mock.calls.slice(1).map(([x, y]) => [x, y]),
      ...ctx.drawImage.mock.calls.map(([, x, y, w, h]) => [x + w / 2, y + h / 2]),
    ].filter(([x, y]) => x !== 0 || y !== 0)
    // 施法點的光圈五種都有：離開那裡的才是送法
    const castingX = figure.casting.x - figures.monster.x
    expect(
      stamps.filter(([x]) => Math.abs(x - castingX) > 1),
      delivery,
    ).not.toHaveLength(0)
    return JSON.stringify(stamps)
  })

  expect(new Set(paths).size).toBe(deliveries.length)
})

// 規格「Where and when a strike's look plays」：這些軌跡在命中前先起手，其餘的到命中那一刻才開始
const trailBeforeLanding = (trail: Trail, hit: boolean) => {
  const cue: StrikeEffect = {
    ...punch,
    hit,
    trail,
    look: { ...punch.look, trails: [trail], impact: "heavy" },
  }
  return (["front", "back"] as const).map((layer) => {
    const ctx = sample(cue, StrikeImpactDelayMilliseconds - 26, layer)
    return [ctx.drawImage, ctx.moveTo, ctx.lineTo, ctx.quadraticCurveTo, ctx.ellipse].map((drawn) =>
      // 圖章換成它的大小，比對時不用逐個像素看
      drawn.mock.calls.map((call) => call.filter((value) => typeof value === "number")),
    )
  })
}
test.each([
  "fist",
  "ram",
  "shield",
  "spear",
  "stinger",
  "shadow",
  "skitter",
  "scimitar",
  "tail",
  "silence",
  "gauntlet",
  "snipe",
  "finalHour",
  "vampire",
  "grasp",
] as const)("a %s trail winds up before the strike lands, with no impact yet", (trail) => {
  const windup = trailBeforeLanding(trail, true)

  expect(windup.flat(2)).not.toHaveLength(0)
  // 打中與沒打中到這時都一樣：命中的部分還沒出現
  expect(windup).toEqual(trailBeforeLanding(trail, false))
})
test.each(["slash", "chop", "sweep", "thrust", "bite", "claw", "cross", "cleave"] as const)(
  "a %s trail shows nothing before the strike lands",
  (trail) => {
    expect(trailBeforeLanding(trail, true).flat(2)).toHaveLength(0)
  },
)
