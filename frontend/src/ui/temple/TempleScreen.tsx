import { useCallback, useEffect, useRef, useState } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import hall from "../../assets/temple/hall.webp"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import { newlyInactiveEquipment } from "../../game/equipmentActivity"
import { markCurrentJob } from "../../game/jobPages"
import { portraitKey } from "../../game/portrait"
import {
  rebirthInactiveEquipment,
  withoutLevelUp,
  type RebirthPreviewVo,
  type RebirthResultVo,
} from "../../game/rebirth"
import type { JobChoiceVo } from "../../game/skillOverview"
import { currentTierOf, templeJobDetail, templeJobList } from "../../game/templeJobs"
import {
  connectionFailureTalk,
  jobChangeFailureTalk,
  rebirthFailureTalk,
} from "../../game/templeTalk"
import { RebirthCeremonyMilliseconds, RebirthDialogueMilliseconds } from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { useLoad } from "../feedback/useLoad"
import { BackButton } from "../kit/BackButton"
import { SceneBackground } from "../kit/SceneBackground"
import { TopBar } from "../kit/TopBar"
import { useStage } from "../stage/stageContext"
import { JobChangedScene } from "./JobChangedScene"
import { JobDetailPanel } from "./JobDetailPanel"
import { JobListPanel } from "./JobListPanel"
import { PriestessTalk, type Speech } from "./PriestessTalk"
import { RebirthCeremony } from "./RebirthCeremony"
import { RebirthPanel } from "./RebirthPanel"

export type TempleApi = Pick<
  ApiClient,
  "getJobs" | "changeJob" | "getRebirth" | "getInventory" | "rebirth"
>

type Props = {
  api: TempleApi
  character: CharacterVo
  // 轉職與轉生回應的角色交給外層保管
  onCharacterChange: (character: CharacterVo) => void
  // 轉生前先結算的那段離開期間：留到下次進冒險頁才顯示
  onAdventureSettled: (report: AdventureOfflineVo) => void
  // 從角色頁來：直接開職業列表，沒有入口、不提供轉生
  fromCharacter?: boolean
  onBack: () => void
}

type Place = "entrance" | "jobs" | "job" | "rebirth"

type Spoken = { readonly speech: Speech; readonly serial: number }

type Ceremony = {
  readonly result: RebirthResultVo
  readonly fromLevel: number
  readonly ended: boolean
}

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

