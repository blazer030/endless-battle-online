import type { Meta, StoryObj } from "@storybook/react-vite"
import { RequirementTag } from "./RequirementTag"

const meta = {
  title: "標籤/條件",
  component: RequirementTag,
  args: { name: "力量", value: 19 },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof RequirementTag>

export default meta

export const Default: StoryObj<typeof meta> = {
  name: "達到與未達到",
  render: () => (
    <div className="flex items-center gap-[4px]">
      <RequirementTag name="力量" value={19} unmet />
      <RequirementTag name="敏捷" value={12} />
      <RequirementTag name="職業" value="術士" />
    </div>
  ),
}
