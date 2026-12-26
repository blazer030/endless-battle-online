import type { Meta, StoryObj } from "@storybook/react-vite"
import { MoneyPill } from "./MoneyPill"

const meta = {
  title: "頂列/金錢",
  component: MoneyPill,
  args: { amount: 51303076 },
} satisfies Meta<typeof MoneyPill>

export default meta

export const Default: StoryObj<typeof meta> = { name: "平常" }
