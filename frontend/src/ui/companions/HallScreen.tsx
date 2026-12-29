import { useCallback, useRef, useState, type ReactNode } from "react"
import { ApiError } from "../../api/client"
import guild from "../../assets/companions/guild.webp"
import type { CharacterVo } from "../../game/character"
import { deployGroups, type DeployGroup, type DeployPlace } from "../../game/companions"
import {
  afterContractEnds,
  companionsBackLabel,
  companionsPlaceBehind,
  loadFailureLeaveLabel,
  type CompanionsDestination,
  type CompanionsOrigin,
  type CompanionsPlace,
} from "../../game/companionsPlaces"
import {
  bartonGreetingLine,
  bartonLoadFailure,
  deployQuestionLine,
  dismissQuestionLine,
  hireTalk,
  mercenaryFailureTalk,
  mercenaryRenameLine,
  mercenaryResultTalk,
  type MercenaryOutcome,
} from "../../game/companionsTalk"
import { formatNumber } from "../../game/format"
import type {
  MercenaryCatalogueEntry,
  MercenaryContract,
  MercenaryOverviewVo,
} from "../../game/mercenaries"
import { canRename, MercenaryNameMaxLength } from "../../game/names"
import { ShopBackgroundFadeMilliseconds } from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import type { AnswerOrder } from "../feedback/answerOrder"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { useLoad } from "../feedback/useLoad"
import { CardBlock } from "../kit/CardBlock"
import { CardHeading } from "../kit/CardHeading"
import { PictureFrame } from "../kit/PictureFrame"
import { SceneBackground } from "../kit/SceneBackground"
import type { CompanionsApi } from "./CompanionsScreen"
import { CompanionsTopBar } from "./CompanionsTopBar"
import { ContractPanel } from "./ContractPanel"
import { DeploymentPanel } from "./DeploymentPanel"
import { GradePicture } from "./GradePicture"
import { KeeperTalk, type KeeperSpeech } from "./KeeperTalk"
import { NameInput } from "./NameInput"
import { RosterPanel } from "./RosterPanel"
import { useKeeper } from "./useKeeper"

type Props = {
  api: CompanionsApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  sendCharacterRead: AnswerOrder
  origin: CompanionsOrigin
  place: CompanionsPlace
  // 離開之後留著淡出，不再說話
  shown: boolean
  onGo: (destination: CompanionsDestination) => void
}

type Question =
  | { readonly kind: "hire"; readonly entry: MercenaryCatalogueEntry }
  | { readonly kind: "rename"; readonly name: string }
  | { readonly kind: "dismiss" }
  | { readonly kind: "deploy"; readonly place: DeployPlace }

// 這幾種不是再按一次就好：說完回到名冊，不回到「簽了？」
const hireRefusals = ["NOT_ENOUGH_MONEY", "MERCENARY_HIRED", "HONOUR_ONLY"]

type Places = {
  // 還沒讀到是 null
  readonly groups: readonly DeployGroup[] | null
  // 第幾次讀不到
  readonly failure: number | null
}
const unreadPlaces: Places = { groups: null, failure: null }

// 冒險地每次打開都重讀；之後又打開過，先前的回答就不算
const usePlaces = (api: Pick<CompanionsApi, "getWorld">) => {
  const [places, setPlaces] = useState(unreadPlaces)
  const reading = useRef(0)
  const read = () => {
    reading.current += 1
    const count = reading.current
    const keep = (answer: Places) => {
      if (reading.current === count) setPlaces(answer)
    }
    setPlaces(unreadPlaces)
    api.getWorld().then(
      (areas) => keep({ groups: deployGroups(areas), failure: null }),
      () => keep({ groups: null, failure: count }),
    )
  }
  return { ...places, read }
}

const MercenaryHeading = ({
  grade,
  title,
  subtitle,
}: {
  grade: string
  title: string
  subtitle: string
}) => (
  <CardHeading
    picture={
      <PictureFrame>
        <GradePicture name={grade} />
      </PictureFrame>
    }
    title={title}
    subtitle={subtitle}
  />
)

const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="flex items-baseline text-[13px] leading-[1.75] tabular-nums">
    <span className="flex-1">{name}</span>
    {children}
  </div>
)

const HireCard = ({ entry }: { entry: MercenaryCatalogueEntry }) => (
  <>
    <MercenaryHeading
      grade={entry.name}
      title={entry.name}
      subtitle={`${formatNumber(entry.fights)} 場戰鬥`}
    />
    <CardBlock>
      <Fact name="金錢">
        <b>{`${entry.moneyPercent}%`}</b>
      </Fact>
      <Fact name="寶物">
        <b>{`${entry.dropPercent}%`}</b>
      </Fact>
      <Fact name="經驗">
        <b>{`${entry.experiencePercent}%`}</b>
      </Fact>
      <Fact name="戰敗">
        <b className="text-error-300">{`−${entry.deathCost} 場`}</b>
      </Fact>
    </CardBlock>
  </>
)

