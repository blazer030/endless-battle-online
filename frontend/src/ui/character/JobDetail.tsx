import { Fragment, useState, type CSSProperties } from "react"
import type { CharacterVo } from "../../game/character"
import {
  jobDetail,
  type JobSkillCard,
  type MasteryCard,
  type ProficiencyRewardCell,
} from "../../game/jobPages"
import type { JobChoiceVo } from "../../game/skillOverview"
import { hasContentArt } from "../../render/contentAssets"
import { ContentImage } from "../ContentImage"
import { PortraitFigure } from "../PortraitFigure"
import { BackButton } from "../companions/BackButton"
import { SkillInformation } from "../skills/SkillInformation"
import { SkillLevelSlider } from "../skills/SkillLevelSlider"
import { JobBar, JobRowButton } from "./JobRowButton"
import "../Mastery.css"

// 詳細頁的立繪高（人物頭頂到腳底）
const PortraitHeight = 470

// 手帳上緣原本在 530（立繪區 560、手帳往上疊 30），往上捲到 48（返回鈕正下方）就停住；
// 再往上捲的量是內容捲上去的量，CSS 用它裁掉封蠟下緣以上的內容
const SheetTop = 530
const SheetStop = 48
const liftOf = (scrollTop: number) => `${Math.max(0, scrollTop - (SheetTop - SheetStop))}px`

type Props = {
  job: JobChoiceVo
  jobs: readonly JobChoiceVo[]
  character: CharacterVo
  onOpenJob: (jobId: string) => void
  onChange: (job: JobChoiceVo) => void
  onBack: () => void
}

type SkillProps = { card: JobSkillCard; open: boolean; onToggle: () => void }

// 職業技能卡：點開用等級條選一級，只列那一級的資訊；有前置技能的寫在最上面
const JobSkill = ({ card, open, onToggle }: SkillProps) => {
  const [level, setLevel] = useState(card.startLevel)
  // 每次展開都從目前等級開始
  const toggle = () => {
    if (!open) setLevel(card.startLevel)
    onToggle()
  }
  return (
    <div className={`job-skill${open ? " job-skill--open" : ""}`}>
      <button
        type="button"
        className="job-skill__toggle"
        aria-label={card.name}
        aria-expanded={open}
        onClick={toggle}
      >
        <span
          className={`job-skill__disc job-skill__disc--${card.slotType === "Active" ? "active" : "passive"}`}
        >
          <ContentImage category="skills" assetKey={card.icon ?? card.id} alt="" />
        </span>
        <span className="job-skill__body">
          <span className="job-skill__head">
            <b>{card.name}</b>
            <span
              className={`job-skill__badge job-skill__badge--${card.slotType === "Active" ? "active" : "passive"}`}
            >
              {card.typeLabel}
            </span>
          </span>
          <span className="job-skill__level">{card.levelText}</span>
          <span className="job-skill__description">{card.description}</span>
        </span>
        <span className="job-skill__caret" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>
      <div className="job-skill__more" aria-hidden={!open || undefined} inert={!open}>
        <div className="job-skill__more-inner">
          {card.prerequisite !== null && (
            <p className="job-skill__prerequisite">{card.prerequisite}</p>
          )}
          {card.levels.length > 1 && (
            <SkillLevelSlider
              skillName={card.name}
              level={level}
              maxLevel={card.levels.length}
              milestones={card.milestones}
              onChange={setLevel}
            />
          )}
          <SkillInformation information={card.levels[level - 1]} dark />
        </div>
      </div>
    </div>
  )
}

