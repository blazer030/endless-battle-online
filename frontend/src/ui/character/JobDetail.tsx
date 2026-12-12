import { useState, type CSSProperties } from "react"
import type { CharacterVo } from "../../game/character"
import {
  jobDetail,
  type JobSkillCard,
  type MasteryCard,
  type ProficiencyRewardCell,
} from "../../game/jobPages"
import type { JobChoiceVo } from "../../game/skillOverview"
import { contentArtKeys } from "../../render/contentAssets"
import { ContentImage } from "../ContentImage"
import { PortraitFigure } from "../PortraitFigure"
import { BackButton } from "../companions/BackButton"
import { JobBar, JobRowButton } from "./JobRowButton"
import "../Mastery.css"

const portraitKeys = new Set(contentArtKeys("portraits"))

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

// 職業技能卡：點開列 Lv 1～最高每一級的數值，目前等級那行亮；有前置技能的寫在最上面
const JobSkill = ({ card, open, onToggle }: SkillProps) => (
  <div className={`job-skill${open ? " job-skill--open" : ""}`}>
    <button
      type="button"
      className="job-skill__toggle"
      aria-label={card.name}
      aria-expanded={open}
      onClick={onToggle}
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
        <ol className="job-skill__levels" aria-label={`${card.name}每級數值`}>
          {card.lines.map((line) => (
            <li
              key={line.level}
              aria-label={`Lv ${line.level}`}
              className={`job-skill__level-line${line.current ? " job-skill__level--current" : ""}`}
            >
              <b>Lv {line.level}</b>
              <span>{line.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </div>
)

// 熟練度獎勵五格：Lv、名稱（長的折兩行）、值；達到的格子亮
const ProficiencyRewards = ({ cells }: { cells: readonly ProficiencyRewardCell[] }) => (
  <div className="job-rewards" role="group" aria-label="熟練度獎勵各級">
    {cells.map((cell) => (
      <span
        key={cell.level}
        data-testid="proficiency-reward"
        data-reached={cell.reached || undefined}
        data-sign={cell.positive ? "positive" : "negative"}
        className="job-rewards__cell"
      >
        <em>{cell.level}</em>
        <i>
          {cell.nameLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </i>
        <b>{cell.value}</b>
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
    <ul className="job-skill__levels job-mastery__rows" aria-label={`${card.name}數值`}>
      {card.rows.map((row) => (
        <li key={row.label} className="job-skill__level-line">
          <b>{row.label}</b>
          <span>{row.text}</span>
        </li>
      ))}
    </ul>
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
          {portraitKeys.has(detail.portraitKey) ? (
            <PortraitFigure
              className={`job-detail__portrait${detail.locked ? " job-detail__portrait--locked" : ""}`}
              portraitKey={detail.portraitKey}
              height={PortraitHeight}
              alt={`${detail.name}立繪`}
            />
          ) : (
            <div className="job-detail__pending">
              <ContentImage category="job-icons" assetKey={detail.id} alt="" />
              立繪待補
            </div>
          )}
          <div className="job-detail__column">
            <div className="job-frame job-detail__info">
              <div className="job-detail__name">
                <ContentImage category="job-icons" assetKey={detail.id} alt="" />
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
              {detail.button.reason !== null && (
                <span className="job-detail__reason">{detail.button.reason}</span>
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
                  {path.parent !== null && (
                    <>
                      <div className="job-detail__previous">前一階職業</div>
                      <JobRowButton row={path.parent} onOpen={onOpenJob} />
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
