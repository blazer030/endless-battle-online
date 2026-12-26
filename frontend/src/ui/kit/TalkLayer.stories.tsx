import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import smith from "../../assets/forge/smith.webp"
import { BackButton } from "./BackButton"
import type { DialogueBoxProps } from "./DialogueBox"
import { MoneyPill } from "./MoneyPill"
import { Panel } from "./Panel"
import { StoryStage } from "./StoryStage"
import { TalkLayer } from "./TalkLayer"
import { TopBar } from "./TopBar"

// 說完（或選完）就收起；按面板的「合成」再打開
const Example = ({ dialogue }: { dialogue: (close: () => void) => DialogueBoxProps }) => {
  const [open, setOpen] = useState(true)
  return (
    <StoryStage>
      <TalkLayer
        open={open}
        portrait={{ source: smith, left: -22 }}
        {...dialogue(() => setOpen(false))}
      >
        <TopBar>
          <BackButton label="市集" onClick={() => {}} />
          <MoneyPill amount={1250} />
        </TopBar>
        <Panel
          title="熔爐"
          action={{ label: "合成", text: "可以做 3 次", onAction: () => setOpen(true) }}
        >
          <p className="m-0 h-[480px] px-[14px]">面板內容</p>
        </Panel>
      </TalkLayer>
    </StoryStage>
  )
}

const story = (name: string, dialogue: (close: () => void) => DialogueBoxProps): StoryObj => ({
  name,
  render: () => <Example dialogue={dialogue} />,
})

const meta: Meta = { title: "對話/前層" }

export default meta

export const Speaking = story("說話", (close) => ({
  name: "葛雷",
  line: "鐵砧空著呢。\n今天要敲什麼？",
  onAdvance: close,
}))
export const Choosing = story("有選項", (close) => ({
  name: "葛雷",
  line: "材料給我，\n剩下的交給爐子。",
  options: [
    { label: "合成", kind: "primary", amount: 1250, onSelect: close },
    { label: "取消", onSelect: close },
  ],
}))
export const Success = story("成功", (close) => ({
  name: "葛雷",
  result: { kind: "success", text: "合成成功" },
  line: "成了，拿好。",
  onAdvance: close,
}))
export const Failure = story("失敗（晃一次）", (close) => ({
  name: "葛雷",
  result: { kind: "failure", text: "合成失敗" },
  line: "唔，爐子不聽話。",
  onAdvance: close,
}))
export const Warning = story("提醒", (close) => ({
  name: "葛雷",
  result: { kind: "warning", text: "魔石可能會碎" },
  line: "拆下來的石頭\n大多保不住，要拆嗎？",
  options: [
    { label: "拆下", kind: "danger", onSelect: close },
    { label: "取消", onSelect: close },
  ],
}))
