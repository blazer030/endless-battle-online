import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { PetRow } from "./PetRow"

const pet = { picture: <img src="" alt="" />, name: "小風", level: 12, tags: <span>積極</span> }

test("PetRow_Pressed_Reports", () => {
  const onPress = vi.fn()
  render(<PetRow {...pet} onPress={onPress} />)

  const row = screen.getByRole("button", { name: "小風 Lv 12" })
  expect(row).not.toHaveAttribute("aria-pressed")
  fireEvent.click(row)
  expect(onPress).toHaveBeenCalledOnce()
})

test("PetRow_Selectable_SaysWhetherItIsSelected", () => {
  const { rerender } = render(<PetRow {...pet} selected={false} onPress={() => {}} />)
  expect(screen.getByRole("button", { pressed: false })).toBeEnabled()

  rerender(<PetRow {...pet} selected onPress={() => {}} />)
  expect(screen.getByRole("button", { pressed: true })).toBeEnabled()
})

test("PetRow_Disabled_DoesNotReact", () => {
  const onPress = vi.fn()
  render(<PetRow {...pet} selected={false} disabled onPress={onPress} />)

  fireEvent.click(screen.getByRole("button"))
  expect(onPress).not.toHaveBeenCalled()
})
