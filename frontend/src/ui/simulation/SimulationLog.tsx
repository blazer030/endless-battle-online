import { useCallback, useEffect, useRef, useState } from "react"
import { formatNumber } from "../../game/format"
import type {
  RoundGroup,
  RowLine,
  RowPart,
  RowSide,
  RowTag,
  SimulationRow,
} from "../../game/simulationLog"
import { SimulationExpandMilliseconds } from "../../motion/timings"
import { ContentImage } from "../ContentImage"
import { number, plainButton, serif } from "../kit/classes"
import { RowPicture, type RowPictureSource } from "./RowPicture"

type Props = {
  groups: readonly RoundGroup[]
  // 正在播（或停在）的那一列；篩選後可能不在清單裡
  current: SimulationRow
  pictureOf: (row: SimulationRow) => RowPictureSource
  // 觸發的技能的圖示鍵；找不到時 null
  skillIconOf: (skillId: string) => string | null
  // 看得到的範圍有多大在變：展開或收起
  expanded: boolean
  onPick: (row: SimulationRow) => void
}

// 回合標題的高度，加上一點空：目前那一列不能停在標題後面
const HeadingClearance = 30
const HeadingHeight = 32

const sideBars: Record<RowSide, string> = {
  player: "before:bg-primary-300",
  monster: "before:bg-error-400",
  pet: "before:bg-success-300",
  neutral: "before:bg-transparent",
}

const tagLooks: Record<RowTag["tone"], string> = {
  plain: "bg-secondary-50/16 font-medium text-secondary-100",
  restore: "bg-success-700 font-medium text-secondary-100",
  nextHit: "bg-tertiary-300 font-bold text-tertiary-900",
}

const parts: Record<RowPart["kind"], { label: string; color: string }> = {
  Physical: { label: "物理", color: "text-error-300" },
  Magic: { label: "魔法", color: "text-info-300" },
  True: { label: "真實", color: "text-(--white)" },
  Other: { label: "傷害", color: "text-secondary-50" },
}

const Line = ({ line, skillIconOf }: { line: RowLine } & Pick<Props, "skillIconOf">) => {
  switch (line.kind) {
    case "hit":
      return (
        <span className="flex flex-wrap items-baseline gap-x-[9px] text-[13px] leading-[21px]">
          {line.number !== null && (
            <span
              className={`min-w-[9px] ${number} text-[11px] leading-none font-bold text-secondary-300`}
            >
              {line.number}
            </span>
          )}
          {line.parts.map(({ kind, damage }, index) => (
            <span key={index} className={`font-bold ${parts[kind].color}`}>
              <span className="mr-[4px] text-[12px] font-medium text-secondary-200">
                {parts[kind].label}
              </span>
              {damage === null ? "落空" : formatNumber(damage)}
            </span>
          ))}
          {line.critical && (
            <span className="rounded-[2px] bg-error-600 px-[5px] text-[11px] leading-[16px] font-bold">
              暴擊
            </span>
          )}
          {line.notes.map((note) => (
            <span key={note} className="text-secondary-200">
              {note}
            </span>
          ))}
          {line.total !== null && (
            <strong className="ml-auto font-bold">共 {formatNumber(line.total)}</strong>
          )}
        </span>
      )
    case "trigger": {
      const iconKey = skillIconOf(line.skillId)
      return (
        <span className="flex items-center gap-[6px] text-[13px] leading-[21px]">
          {iconKey !== null && (
            <ContentImage
              category="skills"
              assetKey={iconKey}
              alt=""
              className="size-[18px] rounded-[4px]"
            />
          )}
          <b className="font-bold text-tertiary-300">{line.skillName}</b>
          <span>{line.text}</span>
        </span>
      )
    }
    case "note":
      return <span className="text-[13px] leading-[21px] text-secondary-200">{line.text}</span>
  }
}

type RowProps = {
  row: SimulationRow
  isCurrent: boolean
  picture: RowPictureSource
} & Pick<Props, "skillIconOf" | "onPick">

