import type { ReactNode } from "react"
import { formatNumber } from "../../game/format"
import type { HonourMedal } from "../../game/honour"
import { ContentImage } from "../ContentImage"
import { plainButton, sans } from "../kit/classes"

type Props = {
  medals: readonly HonourMedal[]
  selected: readonly string[]
  onToggle: (medalId: string) => void
  onSelectAll: () => void
}

type CellProps = {
  selected: boolean
  // 一枚都沒有
  none?: boolean
  onClick: () => void
  children: ReactNode
}

const Cell = ({ selected, none = false, onClick, children }: CellProps) => (
  <button
    type="button"
    className={`${plainButton} flex h-[38px] items-center rounded-[6px] pr-[10px] pl-[6px] ${sans} text-[14px] leading-none font-medium text-secondary-50 transition-colors duration-100 active:bg-secondary-50/32 ${selected ? "bg-secondary-50/20 shadow-[inset_0_0_0_1.5px_var(--color-tertiary-300)]" : "bg-secondary-50/8 hover:bg-secondary-50/16"}`}
    aria-pressed={selected}
    data-none={none ? "" : undefined}
    onClick={onClick}
  >
    {children}
  </button>
)

const shortName = (name: string) => name.replace(/勳章$/, "")

// 五種勳章與「全部」；可以選好幾種
export const MedalFilter = ({ medals, selected, onToggle, onSelectAll }: Props) => (
  <div
    className="grid h-[94px] flex-none grid-cols-3 content-start gap-[6px] px-[8px] pt-[8px] pb-[4px]"
    role="group"
    aria-label="勳章篩選"
  >
    {medals.map(({ itemId, name, owned }) => {
      const faded = owned === 0 ? "opacity-50" : ""
      return (
        <Cell
          key={itemId}
          selected={selected.includes(itemId)}
          none={owned === 0}
          onClick={() => onToggle(itemId)}
        >
          <span className={`mr-[6px] size-[28px] flex-none [&>img]:size-full ${faded}`}>
            <ContentImage category="items" assetKey={itemId} alt="" />
          </span>
          {`${shortName(name)} `}
          <b className={`ml-auto text-[15px] font-bold tabular-nums ${faded}`}>
            {formatNumber(owned)}
          </b>
        </Cell>
      )
    })}
    <Cell selected={selected.length === 0} onClick={onSelectAll}>
      <span className="flex-1 text-center">全部</span>
    </Cell>
  </div>
)
