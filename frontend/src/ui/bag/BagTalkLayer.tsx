import type { ReactNode } from "react"
import {
  entranceTalk,
  inactiveQuestionTalk,
  itemCardTalk,
  loadFailureTalk,
  type BagOption,
  type BagTalk,
  type CardOrigin,
  type ItemCardAction,
  type Talk,
} from "../../game/bagTalk"
import type { CharacterVo } from "../../game/character"
import { portraitOffset } from "../../game/characterScreen"
import type { WornEquipment } from "../../game/equipmentActivity"
import type { EquipmentSlot, InventoryItem } from "../../game/inventory"
import { portraitKey } from "../../game/portrait"
import { portraitFigure } from "../../render/portraitFigure"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"
import type { BagData } from "./EquipmentPage"
import { InactiveEquipmentCard } from "./InactiveEquipmentCard"
import { ItemCard } from "./ItemCard"

// 開著的道具卡：哪一件、在背包裡還是身上哪一欄、從哪裡開的
export type ItemCardStep = {
  readonly kind: "card"
  readonly item: InventoryItem
  readonly location: "bag" | EquipmentSlot
  readonly origin: CardOrigin
}

// 換上或卸下會讓這些裝備失效，先問
export type InactiveQuestionStep = {
  readonly kind: "question"
  readonly action: "equip" | "unequip"
  readonly card: ItemCardStep
  readonly equipment: readonly WornEquipment[]
}

// 動作的結果；next 是點掉之後接著說的，沒有就收起
export type OutcomeStep = {
  readonly kind: "outcome"
  readonly speech: BagTalk
  readonly serial: number
  readonly next: BagStep | null
}

// 主角在前層說的事；serial 是第幾次的結果
export type BagStep =
  | { readonly kind: "entrance" }
  | { readonly kind: "loadFailure"; readonly serial: number }
  | ItemCardStep
  | InactiveQuestionStep
  | OutcomeStep

export type BagStepActions = {
  readonly openPlace: (place: "equipment" | "bag") => void
  readonly retry: () => void
  readonly leave: () => void
  readonly chooseOnCard: (action: ItemCardAction, card: ItemCardStep) => void
  readonly answerQuestion: (action: "confirm" | "cancel", question: InactiveQuestionStep) => void
  // 說完了：接著說 next，沒有就收起
  readonly proceed: (next: BagStep | null) => void
}

type Props = {
  open: boolean
  step: BagStep
  character: CharacterVo
  // 開卡時一定已經讀到
  data: BagData | null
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

const dialogueOf = ({ step, character, data, actions }: Props): DialogueBoxProps => {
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
    case "card": {
      if (data === null) return choice(name, entranceTalk, actions.openPlace)
      const { item, location, origin } = step
      return {
        ...choice(name, itemCardTalk(item, location, origin, data), (action) =>
          actions.chooseOnCard(action, step),
        ),
        card: <ItemCard item={item} location={location} data={data} />,
      }
    }
    case "question":
      return {
        ...choice(name, inactiveQuestionTalk(step.action), (action) =>
          actions.answerQuestion(action, step),
        ),
        card: <InactiveEquipmentCard equipment={step.equipment} />,
      }
    case "outcome":
      return {
        ...speech(name, step.speech, step.serial),
        onAdvance: () => actions.proceed(step.next),
      }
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
