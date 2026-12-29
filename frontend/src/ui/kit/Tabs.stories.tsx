import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Tabs } from "./Tabs"

const parts = ["武器", "頭部", "身體", "手部", "腳部", "道具", "材料"]

const Example = ({ empty }: { empty: string[] }) => {
  const [selected, setSelected] = useState(parts[0])
  return (
    <div className="w-[374px]">
      <Tabs
        label="部位"
        tabs={parts.map((part) => ({ id: part, label: part, empty: empty.includes(part) }))}
        selected={selected}
        onSelect={setSelected}
      />
    </div>
  )
}

const meta = {
  title: "面板/分頁",
  component: Example,
  args: { empty: [] },
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof Example>

export default meta
type Story = StoryObj<typeof meta>

export const Selectable: Story = { name: "選一個" }
export const SomeEmpty: Story = { name: "有的分頁沒有東西", args: { empty: ["頭部", "手部"] } }
export const SelectedEmpty: Story = {
  name: "選中的沒有東西：換到第一個有的",
  args: { empty: ["武器", "頭部"] },
}
export const AllEmpty: Story = { name: "全部沒有東西", args: { empty: parts } }

const missionTabs = [
  { id: "daily", label: "每日", count: 2 },
  { id: "regular", label: "一般", count: null },
]
const FittedExample = () => {
  const [selected, setSelected] = useState("daily")
  return (
    <div className="w-[374px]">
      <Tabs
        label="委託"
        tabs={missionTabs}
        selected={selected}
        look="fitted"
        aside="6 小時後重置"
        onSelect={setSelected}
      />
    </div>
  )
}
export const Fitted: Story = { name: "有數量、右邊有字", render: () => <FittedExample /> }
