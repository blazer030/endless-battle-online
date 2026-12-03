import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { hintAttributes, useScrollHints } from "./useScrollHints"

const ScrollArea = () => {
  const { ref, hints, scrollTo } = useScrollHints<HTMLDivElement>("list")
  return (
    <>
      <div ref={ref} data-testid="area" {...hintAttributes(hints)} />
      <button type="button" onClick={() => scrollTo(200)}>
        捲到 200
      </button>
    </>
  )
}

// 捲到指定位置並立即重算上下暗示（回店列表時捲回原位置用）
test("ScrollHints_ScrollToMovesAndUpdatesHints", () => {
  render(<ScrollArea />)
  const area = screen.getByTestId("area")
  Object.defineProperty(area, "clientHeight", { configurable: true, value: 550 })
  Object.defineProperty(area, "scrollHeight", { configurable: true, value: 1040 })

  fireEvent.click(screen.getByRole("button", { name: "捲到 200" }))

  expect(area.scrollTop).toBe(200)
  expect([area.dataset.moreTop, area.dataset.moreBottom]).toEqual(["true", "true"])
})
