import { act, render } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { FallbackPhysicalLook, FallbackSupportLook } from "../../game/skillEffectTable"
import type { EffectCue } from "../../game/stageModel"
import { drawsOn } from "../../render/skillEffects"
import { EffectLayer } from "./EffectLayer"
import { renderAdventure } from "./renderAdventure"
import { attack, createAdventureApi, encounter, fightOnEntry, hunter } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

test("a strike's effect is drawn on the front canvas", async () => {
  const advance = fightOnEntry({ character: hunter, events: [encounter(), attack()] })
  await renderAdventure({ api: createAdventureApi({ advance }) })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1100)
  })

  expect(document.querySelector<HTMLCanvasElement>(".adventure-effects--front")?.hidden).toBe(false)
})

const strike: EffectCue = {
  type: "strike",
  kind: "Physical",
  look: FallbackPhysicalLook,
  trail: "slash",
  source: "hero",
  target: "monster",
  hit: true,
  strike: 0,
}
const aura: EffectCue = { type: "aura", on: "hero", element: "arcane", endsAt: 500 }

test("only the layers that paint a cue need frames", () => {
  const layers = (cue: EffectCue) =>
    (["front", "back"] as const).filter((layer) => drawsOn(cue, layer))
  expect(layers(strike)).toEqual(["front"])
  expect(layers(aura)).toEqual(["back"])
  expect(layers({ type: "dim", continues: false, endsAt: 500 })).toEqual([])
  for (const kind of ["heal", "power", "ward", "curse", "veil"] as const) {
    const look = { ...FallbackSupportLook, kind }
    expect(layers({ type: "support", on: "hero", source: "hero", look })).toEqual(
      kind === "curse" || kind === "veil" ? ["front"] : ["front", "back"],
    )
  }
})

test("the front canvas clears once and stops scheduling frames while the aura continues", () => {
  const context = {
    setTransform: vi.fn(),
    resetTransform: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
  }
  const canvas = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue(context as unknown as CanvasRenderingContext2D)
  const figure = {
    x: 0,
    feet: 0,
    body: -42,
    casting: { x: 0, y: -60 },
    breath: { x: 0, y: -60 },
    tall: 80,
    wide: 30,
  }
  const figures = { hero: figure, monster: figure, pet: figure }
  const layer = (...cues: EffectCue[]) => (
    <EffectLayer
      layer="front"
      figures={figures}
      effects={cues.map((cue, id) => ({ id, cue, startedAt: 0 }))}
    />
  )
  try {
    const { rerender } = render(layer(strike, aura))
    vi.advanceTimersByTime(32)
    expect(context.clearRect.mock.calls.length).toBeGreaterThan(1)
    context.clearRect.mockClear()
    rerender(layer(aura))
    expect(context.clearRect).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(64)
    expect(context.clearRect).toHaveBeenCalledTimes(1)
    rerender(layer(strike))
    expect(context.clearRect).toHaveBeenCalledTimes(2)
  } finally {
    canvas.mockRestore()
  }
})

test("the back canvas scales for light and grips, restoring sharpness for shields", () => {
  vi.stubGlobal("devicePixelRatio", 3)
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
  try {
    const figure = {
      x: 0,
      feet: 0,
      body: -42,
      casting: { x: 0, y: -60 },
      breath: { x: 0, y: -60 },
      tall: 80,
      wide: 30,
    }
    const figures = { hero: figure, monster: figure, pet: figure }
    const curse: EffectCue = {
      type: "support",
      look: { ...FallbackSupportLook, kind: "curse", motion: "frost" },
      on: "hero",
      source: "monster",
    }
    const glow: EffectCue = { ...aura, subtle: true }
    const layers = (...cues: EffectCue[]) =>
      (["front", "back"] as const).map((layer) => (
        <EffectLayer
          key={layer}
          layer={layer}
          figures={figures}
          effects={cues.map((cue, id) => ({ id, cue, startedAt: 0 }))}
        />
      ))
    const { container, rerender } = render(<>{layers(glow, curse)}</>)
    const [front, back] = container.querySelectorAll("canvas")
    const width = Number.parseFloat(back.style.width)
    expect(front.width).toBe(width * 2)
    expect(back.width).toBe(width)
    rerender(
      <>{layers(glow, curse, { ...curse, look: { ...FallbackSupportLook, kind: "ward" } })}</>,
    )
    expect(back.width).toBe(width * 2)
    rerender(<>{layers(glow, curse)}</>)
    expect(back.width).toBe(width)
    const grip: EffectCue = {
      ...strike,
      kind: "Physical",
      look: { ...FallbackPhysicalLook, trails: ["grasp"] },
      trail: "grasp",
    }
    rerender(<>{layers({ ...aura, invocation: "eclipse" })}</>)
    expect(back.width).toBe(width)
    for (const sequence of [[grip], [grip, grip, grip]]) {
      rerender(<>{layers(...sequence)}</>)
      expect(front.width).toBe(Math.round(width * 1.5))
      expect(back.width).toBe(width)
    }
    rerender(<>{layers(aura, strike)}</>)
    expect(front.width).toBe(width * 2)
    expect(back.width).toBe(width * 2)
  } finally {
    getContext.mockRestore()
    vi.unstubAllGlobals()
  }
})

test("a crowded front layer reduces its backing resolution without changing stage size", () => {
  vi.stubGlobal("devicePixelRatio", 3)
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null)
  try {
    const figure = {
      x: 0,
      feet: 0,
      body: -42,
      casting: { x: 0, y: -60 },
      breath: { x: 0, y: -60 },
      tall: 80,
      wide: 30,
    }
    const figures = { hero: figure, monster: figure, pet: figure }
    const layer = (...cues: EffectCue[]) => (
      <EffectLayer
        layer="front"
        figures={figures}
        effects={cues.map((cue, id) => ({ id, cue, startedAt: 0 }))}
      />
    )
    const { container, rerender } = render(layer(strike, strike, aura))
    const canvas = container.querySelector("canvas")!
    const width = Number.parseFloat(canvas.style.width)
    expect(canvas.width).toBe(width * 2)
    rerender(layer(strike, strike, strike, aura))
    expect(canvas.width).toBe(Math.round(width * 1.5))
    expect(canvas.style.width).toBe(`${width}px`)
    const buff: EffectCue = {
      type: "support",
      look: FallbackSupportLook,
      on: "hero",
      source: "hero",
    }
    rerender(layer(buff, buff, aura, aura))
    expect(canvas.width).toBe(width * 2)
    rerender(layer(buff, buff, buff, aura))
    expect(canvas.width).toBe(width)
    expect(canvas.style.width).toBe(`${width}px`)
    rerender(layer(strike))
    expect(canvas.width).toBe(width * 2)
  } finally {
    getContext.mockRestore()
    vi.unstubAllGlobals()
  }
})
