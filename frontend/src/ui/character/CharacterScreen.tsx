import { useCallback, useEffect, useLayoutEffect, useState, type CSSProperties } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { Account } from "../../game/account"
import type { BuffVo } from "../../game/buffs"
import type { CharacterVo } from "../../game/character"
import {
  characterLayout,
  learnedPopup,
  learnFailureText,
  portraitOffset,
  type LearnedPopup as LearnedPopupData,
} from "../../game/characterScreen"
import type { CreationOptionsVo } from "../../game/creationOptions"
import type { InnVo } from "../../game/inn"
import {
  jobChangedPopup,
  jobChangeFailureText,
  markCurrentJob,
  type JobChangedPopup as JobChangedPopupData,
} from "../../game/jobPages"
import { portraitKey } from "../../game/portrait"
import type {
  JobChoiceVo,
  LearnableSkill,
  SkillJob,
  SkillOverviewVo,
} from "../../game/skillOverview"
import { fullOffsetOf } from "../../game/journalSlide"
import { newlyInactiveEquipment, type WornEquipment } from "../../game/equipmentActivity"
import { JournalCoverFadeMilliseconds } from "../../motion/timings"
import { hasContentArt } from "../../render/contentAssets"
import { PortraitFigure } from "../PortraitFigure"
import { BackButton } from "../companions/BackButton"
import { PutAwayContext } from "../stage/backStep"
import { useStage } from "../stage/stageContext"
import { ActionWait } from "../feedback/ActionWait"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { FailurePopup } from "../feedback/FailurePopup"
import { InactiveConfirmPopup } from "../feedback/InactiveConfirmPopup"
import { Popup } from "../feedback/Popup"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { AbilitiesPage } from "./AbilitiesPage"
import { JobChangedPopup } from "./JobChangedPopup"
import { JobDetail } from "./JobDetail"
import { JobList } from "./JobList"
import { LearnedPopup } from "./LearnedPopup"
import { RegistrationCard } from "./RegistrationCard"
import { SkillsPage } from "./SkillsPage"
import { StatDetailPage, type StatDetailFocus } from "./StatDetailPage"
import { useJournalSlide } from "./useJournalSlide"
import "../inn/InnScreen.css"
import "./CharacterScreen.css"
import "./JobPages.css"

export type CharacterScreenApi = Pick<
  ApiClient,
  | "getMyCharacter"
  | "getAccount"
  | "getBuffs"
  | "getInn"
  | "getSkills"
  | "getCreationOptions"
  | "getJobs"
  | "getInventory"
  | "getStatBreakdown"
  | "learnSkill"
  | "changeJob"
>

type Props = {
  api: CharacterScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 左上「城鎮」：回城門口
  onBack: () => void
  // 登出確認後：清掉登入、回標題
  onSignOut: () => void
}

export type CharacterData = {
  readonly character: CharacterVo
  readonly account: Account
  readonly buffs: readonly BuffVo[]
  readonly inn: InnVo
  readonly skills: SkillOverviewVo
  readonly options: CreationOptionsVo
  readonly jobs: readonly JobChoiceVo[]
}

type Load = CharacterData | "failed" | null

type Result =
  | { kind: "learned"; popup: LearnedPopupData; skill: LearnableSkill }
  | { kind: "jobChanged"; popup: JobChangedPopupData }
  | { kind: "failure"; text: string }
type Page = "abilities" | "skills"
// 職業列表與職業詳細：蓋在整個舞台上；關掉時留著最後的畫面滑出去
type JobView = { page: "list"; tier: number } | { page: "detail"; jobId: string; tier: number }

// 打開時一次讀齊；任何一個失敗（含沒有角色）就整頁讀取失敗
const loadAll = async (api: CharacterScreenApi): Promise<CharacterData> => {
  const [character, account, buffs, inn, skills, options, jobs] = await Promise.all([
    api.getMyCharacter(),
    api.getAccount(),
    api.getBuffs(),
    api.getInn(),
    api.getSkills(),
    api.getCreationOptions(),
    api.getJobs(),
  ])
  if (character === null) throw new Error("沒有角色")
  return { character, account, buffs, inn, skills, options, jobs }
}

