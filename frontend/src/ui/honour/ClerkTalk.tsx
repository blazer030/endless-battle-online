import type { ReactNode } from "react"
import lise from "../../assets/title/clerk.webp"
import type { HonourAction, HonourTalk } from "../../game/honourTalk"
import { TalkLayer } from "../kit/TalkLayer"

// serial 是第幾次的結果；hops 是換到道具，打勾要彈一下
export type Speech = {
  readonly talk: HonourTalk
  readonly serial: number
  readonly hops?: boolean
  readonly card?: ReactNode
}

type Props = {
  open: boolean
  // 招呼時後面還沒有東西要壓暗
  dimmed: boolean
  speech: Speech
  onSelect: (action: HonourAction) => void
  children: ReactNode
}

const portrait = { source: lise, left: -6, height: 720, aboveBottom: 560 }

// 莉瑟在前層說話；沒有選項時點哪裡都是 close
export const ClerkTalk = ({ open, dimmed, speech, onSelect, children }: Props) => {
  const { talk, serial, hops, card } = speech
  const { line, result, options } = talk
  const spoken = { name: "莉瑟", line, result: result && { ...result, serial, hops }, card }
  return (
    <TalkLayer
      open={open}
      dimmed={dimmed}
      portrait={portrait}
      {...spoken}
      {...(options.length > 0
        ? {
            options: options.map(({ action, ...option }) => ({
              ...option,
              isWayBack: action === "close" || action === "leave",
              onSelect: () => onSelect(action),
            })),
          }
        : { onAdvance: () => onSelect("close") })}
    >
      {children}
    </TalkLayer>
  )
}
