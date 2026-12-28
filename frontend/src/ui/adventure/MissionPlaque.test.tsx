import { fireEvent, render, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import type { PlaqueRow } from "../../game/missionPlaque"
import { MissionList, MissionPlaque, type PlaqueFlash } from "./MissionPlaque"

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

const plaqueOf = (
  rows: PlaqueRow[],
  { bounce = null, flash = null }: { bounce?: number | null; flash?: PlaqueFlash | null } = {},
  open = false,
  onToggle = vi.fn(),
) => <MissionPlaque rows={rows} bounce={bounce} flash={flash} open={open} onToggle={onToggle} />

test("no active mission shows no plaque", () => {
  render(plaqueOf([]))
  expect(screen.queryByRole("button")).not.toBeInTheDocument()
})

test("one bar per mission, gold with a seal when one is ready", () => {
  const { rerender } = render(plaqueOf([slime, meadow]))
  expect(plaque()).toHaveAccessibleName("任務 2")
  const bars = within(plaque()).getAllByTestId("plaque-bar")
  expect(bars.map((bar) => [bar.style.width, bar.dataset.ready])).toEqual([
    ["60%", "false"],
    ["100%", "true"],
  ])
  expect(screen.getByTestId("plaque-seal")).toBeInTheDocument()

  rerender(plaqueOf([slime]))
  expect(plaque()).toHaveAccessibleName("任務 1")
  expect(screen.queryByTestId("plaque-seal")).not.toBeInTheDocument()
})

test("the plaque reports whether the list is open and asks to toggle it", () => {
  const onToggle = vi.fn()
  const { rerender } = render(plaqueOf([slime, meadow], {}, false, onToggle))
  expect(plaque()).toHaveAttribute("aria-expanded", "false")

  fireEvent.click(plaque())
  expect(onToggle).toHaveBeenCalledTimes(1)

  rerender(plaqueOf([slime, meadow], {}, true, onToggle))
  expect(plaque()).toHaveAttribute("aria-expanded", "true")
})

test("the rows show title, amount, objective and stamp", () => {
  render(<MissionList rows={[slime, meadow, daily]} flash={null} />)
  const [first, second, third] = screen.getAllByRole("listitem")
  expect(screen.queryByRole("button")).not.toBeInTheDocument()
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
  const { rerender } = render(plaqueOf([slime, meadow]))
  expect(screen.queryByText("+1")).not.toBeInTheDocument()
  expect(screen.queryByTestId("plaque-flash")).not.toBeInTheDocument()

  const flash = { serial: 1, missionIds: ["mission-2"] }
  rerender(
    <>
      {plaqueOf([slime, meadow], { bounce: 1, flash })}
      <MissionList rows={[slime, meadow]} flash={flash} />
    </>,
  )
  expect(screen.getByText("+1")).toBeInTheDocument()
  expect(screen.getByTestId("plaque-flash")).toBeInTheDocument()
  const [first, second] = screen.getAllByRole("listitem")
  expect(within(first).queryByTestId("row-flash")).not.toBeInTheDocument()
  expect(within(second).getByTestId("row-flash")).toBeInTheDocument()
})
