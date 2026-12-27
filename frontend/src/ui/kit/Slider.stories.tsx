import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Slider } from "./Slider"

type ExampleProps = Omit<Parameters<typeof Slider>[0], "value" | "onChange"> & { initial: number }

const Example = ({ initial, ...props }: ExampleProps) => {
  const [value, setValue] = useState(initial)
  return (
    <div className="flex w-[346px] items-center gap-[8px] font-[family-name:var(--font-ui)] text-secondary-50">
      <div className="flex-1">
        <Slider {...props} value={value} onChange={setValue} />
      </div>
      <b className="w-[44px] text-right">{value}</b>
    </div>
  )
}

const meta = {
  title: "滑桿/滑桿",
  component: Example,
  args: { label: "HP 門檻", fill: "hp", minimum: 0, maximum: 100, step: 5, initial: 35 },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof Example>

export default meta
type Story = StoryObj<typeof meta>

export const HitPoints: Story = { name: "HP（0～100，每 5 一格）" }
export const SkillPoints: Story = {
  name: "SP（在最小值）",
  args: { label: "SP 門檻", fill: "sp", initial: 0 },
}
export const Off: Story = {
  name: "SP（最小值是略過）",
  args: { label: "SP 門檻", fill: "sp", initial: 0, offLabel: "略過" },
}
export const Quantity: Story = {
  name: "數量（1～9）",
  args: { label: "數量", fill: "quantity", minimum: 1, maximum: 9, step: 1, initial: 4 },
}
export const Stacked: Story = {
  name: "數量（數字在按鈕中間，1～9）",
  args: {
    label: "數量",
    fill: "quantity",
    minimum: 1,
    maximum: 9,
    step: 1,
    initial: 1,
    stacked: true,
  },
}
export const Disabled: Story = { name: "停用", args: { disabled: true } }
