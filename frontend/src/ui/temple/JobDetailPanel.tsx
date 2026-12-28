import type { ReactNode } from "react"
import type { TempleJobDetail } from "../../game/templeJobs"
import { hasContentArt } from "../../render/contentAssets"
import { headAlignedLeft } from "../../render/portraitPoints"
import { ContentImage } from "../ContentImage"
import { number, serif } from "../kit/classes"
import { Panel } from "../kit/Panel"
import { ProgressBar } from "../kit/ProgressBar"
import { SectionHeading } from "../kit/SectionHeading"
import { StatTag } from "../kit/StatTag"
import { JobRows } from "./JobRows"
import { MasterySkill, SkillList } from "./JobSkills"

// 橫幅的立繪：畫布 350 見方，頭中心對在離橫幅左緣 261
const BannerPortraitSize = 350
const BannerHeadCenter = 261

const PreviousJobRowHeight = 64

const Banner = ({ detail }: { detail: TempleJobDetail }) => {
  const { name, portraitKey, proficiency } = detail
  return (
    <div className="relative -mx-[8px] -mt-[2px] h-[226px] overflow-hidden rounded-t-[10px]">
      <ContentImage
        className="absolute inset-0 size-full object-cover"
        category="job-backgrounds"
        assetKey={detail.id}
        alt=""
      />
      {hasContentArt("portraits", portraitKey) ? (
        <ContentImage
          className={`absolute top-[8px] max-w-none ${detail.dimmed ? "brightness-40 saturate-60" : ""}`}
          style={{
            width: BannerPortraitSize,
            height: BannerPortraitSize,
            left: headAlignedLeft(portraitKey, BannerPortraitSize, BannerHeadCenter),
          }}
          category="portraits"
          assetKey={portraitKey}
          alt={name}
        />
      ) : (
        <span className="absolute top-[100px] right-[60px] text-[13px]">立繪待補</span>
      )}
      <div className="absolute inset-0 bg-linear-to-r from-black/78 from-34% via-black/35 via-56% to-transparent to-72%" />
      <div className="absolute top-[14px] left-[14px] w-[184px]">
        <h2 className={`m-0 inline ${serif} text-[24px] leading-[1.3] font-black`}>{name}</h2>
        <small className="ml-[8px] text-[13px] text-secondary-200">{detail.tierText}</small>
        <div className="mt-[6px] mb-[4px] flex items-center gap-[6px] text-[13px] leading-[16px] text-secondary-200 tabular-nums">
          熟練度<b className="font-bold text-tertiary-300">{proficiency.level}</b>
          <span className="ml-auto">{proficiency.progress}</span>
        </div>
        <ProgressBar label="熟練度進度" value={proficiency.ratio} />
        <p className="mt-[10px] mb-0 text-[13px] leading-[1.6]">{detail.description}</p>
      </div>
    </div>
  )
}

const Section = ({
  title,
  empty,
  children,
}: {
  title: string
  empty?: string
  children?: ReactNode
}) => (
  <section aria-label={title}>
    <SectionHeading title={title} empty={empty} />
    {children}
  </section>
)

const Conditions = ({ conditions }: Pick<TempleJobDetail, "conditions">) => (
  <ul className="m-0 list-none px-[6px] pt-[8px] pb-0">
    {conditions.map(({ label, value, met }) => (
      <li key={label} className="flex justify-between text-[14px] leading-[28px]">
        <span className="text-secondary-200">{label}</span>
        <b className={met ? "text-success-200" : "text-error-300"} data-met={met}>
          {value}
        </b>
      </li>
    ))}
  </ul>
)

const Growth = ({ growth }: Pick<TempleJobDetail, "growth">) => (
  <ul className="m-0 grid list-none grid-cols-6 px-0 pt-[8px] pb-[4px] text-center">
    {growth.map(({ label, text, main }) => (
      <li key={label} className="grid gap-[2px]">
        <span className="text-[12px] leading-[16px] font-medium text-secondary-200">{label}</span>
        <b className={`text-[14px] leading-[20px] tabular-nums ${main ? "text-tertiary-300" : ""}`}>
          {text}
        </b>
      </li>
    ))}
  </ul>
)

const Rewards = ({ rewards }: Pick<TempleJobDetail, "rewards">) => (
  <ul className="m-0 grid list-none grid-cols-5 gap-[4px] px-[2px] pt-[8px] pb-[4px] text-center">
    {rewards.map(({ level, reached, bonuses }) => (
      <li
        key={level}
        className={`grid content-start gap-px rounded-[5px] px-[2px] py-[6px] ${reached ? "bg-secondary-50/16 shadow-[inset_0_0_0_1px_var(--color-tertiary-300)]" : "bg-secondary-50/7 opacity-60"}`}
        data-reached={reached ? "" : undefined}
      >
        <span className={`${number} text-[12px] leading-[16px] font-bold text-tertiary-300`}>
          {level}
        </span>
        {bonuses.map(({ nameLines, value, positive }) => (
          <span key={nameLines.join("")} className="grid">
            <span className="text-[12px] leading-[16px] font-medium text-secondary-200">
              {nameLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
            <b
              className={`text-[13px] leading-[18px] ${positive ? "text-success-200" : "text-error-300"}`}
            >
              {value}
            </b>
          </span>
        ))}
      </li>
    ))}
  </ul>
)

type Props = {
  open: boolean
  detail: TempleJobDetail
  // 第幾次打開：換了就回到頂端、技能收起來
  opening: number
  onOpenJob: (jobId: string) => void
  onChangeJob: () => void
}

export const JobDetailPanel = ({ open, detail, opening, onOpenJob, onChangeJob }: Props) => {
  const { conditions, bonuses, mastery, skills, routes, blocked } = detail
  return (
    <Panel
      label={detail.name}
      tall
      open={open}
      scrollKey={String(opening)}
      action={{
        label: "轉職",
        reason: blocked?.reason,
        reasonTone: blocked?.tone,
        onAction: onChangeJob,
      }}
    >
      <Banner detail={detail} />
      {conditions.length > 0 && (
        <Section title="轉職條件">
          <Conditions conditions={conditions} />
        </Section>
      )}
      <Section title="每升一級">
        <Growth growth={detail.growth} />
      </Section>
      <Section title="職業補正" empty={bonuses.length === 0 ? "無" : undefined}>
        {bonuses.length > 0 && (
          <div className="flex flex-wrap gap-[6px] px-[6px] pt-[8px] pb-[4px]">
            {bonuses.map(({ label, text, positive }) => (
              <StatTag key={label} name={label} value={text} negative={!positive} size="large" />
            ))}
          </div>
        )}
      </Section>
      <Section title="熟練度獎勵">
        <Rewards rewards={detail.rewards} />
      </Section>
      {mastery !== null && (
        <Section title="奧義">
          <MasterySkill mastery={mastery} />
        </Section>
      )}
      <Section title="職業技能">
        <SkillList skills={skills} />
      </Section>
      {routes.rows.length > 0 && (
        <Section title={routes.title}>
          <div className="pt-[8px] pb-[4px]">
            <JobRows
              label={routes.title}
              rows={routes.rows}
              height={routes.kind === "previous" ? PreviousJobRowHeight : undefined}
              onOpen={onOpenJob}
            />
          </div>
        </Section>
      )}
    </Panel>
  )
}
