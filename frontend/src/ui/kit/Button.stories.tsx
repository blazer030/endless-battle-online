import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "./Button"

const meta = {
  title: "按鈕/紙紋按鈕",
  component: Button,
  args: { kind: "primary", children: "確認", onClick: () => {} },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Kinds: Story = {
  name: "四種與停用",
  render: (args) => (
    <div className="flex flex-wrap gap-[12px]">
      <Button {...args} kind="primary">
        主要
      </Button>
      <Button {...args} kind="secondary">
        次要
      </Button>
      <Button {...args} kind="gold">
        金色
      </Button>
      <Button {...args} kind="danger">
        危險
      </Button>
      <Button {...args} disabled>
        停用
      </Button>
    </div>
  ),
}

export const WithAmount: Story = {
  name: "帶金額",
  args: { children: "購買", amount: 12500 },
  render: (args) => (
    <div className="flex gap-[12px]">
      <Button {...args} />
      <Button {...args} disabled />
    </div>
  ),
}
