import { useState } from "react"
import { bonusDifferences, detailRequirements } from "../../game/bagText"
import type { CharacterVo } from "../../game/character"
import { formatNumber, formatSigned } from "../../game/format"
import {
  categoryLabel,
  isEquipment,
  type InventoryItem,
  type InventoryVo,
} from "../../game/inventory"
import { canPurchase, purchaseTotal } from "../../game/shop"
import { quantityControls, rowEffect, stepQuantity } from "../../game/shopMenu"
import { ItemPicture } from "../bag/BagCell"
import { Difference } from "../bag/Difference"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { PictureHoles } from "./PictureHoles"
import purse from "../../assets/town/purse.webp"

type Props = {
  item: InventoryItem
  // 身上同部位的裝備（比較用）；不是裝備或沒穿時為 null
  worn: InventoryItem | null
  character: CharacterVo | null
  // 需求判斷要算其他有效裝備與職業補正
  inventory: InventoryVo | null
  onClose: () => void
  // 成功時呼叫端關卡，失敗時卡片留著
  onBuy: (quantity: number) => void
}

const EquipmentRows = ({
  item,
  worn,
  character,
  inventory,
}: Pick<Props, "item" | "worn" | "character" | "inventory">) => {
  const stats = bonusDifferences(item, worn)
  const requirements =
    character === null || inventory === null ? [] : detailRequirements(item, character, inventory)
  return (
    <>
      <div className="shop-purchase__box">
        <h4>能力</h4>
        {stats.map((row) => (
          <div key={row.key} className="shop-purchase__stat">
            <span>{row.label}</span>
            <b>{formatSigned(row.value)}</b>
            {row.difference !== null && <Difference value={row.difference} />}
          </div>
        ))}
      </div>
      <div className="shop-purchase__box">
        <h4>裝備條件</h4>
        {requirements.length === 0 ? (
          <div className="shop-purchase__requirement">
            <span>無</span>
          </div>
        ) : (
          requirements.map((row) => (
            <div
              key={row.label}
              className={`shop-purchase__requirement${row.met ? "" : " shop-purchase__requirement--unmet"}`}
            >
              <span>{row.label}</span>
              <b>{row.value}</b>
            </div>
          ))
        )}
      </div>
    </>
  )
}

// 購買卡：蓋在書頁清單上；裝備跟身上同部位比較，可疊的有數量列，合計與「購買」印章
export const PurchaseCard = ({ item, worn, character, inventory, onClose, onBuy }: Props) => {
  const [quantity, setQuantity] = useState(1)
  const controls = quantityControls(item, quantity)
  const total = purchaseTotal(item, quantity)
  const affordable = character !== null && canPurchase(item, quantity, character.money)
  const effect = isEquipment(item.category) ? null : rowEffect(item)
  const { ref, hints, onScroll } = useScrollHints<HTMLElement>(item.itemId)
  const step = (delta: number) => setQuantity((current) => stepQuantity(item, current, delta))

  return (
    <section
      ref={ref}
      className="shop-purchase"
      aria-label="購買"
      onScroll={onScroll}
      {...hintAttributes(hints)}
    >
      <button
        type="button"
        className="shop-purchase__close"
        aria-label="取消選取"
        onClick={onClose}
      />
      <div className="shop-purchase__head">
        <span className="shop-purchase__picture">
          <ItemPicture item={item} />
          <PictureHoles holes={item.holes} />
        </span>
        <div className="shop-purchase__name">
          <b>{item.name}</b>
          <span>{categoryLabel(item.category)}</span>
        </div>
      </div>
      <div className="shop-purchase__rows">
        {isEquipment(item.category) ? (
          <EquipmentRows item={item} worn={worn} character={character} inventory={inventory} />
        ) : (
          effect !== null && (
            <div className="shop-purchase__box">
              <p className="shop-purchase__effect">{effect}</p>
            </div>
          )
        )}
        {controls.shown && (
          <div className="shop-purchase__quantity">
            <span>數量</span>
            <button
              type="button"
              aria-label="減少"
              disabled={!controls.decrease}
              onClick={() => step(-1)}
            >
              −
            </button>
            <b aria-label="數量">{quantity}</b>
            <button
              type="button"
              aria-label="增加"
              disabled={!controls.increase}
              onClick={() => step(1)}
            >
              +
            </button>
            <button
              type="button"
              className="shop-purchase__ten"
              aria-label="增加 10"
              disabled={!controls.increaseTen}
              onClick={() => step(10)}
            >
              +10
            </button>
          </div>
        )}
      </div>
      <div className="shop-purchase__buy">
        <div
          className={`shop-purchase__total${affordable ? "" : " shop-purchase__total--short"}`}
          aria-label="合計"
        >
          <img src={purse} alt="" aria-hidden="true" />
          <b>{formatNumber(total)}</b>
        </div>
        <button
          type="button"
          className="shop-purchase__seal"
          disabled={!affordable}
          onClick={() => onBuy(quantity)}
        >
          <span>購買</span>
        </button>
      </div>
    </section>
  )
}
