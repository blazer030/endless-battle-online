import { abandonCard, cardHeading, completionCard, type CardLine } from "../../game/missionTalk"
import type { Mission, MissionCompletionVo } from "../../game/missions"
import { CardBlock } from "../kit/CardBlock"
import { CardHeading } from "../kit/CardHeading"
import { sans } from "../kit/classes"
import { PictureFrame } from "../kit/PictureFrame"
import { MissionPicture } from "./MissionPicture"

const tones: Record<CardLine["tone"], string> = {
  plain: "",
  good: "text-success-200",
  bad: "text-error-300",
  faded: "",
}

const Heading = ({ mission }: { mission: Mission }) => {
  const { picture, title, giver } = cardHeading(mission)
  return (
    <CardHeading
      picture={
        <PictureFrame>
          <MissionPicture picture={picture} />
        </PictureFrame>
      }
      title={title}
      subtitle={giver}
    />
  )
}

const Lines = ({ label, lines }: { label: string; lines: readonly CardLine[] }) => (
  <ul className="m-0 list-none p-0" aria-label={label}>
    {lines.map(({ name, value, tone }, index) => (
      <li
        key={index}
        className={`flex items-baseline gap-[8px] text-[13px] leading-[1.75] tabular-nums ${tone === "faded" ? "text-secondary-300" : ""}`}
        data-tone={tone}
      >
        <span className="min-w-0 flex-1">{name}</span>{" "}
        <b className={`flex-none ${tone === "faded" ? "font-normal" : "font-bold"} ${tones[tone]}`}>
          {value}
        </b>
      </li>
    ))}
  </ul>
)

// 放棄的確認：每個目標做到哪裡
export const AbandonCard = ({ mission }: { mission: Mission }) => (
  <>
    <Heading mission={mission} />
    <CardBlock>
      <Lines label="目標" lines={abandonCard(mission)} />
    </CardBlock>
  </>
)

// 交出寵物的確認
export const HandOverCard = ({ mission, species }: { mission: Mission; species: string }) => (
  <>
    <Heading mission={mission} />
    <CardBlock>
      <Lines label="交付" lines={[{ name: "交出", value: species, tone: "bad" }]} />
    </CardBlock>
  </>
)

type CompletionProps = { mission: Mission; completion: MissionCompletionVo }

// 完成：委託者的話與這次的報酬
export const CompletionCard = ({ mission, completion }: CompletionProps) => {
  const { words, lines } = completionCard(completion)
  return (
    <>
      <Heading mission={mission} />
      {words !== null && (
        <CardBlock>
          <h4 className={`m-0 ${sans} text-[12px] leading-[1.6] font-medium text-secondary-200`}>
            委託者的話
          </h4>
          <p className="m-0 mt-[2px] text-[13px] leading-[1.6] whitespace-pre-line">{words}</p>
        </CardBlock>
      )}
      <CardBlock>
        <Lines label="報酬" lines={lines} />
      </CardBlock>
    </>
  )
}
