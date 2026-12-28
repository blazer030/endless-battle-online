import { useCallback, useEffect, useState } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { Account } from "../../game/account"
import type { BuffVo } from "../../game/buffs"
import type { CharacterVo } from "../../game/character"
import { characterSummary, loadingSummary } from "../../game/characterScreen"
import {
  afterPaying,
  characterJobList,
  characterJobRow,
  characterSkillRows,
  shownSkillJob,
  withMoney,
} from "../../game/characterSkills"
import { characterStage } from "../../game/characterStage"
import { learnFailureTalk } from "../../game/characterTalk"
import type { CreationOptionsVo } from "../../game/creationOptions"
import type { InnVo } from "../../game/inn"
import { fullOffsetOf } from "../../game/panelSlide"
import { portraitKey } from "../../game/portrait"
import type { JobChoiceVo, LearnableSkill, SkillOverviewVo } from "../../game/skillOverview"
import { contentAsset } from "../../render/contentAssets"
import { isDebugMode } from "../debugMode"
import { ActionWait } from "../feedback/ActionWait"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { useLoad } from "../feedback/useLoad"
import { BackButton } from "../kit/BackButton"
import { MoneyPill } from "../kit/MoneyPill"
import { PanelButton } from "../kit/PanelButton"
import { SceneBackground } from "../kit/SceneBackground"
import { Tabs } from "../kit/Tabs"
import { TopBar } from "../kit/TopBar"
import { PutAway } from "../stage/PutAway"
import { useStage } from "../stage/stageContext"
import { AbilitiesPage } from "./AbilitiesPage"
import { CharacterPanel } from "./CharacterPanel"
import { CharacterPortrait } from "./CharacterPortrait"
import { CharacterSummary } from "./CharacterSummary"
import { CharacterTalkLayer, type Speech } from "./CharacterTalkLayer"
import { JobListPanel } from "./JobListPanel"
import { SkillJobRow, SkillsPage } from "./SkillsPage"
import { StatDetailPage } from "./StatDetailPage"
import { usePanelSlide } from "./usePanelSlide"
import "../inn/InnScreen.css"
import "./StatDetailPage.css"

export type CharacterScreenApi = Pick<
  ApiClient,
  | "getMyCharacter"
  | "getAccount"
  | "getBuffs"
  | "getInn"
  | "getSkills"
  | "getCreationOptions"
  | "getJobs"
  | "getStatBreakdown"
  | "learnSkill"
>

