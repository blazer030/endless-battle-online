import type { CardRow, Question } from "../../game/creationTalk"
import type { GrowthCell } from "../../game/jobBook"
import { shownNameLength } from "../../game/names"
import { DepartureClearMilliseconds } from "../../motion/timings"
import { plainButton, sans, serif } from "../kit/classes"

type Props = {
  rows: readonly CardRow[]
  // 確認時多出來的六個數值；其他時候是 null，登記證小一點
  stats: readonly GrowthCell[] | null
  leaving: boolean
  onRevisit: (question: Question) => void
}

// 一行放得下的字數，再多就用小字、折成兩行
const OneLineNameLength = 8

const Row = ({
  row: { label, value, asked, canRevisit },
  big,
  onSelect,
}: {
  row: CardRow
  big: boolean
  onSelect: () => void
}) => {
  const isLong = shownNameLength(value) > OneLineNameLength
  return (
    <button
      type="button"
      className={`${plainButton} grid w-full grid-cols-[28px_minmax(0,1fr)_12px] items-center gap-[6px] rounded-[5px] pr-[4px] pl-[6px] text-left ${sans} text-secondary-50 transition-colors duration-100 enabled:hover:bg-secondary-50/20 enabled:active:bg-secondary-50/32 ${big ? "h-[40px]" : "h-[32px]"} ${asked ? "bg-secondary-50/16 shadow-[inset_0_0_0_1px_var(--color-tertiary-300)]" : "bg-transparent"}`}
      aria-label={value === "" ? label : `${label} ${value}`}
      aria-current={asked ? "step" : undefined}
      disabled={!canRevisit}
      onClick={onSelect}
    >
      <span
        className={`text-[13px] leading-none font-medium ${asked ? "text-tertiary-200" : "text-secondary-200"}`}
      >
        {label}
      </span>
      <b
        className={`leading-[1.2] font-bold ${isLong ? "text-[12px]" : `whitespace-nowrap ${big ? "text-[15px]" : "text-[14px]"}`}`}
      >
        {value}
      </b>
      {canRevisit && (
        <svg
          className="fill-none stroke-secondary-200"
          strokeWidth="2"
          width="12"
          height="12"
          viewBox="0 0 16 16"
          aria-hidden
        >
          <path d="M6 3.5l4.5 4.5L6 12.5" />
        </svg>
      )}
    </button>
  )
}

export const RegistryCard = ({ rows, stats, leaving, onRevisit }: Props) => {
  const isBig = stats !== null
  return (
    <section
      className={`absolute top-[52px] right-[12px] box-border rounded-[10px] bg-black/80 text-secondary-50 transition-opacity starting:opacity-0 ${isBig ? "w-[208px] px-[8px] py-[10px]" : "w-[186px] px-[6px] pt-[8px] pb-[6px]"} ${leaving ? "opacity-0" : ""}`}
      style={{ transitionDuration: `${DepartureClearMilliseconds}ms` }}
      aria-label="冒險者登記證"
      inert={leaving}
    >
      <h2
        className={`mx-0 mt-0 mb-[4px] px-[6px] ${serif} text-[14px] leading-[20px] font-bold text-tertiary-200`}
      >
        冒險者登記證
      </h2>
      {rows.map((row) => (
        <Row key={row.question} row={row} big={isBig} onSelect={() => onRevisit(row.question)} />
      ))}
      {stats !== null && (
        <ul
          className={`mx-0 mt-[6px] mb-0 grid list-none grid-cols-3 gap-y-[6px] border-0 border-t border-solid border-secondary-50/18 px-0 pt-[8px] pb-0 text-center ${sans}`}
        >
          {stats.map(({ label, text, main }) => (
            <li key={label} className="grid gap-[2px]">
              <span className="text-[12px] leading-[16px] font-medium text-secondary-200">
                {label}
              </span>
              <b
                className={`text-[14px] leading-[20px] tabular-nums ${main ? "text-tertiary-300" : ""}`}
              >
                {text}
              </b>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
