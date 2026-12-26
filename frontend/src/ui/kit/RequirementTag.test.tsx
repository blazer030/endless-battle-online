import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { RequirementTag } from "./RequirementTag"

test("RequirementTag_OnlyTheUnmetOneIsMarkedAsUnmet", () => {
  const { container } = render(
    <>
      <RequirementTag name="力量" value={19} unmet />
      <RequirementTag name="敏捷" value={12} />
    </>,
  )

  const unmet = container.querySelectorAll("[data-unmet]")
  expect(unmet).toHaveLength(1)
  expect(unmet[0]).toHaveTextContent("力量19")
  // 不只靠顏色：輔助技術也讀得到
  expect(screen.getAllByText("（未達到）")).toHaveLength(1)
})
