import type { Meta, StoryObj } from "@storybook/react-vite"
import { ProgressBar } from "./ProgressBar"

const meta = {
  title: "滑桿/進度條",
  component: ProgressBar,
  args: { label: "住宿時間", value: 0.21 },
  globals: { backgrounds: { value: "panel" } },
  decorators: [
    (Story) => (
      <div className="w-[346px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Partial: Story = { name: "21%" }
export const Empty: Story = { name: "0%", args: { value: 0 } }
export const Full: Story = { name: "100%", args: { value: 1 } }
