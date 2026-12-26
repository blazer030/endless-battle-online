import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, test, vi } from "vitest"
import { LevelRow } from "./LevelRow"

test("LevelRow_PressingALevel_ReportsItAsSelected", async () => {
  const onSelect = vi.fn()
  render(<LevelRow levels={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} selected={1} onSelect={onSelect} />)

  expect(screen.getByRole("button", { pressed: true })).toHaveAccessibleName("Lv 1")
  await userEvent.click(screen.getByRole("button", { name: "Lv 4" }))

  expect(onSelect.mock.calls).toEqual([[4]])
})
