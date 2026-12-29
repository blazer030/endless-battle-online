import type { TempleJobDetail } from "../../game/templeJobs"
import { JobBanner, JobBonuses, JobSection, JobStats } from "../jobs/JobIntroduction"
import { number } from "../kit/classes"
import { Panel } from "../kit/Panel"
import { ProgressBar } from "../kit/ProgressBar"
import { JobRows } from "./JobRows"
import { MasterySkill, SkillList } from "./JobSkills"

const PreviousJobRowHeight = 64

const Banner = ({ detail }: { detail: TempleJobDetail }) => {
  const { proficiency } = detail
  return (
    <JobBanner
      jobId={detail.id}
      name={detail.name}
      portraitKey={detail.portraitKey}
      dimmed={detail.dimmed}
    >
      <small className="ml-[8px] text-[13px] text-secondary-200">{detail.tierText}</small>
      <div className="mt-[6px] mb-[4px] flex items-center gap-[6px] text-[13px] leading-[16px] text-secondary-200 tabular-nums">
        熟練度<b className="font-bold text-tertiary-300">{proficiency.level}</b>
        <span className="ml-auto">{proficiency.progress}</span>
      </div>
      <ProgressBar label="熟練度進度" value={proficiency.ratio} />
      <p className="mt-[10px] mb-0 text-[13px] leading-[1.6]">{detail.description}</p>
    </JobBanner>
  )
}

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
        <JobSection title="轉職條件">
          <Conditions conditions={conditions} />
        </JobSection>
      )}
      <JobSection title="每升一級">
        <JobStats cells={detail.growth} />
      </JobSection>
      <JobBonuses bonuses={bonuses} />
      <JobSection title="熟練度獎勵">
        <Rewards rewards={detail.rewards} />
      </JobSection>
      {mastery !== null && (
        <JobSection title="奧義">
          <MasterySkill mastery={mastery} />
        </JobSection>
      )}
      <JobSection title="職業技能">
        <SkillList skills={skills} />
      </JobSection>
      {routes.rows.length > 0 && (
        <JobSection title={routes.title}>
          <div className="pt-[8px] pb-[4px]">
            <JobRows
              label={routes.title}
              rows={routes.rows}
              height={routes.kind === "previous" ? PreviousJobRowHeight : undefined}
              onOpen={onOpenJob}
            />
          </div>
        </JobSection>
      )}
    </Panel>
  )
}
