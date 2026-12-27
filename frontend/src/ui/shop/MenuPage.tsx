import { useMemo, useState, type CSSProperties } from "react"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import {
  categoryLabel,
  comparisonBaseline,
  isEquipment,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
} from "../../game/inventory"
import { goodsOf, priceTooHigh, type ShopInfo } from "../../game/shop"
import { rowEffect, rowRequirement } from "../../game/shopMenu"
import { ItemPicture } from "../bag/BagCell"
import { categoryIcons } from "../bag/categoryIcons"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { PictureHoles } from "./PictureHoles"
import { PurchaseCard } from "./PurchaseCard"
import purse from "../../assets/town/purse.webp"
import bookmarkWarrior from "../../assets/title/bookmark-warrior.webp"
import bookmarkThief from "../../assets/title/bookmark-thief.webp"
import bookmarkSorcerer from "../../assets/title/bookmark-sorcerer.webp"
import bookmarkBard from "../../assets/title/bookmark-bard.webp"

export type Goods = readonly InventoryItem[] | "failed" | null

type Props = {
  shop: ShopInfo
  character: CharacterVo | null
  inventory: InventoryVo | null
  goods: Goods
  categories: readonly ItemCategory[]
  // 正在顯示的書籤（翻頁時已經是目標頁）
  page: number
  // 一打開就選好的那件（從鐵舖來）
  arrivalItemId: string | null
  onTurn: (page: number) => void
  onClose: () => void
  // 送出購買；成功回 true（購買卡關閉）
  onBuy: (item: InventoryItem, quantity: number) => Promise<boolean>
}

// 書籤輪流用四色緞帶
const bookmarks = [bookmarkWarrior, bookmarkThief, bookmarkSorcerer, bookmarkBard]

const SkeletonRows = 6

const ScrollArrow = ({ direction }: { direction: "up" | "down" }) => (
  <div
    className={`shop__arrow shop-menu__arrow shop-menu__arrow--${direction}`}
    aria-hidden="true"
    data-testid={`goods-${direction}`}
  >
    <svg width="12" height="12" viewBox="0 0 24 24">
      <path d="M5 9l7 7 7-7" />
    </svg>
  </div>
)

type RowProps = {
  item: InventoryItem
  character: CharacterVo | null
  inventory: InventoryVo | null
  selected: boolean
  onPick: () => void
}

const GoodsRow = ({ item, character, inventory, selected, onPick }: RowProps) => {
  const price = formatNumber(item.price)
  const effect = rowEffect(item)
  // 需求要重算其他有效裝備：只在商品、角色或背包換了才重算
  const requirement = useMemo(
    () =>
      character === null || inventory === null ? null : rowRequirement(item, character, inventory),
    [item, character, inventory],
  )
  const short = character !== null && priceTooHigh(item.price, character.money)
  return (
    <li>
      <button
        type="button"
        className={`shop-menu__row${selected ? " shop-menu__row--selected" : ""}`}
        aria-label={`${item.name} ${price} 金錢`}
        aria-pressed={selected}
        onClick={onPick}
      >
        <span className="shop-menu__picture">
          <ItemPicture item={item} />
          <PictureHoles holes={item.holes} />
        </span>
        <span className="shop-menu__text">
          <span className="shop-menu__line">
            <b>{item.name}</b>
            <i className="shop-menu__leader" aria-hidden="true" />
            <span className={`shop-menu__price${short ? " shop-menu__price--short" : ""}`}>
              <img src={purse} alt="" aria-hidden="true" />
              {price}
            </span>
          </span>
          {effect !== null && <small>{effect}</small>}
          {requirement !== null && (
            <em
              className={`shop-menu__requirement${requirement.met ? "" : " shop-menu__requirement--unmet"}`}
            >
              {requirement.text}
            </em>
          )}
        </span>
      </button>
    </li>
  )
}

// 翻開的菜單整頁：上緣書籤＝分類、店名與金錢、商品清單、右下皮扣帶闔上
export const MenuPage = ({
  shop,
  character,
  inventory,
  goods,
  categories,
  page,
  arrivalItemId,
  onTurn,
  onClose,
  onBuy,
}: Props) => {
  const category = categories[page] ?? categories[0] ?? null
  const items =
    goods === null || goods === "failed" || category === null ? [] : goodsOf(goods, category)
  // 選中的商品只在原本的書籤有效，換頁就收起購買卡
  const [picked, setPicked] = useState<
    { category: ItemCategory; itemId: string } | "arrival" | null
  >(arrivalItemId === null ? null : "arrival")
  const pickedItemId =
    picked === "arrival" ? arrivalItemId : picked?.category === category ? picked?.itemId : null
  const selected = items.find((item) => item.itemId === pickedItemId) ?? null
  const worn =
    selected === null || inventory === null || !isEquipment(selected.category)
      ? null
      : comparisonBaseline(inventory, selected.category)
  const { ref, hints, onScroll } = useScrollHints<HTMLUListElement>(
    `${category ?? ""}|${items.length}`,
  )

  return (
    <section
      className={`shop-menu${selected === null ? "" : " shop-menu--picking"}`}
      aria-label={shop.name}
    >
      {categories.length > 0 && (
        <div
          className={`shop-menu__marks${categories.length < 5 ? " shop-menu__marks--few" : ""}`}
          role="tablist"
          aria-label="商品分類"
        >
          {categories.map((id, index) => (
            <button
              key={id}
              type="button"
              role="tab"
              className="shop-menu__mark"
              aria-selected={index === page}
              aria-label={categoryLabel(id)}
              style={
                {
                  "--m": `url(${bookmarks[index % bookmarks.length]})`,
                  "--ic": `url(${categoryIcons[id]})`,
                } as CSSProperties
              }
              onClick={() => onTurn(index)}
            />
          ))}
        </div>
      )}
      <div className="shop-menu__header">
        <h3>{shop.name}</h3>
        <span className="shop-menu__money" aria-label="持有金錢">
          <img src={purse} alt="" aria-hidden="true" />
          <b>{character === null ? "" : formatNumber(character.money)}</b>
        </span>
      </div>
      {goods === null || goods === "failed" ? (
        <div className="shop-menu__body">
          <LoadingStatus />
          {Array.from({ length: SkeletonRows }, (_, index) => (
            <i key={index} className="shop-menu__skeleton" data-testid="goods-skeleton">
              <b />
              <span>
                <em />
                <em />
              </span>
            </i>
          ))}
        </div>
      ) : (
        <>
          <ul
            key={category}
            ref={ref}
            className="shop-menu__body"
            aria-label="商品"
            onScroll={onScroll}
            {...hintAttributes(hints)}
          >
            {items.map((item) => (
              <GoodsRow
                key={item.itemId}
                item={item}
                character={character}
                inventory={inventory}
                selected={selected?.itemId === item.itemId}
                onPick={() =>
                  setPicked(
                    selected?.itemId === item.itemId || category === null
                      ? null
                      : { category, itemId: item.itemId },
                  )
                }
              />
            ))}
          </ul>
          {hints.top && <ScrollArrow direction="up" />}
          {hints.bottom && <ScrollArrow direction="down" />}
        </>
      )}
      <button type="button" className="shop-menu__strap" aria-label="闔上菜單" onClick={onClose} />
      {selected !== null && (
        <PurchaseCard
          key={selected.itemId}
          item={selected}
          worn={worn}
          character={character}
          inventory={inventory}
          onClose={() => setPicked(null)}
          onBuy={(quantity) => {
            onBuy(selected, quantity).then((bought) => {
              if (bought) setPicked(null)
            })
          }}
        />
      )}
    </section>
  )
}