// 角色頁（設計板 CharacterFit）：裝備間的立繪與冒險者登記證，桌上攤開的手帳（能力／技能）
export const CharacterScreen = ({ api, onCharacterChange, onBack, onSignOut }: Props) => {
  const stage = useStage()
  const [load, setLoad] = useState<Load>(null)
  const [attempt, setAttempt] = useState(0)
  const [page, setPage] = useState<Page>("abilities")
  const [askingSignOut, setAskingSignOut] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [askingChange, setAskingChange] = useState<{
    job: JobChoiceVo
    items: readonly WornEquipment[]
  } | null>(null)
  const [jobView, setJobView] = useState<JobView>({ page: "list", tier: 1 })
  const [jobsOpen, setJobsOpen] = useState(false)
  // 能力明細：每次打開重新掛載（重讀、全部收著）；關掉時留著最後的畫面滑出去
  const [statDetail, setStatDetail] = useState<{ focus: StatDetailFocus; opening: number } | null>(
    null,
  )
  const [statDetailOpen, setStatDetailOpen] = useState(false)
  const feedback = useActionFeedback()

  useEffect(() => {
    let isCurrent = true
    loadAll(api).then(
      (loaded) => {
        if (!isCurrent) return
        setLoad(loaded)
        onCharacterChange(loaded.character)
      },
      () => {
        if (isCurrent) setLoad("failed")
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, attempt, onCharacterChange])

  const data = load !== null && load !== "failed" ? load : null

  const changeCharacter = (character: CharacterVo) => {
    setLoad((current) =>
      current === null || current === "failed" ? current : { ...current, character },
    )
    onCharacterChange(character)
  }

  // 升級、學習：等待墨點收掉後，畫面換成新的技能與角色，再跳成功彈窗；失敗時畫面不變、跳失敗彈窗。
  // 回應只有技能，錢要重讀角色、技能等級要重讀職業清單；讀不到的留著舊的
  const learn = async (skill: LearnableSkill, job: SkillJob) => {
    const outcome = await feedback.run(async () => {
      const skills = await api.learnSkill(skill.id)
      const [character, jobs] = await Promise.all([
        api.getMyCharacter().catch(() => null),
        api.getJobs().catch(() => null),
      ])
      return { skills, character, jobs }
    })
    if (!outcome.ok) {
      const reasons = outcome.error instanceof ApiError ? outcome.error.reasons : null
      setResult({ kind: "failure", text: learnFailureText(reasons, skill) })
      if (reasons?.includes("NOT_ENOUGH_MONEY")) void reloadCharacter(api, changeCharacter)
      return
    }
    const { skills, character, jobs } = outcome.value
    setLoad((current) =>
      current === null || current === "failed"
        ? current
        : {
            ...current,
            skills,
            character: character ?? current.character,
            jobs: jobs ?? current.jobs,
          },
    )
    if (character !== null) onCharacterChange(character)
    const after = skills.jobs
      .find((entry) => entry.jobId === job.jobId)
      ?.skills.find((entry) => entry.id === skill.id)
    if (after !== undefined)
      setResult({ kind: "learned", popup: learnedPopup(skill, after), skill: after })
  }
  // 轉職：等待墨點收掉後換新角色、技能、職業（重讀失敗的留舊的，職業清單只改標目前職業），停在同一個詳細頁，再跳轉職成功；
  // 失敗時畫面不變、跳失敗彈窗
  const changeJob = async (job: JobChoiceVo) => {
    const outcome = await feedback.run(async () => {
      const character = await api.changeJob(job.id)
      const [skills, jobs] = await Promise.all([
        api.getSkills().catch(() => null),
        api.getJobs().catch(() => null),
      ])
      return { character, skills, jobs }
    })
    if (!outcome.ok) {
      const reasons = outcome.error instanceof ApiError ? outcome.error.reasons : null
      setResult({
        kind: "failure",
        text: jobChangeFailureText(reasons, job.proficiencyRequirements),
      })
      return
    }
    const { character, skills, jobs } = outcome.value
    setLoad((current) =>
      current === null || current === "failed"
        ? current
        : {
            ...current,
            character,
            skills: skills ?? current.skills,
            jobs: jobs ?? markCurrentJob(current.jobs, character.jobId),
          },
    )
    onCharacterChange(character)
    setResult({ kind: "jobChanged", popup: jobChangedPopup(job, character.sex) })
  }
  // 按「轉職」先讀背包：會讓裝備新變成失效就先問，讀不到就跳連線失敗、不送
  const askBeforeChange = async (job: JobChoiceVo) => {
    if (data === null) return
    const loaded = await feedback.run(() => api.getInventory())
    if (!loaded.ok) {
      setResult({ kind: "failure", text: jobChangeFailureText(null, []) })
      return
    }
    const items = newlyInactiveEquipment(data.character, loaded.value, {
      changeJob: { jobId: job.id, bonuses: job.bonuses },
    })
    if (items.length === 0) await changeJob(job)
    else setAskingChange({ job, items })
  }
  const closeResult = useCallback(() => setResult(null), [])
  const layout = characterLayout(stage.height)
  const {
    scroller,
    page: journalPage,
    spacer,
    raised,
    apply,
    followPage,
    slide,
  } = useJournalSlide(fullOffsetOf(layout.deskTop))
  // 換分頁：手帳高度不變，內容從頂端開始
  useLayoutEffect(() => slide.toTop(), [page, slide])
  const character = data?.character ?? null
  const hasPortrait =
    character !== null && hasContentArt("portraits", portraitKey(character.jobId, character.sex))
  const offset = character === null ? 0 : portraitOffset(character.jobId, character.sex)
  // 每次打開都停在目前職業的 Class
  const openJobs = () => {
    if (data === null) return
    setJobView({ page: "list", tier: data.jobs.find((job) => job.current)?.tier ?? 1 })
    setJobsOpen(true)
  }
  const openJobDetail = (jobId: string) =>
    setJobView((current) => ({ page: "detail", jobId, tier: current.tier }))
  const openStatDetail = (focus: StatDetailFocus) => {
    setStatDetail((current) => ({ focus, opening: (current?.opening ?? 0) + 1 }))
    setStatDetailOpen(true)
  }
  const shownJob =
    jobView.page === "detail" ? data?.jobs.find((job) => job.id === jobView.jobId) : undefined

  return (
    <div
      className={`character${raised ? " character--raised" : ""}`}
      style={
        {
          "--h": `${stage.height}px`,
          "--cs": layout.scale,
          "--dt": `${layout.deskTop}px`,
          "--portrait-top": `${layout.portraitTop}px`,
          "--portrait-height": `${layout.portraitHeight}px`,
          "--portrait-shift": `${-offset * layout.portraitHeight}px`,
          "--journal-cover-fade": `${JournalCoverFadeMilliseconds}ms`,
        } as CSSProperties
      }
    >
      <div className="character__desk" aria-hidden="true" />
      {/* 整頁一起捲：桌面上的東西黏著不動，手帳往上蓋過去 */}
      <div ref={scroller} className="character__scroll" onScroll={apply}>
        <div className="character__track">
          <div className="character__fixed">
            <div className="character__portrait">
              {character !== null &&
                (hasPortrait ? (
                  <PortraitFigure
                    className="character__portrait-figure"
                    portraitKey={portraitKey(character.jobId, character.sex)}
                    height={layout.portraitHeight}
                    alt={`${character.name}（${character.jobName}）`}
                  />
                ) : (
                  <span className="character__portrait-pending">立繪待補</span>
                ))}
            </div>

            <RegistrationCard data={data} onOpenJobs={openJobs} />
          </div>
          <div className="character__fixed character__fixed--front">
            <BackButton label="城鎮" onClick={onBack} />
          </div>
          <div className="character__book">
            <div className="character__tabs" role="tablist" aria-label="手帳">
              {(
                [
                  ["abilities", "能力"],
                  ["skills", "技能"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  className="character__tab"
                  aria-selected={page === id}
                  onClick={() => setPage(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="character__journal">
              {/* 換分頁時重新掛載，捲動從頂端開始 */}
              <div key={page} ref={journalPage} className="character__page" onScroll={followPage}>
                {data === null && (
                  <div className="character__blank" aria-hidden="true">
                    {Array.from({ length: 8 }, (_, index) => (
                      <i key={index} />
                    ))}
                  </div>
                )}
                {data !== null && page === "abilities" && (
                  <AbilitiesPage
                    data={data}
                    onOpenStatDetail={openStatDetail}
                    onAskSignOut={() => setAskingSignOut(true)}
                  />
                )}
                {data !== null && page === "skills" && (
                  <SkillsPage
                    jobs={data.skills.jobs}
                    money={data.character.money}
                    journal={slide}
                    onLearn={(skill, job) => void learn(skill, job)}
                  />
                )}
              </div>
            </div>
          </div>
          <div ref={spacer} className="character__rest" />
        </div>
      </div>

      <div
        className={`jobs${jobsOpen ? " jobs--open" : ""}`}
        aria-hidden={!jobsOpen || undefined}
        inert={!jobsOpen}
      >
        <PutAwayContext value={!jobsOpen}>
          {data !== null && jobView.page === "list" && (
            <JobList
              jobs={data.jobs}
              character={data.character}
              tier={jobView.tier}
              onTier={(tier) => setJobView({ page: "list", tier })}
              onOpenJob={openJobDetail}
              onClose={() => setJobsOpen(false)}
            />
          )}
          {data !== null && shownJob !== undefined && (
            <JobDetail
              key={shownJob.id}
              job={shownJob}
              jobs={data.jobs}
              character={data.character}
              onOpenJob={openJobDetail}
              onChange={(job) => void askBeforeChange(job)}
              onBack={() => setJobView({ page: "list", tier: shownJob.tier })}
            />
          )}
        </PutAwayContext>
      </div>

      <div
        className={`jobs${statDetailOpen ? " jobs--open" : ""}`}
        aria-hidden={!statDetailOpen || undefined}
        inert={!statDetailOpen}
      >
        <PutAwayContext value={!statDetailOpen}>
          {statDetail !== null && (
            <StatDetailPage
              key={statDetail.opening}
              api={api}
              focus={statDetail.focus}
              onBack={() => setStatDetailOpen(false)}
            />
          )}
        </PutAwayContext>
      </div>

      {askingChange !== null && (
        <InactiveConfirmPopup
          action={{ kind: "changeJob", jobName: askingChange.job.name }}
          items={askingChange.items}
          onCancel={() => setAskingChange(null)}
          onConfirm={() => {
            setAskingChange(null)
            void changeJob(askingChange.job)
          }}
        />
      )}
      {result?.kind === "learned" && (
        <LearnedPopup popup={result.popup} skill={result.skill} onClose={closeResult} />
      )}
      {result?.kind === "jobChanged" && (
        <JobChangedPopup popup={result.popup} onClose={closeResult} />
      )}
      {result?.kind === "failure" && <FailurePopup text={result.text} onClose={closeResult} />}
      {data === null && <LoadingStatus />}
      {load === "failed" && (
        <LoadFailurePopup
          leave="town"
          onRetry={() => {
            setLoad(null)
            setAttempt((count) => count + 1)
          }}
          onLeave={onBack}
        />
      )}
      <ActionWait feedback={feedback} />

      {askingSignOut && data !== null && (
        <Popup
          label="登出"
          className="character-sign-out-ask"
          onClose={() => setAskingSignOut(false)}
          actions={(close) => (
            <div className="character-sign-out-ask__actions">
              <button type="button" className="popup__button" onClick={close}>
                取消
              </button>
              <button type="button" className="popup__button popup__button--go" onClick={onSignOut}>
                登出
              </button>
            </div>
          )}
        >
          <p className="character-sign-out-ask__question">要登出 {data.account.username} 嗎？</p>
        </Popup>
      )}
    </div>
  )
}
