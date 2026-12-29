import { useState, type CSSProperties } from "react"
import { clearAccessToken } from "../../api/authStorage"
import { ApiError, type ApiClient } from "../../api/client"
import hall from "../../assets/honour/hall.webp"
import clerk from "../../assets/title/clerk.webp"
import type { CharacterVo } from "../../game/character"
import { toCommand } from "../../game/creationDraft"
import type { CreationOptionsVo } from "../../game/creationOptions"
import {
  acceptTypedName,
  askToLeave,
  begin,
  canAcceptName,
  cardRows,
  chooseBirth,
  chooseSex,
  closeJobs,
  creationSpeech,
  departedLine,
  newCreation,
  openJobs,
  refuse,
  revisit,
  sexAddress,
  showJob,
  stay,
  takeJob,
  typeName,
} from "../../game/creationTalk"
import type { JobVo } from "../../game/jobBook"
import { startingCells } from "../../game/jobIntroduction"
import { portraitKey } from "../../game/portrait"
import {
  CreationSceneFadeMilliseconds,
  DepartureCutLightMilliseconds,
  DepartureDelayMilliseconds,
  DepartureLightMilliseconds,
  DepartureSettleMilliseconds,
} from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../kit/BackButton"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { SceneBackground } from "../kit/SceneBackground"
import { TalkLayer } from "../kit/TalkLayer"
import { TopBar } from "../kit/TopBar"
import { useBackHold } from "../stage/backStep"
import { useStage } from "../stage/stageContext"
import { TownView } from "../title/TitleScene"
import { WarmLight } from "../title/WarmLight"
import { useContentArtUrl } from "../useContentArtUrl"
import { CreationHero } from "./CreationHero"
import { JobPanel } from "./JobPanel"
import { NameInput } from "./NameInput"
import { RegistryCard } from "./RegistryCard"
import { useDeparture } from "./useDeparture"

export type CreateApi = Pick<ApiClient, "createCharacter" | "getMyCharacter">

type Props = {
  api: CreateApi
  jobs: readonly JobVo[]
  options: CreationOptionsVo
  onCreated: (character: CharacterVo) => void
  onLeave: () => void
}

const ReceptionistName = "莉瑟"
const receptionist = { source: clerk, left: -34, height: 740, aboveBottom: 574 }

