import { useState, type ReactNode } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import { SkillOverviewVo } from "../../game/skillOverview"
import {
  clearSlot,
  draftsFrom,
  equipSkill,
  slotFailureText,
  slotSave,
  slotSheet,
  toSlotCommands,
  type SlotCard,
  type SlotDraft,
  type SlotNumber,
} from "../../game/skills"
import { ContentImage } from "../ContentImage"
import { ActionWait } from "../feedback/ActionWait"
import { FailurePopup } from "../feedback/FailurePopup"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { SkillInformation } from "../skills/SkillInformation"
import { AdventureSheet } from "./AdventureSheet"
import "../Mastery.css"
import "./AdventureSkillSlot.css"

type Props = {
  api: Pick<ApiClient, "setSkillSlots">
  overview: SkillOverviewVo
  slot: SlotNumber
  // 技能列跟著換：按下就換上，成功換成伺服器回的，失敗換回按之前的
  onOverviewChange: (overview: SkillOverviewVo) => void
  onClose: () => void
}

const withSlots = (overview: SkillOverviewVo, drafts: SlotDraft[]) =>
  SkillOverviewVo.create({
    jobId: overview.jobId,
    skills: [...overview.skills],
    slots: toSlotCommands(drafts),
    jobs: [...overview.jobs],
  })

type CardBodyProps = {
  card: SlotCard
  passive: boolean
  // 名稱那一行右端的按鈕（目前這一格的「卸下」）
  action?: ReactNode
}

const CardBody = ({ card, passive, action }: CardBodyProps) => (
  <>
    <span
      className={`adventure-skill-card__seal${passive ? " adventure-skill-card__seal--passive" : ""}${card.mastery ? " adventure-skill-card__seal--mastery" : ""}`}
    >
      <ContentImage category="skills" assetKey={card.iconKey} alt="" />
    </span>
    <span className="adventure-skill-card__body">
      <span className="adventure-skill-card__head">
        <b>{card.name}</b>
        {card.mastery ? (
          <span className="mastery-tag adventure-skill-card__mastery">{card.level}</span>
        ) : (
          <small>{card.level}</small>
        )}
        {card.role !== null && <span className="adventure-skill-card__role">{card.role}</span>}
        {card.where !== null && <span className="adventure-skill-card__where">{card.where}</span>}
        {action}
      </span>
      <SkillInformation information={card.information} dark />
    </span>
  </>
)

// 技能欄位：上方是這一格的技能，「卸下」在名稱那一行右端，下面依職業列可以裝的技能；點了就存
export const AdventureSkillSlot = ({ api, overview, slot, onOverviewChange, onClose }: Props) => {
  const [failure, setFailure] = useState<string | null>(null)
  const feedback = useActionFeedback()
  const sheet = slotSheet(overview, slot)
  const passive = slot >= 4

  const save = async (drafts: SlotDraft[]) => {
    const checked = slotSave(drafts, overview)
    if (!checked.ok) {
      setFailure(slotFailureText(checked.reasons))
      return
    }
    const before = overview
    onOverviewChange(withSlots(overview, drafts))
    const outcome = await feedback.run(() => api.setSkillSlots(checked.commands))
    if (outcome.ok) {
      onOverviewChange(outcome.value)
      return
    }
    onOverviewChange(before)
    setFailure(slotFailureText(outcome.error instanceof ApiError ? outcome.error.reasons : null))
  }

  return (
    <>
      <AdventureSheet title={sheet.title} onClose={onClose}>
        {sheet.current !== null && (
          <div className="adventure-skill-card adventure-skill-card--current">
            <CardBody
              card={{ ...sheet.current, where: null }}
              passive={passive}
              action={
                <button
                  type="button"
                  className="popup__button popup__button--go adventure-skill-card__unequip"
                  onClick={() => void save(clearSlot(draftsFrom(overview), slot))}
                >
                  卸下
                </button>
              }
            />
          </div>
        )}
        {sheet.groups.map((group) => (
          <div key={group.jobName} className="adventure-skill-slot__group">
            <h3 className="adventure-skill-slot__job">{group.jobName}</h3>
            {group.cards.map((card) => (
              <button
                key={card.skillId}
                type="button"
                className="adventure-skill-card"
                onClick={() => void save(equipSkill(draftsFrom(overview), slot, card.skillId))}
              >
                <CardBody card={card} passive={passive} />
              </button>
            ))}
          </div>
        ))}
        {sheet.emptyText !== null && (
          <p className="adventure-skill-slot__empty">{sheet.emptyText}</p>
        )}
      </AdventureSheet>
      <ActionWait feedback={feedback} />
      {failure !== null && <FailurePopup text={failure} onClose={() => setFailure(null)} />}
    </>
  )
}
