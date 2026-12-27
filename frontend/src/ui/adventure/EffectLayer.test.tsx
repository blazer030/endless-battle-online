import { act } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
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
