import { fireEvent, render, screen, within } from "@testing-library/react"
import { expect, test } from "vitest"
import { categoryPlaceholders } from "../itemPlaceholders"
import { SocketHole } from "./SocketHole"

const pictures = () =>
  within(screen.getByTestId("hole"))
    .getAllByRole("presentation", { hidden: true })
    .map((picture) => picture.getAttribute("src"))

// 規格 bag-screen「Holes show the picture of the stone they hold」
test("SocketHole_EmptyHoleHasOnlyTheHolePicture", () => {
  render(<SocketHole stoneId={null} />)

  expect(pictures()).toEqual([expect.stringContaining("socket-empty")])
})

test("SocketHole_StoneIsDrawnOverTheHolePicture", () => {
  render(<SocketHole stoneId="item-1304" />)

  expect(pictures()).toEqual([
    expect.stringContaining("socket-empty"),
    expect.stringContaining("items/item-1304."),
  ])
})

// Scenario「A stone without a picture」：清單裡沒有的與載入失敗的
test("SocketHole_MissingStonePictureIsThePlaceholder", () => {
  render(<SocketHole stoneId="no-such-stone" />)

  expect(pictures()).toEqual([expect.stringContaining("socket-empty"), categoryPlaceholders.Stone])
})

test("SocketHole_FailedStonePictureIsThePlaceholder", () => {
  render(<SocketHole stoneId="item-1304" />)

  fireEvent.error(
    within(screen.getByTestId("hole")).getAllByRole("presentation", { hidden: true })[1],
  )

  expect(pictures()).toEqual([expect.stringContaining("socket-empty"), categoryPlaceholders.Stone])
})
