import type { Meta, StoryObj } from "@storybook/react-vite"
import { PanelButton } from "./PanelButton"

const meta = {
  title: "面板/面板按鈕",
  component: PanelButton,
  args: { kind: "plain", children: "拆下", onClick: () => {} },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof PanelButton>

export default meta

export const Kinds: StoryObj<typeof meta> = {
  name: "一般、主要、停用",
  render: (args) => (
    <div className="flex gap-[8px]">
      <PanelButton {...args} kind="plain">
        一般
      </PanelButton>
      <PanelButton {...args} kind="primary">
        主要
      </PanelButton>
      <PanelButton {...args} disabled>
        停用
      </PanelButton>
    </div>
  ),
}

export const Large: StoryObj<typeof meta> = {
  name: "大尺寸（一般、停用）",
  args: { kind: "primary", size: "large", children: "確認" },
  render: (args) => (
    <div className="grid w-[150px] gap-[8px]">
      <PanelButton {...args} />
      <PanelButton {...args} disabled />
    </div>
  ),
}
