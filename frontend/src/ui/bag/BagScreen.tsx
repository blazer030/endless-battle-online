import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import {
  bagLayout,
  boxesLeft,
  expansionTickets,
  gridCells,
  isBox,
  itemActions,
  readSortPreferences,
  sortFor,
  sortItems,
  toggleSort,
  writeSortPreferences,
  type MainAction,
  type SortKey,
  type SortPreferences,
  type SortStorage,
} from "../../game/bag"
import {
  batchSales,
  batchTotals,
  isEveryTargetSelected,
  noSelection,
  reconcileSelection,
  saleRows,
  selectableTargets,
  selectedCellCount,
  setSaleQuantity,
  toggleAll,
  toggleCell,
  type BatchSelection,
} from "../../game/batchSale"
import { statChanges, statsWith, type StatsPreview } from "../../game/bagStats"
import { noticeText, type Notice } from "../../game/bagText"
import type { AdventureOfflineVo, LevelUpReport } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import {
  newlyInactiveEquipment,
  type EquipmentAction,
  type WornEquipment,
} from "../../game/equipmentActivity"
import { formatNumber } from "../../game/format"
import type { InactiveConfirmAction } from "../../game/inactiveConfirm"
import {
  bagSlotsOf,
  batchSaleFailureText,
  categoryLabel,
  equippedIn,
  failureText,
  comparisonBaseline,
  isEquipment,
  isStaleSale,
  itemCategories,
  meetsRequirements,
  sellPrice,
  supplyEquipQuantity,
  type EquipmentSlot,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  type ItemUseVo,
  type ObtainedItem,
} from "../../game/inventory"
import { BackButton } from "../companions/BackButton"
import { ActionWait } from "../feedback/ActionWait"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { FailurePopup } from "../feedback/FailurePopup"
import { InactiveConfirmPopup } from "../feedback/InactiveConfirmPopup"
import { LevelUpPopup } from "../feedback/LevelUpPopup"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BagNoticeMilliseconds } from "../../motion/timings"
import { useStage } from "../stage/stageContext"
import purse from "../../assets/town/purse.webp"
import { BatchCell } from "./BatchCell"
import { BatchSaleBar } from "./BatchSaleBar"
import { BatchSaleDialog } from "./BatchSaleDialog"
import { CellContent } from "./BagCell"
import { ChestResultPopup } from "./ChestResultPopup"
import { categoryIcons } from "./categoryIcons"
import { DetailActions } from "./DetailActions"
import { ExpansionDialog, type ExpansionGrowth } from "./ExpansionDialog"
import { ItemDetails, type DetailView } from "./ItemDetails"
import { SaleDialog } from "./SaleDialog"
import { SortSlip } from "./SortSlip"
import { StatsPanel } from "./StatsPanel"
import { hintAttributes, useScrollHints } from "./useScrollHints"
import "../inn/InnScreen.css"
import "./BagScreen.css"

export type BagScreenApi = Pick<
  ApiClient,
  | "getInventory"
  | "getMyCharacter"
  | "equip"
  | "unequip"
  | "useItem"
  | "sell"
  | "sellBatch"
  | "expandBag"
>

type Props = {
  api: BagScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 使用道具前先結算了冒險：把那份報告交出去，進冒險頁時再顯示
  onAdventureSettled?: (report: AdventureOfflineVo) => void
  // 左上「城鎮」：回城門口
  onBack: () => void
  // 每個分類的排序記在本機；測試可換掉
  storage?: SortStorage
}

type BagData = { readonly inventory: InventoryVo; readonly character: CharacterVo }
// 選中的：背包裡的一格（背包編號）或身上的一欄
type Selection = { from: "bag"; inventoryId: number } | { from: "slot"; slot: EquipmentSlot }

const sameSelection = (left: Selection | null, right: Selection) =>
  left !== null &&
  (left.from === "bag" && right.from === "bag"
    ? left.inventoryId === right.inventoryId
    : left.from === "slot" && right.from === "slot" && left.slot === right.slot)

// 選中的那件現在的樣子；賣掉、卸下後找不到就是 null
const detailOf = (inventory: InventoryVo, selection: Selection | null): DetailView | null => {
  if (selection === null) return null
  if (selection.from === "slot") {
    const worn = equippedIn(inventory, selection.slot)
    return worn === null
      ? null
      : { item: worn.item, worn: true, inactive: !worn.active, compareWith: null }
  }
  const item = inventory.bag
    .flatMap((category) => category.items)
    .find((entry) => entry.inventoryId === selection.inventoryId)
  if (item === undefined) return null
  const compareWith = isEquipment(item.category)
    ? comparisonBaseline(inventory, item.category)
    : null
  return { item, worn: false, inactive: false, compareWith }
}

