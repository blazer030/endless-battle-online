import { DefaultExpansionStep, type ExpansionTickets } from "../../game/bag"
import { categoryLabel, type ItemCategory } from "../../game/inventory"
import { categoryPlaceholders } from "../itemPlaceholders"
import { BagDialog, DialogItemLine } from "./BagDialog"
import { ItemPicture } from "./BagCell"

// 這次打開視窗後成功擴充的次數、最後一次加的格數與給螢幕閱讀器的文字；次數當 key，每次成功都重播動畫
export type ExpansionGrowth = {
  readonly count: number
  readonly added: number
  readonly text: string
}

type Props = {
  category: ItemCategory
  capacity: number
  tickets: ExpansionTickets
  growth: ExpansionGrowth | null
  onCancel: () => void
  onExpand: () => void
}

// 擴充：用一張擴充券把這一類加大；成功後視窗不關，可以連按，回饋在視窗裡（不跳一行提示）
export const ExpansionDialog = ({
  category,
  capacity,
  tickets,
  growth,
  onCancel,
  onExpand,
}: Props) => {
  const { first } = tickets
  const step = first?.amount ?? DefaultExpansionStep
  const title = `擴充${categoryLabel(category)}欄`
  return (
    <BagDialog label={title} title={title} onCancel={onCancel}>
      <div className="bag-dialog__capacity">
        <span>
          <b
            key={growth?.count ?? 0}
            className={
              growth === null ? "bag-dialog__now" : "bag-dialog__now bag-dialog__now--grew"
            }
          >
            {capacity}
            {growth !== null && (
              <i className="bag-dialog__grow" aria-hidden="true">
                +{growth.added}
              </i>
            )}
          </b>
          格
        </span>
        <span className="bag-dialog__arrow">→</span>
        <span>
          <b className="bag-dialog__next">{capacity + step}</b>格
        </span>
      </div>
      <span className="bag-dialog__status" role="status">
        {growth?.text ?? ""}
      </span>
      <DialogItemLine
        picture={
          first === null ? (
            <img src={categoryPlaceholders.Consumable} alt="" />
          ) : (
            <ItemPicture item={first} />
          )
        }
        name={first?.name ?? "背包擴充券"}
        note={`持有 ${tickets.quantity}・每張 +${step} 格`}
      />
      <div className="bag-dialog__buttons">
        <button type="button" className="bag-button" onClick={onCancel}>
          取消
        </button>
        <button
          type="button"
          className="bag-button bag-button--primary"
          disabled={first === null}
          onClick={onExpand}
        >
          {`擴充 +${step} 格`}
        </button>
      </div>
    </BagDialog>
  )
}
