import type { Meta, StoryObj } from "@storybook/react-vite"
import { BackButton } from "./BackButton"

const meta = {
  title: "頂列/返回",
  component: BackButton,
  args: { label: "市集", onClick: () => {} },
} satisfies Meta<typeof BackButton>

export default meta

export const Default: StoryObj<typeof meta> = { name: "平常" }
