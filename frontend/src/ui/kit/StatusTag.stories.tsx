import type { Meta, StoryObj } from "@storybook/react-vite"
import { StatusTag } from "./StatusTag"

const meta = {
  title: "標籤/狀態",
  component: StatusTag,
  args: { children: "入住中" },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof StatusTag>

export default meta

export const Kinds: StoryObj<typeof meta> = {
  name: "可以做、失效、選不了、種類、稀有、傳說",
  render: () => (
    <div className="flex gap-[8px]">
      <StatusTag kind="success">可轉職</StatusTag>
      <StatusTag kind="error">失效</StatusTag>
      <StatusTag kind="muted">已鑲嵌</StatusTag>
      <StatusTag kind="info">每日</StatusTag>
      <StatusTag kind="rare">稀有</StatusTag>
      <StatusTag kind="legendary">傳說</StatusTag>
    </div>
  ),
}

export const Default: StoryObj<typeof meta> = {
  name: "平常",
  decorators: [
    (Story) => (
      <div className="flex">
        <Story />
      </div>
    ),
  ],
}
