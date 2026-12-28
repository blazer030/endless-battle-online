import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { LevelSlider } from "./LevelSlider"

const Example = ({ maximum, marked }: { maximum: number; marked: readonly number[] }) => {
  const [level, setLevel] = useState(1)
  return (
    <div className="flex w-[320px] items-center gap-[20px] text-secondary-50">
      <b className="w-[20px]">{level}</b>
      <div className="flex-1">
        <LevelSlider
          label="重斬等級"
          level={level}
          maximum={maximum}
          marked={marked}
          onChange={setLevel}
        />
      </div>
    </div>
  )
}

const meta = {
  title: "滑桿/等級",
  component: Example,
  args: { maximum: 10, marked: [5, 10] },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof Example>

export default meta
type Story = StoryObj<typeof meta>

export const TenLevels: Story = { name: "10 級，大點在 5 與 10" }
export const FiveLevels: Story = { name: "5 級，大點在 5", args: { maximum: 5, marked: [5] } }
