import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { SegmentedControl } from "./SegmentedControl"

const choices = ["全部", "攻擊", "輔助"] as const

const Example = () => {
  const [selected, setSelected] = useState<(typeof choices)[number]>("全部")
  return (
    <SegmentedControl label="類型" choices={choices} selected={selected} onSelect={setSelected} />
  )
}

const meta = {
  title: "面板/三選一",
  component: Example,
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof Example>

export default meta

export const Selectable: StoryObj<typeof meta> = { name: "選一個" }
