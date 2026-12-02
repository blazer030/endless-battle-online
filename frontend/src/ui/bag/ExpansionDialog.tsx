import { DefaultExpansionStep, type ExpansionTickets } from "../../game/bag"
import { categoryLabel, type ItemCategory } from "../../game/inventory"
import { categoryPlaceholders } from "../itemPlaceholders"
import { BagDialog, DialogItemLine } from "./BagDialog"
import { ItemPicture } from "./BagCell"

type Props = {
  category: ItemCategory
  capacity: number
  tickets: ExpansionTickets
  onCancel: () => void
  onExpand: () => void
}

// 擴充：用一張擴充券把這一類加大；成功後視窗不關，可以連按
export const ExpansionDialog = ({ category, capacity, tickets, onCancel, onExpand }: Props) => {
  const { first } = tickets
  const step = first?.amount ?? DefaultExpansionStep
  const title = `擴充${categoryLabel(category)}欄`
  return (
    <BagDialog label={title} title={title} onCancel={onCancel}>
      <div className="bag-dialog__capacity">
        <span>
          <b>{capacity}</b>格
        </span>
        <span className="bag-dialog__arrow">→</span>
        <span>
          <b className="bag-dialog__next">{capacity + step}</b>格
        </span>
      </div>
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
