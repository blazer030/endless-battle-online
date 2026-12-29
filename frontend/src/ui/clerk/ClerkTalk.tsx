import type { ReactNode } from "react"
import lise from "../../assets/title/clerk.webp"
import type { ButtonKind } from "../kit/classes"
import { TalkLayer } from "../kit/TalkLayer"

type Option<Action> = {
  readonly action: Action
  readonly label: string
  readonly kind?: ButtonKind
  readonly disabled?: boolean
}

// 莉瑟說的一段話；沒有選項時點哪裡都是 close
type Talk<Action> = {
  readonly line: string
  readonly result?: { readonly kind: "success" | "failure" | "warning"; readonly text: string }
  readonly options: readonly Option<Action>[]
}

// serial 是第幾次的結果；hops 是再做一次的結果，打勾要彈一下
export type Speech<Action> = {
  readonly talk: Talk<Action>
  readonly serial: number
  readonly hops?: boolean
  readonly card?: ReactNode
}

type Props<Action> = {
  open: boolean
  // 招呼時後面還沒有東西要壓暗
  dimmed: boolean
  speech: Speech<Action>
  // 沒有資料卡時選項也跟資料卡一樣寬
  wideOptions?: boolean
  onSelect: (action: NoInfer<Action> | "close") => void
  children: ReactNode
}

const portrait = { source: lise, left: -6, height: 720, aboveBottom: 560 }

// 莉瑟在前層說話：勳章所與任務板共用；close 與 leave 是裝置返回鍵會選的
export const ClerkTalk = <Action extends string>({
  open,
  dimmed,
  speech,
  wideOptions,
  onSelect,
  children,
}: Props<Action>) => {
  const { talk, serial, hops, card } = speech
  const { line, result, options } = talk
  const spoken = { name: "莉瑟", line, result: result && { ...result, serial, hops }, card }
  return (
    <TalkLayer
      open={open}
      dimmed={dimmed}
      portrait={portrait}
      wideOptions={wideOptions}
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
