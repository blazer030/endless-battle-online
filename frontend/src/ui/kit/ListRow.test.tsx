import { render, screen, within } from "@testing-library/react"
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

test("ListRow_WithAnAction_IsDescribedByItsContent", () => {
  render(
    <ListRow picture={null} name="十字斬" side="Lv 4 / 10" onSelect={() => {}}>
      <span>180,000 金錢</span>
    </ListRow>,
  )

  expect(screen.getByRole("button", { name: "十字斬" })).toHaveAccessibleDescription(
    /^Lv 4 \/ 10 +180,000 金錢$/,
  )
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

test("ListRow_WithAPrice_ReadsTheAmountAsMoney", () => {
  render(<ListRow picture={null} name="靈爪" price={{ amount: 14_366 }} onSelect={() => {}} />)

  const row = screen.getByRole("button", { name: /靈爪.*14,366 金錢/ })
  expect(within(row).getByTestId("row-price")).toHaveTextContent("14,366")
  expect(row.querySelector("[data-short]")).toBeNull()
})

test("ListRow_WithAShortPrice_MarksItAndStaysPressable", async () => {
  const onSelect = vi.fn()
  render(
    <ListRow
      picture={null}
      name="靈爪"
      price={{ amount: 14_366, short: true }}
      onSelect={onSelect}
    />,
  )

  await userEvent.click(screen.getByRole("button", { name: /靈爪/ }))

  expect(screen.getByTestId("row-price")).toHaveAttribute("data-short")
  expect(onSelect).toHaveBeenCalledTimes(1)
})

const medalCost = (name: string, quantity: number, short = false) => ({
  picture: <img src={`${name}.webp`} alt="" />,
  name,
  quantity,
  short,
})

// 規格 ui-kit「List row cost」
test("ListRow_WithACostOfTwo_ReadsEachQuantityAndName", () => {
  render(
    <ListRow
      picture={null}
      name="C級傭兵"
      cost={{ entries: [medalCost("大陸勳章", 13), medalCost("王國勳章", 13)] }}
      onSelect={() => {}}
    />,
  )

  const row = screen.getByRole("button", { name: /C級傭兵.*13 大陸勳章.*13 王國勳章/ })
  expect(row.querySelectorAll("img")).toHaveLength(2)
})

test("ListRow_WithAShortCost_MarksThatEntryAndStaysPressable", async () => {
  const onSelect = vi.fn()
  render(
    <ListRow
      picture={null}
      name="C級傭兵"
      cost={{ entries: [medalCost("大陸勳章", 13), medalCost("王國勳章", 13, true)] }}
      onSelect={onSelect}
    />,
  )

  await userEvent.click(screen.getByRole("button", { name: /13 王國勳章（不足）/ }))

  expect(onSelect).toHaveBeenCalledTimes(1)
  expect(screen.getByText("大陸勳章").closest("[data-short]")).toBeNull()
  expect(screen.getByText("王國勳章（不足）").closest("[data-short]")).not.toBeNull()
})

test("ListRow_WithACostUnderTheName_PutsItOnItsOwnLine", () => {
  const entries = ["大陸勳章", "王國勳章", "雨林勳章", "王城勳章", "白銀勳章"].map((name) =>
    medalCost(name, 1),
  )
  const row = (underName: boolean) => (
    <ListRow picture={null} name="劣質打孔石" cost={{ entries, underName }} onSelect={() => {}} />
  )
  const nameLine = () => screen.getByText("劣質打孔石").parentElement
  const { rerender } = render(row(false))
  expect(nameLine()).toContainElement(screen.getByTestId("row-cost"))

  rerender(row(true))

  expect(nameLine()).not.toContainElement(screen.getByTestId("row-cost"))
  expect(screen.getByTestId("row-cost").childElementCount).toBe(5)
})
