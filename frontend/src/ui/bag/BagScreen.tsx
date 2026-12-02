import { useEffect, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import {
  bagLayout,
  gridCells,
  readSortPreferences,
  sortFor,
  sortItems,
  toggleSort,
  writeSortPreferences,
  type SortKey,
  type SortPreferences,
  type SortStorage,
} from "../../game/bag"
import { statsWith } from "../../game/bagStats"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import {
  bagSlotsOf,
  categoryLabel,
  equippedIn,
  itemCategories,
  type EquipmentSlot,
  type InventoryVo,
  type ItemCategory,
} from "../../game/inventory"
import { BackButton } from "../companions/BackButton"
import { useStage } from "../stage/stageContext"
import { Seal } from "../title/Seal"
import purse from "../../assets/town/purse.webp"
import iconAccessory from "../../assets/bag/icon-accessory.webp"
import iconBody from "../../assets/bag/icon-body.webp"
import iconConsumable from "../../assets/bag/icon-consumable.webp"
import iconFoot from "../../assets/bag/icon-foot.webp"
import iconHand from "../../assets/bag/icon-hand.webp"
import iconHead from "../../assets/bag/icon-head.webp"
import iconKey from "../../assets/bag/icon-key.webp"
import iconMaterial from "../../assets/bag/icon-material.webp"
import iconMedal from "../../assets/bag/icon-medal.webp"
import iconRefineStone from "../../assets/bag/icon-refine-stone.webp"
import iconStone from "../../assets/bag/icon-stone.webp"
import iconWeapon from "../../assets/bag/icon-weapon.webp"
import { CellContent } from "./BagCell"
import { SortSlip } from "./SortSlip"
import { StatsPanel } from "./StatsPanel"
import { hintAttributes, useScrollHints } from "./useScrollHints"
import "../inn/InnScreen.css"
import "./BagScreen.css"

export type BagScreenApi = Pick<
  ApiClient,
  "getInventory" | "getMyCharacter" | "equip" | "unequip" | "useItem" | "sell"
>

type Props = {
  api: BagScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 左上「城鎮」：回城門口
  onBack: () => void
  // 每個分類的排序記在本機；測試可換掉
  storage?: SortStorage
}

type BagData = { readonly inventory: InventoryVo; readonly character: CharacterVo }
type Load = BagData | "failed" | null

const categoryIcons: Record<ItemCategory, string> = {
  Weapon: iconWeapon,
  Head: iconHead,
  Body: iconBody,
  Hand: iconHand,
  Foot: iconFoot,
  Accessory: iconAccessory,
  Consumable: iconConsumable,
  Stone: iconStone,
  RefineStone: iconRefineStone,
  Material: iconMaterial,
  Medal: iconMedal,
  Key: iconKey,
}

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
export const BagScreen = ({ api, onCharacterChange, onBack, storage = browserStorage }: Props) => {
  const stage = useStage()
  const [load, setLoad] = useState<Load>(null)
  const [attempt, setAttempt] = useState(0)
  const [category, setCategory] = useState<ItemCategory>("Weapon")
  const [preferences, setPreferences] = useState<SortPreferences>(() =>
    readSortPreferences(storage),
  )
  const [sortOpen, setSortOpen] = useState(false)
  const data = load !== null && load !== "failed" ? load : null
  const shown = data === null ? null : bagSlotsOf(data.inventory, category)
  // 換分類、讀完、讀取失敗、擴充或道具數變了：可捲的高度會變，捲動提示要重算
  const hintTrigger = `${category}|${load === null ? "waiting" : (shown?.capacity ?? "failed")}|${shown?.items.length ?? 0}`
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
  const stats = data === null ? null : statsWith(data.character.baseStats, data.inventory, null)
  const supply = data === null ? null : equippedIn(data.inventory, "Supply")
  const sort = sortFor(preferences, category)
  const cells = gridCells(
    shown === null ? null : { capacity: shown.capacity, items: sortItems(shown.items, sort) },
  )
  const chooseCategory = (next: ItemCategory) => {
    setCategory(next)
    setSortOpen(false)
  }
  const chooseSort = (key: SortKey) => {
    const next = { ...preferences, [category]: toggleSort(sort, key) }
    setPreferences(next)
    writeSortPreferences(storage, next)
    setSortOpen(false)
  }

  return (
    <div
      className={`bag${load === null ? " bag--waiting" : ""}${load === "failed" ? " bag--failed" : ""}`}
      aria-label="背包"
      style={
        {
          "--h": `${stage.height}px`,
          "--tags-height": `${layout.tagColumnHeight}px`,
          "--grid-height": `${layout.gridHeight}px`,
        } as CSSProperties
      }
    >
      <BackButton label="城鎮" onClick={onBack} />
      <div className="bag__money" aria-label="持有金錢">
        <img src={purse} alt="" />
        <b>{data === null ? "" : formatNumber(data.character.money)}</b>
      </div>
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
          >
            <span
              className={`bag-cell${worn === null ? " bag-cell--empty" : ""}`}
              style={iconStyle(slot)}
            >
              {worn !== null && <CellContent item={worn.item} />}
            </span>
            <small>{label}</small>
          </button>
        )
      })}
      <button type="button" className="bag__supply" aria-label="補給欄" disabled={supply === null}>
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
      <StatsPanel stats={stats} />

      <div className="bag__tray" aria-hidden="true" />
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
        {itemCategories.map(({ id, label }) => (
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
          </button>
        ))}
      </div>
      <SortSlip
        category={category}
        sort={sort}
        open={sortOpen && data !== null}
        disabled={data === null}
        onToggle={() => setSortOpen((open) => !open)}
        onClose={() => setSortOpen(false)}
        onChoose={chooseSort}
      />

      {load === "failed" ? (
        <div className="bag__failed" role="alert">
          <p>背包的資料讀不到。</p>
          <Seal
            className="bag__retry"
            label="再試一次"
            onClick={() => {
              setLoad(null)
              setAttempt((count) => count + 1)
            }}
          />
        </div>
      ) : (
        <div
          ref={gridRef}
          className="bag__grid"
          style={iconStyle(category)}
          data-testid="bag-grid"
          onScroll={onGridScroll}
          {...hintAttributes(gridHints)}
        >
          {cells.map((cell, index) =>
            cell.kind === "item" ? (
              <button
                key={cell.item.inventoryId}
                type="button"
                className="bag-cell bag-cell--item"
                aria-label={cell.item.name}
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
              >
                +
              </button>
            ),
          )}
        </div>
      )}
    </div>
  )
}
