import { useState, type ReactNode } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import { changeFailureTalk } from "../../game/adventureTalk"
import type { CharacterVo } from "../../game/character"
import type { CharacterTalk } from "../../game/characterTalk"
import { tierIdOf } from "../../game/jobTiers"
import { portraitKey } from "../../game/portrait"
import { SkillOverviewVo } from "../../game/skillOverview"
import {
  changedSlots,
  changeSkillFilter,
  openSkillPage,
  placeSkill,
  showSkillSlot,
  skillFilterTypes,
  skillJobList,
  skillPageView,
  type SkillPageCard,
  type SkillPageState,
} from "../../game/skillPage"
import {
  clearSlot,
  draftsFrom,
  skillRail,
  slotSave,
  toSlotCommands,
  type SlotDraft,
  type SlotNumber,
} from "../../game/skills"
import { hasContentArt } from "../../render/contentAssets"
import { ActionWait } from "../feedback/ActionWait"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../kit/BackButton"
import { number, plainButton, sans, serif } from "../kit/classes"
import { ExpandIcon } from "../kit/icons"
import { JobRow } from "../kit/JobRow"
import { RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { PanelButton } from "../kit/PanelButton"
import { SectionHeading } from "../kit/SectionHeading"
import { SegmentedControl } from "../kit/SegmentedControl"
import { StatusTag } from "../kit/StatusTag"
import { Tabs } from "../kit/Tabs"
import { TopBar } from "../kit/TopBar"
import { SkillInformation } from "../skills/SkillInformation"
import { SkillPicture } from "../skills/SkillPicture"
import { AdventureSkillRail } from "./AdventureSkillRail"

type Props = {
  api: Pick<ApiClient, "setSkillSlots">
  overview: SkillOverviewVo
  character: Pick<CharacterVo, "sex">
  // 從技能列按下的那一格
  slot: SlotNumber
  // 技能列跟著換：按下就換上，成功換成伺服器回的，失敗換回按之前的
  onOverviewChange: (overview: SkillOverviewVo) => void
  onFailure: (talk: CharacterTalk) => void
  onClose: () => void
}

const withSlots = (overview: SkillOverviewVo, drafts: SlotDraft[]) =>
  SkillOverviewVo.create({
    jobId: overview.jobId,
    skills: [...overview.skills],
    slots: toSlotCommands(drafts),
    jobs: [...overview.jobs],
  })

const SkillCard = ({ card, action }: { card: SkillPageCard; action?: ReactNode }) => (
  <>
    <SkillPicture icon={card.iconKey} frame={card.frame} />
    <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
      <span className="flex items-center gap-[6px]">
        <b className={`${serif} text-[16px] leading-[1.5] font-bold`}>{card.name}</b>
        <StatusTag>{card.role}</StatusTag>
        {card.where !== null && <StatusTag kind="placed">{card.where}</StatusTag>}
        <span
          className={`ml-auto flex-none ${number} text-[13px] font-bold ${card.frame === "mastery" ? "text-tertiary-300" : "text-secondary-100"}`}
        >
          {card.level}
        </span>
      </span>
      <SkillInformation information={card.information} look="card" />
    </span>
    {action}
  </>
)

const cardLayout = `flex w-full items-start gap-[10px] px-[6px] py-[10px] text-left ${sans} text-secondary-50`

type JobListProps = {
  overview: SkillOverviewVo
  page: SkillPageState
  sex: number
  onChoose: (jobId: string | null) => void
}

// 只看哪個職業的技能
const SkillJobList = ({ overview, page, sex, onChoose }: JobListProps) => {
  const [chosenTier, setChosenTier] = useState<number | null>(null)
  const list = skillJobList(overview, page, chosenTier)
  const isEveryJob = page.filter.jobId === null
  return (
    <Panel
      label="職業清單"
      tall
      deep
      scrollKey={`${list.tier}`}
      header={
        <>
          <button
            type="button"
            className={`${plainButton} mx-[8px] mt-[8px] mb-[4px] h-[48px] flex-none rounded-[6px] bg-secondary-50/14 px-[12px] text-left ${serif} text-[16px] leading-none font-bold text-secondary-50 active:bg-secondary-50/30 ${isEveryJob ? "shadow-[inset_0_0_0_1.5px_var(--color-tertiary-300)]" : ""}`}
            aria-pressed={isEveryJob}
            onClick={() => onChoose(null)}
          >
            全部職業
          </button>
          <Tabs
            label="職業的階"
            tabs={list.tabs}
            selected={tierIdOf(list.tier)}
            onSelect={(id) => setChosenTier(Number(id))}
          />
        </>
      }
    >
      <ul className="m-0 flex list-none flex-col gap-[8px] p-0 pt-[6px]" aria-label="職業">
        {list.rows.map((row) => {
          const portrait = portraitKey(row.jobId, sex)
          return (
            <li key={row.jobId}>
              <JobRow
                name={row.name}
                sceneKey={row.jobId}
                portraitKey={hasContentArt("portraits", portrait) ? portrait : null}
                caption={row.caption}
                height={64}
                selected={row.selected}
                onSelect={() => onChoose(row.jobId)}
              />
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

// 選技能：上面五格與這一格的技能固定，下面依職業列候選；按下就存，人留在頁上
export const AdventureSkillPage = ({
  api,
  overview,
  character,
  slot,
  onOverviewChange,
  onFailure,
  onClose,
}: Props) => {
  const [page, setPage] = useState(() => openSkillPage(slot))
  const [choosingJob, setChoosingJob] = useState(false)
  const [swapped, setSwapped] = useState<{ slots: SlotNumber[]; serial: number } | null>(null)
  const feedback = useActionFeedback()
  const view = skillPageView(overview, page)

  const save = async (drafts: SlotDraft[]) => {
    const checked = slotSave(drafts, overview)
    if (!checked.ok) {
      onFailure(changeFailureTalk(checked.reasons))
      return
    }
    const before = overview
    onOverviewChange(withSlots(overview, drafts))
    const outcome = await feedback.run(() => api.setSkillSlots(checked.commands))
    if (outcome.ok) {
      onOverviewChange(outcome.value)
      setSwapped((current) => ({
        slots: changedSlots(draftsFrom(before), draftsFrom(outcome.value)),
        serial: (current?.serial ?? 0) + 1,
      }))
      return
    }
    onOverviewChange(before)
    onFailure(changeFailureTalk(outcome.error instanceof ApiError ? outcome.error.reasons : null))
  }

  if (choosingJob)
    return (
      <>
        <TopBar>
          <BackButton key="jobs" label="技能" onClick={() => setChoosingJob(false)} />
        </TopBar>
        <SkillJobList
          key="jobs"
          overview={overview}
          page={page}
          sex={character.sex}
          onChoose={(jobId) => {
            setPage(changeSkillFilter(page, { jobId }))
            setChoosingJob(false)
          }}
        />
      </>
    )

  const jobName = view.jobName ?? "全部職業"
  return (
    <>
      <TopBar>
        <BackButton key="skills" label="冒險" onClick={feedback.unlessBusy(onClose)} />
      </TopBar>
      <Panel
        key="skills"
        label="選技能"
        tall
        deep
        scrollKey={`${page.slot}-${page.filter.type}-${page.filter.jobId}`}
        header={
          <>
            <AdventureSkillRail
              className="border-0 border-b border-solid border-secondary-50/18 px-[14px] py-[10px]"
              seals={skillRail(overview)}
              castSkillId={null}
              cooldowns={[]}
              readySeals={[]}
              loaded
              choosing
              selectedSlot={page.slot}
              swapped={swapped}
              onPick={(picked) => setPage(showSkillSlot(page, picked))}
            />
            <div
              className="flex-none border-0 border-b border-solid border-secondary-50/18 px-[8px]"
              role="group"
              aria-label="這一格的技能"
            >
              {view.current === null ? (
                <p
                  className={`m-0 px-[6px] py-[14px] ${sans} text-[14px] text-secondary-200`}
                >{`欄位 ${page.slot} 是空的`}</p>
              ) : (
                <div className={cardLayout}>
                  <SkillCard
                    card={view.current}
                    action={
                      <span className="self-center">
                        <PanelButton
                          kind="danger"
                          onClick={feedback.unlessBusy(
                            () => void save(clearSlot(draftsFrom(overview), page.slot)),
                          )}
                        >
                          卸下
                        </PanelButton>
                      </span>
                    }
                  />
                </div>
              )}
            </div>
            <div className="flex h-[52px] flex-none items-center gap-[8px] border-0 border-b border-solid border-secondary-50/18 px-[10px]">
              {view.typed && (
                <SegmentedControl
                  label="類型"
                  choices={skillFilterTypes}
                  selected={view.type}
                  onSelect={(type) => setPage(changeSkillFilter(page, { type }))}
                />
              )}
              <button
                type="button"
                className={`${plainButton} relative flex min-w-0 flex-1 items-center justify-between rounded-[6px] bg-secondary-50/12 pr-[10px] pl-[12px] ${view.typed ? "h-[32px]" : "h-[36px]"} ${serif} text-[14px] leading-none font-bold text-secondary-50 transition-colors duration-100 after:absolute after:inset-x-0 after:-inset-y-[6px] hover:bg-secondary-50/20 active:bg-secondary-50/30`}
                aria-label={`職業：${jobName}`}
                onClick={() => {
                  setChoosingJob(true)
                  // 回來時技能格重新掛上，彈過的不再彈
                  setSwapped(null)
                }}
              >
                {jobName}
                <ExpandIcon />
              </button>
            </div>
          </>
        }
      >
        {view.groups.map((group) => (
          <section key={group.jobId} aria-label={group.heading ?? jobName}>
            {group.heading !== null && <SectionHeading title={group.heading} />}
            <RowList>
              {group.cards.map((card) => (
                <li key={card.skillId}>
                  <button
                    type="button"
                    className={`${plainButton} ${cardLayout} rounded-[5px] bg-transparent transition-[scale,background-color] duration-100 hover:bg-secondary-50/8 active:scale-[.985] active:bg-secondary-50/12`}
                    onClick={feedback.unlessBusy(
                      () => void save(placeSkill(draftsFrom(overview), page.slot, card.skillId)),
                    )}
                  >
                    <SkillCard card={card} />
                  </button>
                </li>
              ))}
            </RowList>
          </section>
        ))}
        {view.emptyText !== null && (
          <p className={`m-0 px-[6px] py-[14px] ${sans} text-[14px] text-secondary-200`}>
            {view.emptyText}
          </p>
        )}
      </Panel>
      <ActionWait feedback={feedback} />
    </>
  )
}
