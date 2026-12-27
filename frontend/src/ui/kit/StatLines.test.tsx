import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { StatLines } from "./StatLines"

const readLines = () =>
  screen
    .getAllByRole("listitem")
    .map((line) => [...line.children].map((column) => column.textContent))

test("StatLines_WithDifferences_ShowHigherLowerAndEqual", () => {
  render(
    <StatLines
      lines={[
        { name: "物理攻擊", value: 280, difference: 243 },
        { name: "魔法護甲", value: 10, difference: -1200 },
        { name: "敏捷", value: 5, difference: 0 },
      ]}
    />,
  )

  expect(readLines()).toEqual([
    ["物理攻擊", "+280", "▲243"],
    ["魔法護甲", "+10", "▼1,200"],
    ["敏捷", "+5", "—"],
  ])
})

// 身上那件有、這件沒有的能力
test("StatLines_WithZero_ShowItWithoutASign", () => {
  render(<StatLines lines={[{ name: "智力", value: 0, difference: -5 }]} />)

  expect(readLines()).toEqual([["智力", "0", "▼5"]])
})

test("StatLines_WithoutADifference_ShowNone", () => {
  render(<StatLines lines={[{ name: "物理攻擊", value: 50 }]} />)

  expect(readLines()).toEqual([["物理攻擊", "+50"]])
})

test("StatLines_WithAResultingValue_ShowItWithTheDirection", () => {
  render(
    <StatLines
      lines={[
        { name: "物理傷害", result: 1280, direction: "up" },
        { name: "迴避", result: 66, direction: "down" },
      ]}
    />,
  )

  expect(readLines()).toEqual([
    ["物理傷害", "1,280", "▲"],
    ["迴避", "66", "▼"],
  ])
})

test("StatLines_StruckThrough_MarkNamesAndValues", () => {
  const { rerender } = render(
    <StatLines struck lines={[{ name: "物理攻擊", value: 30, difference: 5 }]} />,
  )
  // 刪除線畫在整組上，名稱與數值都在裡面
  const struck = document.querySelector("[data-struck]")
  expect(struck).toHaveTextContent("物理攻擊+30")

  rerender(<StatLines lines={[{ name: "物理攻擊", value: 30 }]} />)
  expect(document.querySelector("[data-struck]")).toBeNull()
})
