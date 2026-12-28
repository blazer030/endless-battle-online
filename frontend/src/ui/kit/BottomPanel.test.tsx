import { fireEvent, render, screen } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import { BottomPanel } from "./BottomPanel"

it("closes with its own button and cannot be operated while closed", () => {
  const onClose = vi.fn()
  const panel = (open: boolean) => (
    <BottomPanel label="地點" open={open} heading={{ title: "試鍊洞窟", onClose }}>
      內容
    </BottomPanel>
  )
  const { rerender } = render(panel(true))

  fireEvent.click(screen.getByRole("button", { name: "關閉" }))
  expect(onClose).toHaveBeenCalledOnce()

  rerender(panel(false))
  expect(screen.getByLabelText("地點").hasAttribute("inert")).toBe(true)
})
