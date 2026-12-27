import type { Meta, StoryObj } from "@storybook/react-vite"
import { MinusIcon, PlusIcon } from "./icons"
import { RoundButton } from "./RoundButton"

const meta = {
  title: "按鈕/圓鈕",
  component: RoundButton,
  args: { label: "增加", children: <PlusIcon />, onClick: () => {} },
} satisfies Meta<typeof RoundButton>

export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  name: "平常、停用、小的",
  render: (args) => (
    <div className="flex gap-[12px]">
      <RoundButton {...args} label="減少">
        <MinusIcon />
      </RoundButton>
      <RoundButton {...args} />
      <RoundButton {...args} disabled />
      <RoundButton {...args} size="small" />
    </div>
  ),
}
