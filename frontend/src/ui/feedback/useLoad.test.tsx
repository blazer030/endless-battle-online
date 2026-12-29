import { act, renderHook } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { useLoad } from "./useLoad"

test("an answer sent before a reload does not replace the reloaded value", async () => {
  const answers = ["first", "fresh"]
  const request = () => Promise.resolve(answers.shift())
  const { result } = renderHook(() => useLoad(request))
  await act(async () => {})
  const receiveOlder = result.current.expectNewer()

  await act(async () => result.current.reload())
  act(() => receiveOlder("older"))

  expect(result.current.value).toBe("fresh")
})

test("a reread keeps the value, reports a failure, and can be retried the same way", async () => {
  const request = vi.fn().mockResolvedValueOnce("first").mockRejectedValueOnce(new Error("offline"))
  const { result } = renderHook(() => useLoad(request))
  await act(async () => {})

  await act(async () => result.current.reread())
  expect(result.current.value).toBe("first")
  expect(result.current.failure).not.toBeNull()

  request.mockResolvedValueOnce("second")
  await act(async () => result.current.retry())
  expect(result.current.value).toBe("second")
  expect(result.current.failure).toBeNull()
})

test("a reread that fails after a newer answer reports nothing", async () => {
  let fail = () => {}
  const request = vi
    .fn()
    .mockResolvedValueOnce("first")
    .mockReturnValueOnce(new Promise((_, reject) => (fail = () => reject(new Error("offline")))))
  const { result } = renderHook(() => useLoad(request))
  await act(async () => {})

  act(() => result.current.reread())
  act(() => result.current.expectNewer()("newer"))
  await act(async () => fail())

  expect(result.current.value).toBe("newer")
  expect(result.current.failure).toBeNull()
})

const pending = () => {
  let resolve: (value: string) => void = () => {}
  let reject = () => {}
  const promise = new Promise<string>((onResolve, onReject) => {
    resolve = onResolve
    reject = () => onReject(new Error("offline"))
  })
  return { promise, resolve: (value: string) => resolve(value), reject: () => reject() }
}

test("once a newer reread is sent, an older one reports neither a failure nor a value", async () => {
  const [failing, stale, latest] = [pending(), pending(), pending()]
  const request = vi
    .fn()
    .mockResolvedValueOnce("first")
    .mockReturnValueOnce(failing.promise)
    .mockReturnValueOnce(stale.promise)
    .mockReturnValueOnce(latest.promise)
  const { result } = renderHook(() => useLoad(request))
  await act(async () => {})
  act(() => result.current.reread())
  act(() => result.current.reread())
  act(() => result.current.reread())

  await act(async () => failing.reject())
  expect(result.current.failure).toBeNull()
  await act(async () => stale.resolve("stale"))
  expect(result.current.value).toBe("first")

  await act(async () => latest.resolve("latest"))
  expect(result.current.value).toBe("latest")
})
