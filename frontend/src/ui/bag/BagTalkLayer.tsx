import type { ReactNode } from "react"
import {
  entranceTalk,
  loadFailureTalk,
  type BagOption,
  type BagTalk,
  type Talk,
} from "../../game/bagTalk"
import type { CharacterVo } from "../../game/character"
import { portraitOffset } from "../../game/characterScreen"
import { portraitKey } from "../../game/portrait"
import { portraitFigure } from "../../render/portraitFigure"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"

// 主角在前層說的事；serial 是第幾次的結果
export type BagStep =
  { readonly kind: "entrance" } | { readonly kind: "loadFailure"; readonly serial: number }

export type BagStepActions = {
  readonly openPlace: (place: "equipment" | "bag") => void
  readonly retry: () => void
  readonly leave: () => void
}

type Props = {
  open: boolean
  step: BagStep
  character: CharacterVo
  actions: BagStepActions
  children: ReactNode
}

const PortraitHeight = 560
const FeetCenter = 122

// 不同職業的立繪寬度不同，讓腳的中心都落在同一個地方
const portraitOf = ({ jobId, sex }: CharacterVo) => {
  const key = portraitKey(jobId, sex)
  return {
    portraitKey: key,
    height: PortraitHeight,
    left:
      FeetCenter -
      portraitFigure(key, PortraitHeight).width / 2 -
      portraitOffset(jobId, sex) * PortraitHeight,
  }
}

const speech = (name: string, { line, result }: BagTalk, serial = 0) => ({
  name,
  line,
  result: result && { ...result, serial },
})

const optionsOf = <Action extends string>(
  options: readonly BagOption<Action>[],
  onSelect: (action: Action) => void,
) => options.map(({ action, ...option }) => ({ ...option, onSelect: () => onSelect(action) }))

const choice = <Action extends string>(
  name: string,
  talk: Talk<Action>,
  onSelect: (action: Action) => void,
  serial?: number,
) => ({ ...speech(name, talk, serial), options: optionsOf(talk.options, onSelect) })

const dialogueOf = ({ step, character, actions }: Props): DialogueBoxProps => {
  const { name } = character
  switch (step.kind) {
    case "entrance":
      return choice(name, entranceTalk, actions.openPlace)
    case "loadFailure":
      return choice(
        name,
        loadFailureTalk,
        (action) => (action === "retry" ? actions.retry() : actions.leave()),
        step.serial,
      )
  }
}

export const BagTalkLayer = (props: Props) => (
  <TalkLayer
    open={props.open}
    // 入口後面還沒有東西要壓暗
    dimmed={props.step.kind !== "entrance"}
    portrait={portraitOf(props.character)}
    {...dialogueOf(props)}
  >
    {props.children}
  </TalkLayer>
)
