import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "./Button"
import { DialogueBox, type DialogueBoxProps } from "./DialogueBox"
import { StoryStage } from "./StoryStage"

// 有選項與沒選項是兩種 props，用 render 給整組
const story = (name: string, props: DialogueBoxProps): StoryObj => ({
  name,
  render: () => (
    <StoryStage height={400}>
      <DialogueBox {...props} />
    </StoryStage>
  ),
})

const meta: Meta = { title: "對話/對話框" }

export default meta

const onAdvance = () => {}
const onSelect = () => {}

export const Speaking = story("說話", {
  name: "葛雷",
  line: "鐵砧空著呢。\n今天要敲什麼？",
  onAdvance,
})
export const Choosing = story("選項", {
  name: "葛雷",
  line: "今天想做什麼？",
  options: [
    { label: "精鍊", kind: "primary", amount: 1250, onSelect },
    { label: "鑲嵌", onSelect },
    { label: "合成", disabled: true, onSelect },
  ],
})
export const SharedRow = story("並排的選項", {
  name: "收尾者",
  line: "我要換上這件嗎？",
  card: "鐵劍 +3",
  options: [
    { label: "裝備", kind: "primary", onSelect },
    { label: "賣出", sharesRow: true, onSelect },
    { label: "取消", sharesRow: true, onSelect },
  ],
})
export const LoneSharedOption = story("並排的只有一個", {
  name: "收尾者",
  line: "拿去勳章所，\n我能換些好東西。",
  card: "大陸勳章",
  options: [{ label: "取消", sharesRow: true, onSelect }],
})
export const Confirming = story("確認（主題）", {
  name: "瑪莎",
  subject: { name: "學徒閣樓", note: "經驗 ×1.10・8 小時" },
  line: "床已經鋪好囉，\n要住下來嗎？",
  options: [
    { label: "入住", kind: "primary", amount: 600, onSelect },
    { label: "取消", onSelect },
  ],
})
export const Success = story("成功", {
  name: "葛雷",
  result: { kind: "success", text: "精鍊成功", serial: 1 },
  line: "成了，拿好。",
  onAdvance,
})
export const Counted = story("成功（第幾次）", {
  name: "葛雷",
  result: { kind: "success", text: "精鍊成功", serial: 1, note: "第 2 次" },
  line: "成了，拿好。",
  onAdvance,
})
export const Failure = story("失敗（晃一次）", {
  name: "葛雷",
  result: { kind: "failure", text: "精鍊失敗", serial: 1 },
  line: "唔，石頭碎了。",
  onAdvance,
})
export const Warning = story("提醒", {
  name: "葛雷",
  result: { kind: "warning", text: "魔石可能會碎", serial: 1 },
  line: "拆下來的石頭\n大多保不住，要拆嗎？",
  onAdvance,
})
export const Nobody = story("沒有名牌", {
  result: { kind: "failure", text: "讀取失敗", serial: 1 },
  line: "公會那邊沒有回音……",
  options: [{ label: "重試", kind: "primary", onSelect }],
})
export const Asking = story("輸入區", {
  name: "葛雷",
  line: "要刻什麼名字？",
  input: (
    <>
      <input
        className="box-border h-[44px] w-full rounded-[6px] border-0 px-[12px] text-[16px]"
        aria-label="名字"
      />
      <Button kind="primary" onClick={onSelect}>
        就這樣
      </Button>
    </>
  ),
})
