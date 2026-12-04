import { useState } from "react"
import type { ForgeResultVo, UnsocketVo } from "../../game/forge"
import { holeGems, socketCard } from "../../game/forgeCards"
import {
  drillAgain,
  drillResult,
  findForgeItem,
  socketResult,
  unsocketResult,
  type ForgeResultPopup,
} from "../../game/forgeResults"
import {
  categoryLabel,
  ForgeTools,
  type InventoryItem,
  type InventoryVo,
} from "../../game/inventory"
import { gemImages } from "../bag/gemImages"
import { ContentImage } from "../ContentImage"
import { categoryPlaceholders } from "../itemPlaceholders"
import { ForgeCard } from "./ForgeCard"
import { ForgeResultDialog } from "./ForgeResultDialog"
import type { ForgeAction } from "./forgeAction"

type Props = {
  item: InventoryItem
  inventory: InventoryVo
  worn: boolean
  socket: (inventoryId: number, hole: number, stoneInventoryId: number) => Promise<ForgeResultVo>
  unsocket: (inventoryId: number, hole: number) => Promise<UnsocketVo>
  drill: (inventoryId: number) => Promise<ForgeResultVo>
  perform: ForgeAction
  onClose: () => void
}

// 彈窗：鑲嵌、拆下只有「確定」，鑽孔有「再鑽孔」
type Shown = { readonly popup: ForgeResultPopup; readonly drill: boolean }

const ToolIcon = ({ itemId }: { itemId: string }) => (
  <span className="forge-card__icon" aria-hidden="true">
    <ContentImage
      category="items"
      assetKey={itemId}
      alt=""
      placeholder={categoryPlaceholders.Material}
    />
  </span>
)

const MiniSeal = ({
  label,
  text,
  disabled,
  onClick,
}: {
  label: string
  text: string
  disabled: boolean
  onClick: () => void
}) => (
  <button
    type="button"
    className="forge-seal forge-seal--mini"
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
  >
    <span>{text}</span>
  </button>
)

// 鑲嵌頁的格子：左下角一排孔圖
export const CellHoles = ({ item }: { item: InventoryItem }) => {
  const gems = holeGems(item)
  if (gems.length === 0) return null
  return (
    <span className="forge-cell__holes" aria-hidden="true">
      {gems.map((gem, index) => (
        <img key={index} src={gemImages[gem]} alt="" />
      ))}
    </span>
  )
}

// 鑲嵌卡：每個孔一列（點空孔展開魔石、點有魔石的孔展開拆下），頁尾是鑽孔
export const SocketCard = ({
  item,
  inventory,
  worn,
  socket,
  unsocket,
  drill,
  perform,
  onClose,
}: Props) => {
  const [openHole, setOpenHole] = useState<number | null>(null)
  const [shown, setShown] = useState<Shown | null>(null)
  const card = socketCard(inventory, item, openHole)

  const putIn = async (hole: number, stoneInventoryId: number) => {
    const result = await perform(
      () => socket(item.inventoryId, hole, stoneInventoryId),
      (value) => value.inventory,
      null,
    )
    if (result === null) return
    const after = findForgeItem(result.inventory, item.inventoryId)
    setOpenHole(null)
    if (after !== null) setShown({ popup: socketResult({ after, hole }), drill: false })
  }

  const takeOut = async (hole: number) => {
    const stone = item.sockets.find((candidate) => candidate.hole === hole)
    if (stone === undefined) return
    const result = await perform(
      () => unsocket(item.inventoryId, hole),
      (value) => value.inventory,
      "Stone",
    )
    if (result === null) return
    setOpenHole(null)
    setShown({
      popup: unsocketResult({
        stoneId: stone.stoneId,
        stoneName: stone.stoneName,
        recovered: result.recovered,
      }),
      drill: false,
    })
  }

  const bore = async () => {
    if (card.drill.disabled) return
    const before = item
    const result = await perform(
      () => drill(before.inventoryId),
      (value) => value.inventory,
      null,
    )
    if (result === null) return
    setShown({ popup: drillResult({ before, success: result.success }), drill: true })
  }

  return (
    <>
      <ForgeCard
        label="鑲嵌卡"
        item={item}
        subtitle={`${categoryLabel(item.category)}${worn ? "・裝備中" : ""}`}
        onClose={onClose}
        footer={
          <div className="forge-card__row forge-card__drill">
            <ToolIcon itemId={ForgeTools.holeDriller} />
            <span className="forge-card__text">
              <b>{card.drill.name}</b>
              <small>{`${card.drill.owned}・${card.drill.rate}`}</small>
            </span>
            <em>{card.drill.holes}</em>
            <MiniSeal
              label="鑽孔"
              text="鑽孔"
              disabled={card.drill.disabled}
              onClick={() => void bore()}
            />
          </div>
        }
      >
        <div className="forge-card__holes">
          {card.holes.map((hole) => (
            <div key={hole.hole}>
              <button
                type="button"
                className={`forge-card__row forge-card__hole${hole.filled ? "" : " forge-card__hole--empty"}${hole.open ? " forge-card__row--on" : ""}`}
                aria-label={`孔 ${hole.hole} ${hole.name}`}
                aria-pressed={hole.open}
                onClick={() => setOpenHole(hole.open ? null : hole.hole)}
              >
                <img src={gemImages[hole.gem]} alt="" aria-hidden="true" />
                <span className="forge-card__text">
                  <b>{hole.name}</b>
                  {hole.effect !== "" && <small>{hole.effect}</small>}
                </span>
              </button>
              {hole.open && !hole.filled && (
                <div className="forge-card__sub">
                  {card.gems.map((gem) => (
                    <div key={gem.inventoryId} className="forge-card__row forge-card__line">
                      <span className="forge-card__icon" aria-hidden="true">
                        <ContentImage
                          category="items"
                          assetKey={gem.itemId}
                          alt=""
                          placeholder={categoryPlaceholders.Stone}
                        />
                      </span>
                      <span className="forge-card__text">
                        <b>
                          {gem.name} <i>{gem.owned}</i>
                        </b>
                        <small>{gem.note ?? gem.effect}</small>
                      </span>
                      <MiniSeal
                        label={`鑲嵌 ${gem.name}`}
                        text="鑲嵌"
                        disabled={gem.disabled}
                        onClick={() => void putIn(hole.hole, gem.inventoryId)}
                      />
                    </div>
                  ))}
                  {card.noGemText !== null && <p className="forge-card__empty">{card.noGemText}</p>}
                </div>
              )}
              {hole.open && card.remover !== null && (
                <div className="forge-card__sub">
                  <div className="forge-card__row forge-card__line">
                    <ToolIcon itemId={ForgeTools.stoneRemover} />
                    <span className="forge-card__text">
                      <b>{card.remover.name}</b>
                      <small>{card.remover.detail}</small>
                    </span>
                    <MiniSeal
                      label="拆下魔石"
                      text="拆下"
                      disabled={card.remover.disabled}
                      onClick={() => void takeOut(hole.hole)}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
          {card.noHoleText !== null && <p className="forge-card__empty">{card.noHoleText}</p>}
        </div>
      </ForgeCard>
      {shown !== null && (
        <ForgeResultDialog
          popup={shown.popup}
          again={shown.drill ? drillAgain(card) : null}
          onAgain={() => {
            setShown(null)
            void bore()
          }}
          onClose={() => setShown(null)}
        />
      )}
    </>
  )
}
