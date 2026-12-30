import { useEffect, useEffectEvent, useRef, useState } from "react"
import workshop from "../../assets/forge/workshop.webp"
import { ApiError } from "../../api/client"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import type { HoleRow } from "../../game/forgeEquipment"
import type { ItemSources } from "../../game/forge"
import {
  backLabel,
  existingPlaces,
  findRecipe,
  type ForgeData,
  type ForgePlace,
} from "../../game/forgePlaces"
import { findForgeItem } from "../../game/forgeRules"
import {
  bagCategoryOf,
  drillOutcome,
  failureTalk,
  refineOutcome,
  removeOutcome,
  socketOutcome,
  synthesisOutcome,
  type ForgeOutcome,
  type ForgeStep,
} from "../../game/forgeTalk"
import { bagSlotsOf, type InventoryVo, type ItemCategory } from "../../game/inventory"
import { sourceLines, type SourceTarget } from "../../game/itemSources"
import { ActionWait } from "../feedback/ActionWait"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { SourceLines } from "../items/SourceLines"
import { BackButton } from "../kit/BackButton"
import { MoneyPill } from "../kit/MoneyPill"
import { SceneBackground } from "../kit/SceneBackground"
import { TopBar } from "../kit/TopBar"
import { PutAway } from "../stage/PutAway"
import { EquipmentListPanel, HolePage, RefinePage, SocketPage } from "./EquipmentPanels"
import { SmithTalk } from "./SmithTalk"
import { canSpeak, type Talk } from "./smithSpeech"
import { RecipePage, SynthesisListPanel } from "./SynthesisPanels"

export type ForgeScreenApi = Pick<
  ApiClient,
  | "getMyCharacter"
  | "getInventory"
  | "getRecipes"
  | "getStoneRecipes"
  | "getRefineStones"
  | "refine"
  | "socket"
  | "unsocket"
  | "drill"
  | "synthesize"
>

type Props = {
  api: ForgeScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 入口的「市集」：回市集
  onBack: () => void
  // 從任務板來：不經過入口與招呼，直接是這張配方，再退就回任務板
  arrivalRecipeId?: string | null
  // 去了別的地方（地圖、商店、勳章所）：鐵舖留在底下，畫面照舊、不能操作，回來時重讀角色與背包
  away?: boolean
  // 材料與精鍊石的取得方式：直接到那個地方
  onOpenSource: (target: SourceTarget) => void
}

type Sent = {
  readonly inventory: InventoryVo
  readonly outcome: ForgeOutcome
  // 會花錢的動作送出後重讀到的角色，讀不到是 null
  readonly character: CharacterVo | null
}

const loadAll = async (api: ForgeScreenApi): Promise<ForgeData> => {
  const [character, inventory, recipes, stoneRecipes, refineStones] = await Promise.all([
    api.getMyCharacter(),
    api.getInventory(),
    api.getRecipes(),
    api.getStoneRecipes(),
    api.getRefineStones(),
  ])
  if (character === null) throw new Error("沒有角色")
  return { character, inventory, recipes, stoneRecipes, refineStones }
}

// 同一種道具分好幾格時用第一格
const slotOf = ({ inventory }: ForgeData, category: ItemCategory, itemId: string) =>
  bagSlotsOf(inventory, category).items.find((item) => item.itemId === itemId)?.inventoryId ?? 0

const sendStep = async (api: ForgeScreenApi, step: ForgeStep, before: ForgeData): Promise<Sent> => {
  switch (step.kind) {
    case "refine": {
      const stone = slotOf(before, "RefineStone", step.stoneId)
      const result = await api.refine(step.inventoryId, stone, step.useSafeStone)
      const outcome = refineOutcome(step, before, result)
      return { inventory: result.inventory, outcome, character: null }
    }
    case "socket": {
      const stone = slotOf(before, "Stone", step.stoneId)
      const { inventory } = await api.socket(step.inventoryId, step.hole, stone)
      return { inventory, outcome: socketOutcome(step, inventory), character: null }
    }
    case "remove": {
      const result = await api.unsocket(step.inventoryId, step.hole)
      const outcome = removeOutcome(step, before, result)
      return { inventory: result.inventory, outcome, character: null }
    }
    case "drill": {
      const result = await api.drill(step.inventoryId)
      return { inventory: result.inventory, outcome: drillOutcome(step, result), character: null }
    }
    case "synthesis": {
      const result = await api.synthesize(step.recipeId, step.count)
      const character = await api.getMyCharacter().catch(() => null)
      return { inventory: result.inventory, outcome: synthesisOutcome(step, result), character }
    }
  }
}

