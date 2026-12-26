import type { Meta, StoryObj } from "@storybook/react-vite"
import { LevelTag } from "./LevelTag"

const meta = {
  title: "標籤/等級",
  component: LevelTag,
  args: { level: 6 },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof LevelTag>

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
