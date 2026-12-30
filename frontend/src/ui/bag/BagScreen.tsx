import { useEffect, useRef, useState } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import armory from "../../assets/bag/armory.webp"
import {
  sameItemLeft,
  expansionTickets,
  isBox,
  readSortPreferences,
  sortFor,
  toggleSort,
  writeSortPreferences,
  type SortKey,
  type SortPreferences,
  type SortStorage,
} from "../../game/bag"
import { hasUnnamedJob } from "../../game/bagText"
import { bagBackLabel, placeBehind, type BagPlace } from "../../game/bagPlaces"
import {
  actionFailureTalk,
  actionResultTalk,
  batchSaleFailureTalk,
  isStableFull,
  type ActionOutcome,
  type BagTalk,
  type ItemCardAction,
} from "../../game/bagTalk"
import {
  batchSales,
  batchTotals,
  reconcileSelection,
  saleRows,
  setSaleQuantity,
  type BatchSelection,
} from "../../game/batchSale"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import { newlyInactiveEquipment } from "../../game/equipmentActivity"
import {
  bagSlotsOf,
  clampQuantity,
  equippedIn,
  firstKnownReason,
  isStaleSale,
  sellPrice,
  type EquipmentSlot,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
} from "../../game/inventory"
import { InactiveQuestionGuardMilliseconds } from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { createAnswerOrder } from "../feedback/answerOrder"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../kit/BackButton"
import { MoneyPill } from "../kit/MoneyPill"
import { SceneBackground } from "../kit/SceneBackground"
import { TopBar } from "../kit/TopBar"
import { BagPage } from "./BagPage"
import {
  BagTalkLayer,
  type BagStep,
  type ExpansionStep,
  type ItemCardStep,
  type SaleStep,
  type PendingStep,
} from "./BagTalkLayer"
import { createCharacterReads } from "./characterReads"
import { EquipmentPage, type BagData } from "./EquipmentPage"
import { PickListPanel } from "./PickListPanel"

export type BagScreenApi = Pick<
  ApiClient,
  | "getInventory"
  | "getMyCharacter"
  | "getJobs"
  | "equip"
  | "unequip"
  | "useItem"
  | "sell"
  | "sellBatch"
  | "setEquipmentLocked"
  | "expandBag"
>

type Props = {
  api: BagScreenApi
  character: CharacterVo
  // 伺服器確認過的角色交給外層保管，離開時顯示
  onCharacterChange: (character: CharacterVo) => void
  // 使用道具前先結算了冒險：把那份報告交出去，進冒險頁時再顯示
  onAdventureSettled?: (report: AdventureOfflineVo) => void
  onBack: () => void
  // 獸欄已滿時「去獸欄」，帶著蛋的分類
  onOpenStable: (category: ItemCategory) => void
  // 從獸欄回來：直接停在這個分類；null 是從入口進來
  returnCategory?: ItemCategory | null
  // 每個分類的排序記在本機；測試可換掉
  storage?: SortStorage
}

const entrance: BagStep = { kind: "entrance" }

// 取用 localStorage 本身也可能丟例外（隱私模式），放在呼叫裡由 readSortPreferences／writeSortPreferences 接住
const browserStorage: SortStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
}

const loadAll = async (api: BagScreenApi): Promise<BagData> => {
  const [inventory, character] = await Promise.all([api.getInventory(), api.getMyCharacter()])
  if (character === null) throw new Error("沒有角色")
  return { inventory, character, jobNames: new Map([[character.jobId, character.jobName]]) }
}

const reasonsOf = (error: unknown) => (error instanceof ApiError ? error.reasons : null)

const needsInventoryRead = (reasons: readonly string[] | null) => {
  const reason = firstKnownReason(reasons)
  return reason === "EQUIPMENT_LOCKED" || reason === "CONCURRENT_UPDATE"
}

// 換上新背包時按個體編號重新找卡片，不能拿同名的另一件接續動作
const refreshedCard = (card: ItemCardStep, inventory: InventoryVo): ItemCardStep | null => {
  const { inventoryId, category } = card.item
  const item =
    card.location === "bag"
      ? bagSlotsOf(inventory, category).items.find(
          (candidate) => candidate.inventoryId === inventoryId,
        )
      : equippedIn(inventory, card.location)?.item
  return item?.inventoryId === inventoryId ? { ...card, item } : null
}

