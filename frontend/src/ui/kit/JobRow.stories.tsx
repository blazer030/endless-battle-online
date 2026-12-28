import type { Meta, StoryObj } from "@storybook/react-vite"
import { JobRow } from "./JobRow"

const meta = {
  title: "清單/職業列",
  component: JobRow,
  args: {
    name: "劍士",
    sceneKey: "job-10",
    portraitKey: "job-10-male",
    proficiency: { level: "Lv 2", progress: "2,450 / 9,000", ratio: 0.27, max: false },
    tags: [{ text: "可轉職", kind: "success" }],
    requirements: [{ name: "戰士", value: "Lv 3", unmet: false }],
    onSelect: () => undefined,
  },
  decorators: [
    (Story) => (
      <div className="w-[358px]">
        <Story />
      </div>
    ),
  ],
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof JobRow>

export default meta
type Story = StoryObj<typeof meta>

export const Available: Story = { name: "可以轉" }
export const Dimmed: Story = {
  name: "條件未達",
  args: {
    name: "騎士",
    sceneKey: "job-11",
    portraitKey: "job-11-male",
    tags: [],
    requirements: [
      { name: "戰士", value: "Lv 3", unmet: false },
      { name: "樂手", value: "Lv 3", unmet: true },
    ],
    dimmed: true,
  },
}
export const Selected: Story = {
  name: "選中、高 64",
  args: { tags: [], requirements: [], height: 64, selected: true },
}
export const WithoutPortrait: Story = { name: "沒有立繪", args: { portraitKey: null } }
