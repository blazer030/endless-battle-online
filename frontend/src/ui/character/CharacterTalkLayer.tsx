import type { ReactNode } from "react"
import {
  loadFailureTalk,
  signOutLine,
  skillTalk,
  type CharacterTalk,
  type SkillGain,
} from "../../game/characterTalk"
import type { LearnableSkill } from "../../game/skillOverview"
import { speakerFigure } from "../../render/portraitPoints"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"
import { SkillCard } from "./SkillCard"

// 主角說的事
export type Speech =
  | { readonly kind: "loadFailure" }
  | { readonly kind: "signOut" }
  // gain：剛學會或剛升級
  | { readonly kind: "skill"; readonly skill: LearnableSkill; readonly gain?: SkillGain }
  | { readonly kind: "learnFailure"; readonly talk: CharacterTalk; readonly skillId: string }

type Props = {
  open: boolean
  speech: Speech
  // 第幾次的結果
  serial: number
  name: string
  portraitKey: string
  onLearn: (skill: LearnableSkill) => void
  onOpenSkill: (skillId: string) => void
  onClose: () => void
  onSignOut: () => void
  onRetryLoad: () => void
  onLeave: () => void
  children: ReactNode
}

const dialogueOf = ({ speech, serial, name, ...props }: Props): DialogueBoxProps => {
  const resultOf = ({ line, result }: CharacterTalk) => ({
    name,
    line,
    result: result && { ...result, serial },
  })
  switch (speech.kind) {
    case "loadFailure":
      return {
        ...resultOf(loadFailureTalk),
        options: [
          { label: "再試一次", kind: "primary", onSelect: props.onRetryLoad },
          { label: "回城鎮", isWayBack: true, onSelect: props.onLeave },
        ],
      }
    case "signOut":
      return {
        name,
        line: signOutLine,
        options: [
          { label: "登出", kind: "primary", onSelect: props.onSignOut },
          { label: "取消", isWayBack: true, onSelect: props.onClose },
        ],
      }
    case "learnFailure":
      return {
        ...resultOf(speech.talk),
        onAdvance: () => props.onOpenSkill(speech.skillId),
      }
    case "skill": {
      const { card, action, closeLabel, ...talk } = skillTalk(speech.skill, speech.gain)
      const step = {
        ...resultOf(talk),
        card: <SkillCard card={card} gained={speech.gain === undefined ? null : serial} />,
        wideCard: true,
      }
      if (action === null) return { ...step, onAdvance: props.onClose }
      return {
        ...step,
        options: [
          { ...action, kind: "primary", onSelect: () => props.onLearn(speech.skill) },
          { label: closeLabel, isWayBack: true, onSelect: props.onClose },
        ],
      }
    }
  }
}

// 前層：主角自己說技能卡、學習的結果、登出與讀取失敗
export const CharacterTalkLayer = (props: Props) => (
  <TalkLayer
    open={props.open}
    portrait={{ portraitKey: props.portraitKey, ...speakerFigure(props.portraitKey) }}
    {...dialogueOf(props)}
  >
    {props.children}
  </TalkLayer>
)
