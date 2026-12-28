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
type Story = StoryObj<typeof JobRow>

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

export const Caption: Story = {
  name: "一行字與箭頭、高 64",
  render: () => (
    <JobRow
      name="劍士"
      sceneKey="job-10"
      portraitKey="job-10-male"
      caption="二階・已學 2 / 3 招"
      tags={[{ text: "現職" }]}
      height={64}
      chevron
      onSelect={() => undefined}
    />
  ),
}
export const Inert: Story = {
  name: "不能按",
  render: () => (
    <JobRow
      name="戰士"
      sceneKey="job-6"
      portraitKey="job-6-male"
      caption="一階・已學 1 / 2 招"
      tags={[{ text: "現職" }]}
      height={64}
      inert
      onSelect={() => undefined}
    />
  ),
}
