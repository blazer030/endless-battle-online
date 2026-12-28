import { effectParts, type BonusRow } from "../../game/town"
import { plainButton, sans } from "../kit/classes"
import { ListRow, RowList } from "../kit/ListRow"
import { StatTag } from "../kit/StatTag"
import { BonusBadgeImage } from "../town/BonusBadgeImage"

type Props = { rows: readonly BonusRow[]; open: boolean; onToggle: () => void }

const timeColor = (row: BonusRow) => (row.endingSoon ? "text-error-300" : "")

// 加成列：一格一個，圖下面是剩餘時間；整排一顆鈕，展開清單
export const AdventureBonuses = ({ rows, open, onToggle }: Props) => {
  if (rows.length === 0) return null
  return (
    <button
      type="button"
      className={`${plainButton} flex min-w-0 flex-wrap gap-[6px] bg-transparent ${sans} text-secondary-50 transition-opacity duration-100 active:opacity-70`}
      aria-label={`加成 ${rows.length}`}
      aria-expanded={open}
      onClick={onToggle}
    >
      {rows.map((row) => (
        <span
          key={row.key}
          className="flex w-[44px] flex-col items-center rounded-[6px] bg-black/55 pt-[3px] pb-[2px] [&>img]:size-[24px] [&>img]:rounded-[4px] [&>img]:object-cover"
          title={row.name}
        >
          <BonusBadgeImage row={row} />
          <span
            className={`text-[11px] leading-[15px] font-medium tabular-nums ${timeColor(row)}`}
            data-ending-soon={row.endingSoon ? "" : undefined}
          >
            {row.remaining}
          </span>
        </span>
      ))}
    </button>
  )
}

// 生效中的加成
export const BonusList = ({ rows }: { rows: readonly BonusRow[] }) => (
  <RowList label="生效中的加成">
    {rows.map((row) => (
      <li key={row.key}>
        <ListRow
          picture={<BonusBadgeImage row={row} />}
          name={row.name}
          tags={row.effect !== null && <StatTag {...effectParts(row.effect)} />}
          side={<b className={`text-[15px] font-bold ${timeColor(row)}`}>{row.remaining}</b>}
        />
      </li>
    ))}
  </RowList>
)
