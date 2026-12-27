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

test("StatLines_WithoutADifference_ShowNone", () => {
  render(<StatLines lines={[{ name: "物理攻擊", value: 50 }]} />)

  expect(readLines()).toEqual([["物理攻擊", "+50"]])
})
