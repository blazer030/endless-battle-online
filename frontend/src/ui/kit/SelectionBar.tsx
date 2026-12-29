import { number, sans } from "./classes"
import { ArrowIcon } from "./icons"
import { PanelButton } from "./PanelButton"

type Props = {
  label: string
  // 選了多少、合計得到多少
  count: string
  gain: string
  // 做完前後
  before: string
  after: string
  // 做完會變高
  raised?: boolean
  action: string
  disabled?: boolean
  onAction: () => void
}

// 多選清單貼在面板底的一列：選取的合計與送出
export const SelectionBar = ({
  label,
  count,
  gain,
  before,
  after,
  raised = false,
  action,
  disabled,
  onAction,
}: Props) => (
  <div
    className={`flex h-[60px] flex-none items-center gap-[8px] border-0 border-t border-solid border-secondary-50/18 px-[10px] ${sans} text-secondary-50`}
    role="group"
    aria-label={label}
  >
    <span className="min-w-0 flex-1 text-[14px] leading-[20px] tabular-nums" role="status">
      {count}・<b className="font-bold text-success-200">{gain}</b>
      <span
        className={`flex items-center gap-[5px] ${number} text-[16px] leading-[22px] font-bold ${raised ? "text-success-200" : ""}`}
      >
        {before}
        <ArrowIcon />
        <span className="sr-only"> → </span>
        {after}
      </span>
    </span>
    <span className="grid min-w-[112px]">
      <PanelButton kind="danger" size="large" disabled={disabled} onClick={onAction}>
        {action}
      </PanelButton>
    </span>
  </div>
)
