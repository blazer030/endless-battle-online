import type { ReactNode } from "react"
import type { InventoryItem } from "../../game/inventory"
import { ItemPicture } from "../bag/BagCell"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { LedgerScrollArrow } from "./LedgerPage"

type Picture = Pick<InventoryItem, "itemId" | "category">

type Props = {
  label: string
  picture: Picture
  title: string
  subtitle: string
  // 「上一張」；不是從別張卡開過來的沒有
  onPrevious?: (() => void) | null
  onClose: () => void
  children: ReactNode
  footer: ReactNode
}

// 書頁上的操作卡：標頭（圖、名稱、副標）固定在上，中間卡內捲動，頁尾的印章固定在下
export const ForgeCard = ({
  label,
  picture,
  title,
  subtitle,
  onPrevious = null,
  onClose,
  children,
  footer,
}: Props) => {
  // 卡內內容每次重繪都是新的，所以每次重繪都重算（展開孔、切換異類也跟著變）
  const { ref, hints, onScroll } = useScrollHints<HTMLDivElement>(children)
  return (
    <section className="forge-card" role="group" aria-label={label}>
      <button
        type="button"
        className="shop-purchase__close"
        aria-label="取消選取"
        onClick={onClose}
      />
      <div className="shop-purchase__head">
        <span className="shop-purchase__picture">
          <ItemPicture item={picture} />
        </span>
        <div className="shop-purchase__name">
          <b>{title}</b>
          <span>{subtitle}</span>
          {onPrevious !== null && (
            <button type="button" className="forge-source__go" onClick={onPrevious}>
              <span aria-hidden="true">‹ </span>上一張
            </button>
          )}
        </div>
      </div>
      <div className="forge-card__window">
        <div ref={ref} className="forge-card__body" onScroll={onScroll} {...hintAttributes(hints)}>
          {children}
        </div>
        {hints.top && (
          <LedgerScrollArrow direction="up" testId="card-up" className="forge-card__arrow" />
        )}
        {hints.bottom && (
          <LedgerScrollArrow direction="down" testId="card-down" className="forge-card__arrow" />
        )}
      </div>
      <div className="forge-card__footer">{footer}</div>
    </section>
  )
}
