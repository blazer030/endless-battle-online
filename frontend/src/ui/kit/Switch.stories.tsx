import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Switch } from "./Switch"

const Example = ({ initial, disabled }: { initial: boolean; disabled?: boolean }) => {
  const [on, setOn] = useState(initial)
  return (
    <div className="w-[184px]">
      <Switch name="安全精鍊石" note="持有 2" on={on} disabled={disabled} onChange={setOn} />
    </div>
  )
}

const meta = {
  title: "按鈕/開關",
  component: Example,
  args: { initial: false },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof Example>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = { name: "關" }
export const On: Story = { name: "開", args: { initial: true } }
export const Disabled: Story = { name: "停用", args: { disabled: true } }
