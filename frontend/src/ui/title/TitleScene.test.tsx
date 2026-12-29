import { act, render } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import { TownView } from "./TitleScene"

afterEach(() => vi.useRealTimers())

test("TownView_ChecksTheTimeAgainEveryMinute", () => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] })
  vi.setSystemTime(new Date(2026, 10, 9, 16, 59, 30))
  const { container } = render(<TownView />)
  const town = () => container.querySelector(".title-town")
  expect(town()).toHaveAttribute("data-time", "day")

  act(() => vi.advanceTimersByTime(60_000))

  expect(town()).toHaveAttribute("data-time", "dusk")
})
