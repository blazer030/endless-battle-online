import { useState, type CSSProperties } from "react"
import { skillAtLevel } from "../../game/infoJobPage"
import type { InfoSkill } from "../../game/infoJobs"
import { ContentImage } from "../ContentImage"
import { number, serif } from "../kit/classes"
import { cell, focusRing } from "./classes"
import { InfoTag } from "./InfoTag"

export const SkillRow = ({ skill }: { skill: InfoSkill }) => {
  const [level, setLevel] = useState(1)
  const { tag, facts, effects } = skillAtLevel(skill, level)
  const hasLevels = skill.maxLevel > 1
  const ratio = hasLevels ? (level - 1) / (skill.maxLevel - 1) : 0
  return (
    <article
      className={`${cell} rounded-[8px] p-[16px] md:grid md:grid-cols-2`}
      aria-label={skill.name}
    >
      <div className="md:pr-[20px]">
        <div className="flex items-center gap-[12px]">
          <ContentImage
            className="size-[52px] flex-none rounded-[5px]"
            category="skills"
            assetKey={skill.icon ?? skill.id}
            alt=""
          />
          <div>
            <b className={`block ${serif} text-[18px] leading-[1.4]`}>{skill.name}</b>
            <InfoTag>{tag}</InfoTag>
          </div>
          {hasLevels && (
            <span className="ml-auto text-[14px] whitespace-nowrap text-secondary-200">
              Lv <b className={`${number} text-[20px] leading-none text-tertiary-300`}>{level}</b>
              {` / ${skill.maxLevel}`}
            </span>
          )}
        </div>
        <p className="my-[10px] text-[14px] text-secondary-100 md:mb-[4px]">{skill.description}</p>
        {hasLevels && (
          <input
            type="range"
            className={`info-range ${focusRing}`}
            // 握把寬 22，填到握把正中間
            style={{ "--filled": `calc(11px + (100% - 22px) * ${ratio})` } as CSSProperties}
            aria-label={`${skill.name}等級`}
            min={1}
            max={skill.maxLevel}
            value={level}
            onChange={(event) => setLevel(event.currentTarget.valueAsNumber)}
          />
        )}
      </div>
      <div className="border-0 border-solid border-secondary-50/16 md:border-l md:pl-[20px]">
        <div className="mt-[6px] flex flex-wrap gap-x-[18px] gap-y-[2px] text-[14px] md:mt-[2px]">
          {facts.map(({ label, text }) => (
            <span key={label}>
              <span className="mr-[6px] text-[13px] text-secondary-200">{label}</span>
              {text}
            </span>
          ))}
        </div>
        <ul className="m-0 mt-[8px] list-none p-0 text-[14px] font-medium text-success-200">
          {effects.map((effect, index) => (
            <li
              key={index}
              className="relative pl-[14px] before:absolute before:top-[9px] before:left-[2px] before:size-[5px] before:rotate-45 before:bg-tertiary-300"
            >
              {effect}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
