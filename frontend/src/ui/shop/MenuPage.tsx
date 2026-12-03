import { useState, type CSSProperties } from "react"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import {
  categoryLabel,
  isEquipment,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
} from "../../game/inventory"
import { goodsOf, priceTooHigh, rowEffect, rowRequirement, type ShopInfo } from "../../game/shop"
import { ItemPicture } from "../bag/BagCell"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { Seal } from "../title/Seal"
import { PurchaseCard } from "./PurchaseCard"
import purse from "../../assets/town/purse.webp"
import bookmarkWarrior from "../../assets/title/bookmark-warrior.webp"
import bookmarkThief from "../../assets/title/bookmark-thief.webp"
import bookmarkSorcerer from "../../assets/title/bookmark-sorcerer.webp"
import bookmarkBard from "../../assets/title/bookmark-bard.webp"
import iconWeapon from "../../assets/bag/icon-weapon.webp"
import iconHead from "../../assets/bag/icon-head.webp"
import iconBody from "../../assets/bag/icon-body.webp"
import iconHand from "../../assets/bag/icon-hand.webp"
import iconFoot from "../../assets/bag/icon-foot.webp"
import iconAccessory from "../../assets/bag/icon-accessory.webp"
import iconConsumable from "../../assets/bag/icon-consumable.webp"
import iconMaterial from "../../assets/bag/icon-material.webp"
import iconStone from "../../assets/bag/icon-stone.webp"
import iconRefineStone from "../../assets/bag/icon-refine-stone.webp"
import iconMedal from "../../assets/bag/icon-medal.webp"
import iconKey from "../../assets/bag/icon-key.webp"

export type Goods = readonly InventoryItem[] | "failed" | null

type Props = {
  shop: ShopInfo
  character: CharacterVo | null
  inventory: InventoryVo | null
  goods: Goods
  categories: readonly ItemCategory[]
  // 正在顯示的書籤（翻頁時已經是目標頁）
  page: number
  onTurn: (page: number) => void
  onClose: () => void
  onRetry: () => void
  // 送出購買；成功回 true（購買卡關閉）
  onBuy: (item: InventoryItem, quantity: number) => Promise<boolean>
}

// 書籤輪流用四色緞帶
const bookmarks = [bookmarkWarrior, bookmarkThief, bookmarkSorcerer, bookmarkBard]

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
  selected: boolean
  onPick: () => void
}

const GoodsRow = ({ item, character, selected, onPick }: RowProps) => {
  const price = formatNumber(item.price)
  const effect = rowEffect(item)
  const requirement = character === null ? null : rowRequirement(item, character)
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
  onTurn,
  onClose,
  onRetry,
  onBuy,
}: Props) => {
  const category = categories[page] ?? categories[0] ?? null
  const items =
    goods === null || goods === "failed" || category === null ? [] : goodsOf(goods, category)
  // 選中的商品只在原本的書籤有效，換頁就收起購買卡
  const [picked, setPicked] = useState<{ category: ItemCategory; itemId: string } | null>(null)
  const selected =
    picked !== null && picked.category === category
      ? (items.find((item) => item.itemId === picked.itemId) ?? null)
      : null
  const worn =
    selected === null || inventory === null || !isEquipment(selected.category)
      ? null
      : (inventory.equipment.find((entry) => entry.slot === selected.category)?.item ?? null)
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
      {goods === "failed" ? (
        <div className="shop__failed shop-menu__failed" role="alert">
          <p>商品的資料讀不到。</p>
          <Seal className="shop__retry" label="再試一次" onClick={onRetry} />
        </div>
      ) : goods === null ? (
        <div className="shop-menu__body" aria-hidden="true">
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
