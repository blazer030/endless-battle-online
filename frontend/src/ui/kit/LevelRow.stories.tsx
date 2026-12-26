import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { LevelRow } from "./LevelRow"

const Example = () => {
  const [selected, setSelected] = useState(1)
  return (
    <div className="w-[374px]">
      <LevelRow
        levels={Array.from({ length: 10 }, (_, index) => index + 1)}
        selected={selected}
        onSelect={setSelected}
      />
    </div>
  )
}

const meta = {
  title: "面板/等級列",
  component: Example,
  globals: { backgrounds: { value: "panel" } },
} satisfies Meta<typeof Example>

export default meta

export const Selectable: StoryObj<typeof meta> = { name: "選一級" }
