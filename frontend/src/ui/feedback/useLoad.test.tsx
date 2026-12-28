import { act, renderHook } from "@testing-library/react"
import { expect, test } from "vitest"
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
