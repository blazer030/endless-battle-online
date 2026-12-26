import { act } from "@testing-library/react"
import { Application } from "pixi.js"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { renderAdventure } from "./renderAdventure"
import { attack, createAdventureApi, encounter, fightOnEntry, hunter } from "./testing"

vi.mock("pixi.js", () => ({ Application: vi.fn() }))

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

// 規格「The adventure screen SHALL still create no Pixi `Application`」
test("a strike's effect is drawn without a Pixi application", async () => {
  const advance = fightOnEntry({ character: hunter, events: [encounter(), attack()] })
  await renderAdventure({ api: createAdventureApi({ advance }) })
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1100)
  })

  expect(document.querySelector<HTMLCanvasElement>(".adventure-effects--front")?.hidden).toBe(false)
  expect(Application).not.toHaveBeenCalled()
})
