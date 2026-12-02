import type { ReactNode } from "react"
import { socketGem } from "../../game/bag"
import { bonusDifferences, detailRequirements, effectRow } from "../../game/bagText"
import type { CharacterVo } from "../../game/character"
import { bonusText, categoryLabel, isEquipment, type InventoryItem } from "../../game/inventory"
import { ContentImage } from "../ContentImage"
import { ItemPicture } from "./BagCell"
import { gemImages } from "./gemImages"
import { hintAttributes, useScrollHints } from "./useScrollHints"

export type DetailView = {
  readonly item: InventoryItem
  // 身上（含補給欄）的那件
  readonly worn: boolean
  // 背包裡的裝備：同部位身上那件（空著為 null），用來算差值
  readonly compareWith: InventoryItem | null
}

type Props = {
  view: DetailView | null
  open: boolean
  character: CharacterVo
  onClose: () => void
  // 按鈕列（裝備、賣出等）
  footer?: ReactNode
}

const signed = (value: number) => (value < 0 ? `${value}` : `+${value}`)

const Difference = ({ value }: { value: number }) =>
  value === 0 ? (
    <i>—</i>
  ) : (
    <i data-change={value > 0 ? "up" : "down"}>
      <em>{value > 0 ? "▲" : "▼"}</em>
      {Math.abs(value)}
    </i>
  )

const EquipmentBody = ({ view, character }: { view: DetailView; character: CharacterVo }) => {
  const { item } = view
  const rows = bonusDifferences(item, view.worn ? "worn" : view.compareWith)
  const requirements = detailRequirements(item, character)
  const empty = Math.max(0, item.holes - item.sockets.length)
  return (
    <>
      <div className="bag-detail__columns">
        <div
          className={`bag-detail__box${view.worn ? " bag-detail__box--worn" : ""}`}
          role="group"
          aria-label="能力"
        >
          <h4>能力</h4>
          {rows.map((row) => (
            <div key={row.key} className="bag-detail__row" data-testid="bonus-row">
              <span>{row.label}</span>
              <b>{signed(row.value)}</b>
              {row.difference !== null && <Difference value={row.difference} />}
            </div>
          ))}
        </div>
        <div className="bag-detail__box" role="group" aria-label="裝備條件">
          <h4>裝備條件</h4>
          {requirements.length === 0 ? (
            <div className="bag-detail__requirement">
              <span>無</span>
            </div>
          ) : (
            requirements.map((row) => (
              <div
                key={row.label}
                className="bag-detail__requirement"
                data-testid="requirement"
                data-met={row.met}
              >
                <span>{row.label}</span>
                <b>{row.value}</b>
              </div>
            ))
          )}
        </div>
      </div>
      {item.weaponSkill !== null && (
        <div className="bag-detail__box bag-detail__wide" role="group" aria-label="附帶技能">
          <h4>附帶技能</h4>
          <div className="bag-detail__skill">
            <span className="bag-detail__disc">
              <ContentImage category="skills" assetKey={item.weaponSkill.skillId} alt="" />
            </span>
            <span>
              <b>{`${item.weaponSkill.name} Lv ${item.weaponSkill.level}`}</b>
              <em>{`發動率 ${item.weaponSkill.rate}%`}</em>
            </span>
          </div>
        </div>
      )}
      {item.holes > 0 && (
        <div className="bag-detail__box bag-detail__wide" role="group" aria-label="鑲嵌">
          <h4>
            鑲嵌<small>{`${item.sockets.length} / ${item.holes}`}</small>
          </h4>
          {item.sockets.map((socket) => (
            <div key={socket.hole} className="bag-detail__socket">
              <img src={gemImages[socketGem(socket.rolled)]} alt="" />
              <span>
                <b>{socket.stoneName}</b>
                <em>{bonusText(socket.rolled)}</em>
              </span>
            </div>
          ))}
          {Array.from({ length: empty }, (_, index) => (
            <div key={`empty-${index}`} className="bag-detail__socket bag-detail__socket--empty">
              <img src={gemImages.empty} alt="" />
              <span>
                <b>空孔</b>
                <em>可以鑲一顆魔石</em>
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

// 詳情卡：從下面滑上來；關掉時留著最後那件滑出去。中段內容多時在卡內捲動
export const ItemDetails = ({ view, open, character, onClose, footer }: Props) => {
  const {
    ref: bodyRef,
    hints,
    onScroll,
  } = useScrollHints<HTMLDivElement>(`${open}|${view?.item.inventoryId ?? ""}`)
  const item = view?.item ?? null
  const effect = item === null || isEquipment(item.category) ? null : effectRow(item)
  return (
    <>
      {open && (
        <div className="bag-detail__backdrop" data-testid="detail-backdrop" onClick={onClose} />
      )}
      <section
        className={`bag-detail${open ? " bag-detail--open" : ""}`}
        aria-label="道具詳情"
        aria-hidden={!open}
        inert={!open}
      >
        {view !== null && item !== null && (
          <>
            <button type="button" className="bag-detail__close" aria-label="關閉" onClick={onClose}>
              ×
            </button>
            <div className="bag-detail__head">
              <span className="bag-cell bag-detail__picture">
                <ItemPicture item={item} />
              </span>
              <div className="bag-detail__name">
                <b>
                  {item.name}
                  {item.refineLevel > 0 && <em>{` +${item.refineLevel}`}</em>}
                </b>
                <div className="bag-detail__meta">
                  <span className="bag-detail__chip">{categoryLabel(item.category)}</span>
                  {view.worn && (
                    <span className="bag-detail__chip bag-detail__chip--worn">裝備中</span>
                  )}
                  {!isEquipment(item.category) && <span>{`持有 ${item.quantity}`}</span>}
                </div>
              </div>
            </div>
            <div
              ref={bodyRef}
              className="bag-detail__body"
              data-testid="detail-body"
              onScroll={onScroll}
              {...hintAttributes(hints)}
            >
              {isEquipment(item.category) ? (
                <EquipmentBody view={view} character={character} />
              ) : (
                effect !== null && (
                  <div className="bag-detail__effect" data-testid="effect-row">
                    <span>{effect.label}</span>
                    <b>{effect.text}</b>
                  </div>
                )
              )}
            </div>
            {footer}
          </>
        )}
      </section>
    </>
  )
}
