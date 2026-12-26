import type { Meta, StoryObj } from "@storybook/react-vite"
import { StatusTag } from "./StatusTag"

const meta = {
  title: "標籤/狀態",
  component: StatusTag,
  args: { children: "入住中" },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof StatusTag>

export default meta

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