// 正在說哪一件，格子跟著標出來；失敗之後還會回到那張卡，所以也算
const openedItemId = (step: BagStep): number | null => {
  switch (step.kind) {
    case "card":
      return step.item.inventoryId
    case "question":
    case "sale":
      return step.card.item.inventoryId
    case "outcome":
      return step.next === null ? null : openedItemId(step.next)
    default:
      return null
  }
}

// 背包：主角在入口問要整理裝備還是背包；道具卡、確認與結果都由主角在前層說
export const BagScreen = ({
  api,
  character: initialCharacter,
  onCharacterChange,
  onAdventureSettled,
  onBack,
  onOpenStable,
  returnCategory = null,
  storage = browserStorage,
}: Props) => {
  const [data, setData] = useState<BagData | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [place, setPlace] = useState<BagPlace>({
    kind: returnCategory === null ? "entrance" : "bag",
  })
  // 從入口進去過幾次
  const [visit, setVisit] = useState(0)
  // 換裝清單的部位與第幾次打開；收起後留著，淡出的過程才不會換成別的
  const [pickList, setPickList] = useState<{ slot: EquipmentSlot; visit: number }>({
    slot: "Weapon",
    visit: 0,
  })
  const [category, setCategory] = useState<ItemCategory>(returnCategory ?? "Weapon")
  const [preferences, setPreferences] = useState<SortPreferences>(() =>
    readSortPreferences(storage),
  )
  // 批次賣出選中的格子；null 是平常
  const [batch, setBatch] = useState<BatchSelection | null>(null)
  const [step, setStep] = useState<BagStep | null>(null)
  const feedback = useActionFeedback()
  const { unlessBusy } = feedback
  // 主角說過幾次結果
  const serial = useRef(0)
  const nextSerial = () => {
    serial.current += 1
    return serial.current
  }

  const speaking = step ?? (place.kind === "entrance" ? entrance : null)
  const isEntrance = speaking?.kind === "entrance"
  // 說完之後內容留著，淡出的過程才不會變空
  const [lastSpoken, setLastSpoken] = useState<BagStep>(entrance)
  if (speaking !== null && speaking !== lastSpoken) setLastSpoken(speaking)

  const [sendInventoryRead] = useState(createAnswerOrder)
  useEffect(() => {
    let isCurrent = true
    const accept = sendInventoryRead()
    loadAll(api).then(
      (loaded) => {
        if (!isCurrent) return
        accept(() => {
          setData(loaded)
          onCharacterChange(loaded.character)
        })
      },
      () => {
        if (isCurrent) accept(() => setStep({ kind: "loadFailure", serial: nextSerial() }))
      },
    )
    return () => {
      isCurrent = false
    }
    // onCharacterChange 每次重繪都可能是新的函式，只在打開與重試時讀
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, loadAttempt])

  // 有限其他職業的道具才在背景讀職業名稱；讀不到就算了，背包有變時再讀
  const inventory = data?.inventory
  const lacksJobName = data !== null && hasUnnamedJob(data.inventory, data.jobNames)
  useEffect(() => {
    if (!lacksJobName) return
    let isCurrent = true
    api.getJobs().then(
      (jobs) => {
        if (!isCurrent) return
        const named = jobs.map(({ id, name }) => [id, name] as const)
        setData((current) => current && { ...current, jobNames: new Map(named) })
      },
      () => undefined,
    )
    return () => {
      isCurrent = false
    }
  }, [api, inventory, lacksJobName])

  const say = (speech: BagTalk, next: BagStep | null) =>
    setStep({ kind: "outcome", speech, serial: nextSerial(), next })

  // 重讀的角色可能比後來那次動作的晚回來；讀不到就留著舊的
  const [sendCharacterRead] = useState(createAnswerOrder)
  const readCharacter = async () => {
    const inOrder = sendCharacterRead()
    let latest: CharacterVo | null = null
    await reloadCharacter(api, (character) => {
      latest = character
      inOrder(() => {
        setData((current) => current && { ...current, character })
        onCharacterChange(character)
      })
    })
    return latest
  }
  const [characterReads] = useState(createCharacterReads)

  const changeInventory = (inventory: InventoryVo) =>
    setData((current) => current && { ...current, inventory })

  // 送出動作：成功先換上回傳的背包，角色在後面重讀，不用等它就能說結果
  const send = async <Answer extends { readonly inventory: InventoryVo }>(
    request: () => Promise<Answer>,
  ) => {
    const accept = sendInventoryRead()
    const answer = await feedback.run(request)
    if (answer.ok) {
      accept(() => {
        changeInventory(answer.value.inventory)
        void characterReads.refresh(readCharacter)
      })
    }
    return answer
  }

  // 仍由等待層擋住操作，重讀失敗只能重讀或離開
  const reread = async (pending: PendingStep): Promise<BagStep | null> => {
    const accept = sendInventoryRead()
    const answer = await feedback.run(() => api.getInventory())
    if (!answer.ok) return { kind: "loadFailure", pending, serial: nextSerial() }
    const inventory = answer.value
    let next: BagStep | null = null
    accept(() => {
      changeInventory(inventory)
      if (pending?.kind === "batchSale" && batch !== null) {
        const remaining = reconcileSelection(batch, inventory)
        setBatch(remaining)
        next = remaining.size === 0 ? null : pending
      } else if (pending?.kind === "card") next = refreshedCard(pending, inventory)
      else if (pending?.kind === "sale") {
        const card = refreshedCard(pending.card, inventory)
        next =
          card === null || card.item.locked
            ? card
            : { ...pending, card, quantity: clampQuantity(pending.quantity, card.item.quantity) }
      } else next = pending
    })
    return next
  }

  const toggleLock = async (card: ItemCardStep) => {
    const { inventoryId, locked } = card.item
    const accept = sendInventoryRead()
    const answer = await feedback.run(() => api.setEquipmentLocked(inventoryId, !locked))
    if (answer.ok) {
      accept(() => {
        changeInventory(answer.value)
        setStep(refreshedCard(card, answer.value))
      })
    } else say(actionFailureTalk(reasonsOf(answer.error)), await reread(card))
  }

  // 失敗由主角說原因，點掉之後回到 retry；獸欄滿了改問要不要過去
  const sendOrExplain = async <Answer extends { readonly inventory: InventoryVo }>(
    request: () => Promise<Answer>,
    retry: PendingStep,
  ) => {
    const answer = await send(request)
    if (answer.ok) return answer.value
    const reasons = reasonsOf(answer.error)
    if (isStableFull(reasons)) setStep({ kind: "stableFull", serial: nextSerial() })
    else say(actionFailureTalk(reasons), needsInventoryRead(reasons) ? await reread(retry) : retry)
    return null
  }

  const sendFromCard = async (
    card: ItemCardStep,
    outcome: ActionOutcome,
    request: () => Promise<InventoryVo>,
    retry: ItemCardStep | SaleStep = card,
  ) => {
    const answer = await sendOrExplain(async () => ({ inventory: await request() }), retry)
    if (answer === null) return
    // 從換裝清單來的，換好就看裝備頁
    if (card.origin === "pickList") setPlace({ kind: "equipment" })
    say(actionResultTalk(outcome), null)
  }

  const equip = (card: ItemCardStep) =>
    sendFromCard(card, { kind: "equip", item: card.item }, () => api.equip(card.item.inventoryId))
  const unequip = (card: ItemCardStep) => {
    const { item, location } = card
    if (location === "bag") return Promise.resolve()
    return sendFromCard(card, { kind: "unequip", item }, () => api.unequip(location))
  }
  const consume = async (item: InventoryItem, retry: PendingStep) => {
    const result = await sendOrExplain(async () => {
      const used = await api.useItem(item.inventoryId)
      if (used.offline !== null) onAdventureSettled?.(used.offline)
      return used
    }, retry)
    if (result === null) return
    const { obtained, hatchedPet, levelUp } = result
    const { count: left, next } = sameItemLeft(result.inventory, item)
    if (isBox(item)) {
      setStep({ kind: "box", box: item, obtained, left, next, serial: nextSerial() })
      return
    }
    if (hatchedPet !== null) {
      setStep({ kind: "hatch", pet: hatchedPet, left, next, serial: nextSerial() })
      return
    }
    if (levelUp !== null) {
      setStep({ kind: "levelUp", report: levelUp, serial: nextSerial() })
      return
    }
    say(actionResultTalk({ kind: "use", item, result, now: new Date() }), null)
  }

  const sell = (sale: SaleStep) => {
    const { card, quantity } = sale
    const { item } = card
    if (item.locked) return
    const money = sellPrice(item.price, quantity)
    return sendFromCard(
      card,
      { kind: "sell", item, quantity, money },
      () => api.sell(item.inventoryId, quantity),
      sale,
    )
  }

  // 被拒絕是因為背包和伺服器對不上時，重讀背包並修正選取；其他失敗選取原樣留著
  const sellBatch = async () => {
    if (data === null || batch === null) return
    const rows = saleRows(batch, data.inventory)
    if (rows.length === 0) return
    const answer = await send(async () => ({ inventory: await api.sellBatch(batchSales(rows)) }))
    if (answer.ok) {
      setBatch(null)
      say(actionResultTalk({ kind: "sellBatch", ...batchTotals(rows) }), null)
      return
    }
    const reasons = reasonsOf(answer.error)
    const retry = { kind: "batchSale" } as const
    const reload = isStaleSale(reasons) || needsInventoryRead(reasons)
    say(batchSaleFailureTalk(reasons), reload ? await reread(retry) : retry)
  }

  const expand = async ({ category: expanding, growth }: ExpansionStep) => {
    if (data === null) return
    const { first: ticket } = expansionTickets(data.inventory)
    if (ticket === null) return
    const answer = await sendOrExplain(
      async () => ({ inventory: await api.expandBag(ticket.inventoryId, expanding) }),
      { kind: "expansion", category: expanding, growth: null },
    )
    if (answer === null) return
    const { capacity } = bagSlotsOf(answer.inventory, expanding)
    setStep({
      kind: "expansion",
      category: expanding,
      growth: {
        count: (growth?.count ?? 0) + 1,
        added: capacity - bagSlotsOf(data.inventory, expanding).capacity,
      },
    })
  }

  // 剛做完別的動作、角色還在重讀時，等它回來再判斷；讀不到就不送，免得該問沒問
  const latestCharacter = async (current: CharacterVo) => {
    if (characterReads.isCurrent()) return current
    const answer = await feedback.run(() => characterReads.settle(readCharacter))
    return answer.ok ? answer.value : null
  }

  // 會讓別的裝備新失效時先問，不會就直接送
  const change = { equip, unequip }
  const askFirst = async (action: "equip" | "unequip", card: ItemCardStep) => {
    if (data === null) return
    const character = await latestCharacter(data.character)
    if (character === null) {
      say(actionFailureTalk(null), card)
      return
    }
    const equipment = newlyInactiveEquipment(
      character,
      data.inventory,
      action === "equip" ? { equip: card.item } : { unequip: card.item },
    )
    if (equipment.length === 0) void change[action](card)
    else setStep({ kind: "question", action, card, equipment, askedAt: performance.now() })
  }

  const chooseOnCard = (action: ItemCardAction, card: ItemCardStep) => {
    switch (action) {
      case "equip":
      case "unequip":
        return void askFirst(action, card)
      case "use":
        return void consume(card.item, card)
      case "sell":
        if (card.item.locked) return
        return setStep({ kind: "sale", card, quantity: 1 })
      case "cancel":
        return setStep(null)
    }
  }

  const chooseSort = (sorted: ItemCategory, key: SortKey) => {
    const next = { ...preferences, [sorted]: toggleSort(sortFor(preferences, sorted), key) }
    setPreferences(next)
    writeSortPreferences(storage, next)
  }

  const goBack = () => {
    const behind = placeBehind(place)
    if (behind === null) {
      onBack()
      return
    }
    setPlace(behind)
    setBatch(null)
  }

  return (
    <div className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]">
      <SceneBackground picture={armory} talking={speaking !== null} placement="bg-cover bg-top" />
      {/* 入口時前層蓋著整個舞台，頂列要在它上面才按得到 */}
      <div
        className={`absolute inset-x-0 top-0 ${isEntrance ? "z-1" : ""}`}
        inert={speaking !== null && !isEntrance}
        data-testid="bag-top-bar"
      >
        <TopBar>
          <BackButton label={bagBackLabel(place)} onClick={goBack} />
          <MoneyPill amount={data?.character.money ?? null} />
        </TopBar>
      </div>
      <BagTalkLayer
        open={speaking !== null}
        step={speaking ?? lastSpoken}
        character={data?.character ?? initialCharacter}
        data={data}
        batch={batch}
        actions={{
          openPlace: (kind) => {
            setVisit((count) => count + 1)
            setPlace({ kind })
          },
          retry: (pending) =>
            unlessBusy(() => {
              if (pending !== undefined) void reread(pending).then(setStep)
              else {
                setStep(null)
                setLoadAttempt((count) => count + 1)
              }
            })(),
          leave: unlessBusy(onBack),
          toggleLock: (card) => unlessBusy(() => void toggleLock(card))(),
          chooseOnCard: (action, card) => unlessBusy(() => chooseOnCard(action, card))(),
          answerQuestion: (action, { action: kind, card, askedAt }) =>
            unlessBusy(() => {
              if (action === "cancel") setStep(card)
              else if (performance.now() - askedAt >= InactiveQuestionGuardMilliseconds)
                void change[kind](card)
            })(),
          changeSaleQuantity: (quantity) =>
            unlessBusy(() =>
              setStep((current) => (current?.kind === "sale" ? { ...current, quantity } : current)),
            )(),
          chooseOnSale: (action, sale) =>
            unlessBusy(() => {
              if (action === "sell") void sell(sale)
              else setStep(sale.card)
            })(),
          changeBatchQuantity: (item, quantity) =>
            unlessBusy(() =>
              setBatch((current) => current && setSaleQuantity(current, item, quantity)),
            )(),
          chooseOnBatchSale: (action) =>
            unlessBusy(() => {
              if (action === "sell") void sellBatch()
              else setStep(null)
            })(),
          chooseOnExpansion: (action, expansion) =>
            unlessBusy(() => {
              if (action === "expand") void expand(expansion)
              else setStep(null)
            })(),
          chooseOnGained: (action, { next }) =>
            unlessBusy(() => {
              if (action === "again" && next !== null) void consume(next, null)
              else setStep(null)
            })(),
          chooseOnStableFull: (action) =>
            unlessBusy(() => {
              if (action === "stable") onOpenStable(category)
              else setStep(null)
            })(),
          proceed: setStep,
        }}
      >
        <EquipmentPage
          open={place.kind === "equipment"}
          data={data}
          visit={visit}
          onSelect={(slot) => {
            setPickList((current) => ({ slot, visit: current.visit + 1 }))
            setPlace({ kind: "pickList", slot })
          }}
        />
        {data !== null && (
          <PickListPanel
            open={place.kind === "pickList"}
            {...pickList}
            data={data}
            sort={sortFor(preferences, pickList.slot)}
            onSort={(key) => chooseSort(pickList.slot, key)}
            onOpenItem={(item, location) =>
              setStep({ kind: "card", item, location, origin: "pickList" })
            }
          />
        )}
        <BagPage
          open={place.kind === "bag"}
          data={data}
          visit={visit}
          category={category}
          sort={sortFor(preferences, category)}
          onSelectCategory={setCategory}
          onSort={(key) => chooseSort(category, key)}
          batch={batch}
          onBatchChange={setBatch}
          onSellBatch={() => setStep({ kind: "batchSale" })}
          openedId={speaking === null ? null : openedItemId(speaking)}
          onOpenItem={(item) => setStep({ kind: "card", item, location: "bag", origin: "bag" })}
          onExpand={() => setStep({ kind: "expansion", category, growth: null })}
        />
      </BagTalkLayer>
      {data === null && speaking?.kind !== "loadFailure" && <LoadingStatus />}
      <ActionWait feedback={feedback} />
    </div>
  )
}
