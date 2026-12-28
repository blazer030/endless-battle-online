import purse from "../../assets/town/purse.webp"
import { batchTotals, type SaleRow } from "../../game/batchSale"
import { formatNumber } from "../../game/format"
import { sans } from "../kit/classes"
import { PanelButton } from "../kit/PanelButton"
import { useBackStep } from "../stage/backStep"

type Props = {
  rows: readonly SaleRow[]
  onCancel: () => void
  onSell: () => void
}

// 批次賣出時貼在面板底的一列：選了多少、能賣多少錢
export const BatchBar = ({ rows, onCancel, onSell }: Props) => {
  const { quantity, money } = batchTotals(rows)
  useBackStep(onCancel)
  return (
    <div
      className={`flex h-[54px] flex-none items-center gap-[8px] border-0 border-t border-solid border-secondary-50/18 px-[10px] ${sans}`}
      role="group"
      aria-label="批次賣出"
    >
      <span className="min-w-0 flex-1 text-[12px] leading-[1.4] tabular-nums" role="status">
        {`已選 ${formatNumber(quantity)} 件`}
        <span className="flex items-center gap-[4px] text-[14px] leading-[1.3] font-bold text-tertiary-300">
          <img className="size-[16px] object-contain" src={purse} alt="金錢" />
          {formatNumber(money)}
        </span>
      </span>
      <PanelButton kind="plain" onClick={onCancel}>
        取消
      </PanelButton>
      <PanelButton kind="primary" disabled={rows.length === 0} onClick={onSell}>
        賣出
      </PanelButton>
    </div>
  )
}
