import type { JobVo } from "../../game/jobBook"
import { jobIntroduction, type IntroducedSkill } from "../../game/jobIntroduction"
import { JobBanner, JobBonuses, JobSection, JobStats, SkillHeading } from "../jobs/JobIntroduction"
import { SkillRow } from "../jobs/SkillRow"
import { Panel } from "../kit/Panel"
import { Tabs } from "../kit/Tabs"
import { SkillPicture } from "../skills/SkillPicture"

const Skill = ({ skill }: { skill: IntroducedSkill }) => (
  <SkillRow>
    <div className="flex items-start gap-[10px] px-[6px] py-[10px]">
      <SkillPicture icon={skill.id} frame={skill.slotType} />
      <SkillHeading
        skill={skill}
        aside={
          skill.prerequisite !== null && (
            <small className="ml-auto text-[13px] whitespace-nowrap text-secondary-200">
              {skill.prerequisite}
            </small>
          )
        }
      />
    </div>
  </SkillRow>
)

type Props = {
  open: boolean
  jobs: readonly JobVo[]
  shown: JobVo
  sex: number | null
  chosenJobId: string | null
  // 第幾次打開：換了就回到頂端
  opening: number
  onShow: (jobId: string) => void
  onTake: (jobId: string) => void
}

export const JobPanel = ({
  open,
  jobs,
  shown,
  sex,
  chosenJobId,
  opening,
  onShow,
  onTake,
}: Props) => {
  const job = jobIntroduction(shown, sex)
  return (
    <Panel
      label="職業介紹"
      tall
      open={open}
      scrollKey={`${opening} ${job.id}`}
      header={
        <Tabs
          label="職業"
          look="spread"
          tabs={jobs.map(({ id, name }) => ({ id, label: name }))}
          selected={job.id}
          onSelect={onShow}
        />
      }
      action={{
        label: "就職",
        text: job.id === chosenJobId ? "目前選的職業" : undefined,
        onAction: () => onTake(job.id),
      }}
    >
      <JobBanner jobId={job.id} name={job.name} portraitKey={job.portraitKey}>
        <small className="block text-[13px] leading-[20px] text-tertiary-200">{job.role}</small>
        <p className="mt-[8px] mb-0 text-[13px] leading-[1.6]">{job.description}</p>
      </JobBanner>
      <JobSection title="起始能力">
        <JobStats cells={job.starting} />
      </JobSection>
      <JobSection title="每升一級">
        <JobStats cells={job.growth} />
      </JobSection>
      <JobBonuses bonuses={job.bonuses} />
      <JobSection title="職業技能">
        <ul className="m-0 list-none p-0">
          {job.skills.map((skill) => (
            <Skill key={skill.id} skill={skill} />
          ))}
        </ul>
      </JobSection>
    </Panel>
  )
}
