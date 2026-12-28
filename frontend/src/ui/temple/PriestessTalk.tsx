import type { ReactNode } from "react"
import priestess from "../../assets/temple/priest.webp"
import type { WornEquipment } from "../../game/equipmentActivity"
import type { RebirthPreviewVo } from "../../game/rebirth"
import type { JobChoiceVo } from "../../game/skillOverview"
import {
  arrivalLine,
  jobChangedTalk,
  jobConfirmationLine,
  loadFailureTalk,
  PriestessName,
  rebirthConfirmationLine,
  rebornTalk,
  type TempleTalk,
} from "../../game/templeTalk"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"
import { ConfirmationCard } from "./ConfirmationCard"

// 瑟蕾娜說的事
export type Speech =
  | { readonly kind: "menu" }
  | { readonly kind: "loadFailure" }
  | {
      readonly kind: "jobConfirmation"
      readonly job: JobChoiceVo
      readonly equipment: readonly WornEquipment[]
    }
  | { readonly kind: "jobChanged"; readonly job: JobChoiceVo; readonly portraitKey: string }
  | {
      readonly kind: "rebirthConfirmation"
      readonly preview: RebirthPreviewVo
      readonly equipment: readonly WornEquipment[]
    }
  | { readonly kind: "reborn" }
  | { readonly kind: "failure"; readonly talk: TempleTalk }

type Props = {
  open: boolean
  dimmed: boolean
  speech: Speech
  // 第幾次的結果
  serial: number
  jobName: string
  // 離開神殿的那個選項
  leaveLabel: string
  onOpenJobs: () => void
  onOpenRebirth: () => void
  onChangeJob: (job: JobChoiceVo) => void
  onRebirth: (preview: RebirthPreviewVo) => void
  // 取消，或看完失敗
  onClose: () => void
  onJobChangedRead: (job: JobChoiceVo) => void
  onRebornRead: () => void
  onRetryLoad: () => void
  onLeave: () => void
  children: ReactNode
}

const resultOf = ({ line, result }: TempleTalk, serial: number) => ({
  name: PriestessName,
  line,
  result: result && { ...result, serial },
})

const dialogueOf = ({ speech, serial, ...props }: Props): DialogueBoxProps => {
  const cancel = { label: "取消", isWayBack: true, onSelect: props.onClose }
  switch (speech.kind) {
    case "menu":
      return {
        name: PriestessName,
        line: arrivalLine,
        options: [
          { label: "轉職", onSelect: props.onOpenJobs },
          { label: "轉生", onSelect: props.onOpenRebirth },
        ],
      }
    case "loadFailure":
      return {
        ...resultOf(loadFailureTalk, serial),
        options: [
          { label: "再試一次", kind: "primary", onSelect: props.onRetryLoad },
          { label: props.leaveLabel, isWayBack: true, onSelect: props.onLeave },
        ],
      }
    case "jobConfirmation": {
      const { job, equipment } = speech
      return {
        name: PriestessName,
        line: jobConfirmationLine(job.name, equipment.length > 0),
        card: <ConfirmationCard from={props.jobName} to={job.name} equipment={equipment} />,
        options: [
          { label: "轉職", kind: "primary", onSelect: () => props.onChangeJob(job) },
          cancel,
        ],
      }
    }
    case "rebirthConfirmation": {
      const { preview, equipment } = speech
      return {
        name: PriestessName,
        line: rebirthConfirmationLine,
        card: (
          <ConfirmationCard
            from={`Lv ${preview.level}`}
            to="Lv 1"
            isLevel
            retained={`${preview.retainPercent}%`}
            equipment={equipment}
          />
        ),
        options: [
          { label: "轉生", kind: "danger", onSelect: () => props.onRebirth(preview) },
          cancel,
        ],
      }
    }
    case "jobChanged":
      return {
        ...resultOf(jobChangedTalk(speech.job.name), serial),
        onAdvance: () => props.onJobChangedRead(speech.job),
      }
    case "reborn":
      return { ...resultOf(rebornTalk, serial), onAdvance: props.onRebornRead }
    case "failure":
      return { ...resultOf(speech.talk, serial), onAdvance: props.onClose }
  }
}

const portrait = { source: priestess, left: -8, height: 720, aboveBottom: 590 }

// 前層：入口的選單，或瑟蕾娜正在說的確認、結果與失敗
export const PriestessTalk = (props: Props) => {
  const { open, dimmed, speech, children } = props
  // 轉職完成、轉生的結尾她不出現，只有對話框
  const isAbsent = speech.kind === "jobChanged" || speech.kind === "reborn"
  return (
    <TalkLayer
      open={open}
      isMenu={speech.kind === "menu"}
      dimmed={dimmed}
      portrait={isAbsent ? undefined : portrait}
      {...dialogueOf(props)}
    >
      {children}
    </TalkLayer>
  )
}
