import { expect, test, vi } from "vitest"
import type { CharacterVo } from "../../game/character"
import { makeCharacter } from "../../test/fixtures"
import { createCharacterReads } from "./characterReads"

const old = makeCharacter({ level: 1 })
const latest = makeCharacter({ level: 2 })

test("CharacterReads_WhileReading_WaitsForTheAnswer", async () => {
  const reads = createCharacterReads()
  expect(reads.isCurrent()).toBe(true)
  let answer: (character: CharacterVo) => void = () => undefined
  void reads.refresh(() => new Promise((resolve) => (answer = resolve)))
  const again = vi.fn()

  expect(reads.isCurrent()).toBe(false)
  const settled = reads.settle(again)
  answer(latest)

  expect(await settled).toBe(latest)
  expect(reads.isCurrent()).toBe(true)
  expect(again).not.toHaveBeenCalled()
})

test("CharacterReads_AfterAFailedRead_ReadsAgain", async () => {
  const reads = createCharacterReads()
  await reads.refresh(() => Promise.resolve(null))
  expect(reads.isCurrent()).toBe(false)

  expect(await reads.settle(() => Promise.resolve(latest))).toBe(latest)
  expect(reads.isCurrent()).toBe(true)
})

test("CharacterReads_AnEarlierAnswer_DoesNotCountAsTheLatest", async () => {
  const reads = createCharacterReads()
  const earlier = reads.refresh(() => Promise.resolve(old))
  void reads.refresh(() => new Promise(() => undefined))
  await earlier

  expect(reads.isCurrent()).toBe(false)
})
