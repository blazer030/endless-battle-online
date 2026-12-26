import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { Tabs } from "./Tabs"

const tabs = (...empty: string[]) =>
  [
    { id: "weapon", label: "武器" },
    { id: "head", label: "頭部" },
    { id: "body", label: "身體" },
  ].map((tab) => ({ ...tab, empty: empty.includes(tab.id) }))

test("Tabs_PressingATab_ReportsItAsSelected", async () => {
  const onSelect = vi.fn()
  render(<Tabs label="部位" tabs={tabs()} selected="weapon" onSelect={onSelect} />)

  expect(screen.getByRole("tablist", { name: "部位" })).toBeInTheDocument()
  expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("武器")
  await userEvent.click(screen.getByRole("tab", { name: "身體" }))

  expect(onSelect.mock.calls).toEqual([["body"]])
})

test("Tabs_AnEmptyTab_IsDisabledAndReportsNothing", async () => {
  const onSelect = vi.fn()
  render(<Tabs label="部位" tabs={tabs("head")} selected="weapon" onSelect={onSelect} />)
  const head = screen.getByRole("tab", { name: "頭部" })

  await userEvent.click(head)

  expect(head).toBeDisabled()
  expect(head).toHaveAttribute("aria-disabled", "true")
  expect(onSelect).not.toHaveBeenCalled()
})

test("Tabs_WhenTheSelectedTabBecomesEmpty_ReportsTheFirstTabThatIsNot", () => {
  const onSelect = vi.fn()
  const { rerender } = render(
    <Tabs label="部位" tabs={tabs("head")} selected="weapon" onSelect={onSelect} />,
  )
  expect(onSelect).not.toHaveBeenCalled()

  rerender(
    <Tabs label="部位" tabs={tabs("weapon", "head")} selected="weapon" onSelect={onSelect} />,
  )

  expect(onSelect.mock.calls).toEqual([["body"]])
})

test("Tabs_WhenEveryTabIsEmpty_KeepsTheSelection", () => {
  const onSelect = vi.fn()
  render(
    <Tabs
      label="部位"
      tabs={tabs("weapon", "head", "body")}
      selected="weapon"
      onSelect={onSelect}
    />,
  )

  expect(onSelect).not.toHaveBeenCalled()
  expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("武器")
})
