import type { ReactNode } from "react"
import { PanelButton } from "../kit/PanelButton"
import { plainButton } from "../kit/classes"

type Props = {
  round: number | null
  current: number
  total: number
  playing: boolean
  expanded: boolean
  onGoTo: (index: number) => void
  onTogglePlaying: () => void
  onFightAgain: () => void
  onToggleExpanded: () => void
}

const Icon = ({
  path,
  size = 18,
  turned = false,
}: {
  path: string
  size?: number
  turned?: boolean
}) => (
  <svg
    className={`fill-none stroke-secondary-50 transition-transform duration-200 ${turned ? "rotate-180" : ""}`}
    width={size}
    height={size}
    viewBox="0 0 16 16"
    strokeWidth="1.8"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden
  >
    <path d={path} />
  </svg>
)

const PreviousPath = "M12 3.5 6 8l6 4.5zM4.2 3.5v9"
const NextPath = "M4 3.5 10 8l-6 4.5zM11.8 3.5v9"
const PausePath = "M5.5 3.5v9M10.5 3.5v9"
const PlayPath = "M5 3l8 5-8 5z"
const RestartPath = "M12.6 5.6A5.2 5.2 0 1 0 13.2 8M12.9 2.6v3.2H9.7"
const ExpandPath = "M3.5 10 8 5.5l4.5 4.5"

type ControlProps = {
  label: string
  round?: boolean
  expanded?: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

const Control = ({ label, round = false, expanded, disabled, onClick, children }: ControlProps) => (
  <button
    type="button"
    className={`${plainButton} grid w-[40px] flex-none place-items-center transition-colors duration-100 enabled:hover:bg-secondary-50/14 enabled:active:bg-secondary-50/24 disabled:opacity-35 ${round ? "h-[40px] rounded-full bg-secondary-50/16" : "h-[44px] rounded-[6px] bg-transparent"}`}
    aria-label={label}
    aria-expanded={expanded}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </button>
)

// 控制列：前後一個動作、播放、走到哪裡、再打一場、展開紀錄
export const SimulationControls = ({
  round,
  current,
  total,
  playing,
  expanded,
  onGoTo,
  onTogglePlaying,
  onFightAgain,
  onToggleExpanded,
}: Props) => {
  const isAtEnd = current === total - 1
  const [playLabel, playPath] = playing
    ? ["暫停", PausePath]
    : isAtEnd
      ? ["從頭播放", RestartPath]
      : ["播放", PlayPath]
  return (
    <div className="flex h-[52px] flex-none items-center gap-[2px] px-[6px]">
      <Control label="上一個動作" disabled={current === 0} onClick={() => onGoTo(current - 1)}>
        <Icon path={PreviousPath} />
      </Control>
      <Control label={playLabel} round onClick={onTogglePlaying}>
        <Icon path={playPath} size={20} />
      </Control>
      <Control label="下一個動作" disabled={isAtEnd} onClick={() => onGoTo(current + 1)}>
        <Icon path={NextPath} />
      </Control>
      <div className="min-w-0 flex-1 pl-[8px] tabular-nums" role="group" aria-label="目前的動作">
        <b className="block text-[14px] leading-[19px] whitespace-nowrap">
          {round === null ? "開始" : `第 ${round} 回合`}
        </b>
        <small className="block text-[12px] leading-[15px] text-secondary-200">
          {current + 1} / {total}
        </small>
      </div>
      <PanelButton kind="plain" onClick={onFightAgain}>
        再打一場
      </PanelButton>
      <Control
        label={expanded ? "收起紀錄" : "展開紀錄"}
        expanded={expanded}
        onClick={onToggleExpanded}
      >
        <Icon path={ExpandPath} turned={expanded} />
      </Control>
    </div>
  )
}
