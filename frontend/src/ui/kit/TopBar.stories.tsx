import type { Meta, StoryObj } from "@storybook/react-vite"
import { BackButton } from "./BackButton"
import { MoneyPill } from "./MoneyPill"
import { StoryStage } from "./StoryStage"
import { TopBar } from "./TopBar"

const meta = {
  title: "頂列/場景上緣",
  component: TopBar,
  args: {
    children: (
      <>
        <BackButton label="市集" onClick={() => {}} />
        <MoneyPill amount={1250} />
      </>
    ),
  },
  decorators: [
    (Story) => (
      <StoryStage height={300}>
        <Story />
      </StoryStage>
    ),
  ],
} satisfies Meta<typeof TopBar>

export default meta

export const Default: StoryObj<typeof meta> = { name: "疊在場景上" }
