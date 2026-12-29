import { useState, type ReactNode } from "react"
import barton from "../../assets/companions/barton.webp"
import mira from "../../assets/companions/mira.webp"
import type { KeeperLines } from "../../game/companionsTalk"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"

type Options = NonNullable<DialogueBoxProps["options"]>

export type KeeperSpeech = KeeperLines & {
  // 第幾次的結果：換了才算新的一次
  readonly serial?: number
  readonly card?: ReactNode
  readonly wideCard?: boolean
  readonly cardScrollsInside?: boolean
  // 打招呼：後面沒有東西要壓暗。menu 是有選項的招呼，返回鍵歸上面的返回鈕
  readonly greeting?: "advance" | "menu"
} & (
    | { readonly options: Options; readonly onAdvance?: undefined }
    | { readonly options?: undefined; readonly onAdvance: () => void }
  )

const keepers = {
  mira: { name: "米菈", portrait: { source: mira, left: -6, height: 720, aboveBottom: 500 } },
  barton: { name: "巴頓", portrait: { source: barton, left: -14, height: 720, aboveBottom: 500 } },
}

const nothing: KeeperSpeech = { line: "", onAdvance: () => {} }

type Props = {
  keeper: keyof typeof keepers
  // 沒有在說話是 null
  speech: KeeperSpeech | null
  children: ReactNode
}

// 米菈、巴頓在前層說話；說完之後內容留著，淡出的過程才不會變空
export const KeeperTalk = ({ keeper, speech, children }: Props) => {
  const [kept, setKept] = useState(speech ?? nothing)
  if (speech !== null && speech !== kept) setKept(speech)
  const { line, result, serial = 0, greeting, options, onAdvance } = kept
  const { card, wideCard, cardScrollsInside } = kept
  const { name, portrait } = keepers[keeper]
  const spoken = {
    name,
    line,
    result: result && { ...result, serial },
    card,
    wideCard,
    cardScrollsInside,
  }
  return (
    <TalkLayer
      open={speech !== null}
      dimmed={greeting === undefined}
      isMenu={greeting === "menu"}
      portrait={portrait}
      {...spoken}
      {...(options === undefined ? { onAdvance } : { options })}
    >
      {children}
    </TalkLayer>
  )
}
