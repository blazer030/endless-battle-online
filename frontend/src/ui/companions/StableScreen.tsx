import { useCallback, useState } from "react"
import barn from "../../assets/companions/barn.webp"
import type { CharacterVo } from "../../game/character"
import { feedEffect, petFull } from "../../game/companions"
import {
  companionsBackLabel,
  companionsPlaceBehind,
  loadFailureLeaveLabel,
  type CompanionsDestination,
  type CompanionsOrigin,
  type CompanionsPlace,
} from "../../game/companionsPlaces"
import {
  feedingQuestionLine,
  fullPetTalk,
  miraGreetingLine,
  miraLoadFailure,
  petFailureTalk,
  petRenameLine,
  petResultTalk,
  releaseQuestionLine,
  type PetOutcome,
} from "../../game/companionsTalk"
import { canRename, PetNameMaxLength } from "../../game/names"
import {
  defaultFeedingView,
  feedingPreview,
  stillFeedable,
  toggleFedPet,
  type FeedingPreview,
} from "../../game/petFeeding"
import type { PetView } from "../../game/petList"
import type { Pet, PetFood, PetsVo } from "../../game/pets"
import { ShopBackgroundFadeMilliseconds } from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import type { AnswerOrder } from "../feedback/answerOrder"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { useLoad } from "../feedback/useLoad"
import { SceneBackground } from "../kit/SceneBackground"
import type { CompanionsApi } from "./CompanionsScreen"
import { CompanionsTopBar } from "./CompanionsTopBar"
import { KeeperTalk, type KeeperSpeech } from "./KeeperTalk"
import { NameInput } from "./NameInput"
import { FeedingCard, PetFeedingPanel } from "./PetFeedingPanel"
import { PetFruitsPanel, type FeedEffect } from "./PetFruitsPanel"
import { PetListPanel } from "./PetListPanel"
import { PetPanel } from "./PetPanel"
import { PetHeading } from "./PetSummaryRow"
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
  // 清單的篩選與排序，在同伴頁裡一直留著
  petView: PetView
  onPetViewChange: (view: PetView) => void
  onGo: (destination: CompanionsDestination) => void
}

type Question =
  | { readonly kind: "rename"; readonly name: string }
  | { readonly kind: "release" }
  | { readonly kind: "feeding" }

