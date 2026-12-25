import { useLayoutEffect, useRef, useState, type Ref } from "react"
import purse from "../../assets/town/purse.webp"
import { jobSwitcher, skillCard } from "../../game/characterScreen"
import { formatNumber } from "../../game/format"
import type { LearnableSkill, SkillJob } from "../../game/skillOverview"
import { LearnConditionText } from "../../game/skills"
import { ContentImage } from "../ContentImage"
import { SkillInformation } from "../skills/SkillInformation"
import type { JournalSlide } from "./useJournalSlide"
import "../Mastery.css"

type Props = {
  jobs: readonly SkillJob[]
  money: number
  journal: JournalSlide
  // 按下升級／學習：交出技能與正在看的職業
  onLearn: (skill: LearnableSkill, job: SkillJob) => void
}

const Pips = ({ pips }: { pips: readonly boolean[] }) => (
  <span className={`skill-pips${pips.length > 10 ? " skill-pips--small" : ""}`} aria-hidden="true">
    {pips.map((lit, index) => (
      <i key={index} className={lit ? "skill-pips__lit" : undefined} />
    ))}
  </span>
)

const SkillCardView = ({
  ref,
  skill,
  open,
  onToggle,
  onLearn,
}: {
  ref: Ref<HTMLDivElement> | undefined
  skill: LearnableSkill
  open: boolean
  onToggle: () => void
  onLearn: () => void
}) => {
  const card = skillCard(skill)
  const { footer } = card
  return (
    <div ref={ref} className={`skill-card${open ? " skill-card--open" : ""}`}>
      <button type="button" className="skill-card__top" aria-expanded={open} onClick={onToggle}>
        <span
          className={`skill-card__disc skill-card__disc--${skill.slotType === "Active" ? "active" : "passive"}${card.mastery ? " skill-card__disc--mastery" : ""}`}
        >
          <ContentImage category="skills" assetKey={skill.icon ?? skill.id} alt="" />
        </span>
        <span className="skill-card__body">
          <span className="skill-card__head">
            <span className="skill-card__name">{skill.name}</span>
            {card.mastery ? (
              <span className="mastery-tag skill-card__mastery-tag">{card.levelText}</span>
            ) : (
              <>
                <span
                  className={`skill-card__level${skill.level === 0 ? " skill-card__level--none" : ""}`}
                >
                  {card.levelText}
                </span>
                <Pips pips={card.pips} />
              </>
            )}
            <span
              className={`skill-card__type skill-card__type--${skill.slotType === "Active" ? "active" : "passive"}`}
            >
              {card.typeLabel}
            </span>
          </span>
          <span className="skill-card__description">{card.description}</span>
        </span>
        <span className="skill-card__caret" aria-hidden="true" />
      </button>
      {open && (
        <div className="skill-card__detail">
          <div className="skill-card__information">
            {card.heading !== null && (
              <h4>
                {card.heading.from !== null && `${card.heading.from} → `}
                <b>{card.heading.to}</b>
              </h4>
            )}
            <SkillInformation information={card.information} />
          </div>
          {footer.kind !== "none" && (
            <div className="skill-card__foot">
              {footer.kind === "max" ? (
                <>
                  <span className="skill-card__costs">{LearnConditionText.maxLevel}</span>
                  <span className="skill-card__mastered">精通</span>
                </>
              ) : (
                <>
                  <span className="skill-card__costs">
                    <span>{footer.costLabel}</span>
                    <b className={footer.moneyShort ? "skill-card__cost--short" : undefined}>
                      {footer.money} 金錢
                    </b>
                  </span>
                  <button
                    type="button"
                    className="skill-card__learn"
                    disabled={footer.disabled}
                    onClick={onLearn}
                  >
                    {footer.button}
                  </button>
                  {footer.reasons !== null && (
                    <p className="skill-card__reasons">{footer.reasons}</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// 技能頁：上方是錢袋與正在看的職業（清單只列當過的、依 Class 分頁，浮在技能上面），下面是那個職業的技能卡，一次展開一張
export const SkillsPage = ({ jobs, money, journal, onLearn }: Props) => {
  const [shownJobId, setShownJobId] = useState(
    () => jobs.find((job) => job.current)?.jobId ?? jobs[0]?.jobId ?? "",
  )
  // 清單打開時停在哪一階；null 是關著
  const [listedClass, setListedClass] = useState<string | null>(null)
  const [openSkillId, setOpenSkillId] = useState<string | null>(null)
  const switcher = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const openCard = useRef<HTMLDivElement>(null)
  // 打開清單、換階級：手帳往上滑到整張清單看得到
  useLayoutEffect(() => {
    if (list.current !== null) journal.reveal(list.current)
  }, [listedClass, journal])
  // 展開技能：手帳往上滑到看得到「升級／學習」
  useLayoutEffect(() => {
    if (openSkillId === null || openCard.current === null || switcher.current === null) return
    const card = openCard.current
    journal.reveal(card.querySelector(".skill-card__foot") ?? card, {
      card,
      header: switcher.current,
    })
  }, [openSkillId, journal])
  // 換職業：手帳高度不變，內容從頂端開始
  useLayoutEffect(() => journal.toTop(), [shownJobId, journal])
  if (jobs.length === 0) return <div role="tabpanel" aria-label="技能" />
  const shown = jobs.find((job) => job.jobId === shownJobId) ?? jobs[0]
  const { header, classes, shownClass } = jobSwitcher(jobs, shown.jobId)
  const picking = listedClass !== null

  return (
    <div role="tabpanel" aria-label="技能" className="character-skills">
      {picking && (
        <div className="job-switch__cover" aria-hidden="true">
          <i data-testid="job-list-cover" onClick={() => setListedClass(null)} />
        </div>
      )}
      <div ref={switcher} className="job-switch">
        <div className="job-switch__money" aria-label="持有金錢">
          <img src={purse} alt="" />
          <b>{formatNumber(money)}</b>
        </div>
        <button
          type="button"
          className="job-switch__button"
          aria-label={`切換職業：${header.name}`}
          aria-expanded={picking}
          onClick={() => setListedClass(picking ? null : shownClass)}
        >
          <span className="job-switch__body">
            <span className="job-switch__head">
              <b>{header.name}</b>
              {header.current && <small className="job-switch__now">現職</small>}
            </span>
            <span className="job-switch__subtitle">{header.subtitle}</span>
          </span>
          <span className="job-switch__caret" aria-hidden="true" />
        </button>
        {picking && (
          <div ref={list} className="job-switch__picker" role="group" aria-label="職業清單">
            <div className="job-switch__classes" role="tablist" aria-label="職業階級">
              {classes.map(({ roman, label, jobs: classJobs }) => (
                <button
                  key={roman}
                  type="button"
                  role="tab"
                  aria-label={label}
                  aria-selected={roman === listedClass}
                  disabled={classJobs.length === 0}
                  onClick={() => setListedClass(roman)}
                >
                  {roman}
                </button>
              ))}
            </div>
            <div className="job-switch__grid">
              {classes
                .find(({ roman }) => roman === listedClass)
                ?.jobs.map((job) => (
                  <button
                    key={job.jobId}
                    type="button"
                    className="job-switch__job"
                    aria-pressed={job.selected}
                    onClick={() => {
                      setShownJobId(job.jobId)
                      setListedClass(null)
                      setOpenSkillId(null)
                    }}
                  >
                    <span className="job-switch__job-text">
                      <b>{job.name}</b>
                      <small className={job.note === "現職" ? "job-switch__now" : undefined}>
                        {job.note}
                      </small>
                    </span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>
      {shown.skills.map((skill) => (
        <SkillCardView
          key={skill.id}
          ref={openSkillId === skill.id ? openCard : undefined}
          skill={skill}
          open={openSkillId === skill.id}
          onToggle={() => setOpenSkillId((current) => (current === skill.id ? null : skill.id))}
          onLearn={() => onLearn(skill, shown)}
        />
      ))}
    </div>
  )
}
