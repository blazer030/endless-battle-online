import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { FruitRow } from "./FruitRow"

test("FruitRow_PressingAFruit_ReportsOnlyThatOne", () => {
  const onSmall = vi.fn()
  const onMedium = vi.fn()
  const part = (text: string) => ({ text })
  render(
    <FruitRow
      name="物理傷害"
      value="+3%"
      ratio={0.3}
      fruits={[
        {
          label: "小",
          size: "small",
          picture: "",
          bonus: part("+0.1%"),
          love: part("♥+1"),
          onPress: onSmall,
        },
        {
          label: "中",
          size: "medium",
          picture: "",
          bonus: part("+0.2%"),
          love: part("♥+2"),
          disabled: true,
          onPress: onMedium,
        },
      ]}
    />,
  )

  fireEvent.click(screen.getByRole("button", { name: "小" }))
  fireEvent.click(screen.getByRole("button", { name: "中" }))
  expect(onSmall).toHaveBeenCalledOnce()
  expect(onMedium).not.toHaveBeenCalled()
})
