import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { defaultSort } from "../../game/bag"
import { PickListPanel } from "./PickListPanel"
import { bagWith, fighter, steelSword } from "./testing"

const panel = (visit: number) => (
  <PickListPanel
    open
    slot="Weapon"
    data={{ character: fighter, inventory: bagWith([steelSword]), jobNames: new Map() }}
    visit={visit}
    sort={defaultSort}
    onSort={() => undefined}
    onOpenItem={() => undefined}
  />
)

test("PickListPanel_OpenedAgain_ClosesTheSortMenu", () => {
  const { rerender } = render(panel(1))
  fireEvent.click(screen.getByRole("button", { name: "排序：種類" }))
  expect(screen.getByRole("listbox", { name: "排序" })).toBeInTheDocument()

  rerender(panel(2))

  expect(screen.queryByRole("listbox")).toBeNull()
})