// 鐵舖：洛岡在入口問要做什麼，選了換成黑色面板的清單與頁面；確認、結果與失敗都由洛岡在前層說
export const ForgeScreen = ({
  api,
  onCharacterChange,
  onBack,
  arrivalRecipeId = null,
  away = false,
  onOpenSource,
}: Props) => {
  const [data, setData] = useState<ForgeData | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [openedPlaces, setOpenedPlaces] = useState<readonly ForgePlace[]>(
    arrivalRecipeId === null ? [] : [{ kind: "recipe", recipeId: arrivalRecipeId }],
  )
  // 關掉之後內容留著，淡出的過程才不會變空；serial 是出現過幾次結果
  const [talk, setTalk] = useState<{ open: boolean; content: Talk | null; serial: number }>({
    open: false,
    content: null,
    serial: 0,
  })
  const feedback = useActionFeedback()
  // 從別的地方回來重讀時，辨別操作或拒絕後的重讀是否已換上更新的背包。
  const inventoryVersion = useRef(0)
  const applyInventory = (inventory: InventoryVo) => {
    inventoryVersion.current += 1
    setData((current) => (current === null ? current : { ...current, inventory }))
  }

  const places = existingPlaces(openedPlaces, data)
  const hasArrived = arrivalRecipeId !== null
  // 配方不在配方清單裡：沒有東西可看，馬上回任務板
  const isRecipeMissing = hasArrived && places.length === 0
  const leaveAtOnce = useEffectEvent(onBack)
  useEffect(() => {
    if (isRecipeMissing) leaveAtOnce()
  }, [isRecipeMissing])
  const show = (content: Talk) => setTalk((current) => ({ ...current, open: true, content }))
  const showResult = (contentOf: (serial: number) => Talk) =>
    setTalk(({ serial }) => ({ open: true, content: contentOf(serial + 1), serial: serial + 1 }))
  const close = () => setTalk((current) => ({ ...current, open: false }))

  const changeCharacter = (character: CharacterVo) => {
    setData((current) => (current === null ? current : { ...current, character }))
    onCharacterChange(character)
  }

  // 第幾次待在這裡：離開（去別的地方或關掉）之後才讀到的角色可能比外層的舊，不套用
  const stay = useRef(0)
  useEffect(
    () => () => {
      stay.current += 1
    },
    [away],
  )
  const rereadCharacter = () => {
    const started = stay.current
    void reloadCharacter(api, (character) => {
      if (stay.current === started) changeCharacter(character)
    })
  }

  useEffect(() => {
    let isCurrent = true
    loadAll(api).then(
      (loaded) => {
        if (!isCurrent) return
        setData(loaded)
        onCharacterChange(loaded.character)
      },
      () => {
        if (isCurrent) showResult((serial) => ({ kind: "loadFailure", serial }))
      },
    )
    return () => {
      isCurrent = false
    }
    // onCharacterChange 每次重繪都是新的函式，只在打開與重試時讀
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, loadAttempt])

  // 從別的地方回來：先照舊顯示，讀到新的角色與背包才換上；讀不到留舊的
  const hasLeft = useRef(false)
  useEffect(() => {
    if (away) {
      hasLeft.current = true
      return
    }
    if (!hasLeft.current) return
    let isCurrent = true
    const reload = async (): Promise<void> => {
      const version = inventoryVersion.current
      const [character, inventory] = await Promise.all([api.getMyCharacter(), api.getInventory()])
      if (!isCurrent || character === null) return
      if (inventoryVersion.current !== version) return reload()
      setData((current) => (current === null ? current : { ...current, character, inventory }))
      onCharacterChange(character)
    }
    reload().catch(() => undefined)
    return () => {
      isCurrent = false
    }
    // 只在離開與回來時跑；onCharacterChange 每次重繪都是新的函式
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [away, api])

  // 送出一次動作：等待時前層照舊，回來才換成結果；失敗時由洛岡說，點掉回到送出時正在看的
  const send = async (step: ForgeStep, from: Talk) => {
    if (data === null) return
    const attempt = from.kind === "outcome" ? from.attempt + 1 : 1
    const answer = await feedback.run(() => sendStep(api, step, data))
    if (!answer.ok) {
      const reasons = answer.error instanceof ApiError ? answer.error.reasons : null
      // 另一頁可能已鎖住材料，先重讀再決定確認卡能否送出。
      let back: Talk | null = from.kind === "outcome" ? { ...from, attempt: 1 } : from
      if (
        step.kind === "synthesis" &&
        (reasons?.includes("MISSING_MATERIALS") || reasons?.includes("CONCURRENT_UPDATE"))
      ) {
        const refreshed = await feedback.run(() => api.getInventory())
        if (refreshed.ok) applyInventory(refreshed.value)
        else back = null
      }
      showResult((serial) => ({
        kind: "failure",
        ...failureTalk(reasons, bagCategoryOf(step, data)),
        serial,
        back: back ?? { kind: "loadFailure", serial: -serial },
      }))
      if (reasons?.includes("NOT_ENOUGH_MONEY")) rereadCharacter()
      return
    }
    const { inventory, outcome, character } = answer.value
    applyInventory(inventory)
    if (character !== null) changeCharacter(character)
    // 孔裡有東西了，後面換回鑲嵌頁
    if (step.kind === "socket") setOpenedPlaces(places.slice(0, -1))
    // 拆的是身上的裝備時，後端可能把目前 HP 壓到新上限：重讀角色
    if (
      step.kind === "remove" &&
      data.inventory.equipment.some(({ item }) => item.inventoryId === step.inventoryId)
    )
      rereadCharacter()
    showResult((serial) => ({ kind: "outcome", outcome, serial, attempt }))
  }

  const open = (place: ForgePlace) => {
    setOpenedPlaces([...places, place])
    setTalk((current) => ({ ...current, open: false, content: null }))
  }
  const goBack = () => {
    if (places.length <= (hasArrived ? 1 : 0)) onBack()
    else setOpenedPlaces(places.slice(0, -1))
  }
  const confirm = (step: ForgeStep) => show({ kind: "confirmation", step })

  const { unlessBusy } = feedback

  const isTalking = talk.open && talk.content !== null && canSpeak(talk.content, data)
  const isEntrance = places.length === 0 && !hasArrived

  const renderSources = ({
    itemId,
    name,
    sources,
  }: {
    itemId: string
    name: string
    sources: ItemSources
  }) => (
    <SourceLines
      name={name}
      linesOf={(expanded) => sourceLines(itemId, sources, expanded)}
      onOpen={(destination) =>
        destination.kind === "recipe" ? open(destination) : onOpenSource(destination)
      }
    />
  )

  const renderPlace = (place: ForgePlace, isTop: boolean) => {
    if (place.kind === "list")
      return place.list === "synthesis" ? (
        <SynthesisListPanel
          data={data}
          open={isTop}
          onSelect={(recipeId) => open({ kind: "recipe", recipeId })}
        />
      ) : (
        <EquipmentListPanel
          list={place.list}
          inventory={data?.inventory ?? null}
          open={isTop}
          onSelect={(inventoryId) =>
            // 上面那個條件已經排除合成，這裡重寫一次型別才會窄化
            place.list !== "synthesis" && open({ kind: "equipment", list: place.list, inventoryId })
          }
        />
      )
    if (data === null) return null
    if (place.kind === "recipe") {
      const recipe = findRecipe(data, place.recipeId)
      return (
        recipe !== null && (
          <RecipePage
            recipe={recipe}
            data={data}
            open={isTop}
            onSynthesize={() => confirm({ kind: "synthesis", recipeId: recipe.id, count: 1 })}
            renderSources={renderSources}
          />
        )
      )
    }
    const item = findForgeItem(data.inventory, place.inventoryId)
    if (item === null) return null
    const { inventoryId } = item
    const page = { item, inventory: data.inventory, open: isTop }
    if (place.kind === "hole")
      return (
        <HolePage
          {...page}
          hole={place.hole}
          onSelectStone={(stoneId) =>
            confirm({ kind: "socket", inventoryId, hole: place.hole, stoneId })
          }
        />
      )
    if (place.list === "refine")
      return (
        <RefinePage
          {...page}
          catalogue={data.refineStones}
          onSelectStone={(stoneId) =>
            confirm({ kind: "refine", inventoryId, stoneId, useSafeStone: false })
          }
          renderSources={renderSources}
        />
      )
    return (
      <SocketPage
        {...page}
        onSelectHole={({ hole, stoneId }: HoleRow) =>
          stoneId === null
            ? open({ kind: "hole", inventoryId, hole })
            : confirm({ kind: "remove", inventoryId, hole })
        }
        onDrill={() => confirm({ kind: "drill", inventoryId })}
      />
    )
  }

  const isSpeaking = isTalking || isEntrance
  const isWaitingLong = feedback.phase === "dots" || feedback.phase === "leaving"
  return (
    <PutAway when={away}>
      <div
        // 去別的地方時只藏起來、不拿掉版面：清單與頁面的捲動位置才會留著
        className={`absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)] ${away ? "invisible" : ""}`}
        inert={away}
      >
        <SceneBackground picture={workshop} talking={isSpeaking} placement="bg-cover bg-top" />
        {/* 入口的選單蓋著整個舞台，頂列要在它上面才按得到 */}
        <div
          className={`absolute inset-x-0 top-0 ${isEntrance && !isTalking ? "z-1" : ""}`}
          inert={isTalking}
        >
          <TopBar>
            <BackButton label={backLabel(places, data, hasArrived)} onClick={goBack} />
            <MoneyPill amount={isWaitingLong ? null : (data?.character.money ?? null)} />
          </TopBar>
        </div>
        <SmithTalk
          open={isSpeaking}
          dimmed={isTalking}
          // 沒在說事情的入口是選單，不是上一次說的
          talk={isEntrance && !isTalking ? null : talk.content}
          data={data}
          onSelectList={(list) => open({ kind: "list", list })}
          onSend={(step, from) => void send(step, from)}
          onChange={(step) => unlessBusy(() => confirm(step))()}
          onShow={show}
          onClose={unlessBusy(close)}
          onRetryLoad={() => {
            close()
            setData(null)
            setLoadAttempt((count) => count + 1)
          }}
          leaveLabel={hasArrived ? "回任務板" : "回市集"}
          onLeave={onBack}
        >
          {places.map((place, index) => (
            <div key={`${index}-${JSON.stringify(place)}`} className="contents">
              {renderPlace(place, index === places.length - 1)}
            </div>
          ))}
        </SmithTalk>
        {data === null && !isTalking && <LoadingStatus />}
        <ActionWait feedback={feedback} />
      </div>
    </PutAway>
  )
}
