import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { ListRow } from "./ListRow"
import { SectionHeading } from "./SectionHeading"

test("ListRow_WithAnAction_IsAButtonNamedWithItsName", async () => {
  const open = vi.fn()
  render(<ListRow picture={null} name="木杖 +1" side="上限 +3" onSelect={open} />)

  await userEvent.click(screen.getByRole("button", { name: "木杖 +1" }))

  expect(open).toHaveBeenCalledTimes(1)
})

test("ListRow_WithoutAnAction_IsNotAButton", () => {
  render(<ListRow picture={null} name="木杖 +1" />)

  expect(screen.getByText("木杖 +1")).toBeInTheDocument()
  expect(screen.queryByRole("button")).toBeNull()
})

test("ListRow_Unavailable_IsDimmedAndStillOpens", async () => {
  const open = vi.fn()
  render(<ListRow picture={null} name="木刀" unavailable onSelect={open} />)
  const row = screen.getByRole("button", { name: "木刀" })

  expect(row).toHaveAttribute("data-unavailable")
  await userEvent.click(row)

  expect(open).toHaveBeenCalledTimes(1)
})

test("SectionHeading_WithNothingToList_ShowsTheLine", () => {
  render(<SectionHeading title="第 2 孔" empty="背包裡沒有魔石" />)

  expect(screen.getByRole("heading", { name: "第 2 孔" })).toBeInTheDocument()
  expect(screen.getByText("背包裡沒有魔石")).toBeInTheDocument()
})
