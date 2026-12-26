import type { Meta, StoryObj } from "@storybook/react-vite"
import { StatTag } from "./StatTag"

const meta = {
  title: "標籤/能力",
  component: StatTag,
  args: { name: "物理攻擊", value: "+15" },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof StatTag>

export default meta

export const Default: StoryObj<typeof meta> = {
  name: "正的與負的",
  render: () => (
    <div className="flex items-center gap-[4px]">
      <StatTag name="物理攻擊" value="+15" />
      <StatTag name="魔攻" value="×1.05" />
      <StatTag name="魔法護甲" value="−100" negative />
    </div>
  ),
}
