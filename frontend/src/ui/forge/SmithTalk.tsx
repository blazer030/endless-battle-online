import type { ReactNode } from "react"
import smith from "../../assets/forge/smith.webp"
import { forgeLists, type ForgeData, type ForgeList } from "../../game/forgePlaces"
import type { ForgeStep } from "../../game/forgeTalk"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"
import { ForgeTalkCard } from "./ForgeTalkCard"
import { speechOf, type Talk } from "./smithSpeech"

const SmithName = "洛岡"

type SmithTalkHandlers = {
  onSelectList: (list: ForgeList) => void
  onSend: (step: ForgeStep, from: Talk) => void
  // 確認時改了安全精鍊石或數量
  onChange: (step: ForgeStep) => void
  onShow: (talk: Talk) => void
  onClose: () => void
  onRetryLoad: () => void
  // 讀取失敗時離開的選項
  leaveLabel: string
  onLeave: () => void
}

type Props = SmithTalkHandlers & {
  open: boolean
  dimmed: boolean
  // 沒有要說的事時是 null，說入口的選單
  talk: Talk | null
  data: ForgeData | null
  children: ReactNode
}

// 要說的東西已經不在時是 null
const dialogueOf = (
  talk: Talk,
  data: ForgeData | null,
  { onSend, onChange, onShow, onClose, onRetryLoad, onLeave, leaveLabel }: SmithTalkHandlers,
): DialogueBoxProps | null => {
  if (talk.kind === "loadFailure")
    return {
      name: SmithName,
      line: "爐子出了點毛病，\n我再看看。",
      result: { kind: "failure", text: "讀取失敗", serial: talk.serial },
      options: [
        { label: "再試一次", kind: "primary", onSelect: onRetryLoad },
        { label: leaveLabel, isWayBack: true, onSelect: onLeave },
      ],
    }
  if (talk.kind === "failure")
    return {
      name: SmithName,
      line: talk.line,
      result: { kind: "failure", text: talk.text, serial: talk.serial },
      onAdvance: () => onShow(talk.back),
    }

  const speech = speechOf(talk, data)
  if (speech === null) return null
  const { result, line, card, action, close } = speech
  const step = talk.kind === "confirmation" ? talk.step : null
  const serial = talk.kind === "outcome" ? talk.serial : 0
  const isRepeat = talk.kind === "outcome" && talk.attempt > 1
  const base = {
    name: SmithName,
    line,
    result: result && {
      ...result,
      serial,
      note: isRepeat ? `第 ${talk.attempt} 次` : undefined,
      hops: isRepeat,
    },
    card: (
      <ForgeTalkCard
        card={card}
        hop={isRepeat ? serial : null}
        onSafeStoneChange={(useSafeStone) => {
          if (step?.kind === "refine") onChange({ ...step, useSafeStone })
        }}
        onCountChange={(count) => {
          if (step?.kind === "synthesis") onChange({ ...step, count })
        }}
      />
    ),
  }
  if (action === null || close === null) return { ...base, onAdvance: onClose }
  const next = action.step
  return {
    ...base,
    options: [
      {
        label: action.label,
        kind: action.danger ? "danger" : "primary",
        disabled: next === null,
        onSelect: () => {
          if (next !== null) onSend(next, talk)
        },
      },
      { label: close, isWayBack: true, onSelect: onClose },
    ],
  }
}

// 前層：入口的選單，或洛岡正在說的確認、結果與失敗
export const SmithTalk = ({ open, dimmed, talk, data, children, ...handlers }: Props) => {
  const spoken = talk === null ? null : dialogueOf(talk, data, handlers)
  const dialogue = spoken ?? {
    name: SmithName,
    line: "爐子剛燒旺。\n今天要敲點什麼？",
    options: forgeLists.map(({ id, name }) => ({
      label: name,
      onSelect: () => handlers.onSelectList(id),
    })),
  }
  return (
    <TalkLayer
      open={open}
      dimmed={dimmed}
      isMenu={spoken === null}
      portrait={{ source: smith, left: -22 }}
      {...dialogue}
    >
      {children}
    </TalkLayer>
  )
}
