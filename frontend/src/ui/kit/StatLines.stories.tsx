import type { Meta, StoryObj } from "@storybook/react-vite"
import { StatLines } from "./StatLines"

const meta = {
  title: "面板/能力比較",
  component: StatLines,
  args: { lines: [] },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof StatLines>

export default meta

const render: StoryObj<typeof meta>["render"] = (args) => (
  <div className="w-[184px]">
    <StatLines {...args} />
  </div>
)

export const Lines: StoryObj<typeof meta> = {
  name: "較高、較低、一樣、沒有差值",
  args: {
    lines: [
      { name: "物理攻擊", value: 280, difference: 243 },
      { name: "魔法護甲", value: 10, difference: -1200 },
      { name: "敏捷", value: 5, difference: 0 },
      { name: "HP 上限", value: 300 },
    ],
  },
  render,
}

export const Results: StoryObj<typeof meta> = {
  name: "變後的值",
  args: {
    lines: [
      { name: "物理傷害", result: 1280, direction: "up" },
      { name: "迴避", result: 66, direction: "down" },
    ],
  },
  render,
}

export const Struck: StoryObj<typeof meta> = {
  name: "刪除線（失效）",
  args: {
    struck: true,
    lines: [
      { name: "物理攻擊", value: 30 },
      { name: "敏捷", value: 5 },
    ],
  },
  render,
}
