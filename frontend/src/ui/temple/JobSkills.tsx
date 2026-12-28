import { useState, type ReactNode } from "react"
import type { MasteryCard } from "../../game/jobPages"
import type { SkillInformation as Information } from "../../game/skillInformation"
import type { TempleSkillCard } from "../../game/templeJobs"
import { ContentImage } from "../ContentImage"
import { number, plainButton, sans, serif } from "../kit/classes"
import { LevelSlider } from "../kit/LevelSlider"
import { RequirementTag } from "../kit/RequirementTag"
import { StatTag } from "../kit/StatTag"
import { StatusTag } from "../kit/StatusTag"
import { SkillInformation } from "../skills/SkillInformation"

type Skill = Pick<MasteryCard, "id" | "name" | "icon" | "slotType" | "typeLabel" | "description">

const frames = {
  Active: "border-(--skill-frame-active)",
  Passive: "border-(--skill-frame-passive)",
  mastery: "border-(--skill-frame-mastery) shadow-[0_0_8px_rgb(var(--mastery-glow-rgb)/.55)]",
}

const SkillPicture = ({ skill, frame, grey }: { skill: Skill; frame: string; grey: boolean }) => (
  <span
    className={`block size-[48px] flex-none rounded-[8px] border-[3px] border-solid bg-(--skill-frame-fill) p-px ${frame} ${grey ? "brightness-70 grayscale" : ""}`}
    data-grey={grey ? "" : undefined}
  >
    <ContentImage
      className="block size-full rounded-[5px] object-cover"
      category="skills"
      assetKey={skill.icon ?? skill.id}
      alt=""
    />
  </span>
)

const SkillHeading = ({ skill, status }: { skill: Skill; status: string }) => (
  <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
    <span className="flex items-center gap-[8px]">
      <b className={`${serif} text-[16px] leading-[1.5] font-bold`}>{skill.name}</b>
      <StatusTag kind={skill.slotType === "Active" ? "plain" : "muted"}>
        {skill.typeLabel}
      </StatusTag>
      <span className="ml-auto text-[14px] leading-[1.4] font-medium whitespace-nowrap tabular-nums">
        {status}
      </span>
    </span>
    <span className="text-[13px] leading-[1.5] text-secondary-200">{skill.description}</span>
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
    <SkillInformation information={{ facts: [], effects: information.effects }} dark />
  </>
)

const Row = ({ children }: { children: ReactNode }) => (
  <li
    className={`border-0 border-t border-solid border-secondary-50/12 first:border-t-0 ${sans} text-secondary-50`}
  >
    {children}
  </li>
)

const rowClass = "flex w-full items-center gap-[10px] px-[6px] py-[10px] text-left"

export const MasterySkill = ({ mastery }: { mastery: MasteryCard }) => (
  <ul className="m-0 list-none p-0">
    <Row>
      <div className={rowClass}>
        <SkillPicture skill={mastery} frame={frames.mastery} grey={!mastery.mastered} />
        <SkillHeading skill={mastery} status={mastery.statusText} />
      </div>
      <div className="pr-[6px] pb-[10px] pl-[64px]">
        {!mastery.mastered && (
          <div className="mb-[6px] flex">
            <RequirementTag name="熟練度" value="Lv Max" unmet />
          </div>
        )}
        <SkillEffects information={mastery.information} />
      </div>
    </Row>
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
          <Row key={skill.id}>
            <button
              type="button"
              className={`${plainButton} ${rowClass} rounded-[5px] bg-transparent text-secondary-50 hover:bg-secondary-50/8 active:bg-secondary-50/12 ${sans}`}
              aria-expanded={isExpanded}
              onClick={() => setExpandedId(isExpanded ? null : skill.id)}
            >
              <SkillPicture skill={skill} frame={frames[skill.slotType]} grey={false} />
              <SkillHeading skill={skill} status={skill.levelText} />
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
          </Row>
        )
      })}
    </ul>
  )
}