// 神殿：瑟蕾娜在入口問要做什麼，選了換成職業列表或轉生的面板；確認、結果與失敗都在前層說
export const TempleScreen = ({
  api,
  character,
  onCharacterChange,
  onAdventureSettled,
  fromCharacter = false,
  onBack,
}: Props) => {
  const stage = useStage()
  const jobs = useLoad(useCallback(() => api.getJobs(), [api]))
  const preview = useLoad<RebirthPreviewVo | null>(
    useCallback(
      () => (fromCharacter ? Promise.resolve(null) : api.getRebirth()),
      [api, fromCharacter],
    ),
  )
  const [place, setPlace] = useState<Place>(fromCharacter ? "jobs" : "entrance")
  // null 是目前職業的那一階
  const [chosenTier, setChosenTier] = useState<number | null>(null)
  // 每次打開列表、換一個職業的詳情都加一：回到頂端
  const [opening, setOpening] = useState(0)
  const [detailId, setDetailId] = useState<string | null>(null)
  // 動作之後說的話；關掉之後內容留著，淡出的過程才不會變空
  const [talk, setTalk] = useState<{ open: boolean; speech: Speech; serial: number }>({
    open: false,
    speech: { kind: "menu" },
    serial: 0,
  })
  const [ceremony, setCeremony] = useState<Ceremony | null>(null)
  const feedback = useActionFeedback()
  const { unlessBusy } = feedback

  // 離開後才回來的回應不收：角色可能比外面的舊
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const say = (speech: Speech) =>
    setTalk(({ serial }) => ({ open: true, speech, serial: serial + 1 }))
  const closeTalk = () => setTalk((current) => ({ ...current, open: false }))

  const allJobs = jobs.value ?? []
  const tier = chosenTier ?? currentTierOf(allJobs)
  const detailJob = allJobs.find(({ id }) => id === detailId)

  const openJobs = (at: number | null) => {
    setPlace("jobs")
    setChosenTier(at)
    setOpening((count) => count + 1)
  }
  const openJob = (jobId: string) => {
    setDetailId(jobId)
    setPlace("job")
    setOpening((count) => count + 1)
  }
  const goBack = () => {
    if (place === "job") {
      setPlace("jobs")
      setChosenTier(detailJob?.tier ?? null)
      return
    }
    if (place === "entrance" || fromCharacter) {
      onBack()
      return
    }
    setPlace("entrance")
  }

  // 讀不到就維持原來的
  const refreshJobs = () => {
    api.getJobs().then(jobs.expectNewer(), () => undefined)
  }

  // 每次都問：先讀背包，算轉職後會失效的裝備
  const askJobChange = async (job: JobChoiceVo) => {
    const inventory = await feedback.run(() => api.getInventory())
    if (!alive.current) return
    if (!inventory.ok) {
      say({ kind: "failure", talk: connectionFailureTalk })
      return
    }
    const equipment = newlyInactiveEquipment(character, inventory.value, {
      changeJob: { jobId: job.id, bonuses: job.bonuses },
    })
    say({ kind: "jobConfirmation", job, equipment })
  }

  const changeJob = async (job: JobChoiceVo) => {
    const answer = await feedback.run(() => api.changeJob(job.id))
    if (!alive.current) return
    if (!answer.ok) {
      const reasons = answer.error instanceof ApiError ? answer.error.reasons : null
      const failure = jobChangeFailureTalk(reasons, job.proficiencyRequirements)
      say({ kind: "failure", talk: failure })
      if (failure.isKnown) refreshJobs()
      return
    }
    const changed = answer.value
    onCharacterChange(changed)
    jobs.expectNewer()(markCurrentJob(allJobs, changed.jobId))
    refreshJobs()
    say({ kind: "jobChanged", job, portraitKey: portraitKey(job.id, changed.sex) })
  }

  const askRebirth = async (shown: RebirthPreviewVo) => {
    const inventory = await feedback.run(() => api.getInventory())
    if (!alive.current) return
    if (!inventory.ok) {
      say({ kind: "failure", talk: connectionFailureTalk })
      return
    }
    const equipment = rebirthInactiveEquipment(character, inventory.value, shown)
    say({ kind: "rebirthConfirmation", preview: shown, equipment })
  }

  // 先結算的那段留給冒險頁（不帶升級），角色換成回應的；舊的預覽與職業資料丟掉重讀
  const sendRebirth = async () => {
    const answer = await feedback.run(() => api.rebirth())
    if (!alive.current) return
    if (!answer.ok) {
      say({ kind: "failure", talk: rebirthFailureTalk })
      return
    }
    const result = answer.value
    onAdventureSettled(withoutLevelUp(result.offline))
    onCharacterChange(result.character)
    preview.reload()
    jobs.reload()
    const ended = prefersReducedMotion()
    // 先結算的那段可能升過級，預覽的等級是舊的
    setCeremony({ result, fromLevel: result.offline.character.level, ended })
    if (ended) say({ kind: "reborn" })
    else closeTalk()
  }

  const isPlaying = ceremony !== null && !ceremony.ended
  const finishCeremony = () => {
    setCeremony((current) => current && { ...current, ended: true })
    setTalk((current) =>
      current.open
        ? current
        : { open: true, speech: { kind: "reborn" }, serial: current.serial + 1 },
    )
  }
  useEffect(() => {
    if (!isPlaying) return
    const timers = [
      setTimeout(
        () =>
          setTalk(({ serial }) => ({
            open: true,
            speech: { kind: "reborn" },
            serial: serial + 1,
          })),
        RebirthDialogueMilliseconds,
      ),
      setTimeout(
        () => setCeremony((current) => current && { ...current, ended: true }),
        RebirthCeremonyMilliseconds,
      ),
    ]
    return () => timers.forEach(clearTimeout)
  }, [isPlaying])
  const advanceCeremony = () => {
    if (isPlaying) {
      finishCeremony()
      return
    }
    setCeremony(null)
    closeTalk()
  }

  const failedLoad = place === "rebirth" ? preview : place === "entrance" ? null : jobs
  const loadFailure = talk.open || ceremony !== null ? null : (failedLoad?.failure ?? null)
  const isMenu = place === "entrance" && !talk.open && ceremony === null
  const isTalking = isMenu || talk.open || loadFailure !== null

  // 入口與讀取失敗不是動作的結果，跟著位置與讀取狀態走；收起時留著最後說的
  const current: Spoken = isMenu
    ? { speech: { kind: "menu" }, serial: 0 }
    : loadFailure !== null
      ? { speech: { kind: "loadFailure" }, serial: loadFailure }
      : talk
  const [lastSpoken, setLastSpoken] = useState<Spoken>(current)
  if (
    isTalking &&
    (lastSpoken.speech.kind !== current.speech.kind || lastSpoken.serial !== current.serial)
  )
    setLastSpoken({ speech: current.speech, serial: current.serial })
  const { speech, serial } = isTalking ? current : lastSpoken

  const changed = talk.open && talk.speech.kind === "jobChanged" ? talk.speech : null
  const isScene = changed !== null || ceremony !== null

  const backLabel =
    place === "job" ? "職業列表" : place === "entrance" ? "公會前" : fromCharacter ? "角色" : "神殿"

  return (
    <div className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]">
      <SceneBackground
        picture={hall}
        talking={isTalking && !isScene}
        placement="bg-cover bg-[position:56%_0]"
      />
      {/* 入口的選單蓋著整個舞台，頂列要在它上面才按得到 */}
      {!isScene && (
        <div
          className={`absolute inset-x-0 top-0 ${isMenu ? "z-1" : ""}`}
          inert={isTalking && !isMenu}
        >
          <TopBar>
            <BackButton label={backLabel} onClick={unlessBusy(goBack)} />
          </TopBar>
        </div>
      )}
      <PriestessTalk
        open={isTalking}
        dimmed={isTalking && !isMenu && !isScene}
        speech={speech}
        serial={serial}
        jobName={character.jobName}
        leaveLabel={fromCharacter ? "回角色" : "回公會前"}
        onOpenJobs={unlessBusy(() => openJobs(null))}
        onOpenRebirth={unlessBusy(() => setPlace("rebirth"))}
        onChangeJob={(job) => void changeJob(job)}
        onRebirth={() => void sendRebirth()}
        onClose={unlessBusy(closeTalk)}
        onJobChangedRead={({ tier: changedTier }) => {
          closeTalk()
          openJobs(changedTier)
        }}
        onRebornRead={advanceCeremony}
        onRetryLoad={() => failedLoad?.retry()}
        onLeave={onBack}
      >
        <JobListPanel
          open={place === "jobs" && !isScene}
          list={templeJobList(allJobs, tier, character)}
          tier={tier}
          opening={opening}
          onTierChange={(at) => unlessBusy(() => setChosenTier(at))()}
          onOpen={(jobId) => unlessBusy(() => openJob(jobId))()}
        />
        {detailJob !== undefined && (
          <JobDetailPanel
            open={place === "job" && !isScene}
            detail={templeJobDetail(detailJob, allJobs, character)}
            opening={opening}
            onOpenJob={(jobId) => unlessBusy(() => openJob(jobId))()}
            onChangeJob={() => unlessBusy(() => void askJobChange(detailJob))()}
          />
        )}
        <RebirthPanel
          open={place === "rebirth" && !isScene}
          jobName={character.jobName}
          preview={preview.value}
          onRebirth={() =>
            unlessBusy(() => {
              if (preview.value !== null) void askRebirth(preview.value)
            })()
          }
        />
        {changed !== null && (
          <JobChangedScene
            jobId={changed.job.id}
            jobName={changed.job.name}
            portraitKey={changed.portraitKey}
            stageHeight={stage.height}
          />
        )}
        {ceremony !== null && (
          <RebirthCeremony
            result={ceremony.result}
            portraitKey={portraitKey(
              ceremony.result.character.jobId,
              ceremony.result.character.sex,
            )}
            jobName={ceremony.result.character.jobName}
            fromLevel={ceremony.fromLevel}
            stageHeight={stage.height}
            ended={ceremony.ended}
            onAdvance={advanceCeremony}
          />
        )}
      </PriestessTalk>
      <ActionWait feedback={feedback} />
    </div>
  )
}
