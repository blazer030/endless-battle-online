import type { ReactNode } from "react"
import innkeeper from "../../assets/inn/innkeeper.webp"
import type { InnRoom } from "../../game/inn"
import {
  bookingConfirmation,
  entranceLine,
  InnkeeperName,
  innOutcomes,
  innPanelNames,
  innPanels,
  type InnArrival,
  type InnOutcome,
  type InnPanel,
} from "../../game/innTalk"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"

// 瑪莎在前層說的事；serial 是第幾次的結果
export type Talk =
  | { readonly kind: "booking"; readonly room: InnRoom }
  | { readonly kind: "outcome"; readonly outcome: InnOutcome; readonly serial: number }

type Props = {
  open: boolean
  dimmed: boolean
  // 沒有要說的事時是 null，說入口的選單
  talk: Talk | null
  arrival: InnArrival
  // 正在住的那一間
  stay: InnRoom | undefined
  onOpenPanel: (panel: InnPanel) => void
  onBook: (room: InnRoom) => void
  onClose: () => void
  onRetryLoad: () => void
  onLeave: () => void
  children: ReactNode
}

const dialogueOf = ({
  talk,
  arrival,
  stay,
  onOpenPanel,
  onBook,
  onClose,
  onRetryLoad,
  onLeave,
}: Props): DialogueBoxProps => {
  if (talk === null)
    return {
      name: InnkeeperName,
      line: entranceLine(arrival, stay !== undefined),
      options: innPanels.map((panel) => ({
        label: innPanelNames[panel],
        onSelect: () => onOpenPanel(panel),
      })),
    }
  if (talk.kind === "booking") {
    const { room } = talk
    return {
      name: InnkeeperName,
      ...bookingConfirmation(room, stay),
      options: [
        { label: "入住", kind: "primary", amount: room.price, onSelect: () => onBook(room) },
        { label: "取消", isWayBack: true, onSelect: onClose },
      ],
    }
  }
  const { kind, text, line } = innOutcomes[talk.outcome]
  const speech = { name: InnkeeperName, line, result: { kind, text, serial: talk.serial } }
  if (talk.outcome !== "loadFailed") return { ...speech, onAdvance: onClose }
  return {
    ...speech,
    options: [
      { label: "再試一次", kind: "primary", onSelect: onRetryLoad },
      { label: "回市集", isWayBack: true, onSelect: onLeave },
    ],
  }
}

// 前層：入口的選單，或瑪莎正在說的確認、結果與失敗
export const InnkeeperTalk = (props: Props) => (
  <TalkLayer
    open={props.open}
    dimmed={props.dimmed}
    isMenu={props.talk === null}
    portrait={{ source: innkeeper, left: -30 }}
    {...dialogueOf(props)}
  >
    {props.children}
  </TalkLayer>
)