type Props = {
  api: CharacterScreenApi
  // 遊戲手上的角色：還沒讀到時的背景與說話的人
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 「轉職」：到神殿的職業列表
  onOpenJobs: () => void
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

type Page = "abilities" | "skills"

type Spoken = { readonly speech: Speech; readonly serial: number }

const failedLoad: Speech = { kind: "loadFailure" }

const pages = [
  { id: "abilities", label: "能力" },
  { id: "skills", label: "技能" },
] as const satisfies readonly { id: Page; label: string }[]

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

const findSkill = (skills: SkillOverviewVo, skillId: string) =>
  skills.jobs.flatMap((job) => job.skills).find(({ id }) => id === skillId)

// 開著的技能卡跟著目前的資料：重讀回來時錢和等級都要換成新的
const speechNow = (speech: Speech, data: CharacterData | null): Speech => {
  if (speech.kind !== "skill" || data === null) return speech
  const skill = findSkill(data.skills, speech.skill.id) ?? speech.skill
  return { ...speech, skill: withMoney(skill, data.character.money) }
}

// 角色頁：職業背景前的主角與左邊資料，下面的面板（能力／技能）可以往上滑；技能卡、登出與失敗都由主角自己說
export const CharacterScreen = ({
  api,
  character: heldCharacter,
  onCharacterChange,
  onOpenJobs,
  onBack,
  onSignOut,
}: Props) => {
  const stage = useStage()
  const load = useLoad(useCallback(() => loadAll(api), [api]))
  const data = load.value
  const [page, setPage] = useState<Page>("abilities")
  // null 是現職
  const [chosenJobId, setChosenJobId] = useState<string | null>(null)
  const [jobList, setJobList] = useState<{
    open: boolean
    opening: number
    // null 是正在看的職業那一階
    tier: number | null
  }>({ open: false, opening: 0, tier: null })
  // 關掉之後內容留著，淡出的過程才不會變空
  const [talk, setTalk] = useState<Spoken & { open: boolean }>({
    open: false,
    speech: { kind: "signOut" },
    serial: 0,
  })
  // 能力明細：每次打開重新掛載（重讀、全部收著）；關掉時留著最後的畫面滑出去
  const [statDetail, setStatDetail] = useState({ open: false, opening: 0 })
  const feedback = useActionFeedback()
  const { unlessBusy } = feedback

  const loadedCharacter = data?.character ?? null
  useEffect(() => {
    if (loadedCharacter !== null) onCharacterChange(loadedCharacter)
  }, [loadedCharacter, onCharacterChange])

  const { panelTop, portraitTop, summaryHeight } = characterStage(stage.height)
  const { frame, parts, covered, toTop } = usePanelSlide(fullOffsetOf(panelTop))

  const say = (speech: Speech) =>
    setTalk(({ serial }) => ({ open: true, speech, serial: serial + 1 }))
  const closeTalk = () => setTalk((current) => ({ ...current, open: false }))

  const openSkill = (skillId: string) => {
    const skill = data === null ? undefined : findSkill(data.skills, skillId)
    if (skill === undefined) closeTalk()
    else say({ kind: "skill", skill })
  }

  // 回應只有技能，錢要重讀角色、技能等級要重讀職業清單；讀不到的留著舊的
  const learn = async (skill: LearnableSkill) => {
    if (data === null) return
    const show = load.expectNewer()
    const outcome = await feedback.run(async () => {
      const skills = await api.learnSkill(skill.id)
      const [character, jobs] = await Promise.all([
        api.getMyCharacter().catch(() => null),
        api.getJobs().catch(() => null),
      ])
      return {
        skills,
        character: character ?? afterPaying(data.character, skill),
        jobs: jobs ?? data.jobs,
      }
    })
    if (!outcome.ok) {
      const reasons = outcome.error instanceof ApiError ? outcome.error.reasons : null
      say({ kind: "learnFailure", talk: learnFailureTalk(reasons, skill), skillId: skill.id })
      if (reasons?.includes("NOT_ENOUGH_MONEY")) {
        const showReloaded = load.expectNewer()
        void reloadCharacter(api, (character) => showReloaded({ ...data, character }))
      }
      return
    }
    show({ ...data, ...outcome.value })
    const after = findSkill(outcome.value.skills, skill.id)
    if (after === undefined) {
      closeTalk()
      return
    }
    say({
      kind: "skill",
      skill: after,
      gain: skill.level === 0 ? "learned" : "upgraded",
    })
  }

  const isTalking = talk.open || load.failure !== null
  const current: Spoken =
    load.failure !== null ? { speech: failedLoad, serial: load.failure } : talk
  // 收起時留著最後說的
  const [lastSpoken, setLastSpoken] = useState<Spoken>(current)
  if (isTalking && (lastSpoken.speech !== current.speech || lastSpoken.serial !== current.serial))
    setLastSpoken({ speech: current.speech, serial: current.serial })
  const { speech, serial } = isTalking ? current : lastSpoken

  const character = loadedCharacter ?? heldCharacter
  const portrait = portraitKey(character.jobId, character.sex)
  const skillJobs = data?.skills.jobs ?? []
  const shownJob = shownSkillJob(
    skillJobs,
    chosenJobId ?? skillJobs.find((job) => job.current)?.jobId ?? "",
  )
  const list = characterJobList(skillJobs, shownJob?.jobId ?? "", jobList.tier)

  // 換分頁、換職業、關掉職業清單：面板高度不變，內容從頂端開始
  const openPage = (id: Page) => {
    toTop()
    setPage(id)
  }
  const closeJobList = () => {
    toTop()
    setJobList((opened) => ({ ...opened, open: false }))
  }
  const chooseJob = (jobId: string) => {
    setChosenJobId(jobId)
    closeJobList()
  }

  return (
    <div
      ref={frame}
      className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]"
    >
      <SceneBackground
        picture={contentAsset("job-backgrounds", character.jobId).url}
        talking={isTalking}
        placement="bg-[length:auto_100%] bg-[position:center_0] bg-no-repeat"
      />
      {data !== null && (
        <CharacterPortrait
          portraitKey={portrait}
          alt={`${character.name}（${character.jobName}）`}
          top={portraitTop}
          look={isTalking ? "hidden" : jobList.open ? "faint" : "shown"}
        />
      )}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[290px] bg-linear-to-r from-black/72 via-black/60 via-55% to-transparent" />
      <div className="contents" inert={isTalking}>
        <TopBar above={!isTalking}>
          <BackButton
            label={jobList.open ? "技能" : "城鎮"}
            onClick={() => unlessBusy(jobList.open ? closeJobList : onBack)()}
          />
          {page === "skills" && <MoneyPill amount={data?.character.money ?? null} />}
        </TopBar>
      </div>
      <CharacterTalkLayer
        open={isTalking}
        speech={speechNow(speech, data)}
        serial={serial}
        name={character.name}
        portraitKey={portrait}
        onLearn={(skill) => void learn(skill)}
        onOpenSkill={openSkill}
        onClose={() => unlessBusy(closeTalk)()}
        onSignOut={onSignOut}
        onRetryLoad={load.retry}
        onLeave={onBack}
      >
        <CharacterPanel
          label={page === "abilities" ? "能力" : "技能"}
          open={!jobList.open}
          stageHeight={stage.height}
          panelTop={panelTop}
          parts={parts}
          summary={
            <CharacterSummary
              summary={
                data === null
                  ? loadingSummary
                  : characterSummary(data.character, data.options, data.jobs)
              }
              loading={data === null}
              height={summaryHeight}
              covered={covered}
              onOpenJobs={onOpenJobs}
            />
          }
          header={
            <>
              <div className="relative flex-none">
                <Tabs label="角色" tabs={pages} selected={page} wide onSelect={openPage} />
                {page === "abilities" && isDebugMode() && (
                  <span className="absolute inset-y-0 right-[6px] flex items-center">
                    <PanelButton
                      kind="plain"
                      disabled={data === null}
                      onClick={() =>
                        setStatDetail(({ opening }) => ({ open: true, opening: opening + 1 }))
                      }
                    >
                      明細
                    </PanelButton>
                  </span>
                )}
              </div>
              {page === "skills" && shownJob !== undefined && (
                <div className="mx-[8px] mt-[8px] mb-[4px] flex-none">
                  <SkillJobRow
                    row={characterJobRow(skillJobs, shownJob.jobId)}
                    sex={character.sex}
                    opensList={{ enabled: list.hasOthers }}
                    onSelect={() =>
                      setJobList(({ opening }) => ({
                        open: true,
                        opening: opening + 1,
                        tier: null,
                      }))
                    }
                  />
                </div>
              )}
            </>
          }
        >
          {page === "abilities" ? (
            <AbilitiesPage data={data} onAskSignOut={() => say({ kind: "signOut" })} />
          ) : (
            <SkillsPage
              rows={characterSkillRows(
                (shownJob?.skills ?? []).map((skill) => withMoney(skill, character.money)),
              )}
              onOpenSkill={openSkill}
            />
          )}
        </CharacterPanel>
        <JobListPanel
          open={jobList.open}
          list={list}
          sex={character.sex}
          opening={jobList.opening}
          onTierChange={(tier) => setJobList((opened) => ({ ...opened, tier }))}
          onChoose={chooseJob}
        />
      </CharacterTalkLayer>

      <div
        className={`stat-detail-layer${statDetail.open ? " stat-detail-layer--open" : ""}`}
        aria-hidden={!statDetail.open || undefined}
        inert={!statDetail.open}
      >
        <PutAway when={!statDetail.open}>
          {statDetail.opening > 0 && (
            <StatDetailPage
              key={statDetail.opening}
              api={api}
              onBack={() => setStatDetail((opened) => ({ ...opened, open: false }))}
            />
          )}
        </PutAway>
      </div>

      {data === null && load.failure === null && <LoadingStatus />}
      <ActionWait feedback={feedback} />
    </div>
  )
}