const Row = ({ row, isCurrent, picture, skillIconOf, onPick }: RowProps) => (
  <button
    type="button"
    className={`${plainButton} relative flex w-full items-start gap-[10px] rounded-[6px] py-[7px] pr-[8px] pl-[10px] text-left text-secondary-50 transition-colors duration-100 before:absolute before:inset-y-[7px] before:left-0 before:w-[3px] before:rounded-[2px] ${sideBars[row.side]} ${
      isCurrent
        ? "bg-tertiary-300/24 inset-ring-[1.5px] inset-ring-tertiary-300"
        : "bg-transparent hover:bg-secondary-50/10 active:bg-secondary-50/22 [button+&]:shadow-[0_-1px_0_rgb(from_var(--color-secondary-50)_r_g_b/.1)]"
    }`}
    aria-current={isCurrent ? "step" : undefined}
    onClick={() => onPick(row)}
  >
    <RowPicture source={picture} />
    <span className="flex min-w-0 flex-1 flex-col gap-[1px]">
      <span className="flex min-h-[22px] items-center gap-[6px]">
        <b className={`${serif} text-[14px] leading-[22px] font-bold whitespace-nowrap`}>
          {row.name}
        </b>
        {row.tags.map(({ text, tone }) => (
          <span
            key={text}
            className={`rounded-[2px] px-[6px] text-[12px] leading-[18px] whitespace-nowrap ${tagLooks[tone]}`}
          >
            {text}
          </span>
        ))}
        {row.remaining !== null && (
          <small className="ml-auto text-[12px] font-medium whitespace-nowrap text-secondary-200">
            {row.remaining}
          </small>
        )}
      </span>
      {row.lines.map((line, index) => (
        <Line key={index} line={line} skillIconOf={skillIconOf} />
      ))}
    </span>
  </button>
)

// 紀錄清單：回合標題停在上緣；目前那一列捲進看得到的地方，玩家自己捲過就不再跟
export const SimulationLog = ({
  groups,
  current,
  expanded,
  pictureOf,
  skillIconOf,
  onPick,
}: Props) => {
  const scroller = useRef<HTMLDivElement>(null)
  const [following, setFollowing] = useState(true)
  const isListed = groups.some(({ rows }) => rows.includes(current))

  const follow = useCallback(() => {
    const list = scroller.current
    const row = list?.querySelector<HTMLElement>("[aria-current]")
    if (!following || !list || !row) return
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top
    // 舞台有縮放：量到的除回倍率
    const scale =
      list.offsetHeight === 0 ? 1 : list.getBoundingClientRect().height / list.offsetHeight
    const at = top / scale
    if (at >= HeadingClearance && at + row.offsetHeight <= list.clientHeight - 16) return
    list.scrollTop += at - Math.max(HeadingHeight, (list.clientHeight - row.offsetHeight) / 2)
  }, [following])
  useEffect(follow, [follow, current, groups])
  // 展開、收起的動畫跑完，看得到的範圍才定下來：再看一次
  useEffect(() => {
    const timer = setTimeout(follow, SimulationExpandMilliseconds)
    return () => clearTimeout(timer)
  }, [follow, expanded])

  const stopFollowing = () => setFollowing(false)
  return (
    <div className="relative flex min-h-0 flex-1 flex-col border-0 border-t border-solid border-secondary-50/18">
      <div
        ref={scroller}
        className="simulation-scroll min-h-0 flex-1 overflow-y-auto px-[8px] pb-[14px] tabular-nums"
        role="group"
        aria-label="紀錄"
        onWheel={stopFollowing}
        onTouchMove={stopFollowing}
      >
        {groups.map(({ round, title, status, rows }) => (
          <section key={round ?? "start"} aria-label={title}>
            <div className="sticky top-0 z-1 -mx-[8px] flex h-[28px] items-center justify-between bg-(--simulation-round-ground) px-[14px]">
              <b className="text-[13px] leading-none text-tertiary-300">{title}</b>
              <span className="text-[12px] text-secondary-200">{status}</span>
            </div>
            {rows.map((row) => (
              <Row
                key={row.events[0]}
                row={row}
                isCurrent={row === current}
                picture={pictureOf(row)}
                skillIconOf={skillIconOf}
                onPick={(picked) => {
                  setFollowing(true)
                  onPick(picked)
                }}
              />
            ))}
          </section>
        ))}
        {groups.length === 0 && (
          <p className="m-0 py-[24px] text-center text-[13px] text-secondary-200">這場沒有紀錄</p>
        )}
      </div>
      {!following && isListed && (
        <button
          type="button"
          className={`${plainButton} absolute right-[14px] bottom-[14px] z-2 h-[32px] rounded-[16px] bg-primary-600 px-[14px] text-[13px] leading-none font-bold text-secondary-50 shadow-[0_2px_6px_rgb(0_0_0/.5)] after:absolute after:inset-x-0 after:-inset-y-[6px] active:bg-primary-700`}
          onClick={() => setFollowing(true)}
        >
          回到目前
        </button>
      )}
    </div>
  )
}
