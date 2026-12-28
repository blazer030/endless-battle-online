import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { ProgressBar } from "./ProgressBar"

test("ProgressBar_ExposesTheFractionAsAPercentage", () => {
  render(<ProgressBar label="住宿時間" value={0.21} />)

  expect(screen.getByRole("progressbar", { name: "住宿時間" })).toHaveAttribute(
    "aria-valuenow",
    "21",
  )
})

// 規格 ui-kit「A red bar keeps its value」
test("ProgressBar_WithAToneAndHeight_KeepsItsNameAndValue", () => {
  render(<ProgressBar label="HP" value={0.644} tone="red" height={5} />)

  const bar = screen.getByRole("progressbar", { name: "HP" })
  expect(bar).toHaveAttribute("aria-valuenow", "64")
  expect(bar).toHaveAttribute("data-tone", "red")
})
