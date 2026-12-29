import { useState } from "react"
import type { MasteryCard } from "../../game/jobPages"
import type { SkillInformation as Information } from "../../game/skillInformation"
import type { TempleSkillCard } from "../../game/templeJobs"
import { number, plainButton, sans } from "../kit/classes"
import { LevelSlider } from "../kit/LevelSlider"
import { RequirementTag } from "../kit/RequirementTag"
import { StatTag } from "../kit/StatTag"
import { SkillHeading } from "../jobs/JobIntroduction"
import { SkillRow, skillRowClass } from "../jobs/SkillRow"
import { SkillInformation } from "../skills/SkillInformation"
import { SkillPicture } from "../skills/SkillPicture"

const Status = ({ children }: { children: string }) => (
  <span className="ml-auto text-[14px] leading-[1.4] font-medium whitespace-nowrap tabular-nums">
    {children}
  </span>
)

const textOf = (fact: Information["facts"][number]) =>
  fact.segments
    .filter(({ kind }) => kind !== "old")
    .map(({ text }) => text)
    .join("")

const SkillEffects = ({ information }: { information: Information }) => (
  <>
    {information.facts.length > 0 && (
      <span className="mb-[4px] flex flex-wrap gap-[6px]">
        {information.facts.map((fact) => (
          <StatTag key={fact.label} name={fact.label} value={textOf(fact)} />
        ))}
      </span>
    )}
    <SkillInformation information={{ facts: [], effects: information.effects }} />
  </>
)

export const MasterySkill = ({ mastery }: { mastery: MasteryCard }) => (
  <ul className="m-0 list-none p-0">
    <SkillRow>
      <div className={skillRowClass}>
        <SkillPicture icon={mastery.icon ?? mastery.id} frame="mastery" grey={!mastery.mastered} />
        <SkillHeading skill={mastery} aside={<Status>{mastery.statusText}</Status>} />
      </div>
      <div className="pr-[6px] pb-[10px] pl-[64px]">
        {!mastery.mastered && (
          <div className="mb-[6px] flex">
            <RequirementTag name="熟練度" value="Lv Max" unmet />
          </div>
        )}
        <SkillEffects information={mastery.information} />
      </div>
    </SkillRow>
  </ul>
)

const SkillLevels = ({ skill }: { skill: TempleSkillCard }) => {
  const [level, setLevel] = useState(skill.startLevel)
  const information = skill.levels[level - 1]
  return (
    <>
      {skill.prerequisite !== null && (
        <p className="m-0 pr-[6px] pb-[4px] pl-[64px] text-[13px] leading-[1.5] text-secondary-200">
          {skill.prerequisite}
        </p>
      )}
      {skill.levels.length > 1 && (
        <div className="flex items-center gap-[8px] pr-[14px] pl-[64px] text-[13px] text-secondary-200">
          等級
          <b className={`w-[32px] ${number} text-[16px] leading-none font-bold text-tertiary-300`}>
            {level}
          </b>
          <span className="flex-1">
            <LevelSlider
              label={`${skill.name}等級`}
              level={level}
              maximum={skill.levels.length}
              marked={skill.marked}
              onChange={setLevel}
            />
          </span>
        </div>
      )}
      <div className="pr-[6px] pb-[10px] pl-[64px]">
        {information !== undefined && <SkillEffects information={information} />}
      </div>
    </>
  )
}

// 一次展開一招；展開時才掛上滑桿，每次都從自己的等級開始
export const SkillList = ({ skills }: { skills: readonly TempleSkillCard[] }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  return (
    <ul className="m-0 list-none p-0">
      {skills.map((skill) => {
        const isExpanded = skill.id === expandedId
        return (
          <SkillRow key={skill.id}>
            <button
              type="button"
              className={`${plainButton} ${skillRowClass} rounded-[5px] bg-transparent text-secondary-50 hover:bg-secondary-50/8 active:bg-secondary-50/12 ${sans}`}
              aria-expanded={isExpanded}
              onClick={() => setExpandedId(isExpanded ? null : skill.id)}
            >
              <SkillPicture icon={skill.icon ?? skill.id} frame={skill.slotType} />
              <SkillHeading skill={skill} aside={<Status>{skill.levelText}</Status>} />
              <svg
                className={`flex-none fill-none stroke-secondary-200 transition-[rotate] duration-200 ${isExpanded ? "rotate-180" : ""}`}
                strokeWidth="2"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                aria-hidden
              >
                <path d="M3.5 6l4.5 4.5L12.5 6" />
              </svg>
            </button>
            {isExpanded && <SkillLevels skill={skill} />}
          </SkillRow>
        )
      })}
    </ul>
  )
}
