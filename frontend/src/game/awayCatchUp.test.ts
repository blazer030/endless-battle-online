import { expect, test, vi } from "vitest"
import { makeOffline } from "../test/fixtures"
import { catchUp } from "./awayCatchUp"

const settled = (caughtUp: boolean, awaySeconds: number) =>
  makeOffline({
    offline: { awaySeconds, capped: false, caughtUp, items: [], discardedItems: 0, missions: [] },
  })

// 規格 Catching up after a long absence、The time away is settled before the welcome
test("asks again until everything is settled and returns only the last response", async () => {
  const first = settled(false, 14_400)
  const second = settled(false, 28_800)
  const last = settled(true, 36_000)
  const request = vi
    .fn()
    .mockResolvedValueOnce(first)
    .mockResolvedValueOnce(second)
    .mockResolvedValueOnce(last)
  const onBehind = vi.fn()

  await expect(catchUp({ request, onBehind })).resolves.toBe(last)

  expect(request).toHaveBeenCalledTimes(3)
  expect(onBehind.mock.calls).toEqual([[first], [second]])
})

// 規格 Nothing to settle
test("asks once when the first response is caught up", async () => {
  const last = settled(true, 30)
  const request = vi.fn().mockResolvedValue(last)
  const onBehind = vi.fn()

  await expect(catchUp({ request, onBehind })).resolves.toBe(last)

  expect(request).toHaveBeenCalledOnce()
  expect(onBehind).not.toHaveBeenCalled()
})

test("stops asking when nobody is waiting any more", async () => {
  const request = vi.fn().mockResolvedValue(settled(false, 14_400))

  await expect(
    catchUp({ request, onBehind: vi.fn(), isWanted: () => request.mock.calls.length === 0 }),
  ).resolves.toBeNull()

  expect(request).toHaveBeenCalledOnce()
})

test("passes a failure on without asking again", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(settled(false, 14_400))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))

  await expect(catchUp({ request, onBehind: vi.fn() })).rejects.toThrow("Failed to fetch")

  expect(request).toHaveBeenCalledTimes(2)
})
