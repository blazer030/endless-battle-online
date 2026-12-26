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
