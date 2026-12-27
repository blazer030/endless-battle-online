import type { Meta, StoryObj } from "@storybook/react-vite"
import { Panel } from "./Panel"
import { StoryStage } from "./StoryStage"

const rows = (count: number) => (
  <ul className="m-0 list-none px-[14px] py-0">
    {Array.from({ length: count }, (_, index) => (
      <li key={index} className="py-[14px] text-[14px]">
        第 {index + 1} 列內容
      </li>
    ))}
  </ul>
)

const meta = {
  title: "面板/面板與底列",
  component: Panel,
  args: {
    title: "熔爐",
    children: rows(3),
    action: { label: "合成", text: "可以做 3 次", onAction: () => {} },
  },
  decorators: [
    (Story) => (
      <StoryStage>
        <Story />
      </StoryStage>
    ),
  ],
} satisfies Meta<typeof Panel>

export default meta
type Story = StoryObj<typeof meta>

export const WithAction: Story = { name: "可以做" }
export const Blocked: Story = {
  name: "不能做（寫原因）",
  args: { action: { label: "合成", reason: "材料不足", onAction: () => {} } },
}
export const WithoutAction: Story = { name: "沒有動作", args: { action: undefined } }
export const WithAside: Story = {
  name: "標題列右側",
  args: { title: "客房", aside: "一次 8 小時", action: undefined },
}
export const LongContent: Story = {
  name: "內容超長：底列不動",
  args: { children: rows(30) },
}
export const Toggle: Story = {
  name: "出現與收起（用下方的 open 切換）",
  args: { open: true },
}
