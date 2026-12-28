import { useState, type ReactNode } from "react"
import type { CharacterVo } from "../../game/character"
import type { CharacterTalk } from "../../game/characterTalk"
import { portraitKey } from "../../game/portrait"
import { speakerFigure } from "../../render/portraitPoints"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"

type Card = Pick<DialogueBoxProps, "card" | "wideCard" | "reportCard">

// 主角說的一步：有選項的只能選，沒有的點哪裡都往下
export type HeroSpeech = CharacterTalk &
  Card &
  (
    | { options: NonNullable<DialogueBoxProps["options"]>; onAdvance?: undefined }
    | { options?: undefined; onAdvance: () => void }
  )

type Props = {
  character: Pick<CharacterVo, "name" | "jobId" | "sex">
  // 沒在說話是 null
  speech: HeroSpeech | null
  // 第幾次失敗：連續失敗每次都晃
  serial: number
  children: ReactNode
}

// 冒險頁與地圖的前層：主角自己說話，後面的舞台與面板退後
export const HeroTalk = ({ character, speech, serial, children }: Props) => {
  // 收起時台詞留著淡出
  const [last, setLast] = useState(speech)
  if (speech !== null && speech !== last) setLast(speech)
  const shown = speech ?? last
  const key = portraitKey(character.jobId, character.sex)
  const { result, ...dialogue } = shown ?? { line: "", onAdvance: () => {} }
  return (
    <TalkLayer
      open={speech !== null}
      portrait={{ portraitKey: key, ...speakerFigure(key) }}
      name={character.name}
      result={result && { ...result, serial }}
      {...dialogue}
    >
      {children}
    </TalkLayer>
  )
}