// 傭兵所：巴頓打過招呼選契約或名冊；確認、結果與讀取失敗都由巴頓在前層說
export const HallScreen = ({
  api,
  character,
  onCharacterChange,
  sendCharacterRead,
  origin,
  place: requestedPlace,
  shown,
  onGo,
}: Props) => {
  const hall = useLoad(useCallback(() => api.getMercenaries(), [api]))
  const data = hall.value
  const contract = data?.contract ?? null
  const gradeOf = ({ mercenaryId }: MercenaryContract) =>
    data?.catalogue.find(({ id }) => id === mercenaryId)
  const needsContract = requestedPlace.kind === "contract" || requestedPlace.kind === "deployment"
  // 契約已經沒了就回巴頓的招呼；從勳章所來的沒有招呼可回，留在原地
  const place: CompanionsPlace =
    data !== null && contract === null && needsContract && origin !== "honour"
      ? { kind: "hall" }
      : requestedPlace
  // 解約後留著，淡出的過程才不會變空
  const [keptContract, setKeptContract] = useState(contract)
  if (contract !== null && contract !== keptContract) setKeptContract(contract)
  const places = usePlaces(api)

  const { question, ask, result, dismissResult, send, feedback } = useKeeper<Question>({
    api,
    onCharacterChange,
    sendCharacterRead,
    onFailure: hall.refresh,
  })
  // 正在問的契約沒了：問題收掉
  if (question !== null && question.kind !== "hire" && data !== null && contract === null) ask(null)
  const { unlessBusy } = feedback
  const goBack = unlessBusy(() => onGo(companionsPlaceBehind(place, origin)))

  // 送出後換成回應裡的契約，由巴頓說結果
  const change = (
    request: () => Promise<MercenaryOverviewVo>,
    outcome: MercenaryOutcome,
    destination?: CompanionsDestination,
  ) => {
    const accept = hall.expectNewer()
    return send({
      request,
      onSuccess: (mercenaries) => {
        accept(mercenaries)
        if (destination !== undefined) onGo(destination)
        return mercenaryResultTalk(outcome)
      },
      failureTalk: (reasons) => mercenaryFailureTalk(reasons, contract?.name),
    })
  }

  const hire = ({ id, name }: MercenaryCatalogueEntry) => {
    const accept = hall.expectNewer()
    // 別的裝置先簽了：重讀才知道契約是誰的
    let latest: MercenaryOverviewVo | null = null
    return send({
      costsMoney: true,
      request: async () => {
        try {
          return await api.hireMercenary(id)
        } catch (error) {
          if (error instanceof ApiError && error.reasons.includes("MERCENARY_HIRED"))
            latest = await api.getMercenaries().catch(() => null)
          throw error
        }
      },
      onSuccess: ({ mercenaries, character: changed }) => {
        accept(mercenaries)
        onCharacterChange(changed)
        onGo({ kind: "contract" })
        return mercenaryResultTalk({ kind: "hired", name })
      },
      failureTalk: (reasons) => {
        if (latest !== null) accept(latest)
        return mercenaryFailureTalk(reasons, latest?.contract?.name)
      },
      keepsQuestion: (reasons) => !hireRefusals.some((reason) => reasons?.includes(reason)),
    })
  }

  const cancel = { label: "取消", isWayBack: true, onSelect: unlessBusy(() => ask(null)) }

  const hireSpeech = (entry: MercenaryCatalogueEntry): KeeperSpeech => {
    const { price, ...talk } = hireTalk(entry, contract, character.money)
    const speech = { ...talk, card: <HireCard entry={entry} /> }
    if (price === undefined) return { ...speech, onAdvance: unlessBusy(() => ask(null)) }
    return {
      ...speech,
      options: [
        { label: "僱用", kind: "primary", amount: price, onSelect: () => void hire(entry) },
        cancel,
      ],
    }
  }

  const contractSpeech = (
    signed: MercenaryContract,
    asked: Exclude<Question, { kind: "hire" }>,
  ): KeeperSpeech => {
    const { name } = signed
    const heading = (
      <MercenaryHeading
        grade={gradeOf(signed)?.name ?? name}
        title={name}
        subtitle={`剩餘 ${formatNumber(signed.remaining)} 場`}
      />
    )
    switch (asked.kind) {
      case "rename": {
        const newName = asked.name.trim()
        return {
          line: mercenaryRenameLine,
          card: (
            <NameInput
              value={asked.name}
              maxLength={MercenaryNameMaxLength}
              onChange={(changed) => ask({ kind: "rename", name: changed })}
            />
          ),
          options: [
            {
              label: "確認",
              kind: "primary",
              disabled: !canRename(asked.name, name, MercenaryNameMaxLength),
              onSelect: () =>
                void change(() => api.renameMercenary(newName), { kind: "renamed", name: newName }),
            },
            cancel,
          ],
        }
      }
      case "dismiss":
        return {
          line: dismissQuestionLine(name),
          card: heading,
          options: [
            {
              label: "解約",
              kind: "danger",
              // 從勳章所來的等巴頓說完才離開
              onSelect: () =>
                void change(
                  () => api.dismissMercenary(),
                  { kind: "dismissed", name },
                  origin === "honour" ? undefined : afterContractEnds(origin),
                ),
            },
            cancel,
          ],
        }
      case "deploy": {
        const { id, name: placeName, level } = asked.place
        return {
          line: deployQuestionLine(name, placeName),
          card: (
            <>
              {heading}
              <CardBlock>
                <Fact name="冒險地">
                  <b>{placeName}</b>
                </Fact>
                <Fact name="建議等級">
                  <b>{level}</b>
                </Fact>
              </CardBlock>
            </>
          ),
          options: [
            {
              label: "派遣",
              kind: "primary",
              onSelect: () =>
                void change(
                  () => api.deployMercenary(id),
                  { kind: "deployed", name, place: placeName },
                  { kind: "contract" },
                ),
            },
            cancel,
          ],
        }
      }
    }
  }

  const failureSpeech = (serial: number, onRetry: () => void): KeeperSpeech => ({
    ...bartonLoadFailure,
    serial,
    options: [
      { label: "再試一次", kind: "primary", onSelect: onRetry },
      { label: loadFailureLeaveLabel(place, origin), isWayBack: true, onSelect: goBack },
    ],
  })

  const speechOf = (): KeeperSpeech | null => {
    if (!shown) return null
    if (hall.failure !== null) return failureSpeech(hall.failure, hall.retry)
    if (data === null) return null
    if (result !== null)
      return {
        ...result.talk,
        serial: result.serial,
        onAdvance: unlessBusy(() => {
          dismissResult()
          if (contract === null && needsContract) onGo(afterContractEnds(origin))
        }),
      }
    if (place.kind === "hall")
      return {
        line: bartonGreetingLine(contract),
        greeting: "menu",
        options: [
          ...(contract === null
            ? []
            : [{ label: "契約", onSelect: () => onGo({ kind: "contract" }) }]),
          { label: "傭兵名冊", onSelect: () => onGo({ kind: "roster" }) },
        ],
      }
    if (place.kind === "deployment" && places.failure !== null)
      return failureSpeech(places.failure, places.read)
    if (question === null) return null
    if (question.kind === "hire") return hireSpeech(question.entry)
    return contract === null ? null : contractSpeech(contract, question)
  }
  const speech = speechOf()
  const isReading =
    (data === null && hall.failure === null) ||
    (place.kind === "deployment" && places.groups === null && places.failure === null)

  return (
    <>
      <SceneBackground
        picture={guild}
        talking={speech !== null}
        placement="bg-cover bg-bottom starting:opacity-0"
        shown={shown}
        fade={ShopBackgroundFadeMilliseconds}
      />
      {shown && (
        <CompanionsTopBar
          label={companionsBackLabel(place, origin)}
          money={character.money}
          speaking={speech === null ? null : speech.greeting ? "greeting" : "talk"}
          onBack={goBack}
        />
      )}
      <KeeperTalk keeper="barton" speech={speech}>
        <RosterPanel
          open={shown && place.kind === "roster"}
          overview={data}
          money={character.money}
          onSelect={(entry) => ask({ kind: "hire", entry })}
        />
        {keptContract !== null && (
          <ContractPanel
            open={shown && place.kind === "contract"}
            contract={keptContract}
            grade={gradeOf(keptContract)}
            onRename={unlessBusy(() => ask({ kind: "rename", name: keptContract.name }))}
            onDismiss={unlessBusy(() => ask({ kind: "dismiss" }))}
            onDeploy={unlessBusy(() => {
              places.read()
              onGo({ kind: "deployment" })
            })}
            onRest={() =>
              void change(() => api.restMercenary(), { kind: "rested", name: keptContract.name })
            }
          />
        )}
        <DeploymentPanel
          open={shown && place.kind === "deployment"}
          groups={places.groups}
          failed={places.failure !== null}
          onSelect={(chosen) => ask({ kind: "deploy", place: chosen })}
        />
      </KeeperTalk>
      {shown && isReading && <LoadingStatus />}
      <ActionWait feedback={feedback} />
    </>
  )
}