// 建立角色：公會大廳，莉瑟一題一題問，登記證跟著寫；確認後出發
export const CreateScreen = ({ api, jobs, options, onCreated, onLeave }: Props) => {
  const firstTierJobs = jobs.filter(({ tier }) => tier === 1)
  const stage = useStage()
  const feedback = useActionFeedback()
  const [state, setState] = useState(newCreation)
  const { journey, begin: beginDeparture, tap } = useDeparture(onCreated)
  const { step, draft, shownJobId, isLeaving } = state

  const phase = journey?.state.phase ?? null
  const isCut = journey?.state.isCut ?? false
  const isWalking = phase === "walking"
  const isAway = phase !== null && !isWalking
  useBackHold(phase !== null && phase !== "arrived")

  // 面板收起時留著最後看的職業，淡出的過程才不會變空
  const isPanelOpen = shownJobId !== null
  const [panel, setPanel] = useState({ jobId: firstTierJobs[0]?.id ?? "", open: false, count: 0 })
  if (panel.open !== isPanelOpen || (isPanelOpen && panel.jobId !== shownJobId))
    setPanel({
      jobId: shownJobId ?? panel.jobId,
      open: isPanelOpen,
      count: panel.count + (isPanelOpen && !panel.open ? 1 : 0),
    })

  const jobOf = (jobId: string | null) => firstTierJobs.find(({ id }) => id === jobId)
  const panelJob = jobOf(panel.jobId)
  const chosenJob = jobOf(draft.jobId)
  const isConfirming = step === "confirmation" && !isLeaving && chosenJob !== undefined
  const heroJob = isConfirming && !isPanelOpen ? chosenJob : undefined
  const sceneUrl = useContentArtUrl(
    "job-backgrounds",
    isPanelOpen ? panel.jobId : (draft.jobId ?? panel.jobId),
  )

  const isTalking = !isPanelOpen && (phase === null || phase === "arrived" || phase === "entering")
  const isMenu = !isLeaving && phase === null

  // 帳號已經有角色（例如上一次出發其實建好了、只是回應逾時）：讀那個角色，照成功繼續
  const create = async () => {
    try {
      return await api.createCharacter(toCommand(draft))
    } catch (error) {
      if (!(error instanceof ApiError) || !error.reasons.includes("ACCOUNT_HAS_CHARACTER"))
        throw error
      const existing = await api.getMyCharacter()
      if (existing === null) throw new Error("帳號已有角色卻讀不到", { cause: error })
      return existing
    }
  }
  const depart = async () => {
    const answer = await feedback.run(create)
    if (answer.ok) beginDeparture(answer.value)
    else {
      const reasons = answer.error instanceof ApiError ? answer.error.reasons : []
      setState((current) => refuse(current, reasons))
    }
  }

  const leave = () => {
    clearAccessToken()
    onLeave()
  }
  const goBack = () => {
    if (isPanelOpen) setState(closeJobs(state))
    else if (step === "greeting") leave()
    else setState(askToLeave(state))
  }

  const dialogue = (): DialogueBoxProps => {
    const spoken = { name: ReceptionistName, ...creationSpeech(state, jobs) }
    if (journey !== null && isAway)
      return {
        name: ReceptionistName,
        result: { kind: "success", text: "登記完成", serial: 0 },
        line: departedLine(journey.character.name),
        onAdvance: tap,
      }
    if (isLeaving)
      return {
        ...spoken,
        wideOptions: true,
        options: [
          { label: "先離開", kind: "primary", onSelect: leave },
          { label: "繼續填寫", isWayBack: true, onSelect: () => setState(stay(state)) },
        ],
      }
    switch (step) {
      case "greeting":
        return { ...spoken, onAdvance: () => setState(begin(state)) }
      case "name":
        return {
          ...spoken,
          input: (
            <NameInput
              value={state.nameInput}
              error={state.nameError}
              canAccept={canAcceptName(state)}
              onChange={(text) => setState(typeName(state, text))}
              onAccept={() => setState(acceptTypedName(state))}
            />
          ),
        }
      case "sex":
        return {
          ...spoken,
          options: options.sexes.map((sex) => ({
            label: sexAddress(sex),
            onSelect: () => setState(chooseSex(state, sex.id)),
          })),
        }
      case "birth":
        return {
          ...spoken,
          options: options.births.map(({ id, name }) => ({
            label: name,
            onSelect: () => setState(chooseBirth(state, id)),
          })),
        }
      case "job":
        return { ...spoken, onAdvance: () => setState(openJobs(state, panel.jobId)) }
      case "confirmation":
        return {
          ...spoken,
          wideOptions: true,
          options: [{ label: "出發", kind: "primary", onSelect: () => void depart() }],
        }
    }
  }

  return (
    <section
      className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]"
      aria-label="建立角色"
    >
      <SceneBackground picture={hall} talking={isTalking} />
      <SceneBackground
        picture={sceneUrl}
        talking={isTalking}
        placement="bg-[length:auto_100%] bg-top bg-no-repeat"
        shown={isConfirming || (isPanelOpen && draft.jobId !== null)}
        fade={CreationSceneFadeMilliseconds}
      />
      {phase === null && (
        <div className={`absolute inset-x-0 top-0 ${isMenu ? "z-1" : ""}`} inert={!isMenu}>
          <TopBar>
            <BackButton
              label={isPanelOpen ? "登記證" : "標題"}
              onClick={feedback.unlessBusy(goBack)}
            />
          </TopBar>
        </div>
      )}
      <TalkLayer
        open={isTalking}
        isMenu={isMenu}
        dimmed={false}
        portrait={heroJob !== undefined || phase !== null ? undefined : receptionist}
        {...dialogue()}
      >
        {isAway && (
          <div
            className="departure-town"
            style={{ "--settle": `${DepartureSettleMilliseconds}ms` } as CSSProperties}
            data-cut={isCut ? "" : undefined}
          >
            <TownView />
          </div>
        )}
        <WarmLight
          covering={isWalking || phase === "entering"}
          duration={
            isWalking
              ? DepartureLightMilliseconds
              : isCut && phase === "arrived"
                ? DepartureCutLightMilliseconds
                : undefined
          }
          delay={isWalking ? DepartureDelayMilliseconds : 0}
          behind={phase !== null && phase !== "entering"}
        />
        {heroJob !== undefined && (
          <CreationHero
            portraitKey={portraitKey(heroJob.id, draft.sex)}
            jobName={heroJob.name}
            stageHeight={stage.height}
            departed={phase !== null}
            cut={isCut}
          />
        )}
        {panelJob !== undefined && (
          <JobPanel
            open={isPanelOpen}
            jobs={firstTierJobs}
            shown={panelJob}
            sex={draft.sex}
            chosenJobId={draft.jobId}
            opening={panel.count}
            onShow={(jobId) => setState(showJob(state, jobId))}
            onTake={(jobId) => setState(takeJob(state, jobId))}
          />
        )}
      </TalkLayer>
      {step !== "greeting" && !isPanelOpen && !isAway && (
        <RegistryCard
          rows={cardRows(state, options, jobs)}
          stats={isConfirming ? startingCells(chosenJob) : null}
          leaving={isWalking}
          onRevisit={(question) => feedback.unlessBusy(() => setState(revisit(state, question)))()}
        />
      )}
      {(isWalking || phase === "arriving") && (
        <div className="absolute inset-0 cursor-pointer" onClick={tap} data-testid="departure" />
      )}
      <ActionWait feedback={feedback} />
    </section>
  )
}