const previewOf = (view: DetailView | null): StatsPreview => {
  if (view === null || !isEquipment(view.item.category)) return null
  return view.worn ? { unequip: view.item } : { equip: view.item }
}
type Load = BagData | "failed" | null

const reasonsOf = (error: unknown) => (error instanceof ApiError ? error.reasons : null)

const iconStyle = (category: ItemCategory) =>
  ({ "--ic": `url(${categoryIcons[category]})` }) as CSSProperties

// 紙娃娃：左排武器、手部、飾品，右排頭部、身體、腳部
const dollSlots: Exclude<EquipmentSlot, "Supply">[] = [
  "Weapon",
  "Hand",
  "Accessory",
  "Head",
  "Body",
  "Foot",
]

// 取用 localStorage 本身也可能丟例外（隱私模式），放在呼叫裡由 readSortPreferences／writeSortPreferences 接住
const browserStorage: SortStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
}

// 打開時讀背包與角色；任一個失敗（含沒有角色）就整頁讀取失敗
const loadAll = async (api: BagScreenApi): Promise<BagData> => {
  const [inventory, character] = await Promise.all([api.getInventory(), api.getMyCharacter()])
  if (character === null) throw new Error("沒有角色")
  return { inventory, character }
}

// 背包頁（設計板 BagFit）：上面紙娃娃、補給欄與能力面板，下面木台上的分類吊牌與格子
export const BagScreen = ({
  api,
  onCharacterChange,
  onAdventureSettled,
  onBack,
  storage = browserStorage,
}: Props) => {
  const stage = useStage()
  const [load, setLoad] = useState<Load>(null)
  const [attempt, setAttempt] = useState(0)
  const [category, setCategory] = useState<ItemCategory>("Weapon")
  const [preferences, setPreferences] = useState<SortPreferences>(() =>
    readSortPreferences(storage),
  )
  const [sortOpen, setSortOpen] = useState(false)
  // 關掉詳情卡時留著選中的那件，卡片帶著它滑出去
  const [selection, setSelection] = useState<Selection | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  // 賣出視窗開在詳情卡上（賣的就是卡上那件）；擴充視窗開在目前分類
  const [saleOpen, setSaleOpen] = useState(false)
  const [expansionOpen, setExpansionOpen] = useState(false)
  const [growth, setGrowth] = useState<ExpansionGrowth | null>(null)
  // 批次賣出模式選中的格子；null＝平常
  const [batch, setBatch] = useState<BatchSelection | null>(null)
  const [batchDialogOpen, setBatchDialogOpen] = useState(false)
  const feedback = useActionFeedback()
  const [failure, setFailure] = useState<string | null>(null)
  const closeFailure = useCallback(() => setFailure(null), [])
  const [asking, setAsking] = useState<{
    action: InactiveConfirmAction
    items: readonly WornEquipment[]
    proceed: () => Promise<unknown>
  } | null>(null)
  const closeAsking = useCallback(() => setAsking(null), [])
  // 開寶箱的結果彈窗：開的是哪個寶箱、開到什麼
  const [boxResult, setBoxResult] = useState<{
    box: InventoryItem
    obtained: readonly ObtainedItem[]
    left: number
  } | null>(null)
  const closeBoxResult = useCallback(() => setBoxResult(null), [])
  const showBoxResult = (box: InventoryItem, used: ItemUseVo) =>
    setBoxResult({ box, obtained: used.obtained, left: boxesLeft(used.inventory, box).count })
  // 每次成功都是新的物件，同一句也會重新計時
  const [notice, setNotice] = useState<{ text: string } | null>(null)
  const [levelUp, setLevelUp] = useState<LevelUpReport | null>(null)

  useEffect(() => {
    if (notice === null) return
    const timer = setTimeout(() => setNotice(null), BagNoticeMilliseconds)
    return () => clearTimeout(timer)
  }, [notice])
  const data = load !== null && load !== "failed" ? load : null
  const shown = data === null ? null : bagSlotsOf(data.inventory, category)
  const batching = batch !== null
  // 換分類、讀完、擴充、道具數、進出批次模式或舞台高度變了：可捲的高度會變，捲動提示要重算
  const hintTrigger = `${stage.height}|${category}|${shown?.capacity ?? "waiting"}|${shown?.items.length ?? 0}|${batching}`
  const {
    ref: tagsRef,
    hints: tagHints,
    onScroll: onTagsScroll,
  } = useScrollHints<HTMLDivElement>(hintTrigger)
  const {
    ref: gridRef,
    hints: gridHints,
    onScroll: onGridScroll,
  } = useScrollHints<HTMLDivElement>(hintTrigger)

  // 選中的吊牌落在淡出區時捲到完整露出
  useEffect(() => {
    tagsRef.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView?.({ block: "nearest" })
  }, [category, tagsRef])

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

  const layout = bagLayout(stage.height)
  const view = data === null ? null : detailOf(data.inventory, selection)
  const preview = detailOpen ? previewOf(view) : null
  const stats = data === null ? null : statsWith(data.character, data.inventory, null)
  const previewStats =
    data === null || preview === null ? null : statsWith(data.character, data.inventory, preview)
  const supply = data === null ? null : equippedIn(data.inventory, "Supply")
  // 現在穿不上的裝備：每格都要重算其他有效裝備，只在背包或角色換了才重算
  const lockedIds = useMemo(
    () =>
      new Set(
        data === null
          ? []
          : data.inventory.bag
              .flatMap((entry) => entry.items)
              .filter(
                (item) =>
                  isEquipment(item.category) &&
                  !meetsRequirements(item, data.character, data.inventory),
              )
              .map((item) => item.inventoryId),
      ),
    [data],
  )
  const sort = sortFor(preferences, category)
  const cells = gridCells(
    shown === null ? null : { capacity: shown.capacity, items: sortItems(shown.items, sort) },
  ).filter((cell) => !batching || cell.kind !== "expand")
  const batchRows = data === null || batch === null ? [] : saleRows(batch, data.inventory)
  const batchTotal = batchTotals(batchRows)
  const closeDetail = () => setDetailOpen(false)
  // 再點同一格（或同一欄）關掉
  const pick = (next: Selection) => {
    if (detailOpen && sameSelection(selection, next)) {
      closeDetail()
      return
    }
    setSelection(next)
    setDetailOpen(true)
    setSortOpen(false)
  }
  const isPicked = (next: Selection) => detailOpen && sameSelection(selection, next)
  const chooseCategory = (next: ItemCategory) => {
    setCategory(next)
    setSortOpen(false)
    setNotice(null)
    closeDetail()
  }

  const startBatch = () => {
    closeDetail()
    setSortOpen(false)
    setNotice(null)
    setBatch(noSelection)
  }
  const leaveBatch = () => {
    setBatch(null)
    setBatchDialogOpen(false)
  }

  // 送出動作：等待層收掉後換成新背包、重讀角色（讀不到留舊的）、關卡、跳提示；失敗跳失敗彈窗，卡不關。
  // 成功交回 send 的結果（呼叫端可直接取回應的其他欄位）、失敗交回 null；announce 為 false 時不跳提示（擴充視窗自己回饋）
  const perform = async <Sent extends { inventory: InventoryVo; notice: Notice }>(
    send: () => Promise<Sent>,
    announce = true,
    describeFailure = failureText,
  ): Promise<Sent | null> => {
    setNotice(null)
    const outcome = await feedback.run(async () => {
      const sent = await send()
      const character = await api.getMyCharacter().catch(() => null)
      return { sent, character }
    })
    if (!outcome.ok) {
      setFailure(describeFailure(reasonsOf(outcome.error)))
      return null
    }
    const { sent, character } = outcome.value
    const { inventory } = sent
    setLoad((current) =>
      current === null || current === "failed"
        ? current
        : { inventory, character: character ?? current.character },
    )
    if (character !== null) onCharacterChange(character)
    closeDetail()
    if (announce) setNotice({ text: noticeText(sent.notice) })
    return sent
  }

  const sell = async (quantity: number) => {
    if (view === null) return
    const { item } = view
    const sold = await perform(async () => ({
      inventory: await api.sell(item.inventoryId, quantity),
      notice: { kind: "sell", item, quantity, money: sellPrice(item.price, quantity) },
    }))
    if (sold !== null) setSaleOpen(false)
  }

  // 被拒絕是因為背包和伺服器對不上時，重讀背包並修正選取；其他失敗選取原樣留著
  const sellBatch = async () => {
    let reloaded: InventoryVo | null = null
    const sold = await perform(
      async () => {
        try {
          return {
            inventory: await api.sellBatch(batchSales(batchRows)),
            notice: { kind: "sellBatch" as const, ...batchTotal },
          }
        } catch (error) {
          if (isStaleSale(reasonsOf(error))) reloaded = await api.getInventory().catch(() => null)
          throw error
        }
      },
      true,
      batchSaleFailureText,
    )
    if (sold !== null) {
      leaveBatch()
      return
    }
    if (reloaded === null) return
    const inventory: InventoryVo = reloaded
    setLoad((current) =>
      current === null || current === "failed" ? current : { ...current, inventory },
    )
    const remaining = batch === null ? noSelection : reconcileSelection(batch, inventory)
    setBatch(remaining)
    if (remaining.size === 0) setBatchDialogOpen(false)
  }

  const tickets = data === null ? null : expansionTickets(data.inventory)
  const openExpansion = () => {
    closeDetail()
    setSortOpen(false)
    setGrowth(null)
    setExpansionOpen(true)
  }
  const expand = async () => {
    const ticket = tickets?.first ?? null
    if (shown === null || ticket === null) return
    const before = shown.capacity
    const expanded = await perform(async () => {
      const inventory = await api.expandBag(ticket.inventoryId, category)
      const capacity = bagSlotsOf(inventory, category).capacity
      return {
        inventory,
        notice: { kind: "expand" as const, category, added: capacity - before, capacity },
      }
    }, false)
    if (expanded === null) return
    const { notice } = expanded
    setGrowth((current) => ({
      count: (current?.count ?? 0) + 1,
      added: notice.added,
      text: noticeText(notice),
    }))
  }

  // 會讓其他裝備新變成失效時先跳共用確認彈窗，按右鈕才送；不會就直接送
  const askFirst = (
    equipmentAction: EquipmentAction,
    confirmAction: InactiveConfirmAction,
    send: () => Promise<unknown>,
  ) => {
    const items =
      data === null ? [] : newlyInactiveEquipment(data.character, data.inventory, equipmentAction)
    if (items.length === 0) return send()
    setAsking({ action: confirmAction, items, proceed: send })
  }

  const runMain = (action: MainAction) => {
    if (view === null || selection === null) return
    const { item } = view
    switch (action.kind) {
      case "equip":
        return askFirst({ equip: item }, { kind: "equip" }, () =>
          perform(async () => ({
            inventory: await api.equip(item.inventoryId),
            notice: { kind: "equip", item },
          })),
        )
      case "unequip": {
        if (selection.from !== "slot") return
        const slot = selection.slot
        return askFirst({ unequip: item }, { kind: "unequip" }, () =>
          perform(async () => ({
            inventory: await api.unequip(slot),
            notice: { kind: "unequip", item },
          })),
        )
      }
      case "supply": {
        const quantity = supplyEquipQuantity(item)
        return perform(async () => ({
          inventory: await api.equip(item.inventoryId, quantity),
          notice: { kind: "supply", item, quantity },
        }))
      }
      case "use":
        return consume(item)
    }
  }

  // 寶箱不出提示條，改跳開箱結果；道具本身給了等級也不出提示條，改跳升級彈窗
  // （使用前結算的離開期間升級跟著留存的報告走，這裡不跳）
  const consume = async (item: InventoryItem) => {
    const used = await perform(async () => {
      const result = await api.useItem(item.inventoryId)
      if (result.offline !== null) onAdventureSettled?.(result.offline)
      return {
        inventory: result.inventory,
        notice: { kind: "use" as const, item, result, now: new Date() },
        result,
      }
    }, false)
    if (used === null) return
    if (isBox(item)) showBoxResult(item, used.result)
    else if (used.result.levelUp !== null) setLevelUp(used.result.levelUp)
    else setNotice({ text: noticeText(used.notice) })
  }

  // 「再開一個」：用同一種寶箱的下一格
  const openAnother = () => {
    if (boxResult === null || data === null) return
    const next = boxesLeft(data.inventory, boxResult.box).next
    if (next === null) return
    // 同鐵舖的「再一次」：先收掉結果，等待墨點才不會被彈窗蓋住；成功再跳新的結果，失敗由失敗彈窗說原因
    setBoxResult(null)
    void consume(next)
  }

  const actions =
    data === null || view === null || selection === null
      ? null
      : itemActions(view.item, selection.from === "slot" ? selection.slot : "bag", {
          inventory: data.inventory,
          meetsRequirements: meetsRequirements(view.item, data.character, data.inventory),
        })
  const chooseSort = (key: SortKey) => {
    const next = { ...preferences, [category]: toggleSort(sort, key) }
    setPreferences(next)
    writeSortPreferences(storage, next)
    setSortOpen(false)
  }

  return (
    <div
      className={`bag${data === null ? " bag--waiting" : ""}${batching ? " bag--batch" : ""}`}
      aria-label="背包"
      style={
        {
          "--h": `${stage.height}px`,
          "--tags-height": `${layout.tagColumnHeight}px`,
          "--grid-height": `${layout.gridHeight}px`,
          "--detail-max-height": `${layout.detailMaxHeight}px`,
        } as CSSProperties
      }
    >
      {/* 批次確認視窗開著時，背後的控制項點不到也走不進去 */}
      <div className="bag__controls" inert={batching && batchDialogOpen}>
        <BackButton label="城鎮" onClick={onBack} />
        <div className="bag__money" aria-label="持有金錢">
          <img src={purse} alt="" />
          <b>{data === null ? "" : formatNumber(data.character.money)}</b>
        </div>
        {/* 批次賣出時上半部只供參考，點不到也走不進去 */}
        <div className="bag__upper" inert={batching}>
          <h2 className="bag__title">
            <i />
            <span>裝備</span>
            <i />
          </h2>

          {dollSlots.map((slot) => {
            const worn = data === null ? null : equippedIn(data.inventory, slot)
            const label = categoryLabel(slot)
            return (
              <button
                key={slot}
                type="button"
                className={`bag__slot bag__slot--${slot.toLowerCase()}`}
                aria-label={`${label}：${worn === null ? "空" : worn.item.name}`}
                disabled={worn === null}
                onClick={() => pick({ from: "slot", slot })}
              >
                <span
                  className={`bag-cell${worn === null ? " bag-cell--empty" : ""}${isPicked({ from: "slot", slot }) ? " bag-cell--picked" : ""}`}
                  style={iconStyle(slot)}
                  data-inactive={worn !== null && !worn.active}
                >
                  {worn !== null && <CellContent item={worn.item} />}
                </span>
                <small>{label}</small>
              </button>
            )
          })}
          <button
            type="button"
            className={`bag__supply${isPicked({ from: "slot", slot: "Supply" }) ? " bag__supply--picked" : ""}`}
            aria-label="補給欄"
            disabled={supply === null}
            onClick={() => pick({ from: "slot", slot: "Supply" })}
          >
            <span className="bag__supply-picture" style={iconStyle("Consumable")}>
              {supply !== null && <CellContent item={supply.item} showHoles={false} />}
            </span>
            <span className="bag__supply-text">
              <small>補給</small>
              <b>
                {data === null
                  ? ""
                  : supply === null
                    ? "（空）"
                    : `${supply.item.name} ×${supply.quantity}`}
              </b>
            </span>
          </button>
          <StatsPanel
            stats={previewStats ?? stats}
            changes={
              stats !== null && previewStats !== null ? statChanges(stats, previewStats) : null
            }
            overDetails={detailOpen && view !== null}
          />
        </div>

        <div className="bag__tray" aria-hidden="true" />
        {batch === null || shown === null ? (
          <button
            type="button"
            className="bag__batch"
            disabled={data === null}
            onClick={startBatch}
          >
            批次賣出
          </button>
        ) : (
          <button
            type="button"
            className="bag__batch"
            disabled={selectableTargets(shown.items).length === 0}
            onClick={() => setBatch(toggleAll(batch, shown.items))}
          >
            {isEveryTargetSelected(batch, shown.items) ? "全不選" : "全選"}
          </button>
        )}
        {tagHints.top && (
          <div
            className="bag__tags-arrow bag__tags-arrow--up"
            aria-hidden="true"
            data-testid="tags-up"
          >
            <svg width="12" height="12" viewBox="0 0 24 24">
              <path d="M5 9l7 7 7-7" />
            </svg>
          </div>
        )}
        {tagHints.bottom && (
          <div
            className="bag__tags-arrow bag__tags-arrow--down"
            aria-hidden="true"
            data-testid="tags-down"
          >
            <svg width="12" height="12" viewBox="0 0 24 24">
              <path d="M5 9l7 7 7-7" />
            </svg>
          </div>
        )}
        <div
          ref={tagsRef}
          className="bag__tags"
          role="tablist"
          aria-label="道具分類"
          onScroll={onTagsScroll}
          {...hintAttributes(tagHints)}
        >
          {itemCategories.map(({ id, label }) => {
            const selectedCells =
              data === null || batch === null
                ? 0
                : selectedCellCount(batch, bagSlotsOf(data.inventory, id).items)
            return (
              <button
                key={id}
                type="button"
                role="tab"
                className="bag__tag"
                style={iconStyle(id)}
                aria-selected={category === id}
                onClick={() => chooseCategory(id)}
              >
                {label}
                {selectedCells > 0 && <span className="bag__tag-count">{selectedCells}</span>}
              </button>
            )
          })}
        </div>
        <SortSlip
          category={category}
          sort={sort}
          open={sortOpen && data !== null}
          disabled={data === null}
          onToggle={() => {
            setSortOpen((open) => !open)
            setNotice(null)
          }}
          onClose={() => setSortOpen(false)}
          onChoose={chooseSort}
        />

        <div
          ref={gridRef}
          className="bag__grid"
          style={iconStyle(category)}
          data-testid="bag-grid"
          onScroll={onGridScroll}
          {...hintAttributes(gridHints)}
        >
          {cells.map((cell, index) =>
            cell.kind === "item" && batch !== null ? (
              <BatchCell
                key={cell.item.inventoryId}
                item={cell.item}
                selected={batch.has(cell.item.inventoryId)}
                onToggle={() => setBatch(toggleCell(batch, cell.item))}
              />
            ) : cell.kind === "item" ? (
              <button
                key={cell.item.inventoryId}
                type="button"
                className={`bag-cell bag-cell--item${isPicked({ from: "bag", inventoryId: cell.item.inventoryId }) ? " bag-cell--picked" : ""}`}
                aria-label={cell.item.name}
                data-locked={lockedIds.has(cell.item.inventoryId)}
                onClick={() => pick({ from: "bag", inventoryId: cell.item.inventoryId })}
              >
                <CellContent item={cell.item} />
              </button>
            ) : cell.kind === "empty" ? (
              <button
                key={`empty-${index}`}
                type="button"
                className="bag-cell bag-cell--empty"
                aria-label="空格"
                disabled
              />
            ) : (
              <button
                key="expand"
                type="button"
                className="bag-cell bag-cell--expand"
                aria-label={`擴充${categoryLabel(category)}欄`}
                onClick={openExpansion}
              >
                +
              </button>
            ),
          )}
        </div>
        {batch !== null && (
          <BatchSaleBar
            quantity={batchTotal.quantity}
            money={batchTotal.money}
            onCancel={leaveBatch}
            onSell={() => setBatchDialogOpen(true)}
          />
        )}
      </div>
      {data !== null && (
        <ItemDetails
          view={view}
          open={detailOpen && view !== null}
          character={data.character}
          inventory={data.inventory}
          onClose={closeDetail}
          footer={
            actions !== null && (
              <DetailActions
                actions={actions}
                onSell={() => setSaleOpen(true)}
                onMain={(action) => void runMain(action)}
              />
            )
          }
        />
      )}
      {saleOpen && view !== null && (
        <SaleDialog
          key={view.item.inventoryId}
          item={view.item}
          onCancel={() => setSaleOpen(false)}
          onConfirm={(quantity) => void sell(quantity)}
        />
      )}
      {expansionOpen && shown !== null && tickets !== null && (
        <ExpansionDialog
          category={category}
          capacity={shown.capacity}
          tickets={tickets}
          growth={growth}
          onCancel={() => setExpansionOpen(false)}
          onExpand={() => void expand()}
        />
      )}
      {batch !== null && batchDialogOpen && (
        <BatchSaleDialog
          rows={batchRows}
          onQuantityChange={(item, quantity) => setBatch(setSaleQuantity(batch, item, quantity))}
          onCancel={() => setBatchDialogOpen(false)}
          onConfirm={() => void sellBatch()}
        />
      )}
      {notice !== null && (
        <div className="bag__notice" role="status">
          {notice.text}
        </div>
      )}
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
      {boxResult !== null && (
        <ChestResultPopup
          box={boxResult.box}
          obtained={boxResult.obtained}
          left={boxResult.left}
          onClose={closeBoxResult}
          onOpenAnother={openAnother}
        />
      )}
      <ActionWait feedback={feedback} />
      {levelUp !== null && <LevelUpPopup report={levelUp} onClose={() => setLevelUp(null)} />}
      {failure !== null && <FailurePopup text={failure} onClose={closeFailure} />}
      {asking !== null && (
        <InactiveConfirmPopup
          action={asking.action}
          items={asking.items}
          onCancel={closeAsking}
          onConfirm={() => {
            setAsking(null)
            void asking.proceed()
          }}
        />
      )}
    </div>
  )
}