// 獸欄：米菈打過招呼就看寵物清單；確認、結果與讀取失敗都由米菈在前層說
export const StableScreen = ({
  api,
  character,
  onCharacterChange,
  sendCharacterRead,
  origin,
  place: requestedPlace,
  shown,
  petView,
  onPetViewChange,
  onGo,
}: Props) => {
  const stable = useLoad(useCallback(() => api.getPets(), [api]))
  const data = stable.value
  const checking = stable.rereading === true || stable.failure !== null
  const requestedPet =
    "petId" in requestedPlace
      ? (data?.pets.find(({ id }) => id === requestedPlace.petId) ?? null)
      : null
  // 那隻已經不在了（別的裝置放生、餵掉）就回清單
  const place: CompanionsPlace =
    "petId" in requestedPlace && requestedPet === null ? { kind: "petList" } : requestedPlace
  // 離開那隻的頁面之後留著，淡出的過程才不會變空
  const [keptPet, setKeptPet] = useState<Pet | null>(null)
  if (requestedPet !== null && requestedPet !== keptPet) setKeptPet(requestedPet)

  const { question, ask, result, say, dismissResult, send, feedback } = useKeeper<Question>({
    api,
    onCharacterChange,
    sendCharacterRead,
    onFailure: (reasons) => {
      if (reasons?.includes("PET_LOCKED") || reasons?.includes("CONCURRENT_UPDATE")) stable.reread()
      else stable.refresh()
    },
  })
  // 正在問的那隻不在了：問題收掉，之後點別隻才不會又冒出來
  if (
    question !== null &&
    data !== null &&
    (requestedPet === null || (question.kind === "release" && requestedPet.locked))
  )
    ask(null)
  const { unlessBusy } = feedback
  // 餵寵物頁自己的篩選、排序與選了哪些；每次打開都重來
  const [feedingView, setFeedingView] = useState(defaultFeedingView)
  const [selected, setSelected] = useState<readonly number[]>([])
  // 重讀後不能再餵的從選取裡拿掉，之後又能餵也不會自己回來；選取有變動就收起舊確認卡
  const feedable =
    data === null || requestedPet === null || selected.length === 0
      ? selected
      : stillFeedable(selected, data.pets, requestedPet)
  if (feedable.length < selected.length) {
    setSelected(feedable)
    if (question?.kind === "feeding") ask(null)
  }
  const [effect, setEffect] = useState<FeedEffect | null>(null)
  const goBack = unlessBusy(() => onGo(companionsPlaceBehind(place, origin)))

  // 送出後換成回應裡的寵物，由米菈說結果
  const change = (
    pet: Pet,
    request: () => Promise<PetsVo>,
    outcome: PetOutcome,
    after?: (pets: PetsVo) => void,
  ) => {
    const accept = stable.expectNewer()
    return send({
      request,
      onSuccess: (pets) => {
        accept(pets)
        after?.(pets)
        return petResultTalk(outcome)
      },
      failureTalk: (reasons) => petFailureTalk(reasons, pet.name),
    })
  }

  // 成功只讓加了什麼從圖上浮起來，不開對話
  const feedFruit = (pet: Pet, food: PetFood) => {
    if (petFull(pet)) {
      say(fullPetTalk(pet.name))
      return
    }
    const accept = stable.expectNewer()
    void send({
      request: () => api.feedPet(pet.id, food.id),
      costsMoney: true,
      onSuccess: (fed) => {
        accept(fed.pets)
        onCharacterChange(fed.character)
        const after = fed.pets.pets.find(({ id }) => id === pet.id)
        if (after !== undefined)
          setEffect((previous) => ({
            lines: feedEffect(pet, after, food),
            key: (previous?.key ?? 0) + 1,
          }))
        return null
      },
      failureTalk: (reasons) => petFailureTalk(reasons, pet.name),
    })
  }

  const setLock = (pet: Pet) => {
    const accept = stable.expectNewer()
    void send({
      request: () => api.setPetLocked(pet.id, !pet.locked),
      onSuccess: (pets) => {
        accept(pets)
        return null
      },
      failureTalk: (reasons) => petFailureTalk(reasons, pet.name),
      onFailure: stable.reread,
    })
  }

  const rename = (pet: Pet, name: string) =>
    change(pet, () => api.renamePet(pet.id, name), { kind: "renamed", name })
  const release = (pet: Pet) =>
    change(
      pet,
      () => api.releasePet(pet.id),
      { kind: "released", name: pet.name },
      ({ pets }) => onGo({ kind: pets.length === 0 ? "stable" : "petList" }),
    )

  const feedPets = (pet: Pet, { worth, levelBefore }: FeedingPreview) => {
    const accept = stable.expectNewer()
    return send({
      request: () => api.absorbPets(pet.id, feedable),
      onSuccess: (pets) => {
        accept(pets)
        setSelected([])
        const { level, maxLevel } = pets.pets.find(({ id }) => id === pet.id) ?? pet
        if (level >= maxLevel) onGo({ kind: "pet", petId: pet.id })
        return petResultTalk({ kind: "fed", name: pet.name, worth, levelBefore, level, maxLevel })
      },
      failureTalk: (reasons) => petFailureTalk(reasons, pet.name),
      // 失敗後回到餵寵物頁，不是回到確認；選的都還在
      keepsQuestion: () => false,
    })
  }

  const questionSpeech = (pet: Pet, asked: Question): KeeperSpeech => {
    const cancel = { label: "取消", isWayBack: true, onSelect: unlessBusy(() => ask(null)) }
    switch (asked.kind) {
      case "rename":
        return {
          line: petRenameLine,
          card: (
            <NameInput
              value={asked.name}
              maxLength={PetNameMaxLength}
              onChange={(name) => ask({ kind: "rename", name })}
            />
          ),
          options: [
            {
              label: "確認",
              kind: "primary",
              disabled: !canRename(asked.name, pet.name, PetNameMaxLength),
              onSelect: () => void rename(pet, asked.name.trim()),
            },
            cancel,
          ],
        }
      case "release":
        return {
          line: releaseQuestionLine(pet.name),
          card: <PetHeading pet={pet} />,
          options: [
            {
              label: "放生",
              kind: "danger",
              disabled: pet.locked || checking,
              onSelect: () => void release(pet),
            },
            cancel,
          ],
        }
      case "feeding": {
        const preview = feedingPreview(pet, data?.pets ?? [], selected)
        return {
          line: feedingQuestionLine(pet.name, preview.fed),
          card: <FeedingCard pet={pet} preview={preview} />,
          cardScrollsInside: preview.fed.length > 1,
          options: [
            {
              label: "餵",
              kind: "danger",
              disabled: checking,
              onSelect: () => void feedPets(pet, preview),
            },
            cancel,
          ],
        }
      }
    }
  }

  const speechOf = (): KeeperSpeech | null => {
    if (!shown) return null
    if (result !== null)
      return { ...result.talk, serial: result.serial, onAdvance: unlessBusy(dismissResult) }
    if (stable.failure !== null)
      return {
        ...miraLoadFailure,
        serial: stable.failure,
        options: [
          { label: "再試一次", kind: "primary", onSelect: stable.retry },
          { label: loadFailureLeaveLabel(place, origin), isWayBack: true, onSelect: goBack },
        ],
      }
    if (data === null) return null
    if (place.kind === "stable")
      return {
        line: miraGreetingLine(data.pets),
        greeting: "advance",
        onAdvance: () => (data.pets.length === 0 ? goBack() : onGo({ kind: "petList" })),
      }
    if (question !== null && requestedPet !== null) return questionSpeech(requestedPet, question)
    return null
  }
  const speech = speechOf()

  return (
    <>
      <SceneBackground
        picture={barn}
        talking={speech !== null}
        placement="bg-cover bg-bottom starting:opacity-0"
        shown={shown}
        fade={ShopBackgroundFadeMilliseconds}
      />
      {shown && (
        <CompanionsTopBar
          label={companionsBackLabel(place, origin, requestedPet?.name)}
          money={character.money}
          speaking={speech === null ? null : speech.greeting ? "greeting" : "talk"}
          onBack={goBack}
        />
      )}
      <KeeperTalk keeper="mira" speech={speech}>
        <PetListPanel
          open={shown && place.kind === "petList"}
          stable={data}
          failed={stable.failure !== null}
          view={petView}
          onViewChange={onPetViewChange}
          onSelect={({ id }) => onGo({ kind: "pet", petId: id })}
        />
        {keptPet !== null && (
          <PetPanel
            open={shown && place.kind === "pet"}
            pet={keptPet}
            pets={data?.pets ?? []}
            checking={checking}
            onLock={() => setLock(keptPet)}
            onRename={unlessBusy(() => ask({ kind: "rename", name: keptPet.name }))}
            onFeedPets={unlessBusy(() => {
              setFeedingView(defaultFeedingView)
              setSelected([])
              onGo({ kind: "feeding", petId: keptPet.id })
            })}
            onFeedFruits={unlessBusy(() => {
              setEffect(null)
              onGo({ kind: "fruits", petId: keptPet.id })
            })}
            onRelease={unlessBusy(() => ask({ kind: "release" }))}
            onCarry={() =>
              void change(keptPet, () => api.carryPet(keptPet.id), {
                kind: "carried",
                name: keptPet.name,
              })
            }
            onStore={() =>
              void change(keptPet, () => api.storePet(keptPet.id), {
                kind: "stored",
                name: keptPet.name,
              })
            }
          />
        )}
        {keptPet !== null && (
          <PetFruitsPanel
            open={shown && place.kind === "fruits"}
            pet={keptPet}
            foods={data?.foods ?? []}
            money={character.money}
            effect={effect}
            onFeed={(food) => feedFruit(keptPet, food)}
          />
        )}
        {keptPet !== null && (
          <PetFeedingPanel
            open={shown && place.kind === "feeding"}
            pet={keptPet}
            pets={data?.pets ?? []}
            checking={checking}
            view={feedingView}
            selected={feedable}
            onSelect={setSelected}
            onViewChange={setFeedingView}
            onToggle={({ id }) => setSelected(toggleFedPet(selected, id))}
            onFeed={unlessBusy(() => ask({ kind: "feeding" }))}
          />
        )}
      </KeeperTalk>
      {shown && data === null && stable.failure === null && <LoadingStatus />}
      <ActionWait feedback={feedback} />
    </>
  )
}
