import { fireEvent, render, screen, within } from "@testing-library/react"
import { expect, test } from "vitest"
import type { PlaqueRow } from "../../game/missionPlaque"
import { MissionPlaque } from "./MissionPlaque"

const slime: PlaqueRow = {
  id: "mission-1",
  title: "新人入門1",
  daily: false,
  ready: false,
  ratio: 0.6,
  amount: "3 / 5",
  objective: "擊敗 史萊姆",
  more: 0,
  stamp: null,
}
const meadow: PlaqueRow = {
  ...slime,
  id: "mission-2",
  title: "草原探險",
  ready: true,
  ratio: 1,
  amount: "10 / 10",
  objective: "擊敗 該死小白",
  stamp: "達成",
}
const daily: PlaqueRow = {
  ...slime,
  id: "mission-3",
  title: "討伐令",
  daily: true,
  amount: "3 / 13",
  more: 2,
}

const plaque = () => screen.getByRole("button", { name: /^任務/ })
const open = () => {
  fireEvent.click(plaque())
  return within(screen.getByRole("list", { name: "手邊的任務" })).getAllByRole("listitem")
}

test("no active mission shows no plaque", () => {
  render(<MissionPlaque rows={[]} bounce={null} flash={null} />)
  expect(screen.queryByRole("button")).not.toBeInTheDocument()
})

test("one bar per mission, gold with a seal when one is ready", () => {
  const { rerender } = render(<MissionPlaque rows={[slime, meadow]} bounce={null} flash={null} />)
  expect(plaque()).toHaveAccessibleName("任務 2")
  const bars = within(plaque()).getAllByTestId("plaque-bar")
  expect(bars.map((bar) => [bar.style.width, bar.dataset.ready])).toEqual([
    ["60%", "false"],
    ["100%", "true"],
  ])
  expect(screen.getByTestId("plaque-seal")).toBeInTheDocument()

  rerender(<MissionPlaque rows={[slime]} bounce={null} flash={null} />)
  expect(plaque()).toHaveAccessibleName("任務 1")
  expect(screen.queryByTestId("plaque-seal")).not.toBeInTheDocument()
})

test("the plaque opens and closes the list, whose rows cannot be pressed", () => {
  const { rerender } = render(<MissionPlaque rows={[slime, meadow]} bounce={null} flash={null} />)
  expect(plaque()).toHaveAttribute("aria-expanded", "false")
  expect(screen.queryByRole("list")).not.toBeInTheDocument()

  expect(open()).toHaveLength(2)
  expect(plaque()).toHaveAttribute("aria-expanded", "true")
  expect(within(screen.getByRole("list")).queryByRole("button")).not.toBeInTheDocument()

  rerender(<MissionPlaque rows={[slime, meadow]} bounce={1} flash={null} />)
  expect(screen.getByRole("list")).toBeInTheDocument()

  fireEvent.click(plaque())
  expect(plaque()).toHaveAttribute("aria-expanded", "false")
  expect(screen.queryByRole("list")).not.toBeInTheDocument()
})

test("the rows show title, amount, objective and stamp", () => {
  render(<MissionPlaque rows={[slime, meadow, daily]} bounce={null} flash={null} />)
  const [first, second, third] = open()
  expect(first).toHaveTextContent("新人入門1")
  expect(first).toHaveTextContent("3 / 5")
  expect(first).toHaveTextContent("擊敗 史萊姆")
  expect(first).not.toHaveTextContent(/達成|可交|項/)
  expect(first).toHaveAttribute("data-daily", "false")
  expect(within(first).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60")
  expect(second).toHaveTextContent("達成")
  expect(third).toHaveTextContent("擊敗 史萊姆 ＋2 項")
  expect(third).toHaveAttribute("data-daily", "true")
})

test("an advance floats +1 and a mission turning ready flashes gold", () => {
  const { rerender } = render(<MissionPlaque rows={[slime, meadow]} bounce={null} flash={null} />)
  expect(screen.queryByText("+1")).not.toBeInTheDocument()
  expect(screen.queryByTestId("plaque-flash")).not.toBeInTheDocument()

  rerender(
    <MissionPlaque
      rows={[slime, meadow]}
      bounce={1}
      flash={{ serial: 1, missionIds: ["mission-2"] }}
    />,
  )
  expect(screen.getByText("+1")).toBeInTheDocument()
  expect(screen.getByTestId("plaque-flash")).toBeInTheDocument()
  const [first, second] = open()
  expect(within(first).queryByTestId("row-flash")).not.toBeInTheDocument()
  expect(within(second).getByTestId("row-flash")).toBeInTheDocument()
})
