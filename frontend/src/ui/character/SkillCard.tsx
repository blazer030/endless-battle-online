import type { CSSProperties } from "react"
import type { SkillTalkCard } from "../../game/characterTalk"
import { ResultHopMilliseconds } from "../../motion/timings"
import { CardBlock } from "../kit/CardBlock"
import { CardHeading } from "../kit/CardHeading"
import { number } from "../kit/classes"
import { RequirementTag } from "../kit/RequirementTag"
import { SkillInformation } from "../skills/SkillInformation"
import { SkillPicture } from "../skills/SkillPicture"
import "./SkillCard.css"

type Props = {
  card: SkillTalkCard
  // 第幾次學成，新等級每次都彈一下；沒有學就是 null
  gained: number | null
}

const LevelHeading = ({
  from,
  to,
  gained,
}: NonNullable<SkillTalkCard["heading"]> & Pick<Props, "gained">) => (
  <h3
    className={`m-0 flex items-baseline justify-center gap-[10px] pt-[8px] ${number} text-[20px] leading-[1.4] font-bold`}
    style={{ "--hop": `${ResultHopMilliseconds}ms` } as CSSProperties}
  >
    {from !== null && (
      <>
        <span className="text-[16px] text-secondary-200">{from}</span>
        <span className="text-secondary-300">→</span>
      </>
    )}
    <span key={gained} className={gained === null ? "" : "skill-level-gained inline-block"}>
      {to}
    </span>
  </h3>
)

export const SkillCard = ({ card, gained }: Props) => (
  <>
    <CardHeading
      picture={<SkillPicture icon={card.icon} frame={card.frame} />}
      title={card.name}
      subtitle={card.typeLabel}
    />
    {card.heading !== null && <LevelHeading {...card.heading} gained={gained} />}
    <div className="mt-[8px] border-0 border-t border-solid border-secondary-50/18 pt-[6px]">
      <SkillInformation information={card.information} look="card" />
    </div>
    {card.prerequisite !== null && (
      <CardBlock>
        <span className="flex items-center gap-[6px] text-[12px] leading-[16px] font-medium text-secondary-200">
          需要
          <RequirementTag {...card.prerequisite} unmet />
        </span>
      </CardBlock>
    )}
  </>
)
