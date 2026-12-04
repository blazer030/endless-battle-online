import { useState } from "react"
import { MaxRefineStoneLevel, type ForgeResultVo, type MergeCrossVo } from "../../game/forge"
import { findStack, mergeCard, type MergeSelection } from "../../game/forgeRecipes"
import {
  crossMergeResult,
  mergeAgain,
  sameMergeResult,
  type ForgeResultPopup,
} from "../../game/forgeResults"
import { refineRangesText } from "../../game/bagText"
import type { InventoryVo } from "../../game/inventory"
import { ItemPicture } from "../bag/BagCell"
import { ForgeCard } from "./ForgeCard"
import { ForgeResultDialog } from "./ForgeResultDialog"
import type { ForgeAction } from "./forgeAction"

type Props = {
  // 選中的那格；用完時卡片收起，結果彈窗留著
  stoneId: number
  inventory: InventoryVo
  mergeStones: (stoneInventoryId: number, quantityPairs: number) => Promise<ForgeResultVo>
  mergeCrossStones: (
    firstInventoryId: number,
    secondInventoryId: number,
    quantityPairs: number,
  ) => Promise<MergeCrossVo>
  perform: ForgeAction
  onClose: () => void
}

// 精鍊石卡：同類／異類切換、異類的對象、結果、組數與「合成」印章（不收錢）
export const MergeCard = ({
  stoneId,
  inventory,
  mergeStones,
  mergeCrossStones,
  perform,
  onClose,
}: Props) => {
  const stone = findStack(inventory, stoneId)
  const [selection, setSelection] = useState<MergeSelection>(() => ({
    mode: (stone?.refineStoneLevel ?? 0) >= MaxRefineStoneLevel ? "cross" : "same",
    partnerId: null,
    pairs: 1,
  }))
  const [popup, setPopup] = useState<ForgeResultPopup | null>(null)
  // 上一次異類合成的對象，「再合成」換成別種時寫出來
  const [usedPartnerId, setUsedPartnerId] = useState<string | null>(null)
  const card = stone === null ? null : mergeCard(inventory, stone, selection, usedPartnerId)

  const choose = (change: Partial<MergeSelection>) =>
    setSelection((current) => ({ ...current, ...change }))

  const go = async () => {
    if (stone === null || card === null || card.sealDisabled) return
    const used = card.pairs
    if (selection.mode === "same") {
      const outcome = await perform(
        () => mergeStones(stone.inventoryId, used),
        (value) => value.inventory,
        "RefineStone",
      )
      if (outcome === null) return
      setUsedPartnerId(null)
      setPopup(sameMergeResult({ stone, pairs: used, after: outcome.inventory }))
      return
    }
    const partner = card.partner
    if (partner === null) return
    const outcome = await perform(
      () => mergeCrossStones(stone.inventoryId, partner.inventoryId, used),
      (value) => value.inventory,
      "RefineStone",
    )
    if (outcome === null) return
    setUsedPartnerId(partner.itemId)
    setPopup(
      crossMergeResult({
        firstName: stone.name,
        secondName: partner.name,
        pairs: used,
        obtained: outcome.obtained,
      }),
    )
  }

  const closePopup = () => {
    setPopup(null)
    if (stone === null) onClose()
  }

  return (
    <>
      {stone !== null && card !== null && (
        <ForgeCard
          label="精鍊石卡"
          picture={stone}
          title={stone.name}
          subtitle={`持有 ${stone.quantity}`}
          onClose={onClose}
          footer={
            <>
              <div className="forge-card__count">
                <span>組數</span>
                <button
                  type="button"
                  aria-label="減少"
                  disabled={card.pairs <= 1}
                  onClick={() => choose({ pairs: card.pairs - 1 })}
                >
                  −
                </button>
                <b aria-label="組數">{card.pairs}</b>
                <button
                  type="button"
                  aria-label="增加"
                  disabled={card.pairs >= card.maximum}
                  onClick={() => choose({ pairs: card.pairs + 1 })}
                >
                  +
                </button>
                <button
                  type="button"
                  className="forge-card__most"
                  disabled={card.pairs >= card.maximum}
                  onClick={() => choose({ pairs: card.maximum })}
                >
                  最多
                </button>
              </div>
              <div className="forge-card__actions">
                <span className="forge-card__used">{card.used}</span>
                <button
                  type="button"
                  className="forge-seal"
                  disabled={card.sealDisabled}
                  onClick={() => void go()}
                >
                  <span>合成</span>
                </button>
              </div>
            </>
          }
        >
          <div className="forge-card__modes" role="group" aria-label="合成方式">
            <button
              type="button"
              aria-pressed={selection.mode === "same"}
              disabled={card.sameDisabledNote !== null}
              onClick={() => choose({ mode: "same" })}
            >
              <span>同類</span>
              {card.sameDisabledNote !== null && <small>{card.sameDisabledNote}</small>}
            </button>
            <button
              type="button"
              aria-pressed={selection.mode === "cross"}
              disabled={card.crossDisabledNote !== null}
              onClick={() => choose({ mode: "cross" })}
            >
              <span>異類</span>
              {card.crossDisabledNote !== null && <small>{card.crossDisabledNote}</small>}
            </button>
          </div>
          {selection.mode === "cross" && (
            <div className="forge-card__stones">
              {card.partners.map(({ stone: other, selected }) => (
                <button
                  key={other.inventoryId}
                  type="button"
                  className={`forge-card__row${selected ? " forge-card__row--on" : ""}`}
                  aria-pressed={selected}
                  onClick={() => choose({ partnerId: other.inventoryId })}
                >
                  <span className="forge-card__icon" aria-hidden="true">
                    <ItemPicture item={other} />
                  </span>
                  <span className="forge-card__text">
                    <b>{other.name}</b>
                    <small>{refineRangesText(other)}</small>
                  </span>
                  <em>{`持有 ${other.quantity}`}</em>
                </button>
              ))}
              {card.noPartnerText !== null && (
                <p className="forge-card__empty">{card.noPartnerText}</p>
              )}
            </div>
          )}
          <div className="forge-card__row forge-card__line forge-card__outcome">
            <span className="forge-card__icon" aria-hidden="true">
              <ItemPicture item={stone} />
            </span>
            <span className="forge-card__text">
              <b>{card.result}</b>
              {card.resultNote !== null && <small>{card.resultNote}</small>}
            </span>
            {card.resultQuantity !== null && <em>{card.resultQuantity}</em>}
          </div>
        </ForgeCard>
      )}
      {popup !== null && (
        <ForgeResultDialog
          popup={popup}
          again={mergeAgain(card, usedPartnerId)}
          onAgain={() => {
            setPopup(null)
            void go()
          }}
          onClose={closePopup}
        />
      )}
    </>
  )
}