// 熟練度獎勵五格：Lv、每筆獎勵的名稱（長的折兩行）與值；達到的格子亮
const ProficiencyRewards = ({ cells }: { cells: readonly ProficiencyRewardCell[] }) => (
  <div className="job-rewards" role="group" aria-label="熟練度獎勵各級">
    {cells.map((cell) => (
      <span
        key={cell.level}
        data-testid="proficiency-reward"
        data-reached={cell.reached || undefined}
        className="job-rewards__cell"
      >
        <em>{cell.level}</em>
        {cell.bonuses.map((bonus) => (
          <Fragment key={bonus.nameLines.join("")}>
            <i>
              {bonus.nameLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </i>
            <b data-sign={bonus.positive ? "positive" : "negative"}>{bonus.value}</b>
          </Fragment>
        ))}
      </span>
    ))}
  </div>
)

// 奧義卡：同職業技能卡，但不能展開；沒習得時圓章去色
const MasterySkillCard = ({ card }: { card: MasteryCard }) => (
  <div
    className={`job-skill job-mastery${card.mastered ? "" : " job-mastery--locked"}`}
    role="group"
    aria-label={`奧義 ${card.name}`}
  >
    <div className="job-skill__toggle job-mastery__head">
      <span
        className={`job-skill__disc job-skill__disc--${card.slotType === "Active" ? "active" : "passive"} job-skill__disc--mastery`}
      >
        <ContentImage category="skills" assetKey={card.icon ?? card.id} alt="" />
      </span>
      <span className="job-skill__body">
        <span className="job-skill__head">
          <b>{card.name}</b>
          <span className="mastery-tag">奧義</span>
          <span
            className={`job-skill__badge job-skill__badge--${card.slotType === "Active" ? "active" : "passive"}`}
          >
            {card.typeLabel}
          </span>
        </span>
        <span className={`job-skill__level${card.mastered ? " job-mastery__got" : ""}`}>
          {card.statusText}
        </span>
        <span className="job-skill__description">{card.description}</span>
      </span>
    </div>
    <div className="job-mastery__information">
      <SkillInformation information={card.information} dark />
    </div>
  </div>
)

// 職業詳細：職業背景與立繪固定在上面，右邊資訊框與轉職鈕；下面的羊皮紙往上捲會蓋過立繪
export const JobDetail = ({ job, jobs, character, onOpenJob, onChange, onBack }: Props) => {
  const detail = jobDetail(job, jobs, character)
  const [openSkill, setOpenSkill] = useState<string | null>(null)
  const { path } = detail
  return (
    <section className="job-page job-detail" aria-label="職業詳細">
      <div className="job-detail__background" aria-hidden="true">
        <ContentImage category="job-backgrounds" assetKey={detail.backgroundKey} alt="" />
      </div>
      <div
        className="job-detail__scroll"
        style={{ "--lift": liftOf(0) } as CSSProperties}
        onScroll={(event) =>
          event.currentTarget.style.setProperty("--lift", liftOf(event.currentTarget.scrollTop))
        }
      >
        <div
          className="job-detail__top"
          style={{ "--portrait-left": `${detail.portraitLeft}px` } as CSSProperties}
        >
          <span className="job-detail__script" aria-hidden="true">
            {detail.english}
          </span>
          {hasContentArt("portraits", detail.portraitKey) ? (
            <PortraitFigure
              className={`job-detail__portrait${detail.locked ? " job-detail__portrait--locked" : ""}`}
              portraitKey={detail.portraitKey}
              height={PortraitHeight}
              alt={`${detail.name}立繪`}
            />
          ) : (
            <div className="job-detail__pending">立繪待補</div>
          )}
          <div className="job-detail__column">
            <div className="job-frame job-detail__info">
              <div className="job-detail__name">
                <b>{detail.name}</b>
                <small>{detail.tierText}</small>
              </div>
              <div
                className={`job-detail__proficiency${detail.proficiency.max ? " job-detail__proficiency--max" : ""}`}
              >
                <span>
                  熟練度 <b>{detail.proficiency.level}</b>
                </span>
                <span>{detail.proficiency.progress}</span>
              </div>
              <JobBar ratio={detail.proficiency.ratio} max={detail.proficiency.max} />
              {detail.description !== "" && <p>{detail.description}</p>}
            </div>
            <div className="job-detail__actions">
              <button
                type="button"
                className="job-detail__change"
                disabled={detail.button.disabled}
                onClick={() => onChange(job)}
              >
                {detail.button.text}
              </button>
              {detail.button.unmet.length > 0 && (
                <ul className="job-detail__unmet" aria-label="未達成的條件">
                  {detail.button.unmet.map((condition) => (
                    <li key={condition.label}>
                      <i>✕</i>
                      <span>{condition.label}</span>
                      <span className="job-detail__unmet-value">{condition.value}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
        <div className="job-detail__sheet">
          <span className="job-detail__edge" aria-hidden="true" />
          <div className="job-detail__head">
            <span className="job-detail__seal" aria-hidden="true">
              <ContentImage category="job-seals" assetKey={detail.sealKey} alt="" />
            </span>
          </div>
          <div className="job-detail__content">
            <div className="job-detail__section">
              <h3 className="job-detail__title">
                <i />
                成長與補正
                <i />
              </h3>
              <div className="job-table" role="group" aria-label="成長與補正">
                <div className="job-table__part">
                  <h4>每升一級</h4>
                  <div className="job-table__growth">
                    {detail.growth.map((cell) => (
                      <span key={cell.label}>
                        <i>{cell.label}</i>
                        <b className={cell.main ? "job-table__main" : undefined}>{cell.text}</b>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="job-table__part job-table__part--bonuses">
                  <h4>職業補正</h4>
                  <div className="job-table__bonuses">
                    {detail.bonuses.length === 0 ? (
                      <span className="job-table__none">無</span>
                    ) : (
                      detail.bonuses.map((cell) => (
                        <span
                          key={cell.label}
                          data-testid="job-bonus"
                          data-sign={cell.positive ? "positive" : "negative"}
                        >
                          <i>{cell.label}</i>
                          <b>{cell.text}</b>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="job-detail__section">
              <h3 className="job-detail__title">
                <i />
                熟練度獎勵
                <i />
              </h3>
              <ProficiencyRewards cells={detail.proficiencyRewards} />
              {detail.mastery !== null && <MasterySkillCard card={detail.mastery} />}
            </div>
            <div className="job-detail__section">
              <h3 className="job-detail__title">
                <i />
                職業技能
                <i />
              </h3>
              {detail.skills.map((card) => (
                <JobSkill
                  key={card.id}
                  card={card}
                  open={openSkill === card.id}
                  onToggle={() => setOpenSkill(openSkill === card.id ? null : card.id)}
                />
              ))}
            </div>
            <div className="job-detail__section">
              <h3 className="job-detail__title">
                <i />
                {path.title}
                <i />
              </h3>
              {path.kind === "advance" ? (
                <div className="job-detail__path">
                  {path.rows.map((row) => (
                    <JobRowButton key={row.id} row={row} onOpen={onOpenJob} />
                  ))}
                </div>
              ) : (
                <div className="job-detail__path">
                  <ul className="job-detail__conditions" aria-label="轉職條件">
                    {path.conditions.map((condition) => (
                      <li
                        key={condition.label}
                        className={`job-detail__condition job-detail__condition--${condition.met ? "met" : "unmet"}`}
                      >
                        <span className="job-detail__mark">{condition.met ? "✓" : "✕"}</span>
                        {condition.label}
                        <span className="job-detail__condition-value">{condition.value}</span>
                      </li>
                    ))}
                  </ul>
                  {path.previous.length > 0 && (
                    <>
                      <div className="job-detail__previous">前一階職業</div>
                      {path.previous.map((row) => (
                        <JobRowButton key={row.id} row={row} onOpen={onOpenJob} />
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <BackButton label="職業列表" onClick={onBack} />
    </section>
  )
}
