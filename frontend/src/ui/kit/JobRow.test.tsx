import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { JobRow } from "./JobRow"

const proficiency = { level: "Lv 2", progress: "", ratio: 0.4, max: false }

// 規格 ui-kit「A dimmed row keeps its text」
test("JobRow_Dimmed_DarkensTheBustAndTheSceneOnlyAndCanBePressed", async () => {
  const onSelect = vi.fn()
  const { container } = render(
    <JobRow
      name="騎士"
      sceneKey="job-11"
      portraitKey="job-11-male"
      proficiency={proficiency}
      requirements={[
        { name: "戰士", value: "Lv 3", unmet: false },
        { name: "樂手", value: "Lv 3", unmet: true },
      ]}
      dimmed
      onSelect={onSelect}
    />,
  )

  const row = screen.getByRole("button", { name: "騎士 戰士 Lv 3 樂手 Lv 3（未達到）" })
  await userEvent.click(row)

  const assetsInside = [...container.querySelectorAll("[data-dimmed] img")].map((image) =>
    image.getAttribute("data-asset"),
  )
  expect(assetsInside).toEqual(["job-scenes/job-11", "portraits/job-11-male"])
  expect(screen.getByText("騎士").closest("[data-dimmed]")).toBeNull()
  expect(screen.getByText("戰士").closest("[data-dimmed]")).toBeNull()
  expect(screen.getByText("樂手").closest("[data-unmet]")).not.toBeNull()
  expect(onSelect).toHaveBeenCalledTimes(1)
})

// 規格 ui-kit「A row without a portrait」
test("JobRow_WithoutAPortrait_SaysSoWithoutAnyImage", () => {
  const { container } = render(
    <JobRow
      name="劍士"
      sceneKey="job-10"
      portraitKey={null}
      proficiency={proficiency}
      onSelect={vi.fn()}
    />,
  )

  expect(screen.getByText("立繪待補")).toBeInTheDocument()
  expect([...container.querySelectorAll("img")].map((image) => image.dataset.asset)).toEqual([
    "job-scenes/job-10",
  ])
})

test("JobRow_WithStatusTags_NamesTheRowWithThem", () => {
  render(
    <JobRow
      name="劍士"
      sceneKey="job-10"
      portraitKey="job-10-male"
      proficiency={proficiency}
      tags={[{ text: "可轉職", kind: "success" }]}
      onSelect={vi.fn()}
    />,
  )

  expect(screen.getByRole("button", { name: "劍士 可轉職" })).toHaveTextContent("熟練度Lv 2")
})
