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
const Example = ({
  dialogue,
  startOpen = true,
  dimmed,
}: {
  dialogue: (close: () => void) => DialogueBoxProps
  startOpen?: boolean
  dimmed?: boolean
}) => {
  const [open, setOpen] = useState(startOpen)
  return (
    <StoryStage talking={open}>
      <TalkLayer
        open={open}
        dimmed={dimmed}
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
  result: { kind: "success", text: "合成成功", serial: 1 },
  line: "成了，拿好。",
  onAdvance: close,
}))
export const Failure = story("失敗（晃一次）", (close) => ({
  name: "葛雷",
  result: { kind: "failure", text: "合成失敗", serial: 1 },
  line: "唔，爐子不聽話。",
  onAdvance: close,
}))
export const Warning = story("提醒", (close) => ({
  name: "葛雷",
  result: { kind: "warning", text: "魔石可能會碎", serial: 1 },
  line: "拆下來的石頭\n大多保不住，要拆嗎？",
  options: [
    { label: "拆下", kind: "danger", onSelect: close },
    { label: "取消", onSelect: close },
  ],
}))

export const WithCard = story("有資料卡的確認", (close) => ({
  name: "葛雷",
  line: "要敲上去了。\n準備好了嗎？",
  card: (
    <>
      <b>木杖 +1</b>
      <p className="m-0 text-[13px]">成功率 81%</p>
    </>
  ),
  options: [
    { label: "精鍊", kind: "primary", onSelect: close },
    { label: "取消", onSelect: close },
  ],
}))

export const WithWideCard = story("寬的資料卡（內容多）", (close) => ({
  name: "收尾者",
  line: "再多練練，\n這招還能更強。",
  wideCard: true,
  card: (
    <>
      <b>Lv 4 → Lv 5</b>
      {Array.from({ length: 24 }, (_, index) => (
        <p key={index} className="m-0 text-[13px]">
          傷害 {120 + index * 5}% → {125 + index * 5}%
        </p>
      ))}
    </>
  ),
  options: [
    { label: "升級", kind: "primary", amount: 40000, onSelect: close },
    { label: "取消", isWayBack: true, onSelect: close },
  ],
}))

export const JobPortrait: StoryObj = {
  name: "職業立繪",
  render: () => (
    <StoryStage talking>
      <TalkLayer
        open
        portrait={{ portraitKey: "job-6-male", height: 560, left: -62 }}
        name="收尾者"
        line={"出發前，\n我該先整理哪邊？"}
        options={[
          { label: "裝備", onSelect: () => {} },
          { label: "背包", onSelect: () => {} },
        ]}
        dimmed={false}
      >
        <TopBar>
          <BackButton label="城鎮" onClick={() => {}} />
          <MoneyPill amount={1250} />
        </TopBar>
      </TalkLayer>
    </StoryStage>
  ),
}

export const Showcase: StoryObj = {
  name: "東西放大在中間",
  render: () => (
    <StoryStage talking>
      <TalkLayer
        open
        portrait={{ portraitKey: "job-6-male", height: 560, left: -62 }}
        name="收尾者"
        result={{ kind: "success", text: "打開了 魔石寶箱", serial: 1 }}
        line={"我拿到這個！\n剩 2 個，還要開嗎？"}
        options={[
          { label: "再開一個", kind: "primary", onSelect: () => {} },
          { label: "收好", onSelect: () => {} },
        ]}
        showcase={
          <div className="absolute inset-x-[60px] top-[100px] h-[200px] rounded-[10px] bg-secondary-50/20" />
        }
      >
        <TopBar>
          <BackButton label="返回" onClick={() => {}} />
          <MoneyPill amount={1250} />
        </TopBar>
      </TalkLayer>
    </StoryStage>
  ),
}

// 前層不收起，每按一次「再精鍊」都再晃一次
const FailingAgain = () => {
  const [serial, setSerial] = useState(1)
  return (
    <Example
      dialogue={(close) => ({
        name: "葛雷",
        result: { kind: "failure", text: "精鍊失敗", serial },
        line: "唔，石頭碎了。",
        options: [
          { label: "再精鍊", kind: "primary", onSelect: () => setSerial((count) => count + 1) },
          { label: "算了", onSelect: close },
        ],
      })}
    />
  )
}
export const Failures: StoryObj = { name: "連續失敗（每次都晃）", render: () => <FailingAgain /> }

// 景深：開著時背景圖與面板失焦，返回列、人物與對話框清楚；收起就還原
const greeting = (close: () => void): DialogueBoxProps => ({
  name: "葛雷",
  line: "鐵砧空著呢。\n今天要敲什麼？",
  onAdvance: close,
})
export const DepthDimmed: StoryObj = {
  name: "景深：開著、壓暗",
  render: () => <Example dialogue={greeting} />,
}
export const DepthNotDimmed: StoryObj = {
  name: "景深：開著、不壓暗",
  render: () => <Example dialogue={greeting} dimmed={false} />,
}
export const DepthClosed: StoryObj = {
  name: "景深：收起（按「合成」打開）",
  render: () => <Example dialogue={greeting} startOpen={false} />,
}
