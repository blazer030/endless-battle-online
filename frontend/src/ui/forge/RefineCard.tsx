import { findForgeItem } from "../../game/forgeRules"
import { useState } from "react"
import type { ForgeResultVo, RefineStoneSource } from "../../game/forge"
import {
  missingStones,
  refineCard,
  refineHeading,
  type RefineSelection,
} from "../../game/forgeCards"
import {
  refineAgain,
  refineResult,
  type ForgeResultPopup,
  type UsedForRefine,
} from "../../game/forgeResults"
import { ForgeTools, type InventoryItem, type InventoryVo } from "../../game/inventory"
import type { SourceTarget } from "../../game/itemSources"
import { ContentImage } from "../ContentImage"
import { categoryPlaceholders } from "../itemPlaceholders"
import { ForgeCard } from "./ForgeCard"
import { ForgeResultDialog } from "./ForgeResultDialog"
import type { ForgeAction } from "./forgeAction"
import { DropLine, SourceButton, SourceLine } from "./SourceList"

type Props = {
  item: InventoryItem
  inventory: InventoryVo
  refineStones: readonly RefineStoneSource[]
  worn: boolean
  refine: (
    inventoryId: number,
    stoneInventoryId: number,
    useSafeStone: boolean,
  ) => Promise<ForgeResultVo>
  perform: ForgeAction
  onOpenSource: (target: SourceTarget) => void
  // 去合成帳簿，打開背包裡那格精鍊石的合成卡
  onMerge: (stoneInventoryId: number) => void
  onClose: () => void
}

// 精鍊卡：+N → +N+1、成功率、目前加成；下一級的精鍊石（持有的，沒有時列去哪拿）、安全精鍊石、「精鍊」印章
export const RefineCard = ({
  item,
  inventory,
  refineStones,
  worn,
  refine,
  perform,
  onOpenSource,
  onMerge,
  onClose,
}: Props) => {
  const [selection, setSelection] = useState<RefineSelection>({
    stoneId: null,
    useSafeStone: false,
  })
  const [popup, setPopup] = useState<ForgeResultPopup | null>(null)
  // 上一次用的精鍊石與安全精鍊石，「再精鍊」那行比對用
  const [used, setUsed] = useState<UsedForRefine>({ stoneName: "", safeStone: false })
  const card = refineCard(inventory, item, selection, used.stoneName)
  const missing = missingStones(inventory, refineStones, item)

  const go = async () => {
    const stone = card.selectedStone
    if (card.sealDisabled || stone === null) return
    const useSafeStone = card.safeStone.on
    const before = item
    const result = await perform(
      () => refine(before.inventoryId, stone.inventoryId, useSafeStone),
      (value) => value.inventory,
      null,
    )
    if (result === null) return
    const after = findForgeItem(result.inventory, before.inventoryId)
    if (after === null) return
    setUsed({ stoneName: stone.name, safeStone: useSafeStone })
    setPopup(
      refineResult({
        before,
        after,
        success: result.success,
        stoneName: stone.name,
        usedSafeStone: useSafeStone,
      }),
    )
  }

  return (
    <>
      <ForgeCard
        label="精鍊卡"
        picture={item}
        {...refineHeading(item, worn)}
        onClose={onClose}
        footer={
          <div className="forge-card__actions">
            {card.rate === null ? (
              <span className="forge-card__used">已達上限</span>
            ) : (
              <button
                type="button"
                className={`forge-card__safe${card.safeStone.on ? " forge-card__safe--on" : ""}`}
                role="switch"
                aria-checked={card.safeStone.on}
                aria-label={`安全精鍊石 ${card.safeStone.owned}`}
                disabled={card.safeStone.disabled}
                onClick={() =>
                  setSelection((current) => ({ ...current, useSafeStone: !current.useSafeStone }))
                }
              >
                <span className="forge-card__check" aria-hidden="true" />
                <span className="forge-card__icon" aria-hidden="true">
                  <ContentImage
                    category="items"
                    assetKey={ForgeTools.safeRefineStone}
                    alt=""
                    placeholder={categoryPlaceholders.Material}
                  />
                </span>
                <span className="forge-card__text">
                  <b>安全精鍊石</b>
                  <small>{card.safeStone.owned}</small>
                </span>
              </button>
            )}
            <button
              type="button"
              className="forge-seal"
              disabled={card.sealDisabled}
              onClick={() => void go()}
            >
              <span>精鍊</span>
            </button>
          </div>
        }
      >
        <div className="forge-card__box">
          <div className="forge-card__step">
            <b>{card.current}</b>
            <svg aria-hidden="true" width="22" height="14" viewBox="0 0 22 14">
              <path d="M1 7h17M13 2l6 5-6 5" />
            </svg>
            <b className="forge-card__next">{card.next}</b>
            <span
              className={`forge-card__rate${card.rate === null ? " forge-card__rate--off" : card.rateLow ? " forge-card__rate--low" : ""}`}
            >
              <small>成功率 </small>
              {card.ratePercent}
            </span>
          </div>
          <div className="forge-card__pair">
            <span>目前加成</span>
            <b>{card.bonus}</b>
          </div>
        </div>
        {card.rate !== null && (
          <div className="forge-card__stones">
            {card.stones.map((stone) => (
              <button
                key={stone.itemId}
                type="button"
                className={`forge-card__row${stone.selected ? " forge-card__row--on" : ""}`}
                aria-pressed={stone.selected}
                onClick={() => setSelection((current) => ({ ...current, stoneId: stone.itemId }))}
              >
                <span className="forge-card__icon" aria-hidden="true">
                  <ContentImage
                    category="items"
                    assetKey={stone.itemId}
                    alt=""
                    placeholder={categoryPlaceholders.RefineStone}
                  />
                </span>
                <span className="forge-card__text">
                  <b>{stone.name}</b>
                  <small>{stone.effect}</small>
                </span>
                <em>{stone.owned}</em>
              </button>
            ))}
            {missing !== null && (
              <>
                <h4 className="forge-card__missing">{missing.heading}</h4>
                {missing.rows.map(({ itemId, name, effect, drops, merge }) => {
                  const stoneInventoryId = merge?.stoneInventoryId ?? null
                  return (
                    <div key={itemId} className="forge-card__material">
                      <span className="forge-card__icon" aria-hidden="true">
                        <ContentImage
                          category="items"
                          assetKey={itemId}
                          alt=""
                          placeholder={categoryPlaceholders.RefineStone}
                        />
                      </span>
                      <div className="forge-card__text">
                        <b>{name}</b>
                        <small>{effect}</small>
                        <div
                          className="forge-sources"
                          role="group"
                          aria-label={`${name}的取得方式`}
                        >
                          <DropLine drops={drops} onOpen={onOpenSource} />
                          {merge !== null && (
                            <SourceLine label="合成">
                              <u>{merge.text}</u>
                              {stoneInventoryId !== null && (
                                <SourceButton
                                  text="去合成"
                                  onClick={() => onMerge(stoneInventoryId)}
                                />
                              )}
                            </SourceLine>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </>
            )}
          </div>
        )}
      </ForgeCard>
      {popup !== null && (
        <ForgeResultDialog
          popup={popup}
          again={refineAgain(card, item, used)}
          onAgain={() => {
            setPopup(null)
            void go()
          }}
          onClose={() => setPopup(null)}
        />
      )}
    </>
  )
}
