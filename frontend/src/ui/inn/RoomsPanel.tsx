import type { CSSProperties } from "react"
import purse from "../../assets/town/purse.webp"
import { formatNumber } from "../../game/format"
import {
  activeRoom,
  roomEffect,
  stayProgress,
  stayRemainingClock,
  type InnRoom,
  type InnVo,
} from "../../game/inn"
import { innPanelNames, stayLengthText } from "../../game/innTalk"
import { canAfford } from "../../game/inventory"
import { ContentImage } from "../ContentImage"
import { plainButton, serif } from "../kit/classes"
import { PlaceholderRows } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { ProgressBar } from "../kit/ProgressBar"
import { StatusTag } from "../kit/StatusTag"
import { useStage } from "../stage/stageContext"

type Props = {
  open: boolean
  // 讀取中是 null
  inn: InnVo | null
  money: number
  now: Date
  onSelect: (room: InnRoom) => void
}

// 舞台越高，列與間距越大：高 624 時最小、780 時最大，六間都放得下
const ShortStage = 624
const TallStage = 780

const StayLine = ({ inn, now }: { inn: InnVo; now: Date }) => {
  const room = activeRoom(inn.lodging, inn.rooms, now)
  if (room === undefined || inn.lodging === null)
    return (
      <p className={`m-0 ${serif} text-[14px] leading-[1.5] font-bold`} data-testid="stay-line">
        目前沒有住宿加成
      </p>
    )
  return (
    <>
      <p
        className="m-0 mb-[3px] flex items-center gap-[8px] text-[14px] leading-[1.5]"
        data-testid="stay-line"
      >
        <b className={`${serif} font-bold`}>{room.name}</b>
        <span className="font-medium text-success-200">{roomEffect(room)}</span>
        <span className="ml-auto font-bold tabular-nums">
          剩 {stayRemainingClock(inn.lodging, now)}
        </span>
      </p>
      <ProgressBar label="住宿剩餘時間" value={stayProgress(inn.lodging, now)} />
    </>
  )
}

type RoomRowProps = { room: InnRoom; isStaying: boolean; isShort: boolean; onSelect: () => void }

const RoomRow = ({ room, isStaying, isShort, onSelect }: RoomRowProps) => (
  <button
    type="button"
    className={`${plainButton} group relative isolate block h-[calc(70px+18px*var(--growth))] w-full overflow-hidden rounded-[5px] bg-secondary-900 text-secondary-50 transition-[scale,filter] duration-100 active:scale-[.985] active:brightness-85`}
    onClick={onSelect}
  >
    <ContentImage
      className="absolute inset-0 -z-2 size-full origin-[62%_50%] scale-[1.16] object-cover object-[30%_50%] transition-[filter] duration-150 group-hover:brightness-112"
      category="room-backgrounds"
      assetKey={room.id}
      alt=""
    />
    <span className="absolute -inset-px -z-1 bg-[linear-gradient(90deg,--alpha(var(--color-secondary-900)/5%)_0%,--alpha(var(--color-secondary-900)/10%)_30%,--alpha(var(--color-secondary-900)/80%)_56%,--alpha(var(--color-secondary-900)/92%)_100%)]" />
    <span className="absolute inset-y-[6px] right-[12px] flex flex-col items-end justify-center font-[family-name:var(--font-ui)]">
      <span className="flex items-center gap-[8px]">
        {isStaying && <StatusTag>入住中</StatusTag>}
        <b className={`${serif} text-[16px] leading-[1.3] font-bold`}>{room.name}</b>
      </span>
      <span className="text-[13px] leading-[1.4] font-medium text-success-200">
        {roomEffect(room)}
      </span>
      <span
        className={`flex items-center gap-[4px] text-[14px] leading-[1.3] font-bold tabular-nums ${isShort ? "text-error-300" : "text-tertiary-300"}`}
        data-testid="room-price"
        data-short={isShort ? "" : undefined}
      >
        <img className="size-[16px] object-contain" src={purse} alt="" />
        {formatNumber(room.price)}
      </span>
    </span>
  </button>
)

export const RoomsPanel = ({ open, inn, money, now, onSelect }: Props) => {
  const { height } = useStage()
  const growth = Math.min(1, Math.max(0, (height - ShortStage) / (TallStage - ShortStage)))
  const stayingId = inn === null ? undefined : activeRoom(inn.lodging, inn.rooms, now)?.id
  return (
    <Panel
      title={innPanelNames.rooms}
      aside={inn === null ? undefined : stayLengthText(inn.rooms)}
      open={open}
      // 往上收一點，跟標題列合起來高 76
      header={
        <div className="-mt-[12px] h-[36px] flex-none px-[14px]">
          {inn !== null && <StayLine inn={inn} now={now} />}
        </div>
      }
    >
      {inn === null ? (
        <PlaceholderRows />
      ) : (
        <ul
          className="m-0 flex list-none flex-col gap-[calc(7px+5px*var(--growth))] px-[8px] pt-[4px] pb-[10px]"
          style={{ "--growth": growth } as CSSProperties}
        >
          {inn.rooms.map((room) => (
            <li key={room.id}>
              <RoomRow
                room={room}
                isStaying={room.id === stayingId}
                isShort={!canAfford(money, room.price, 1)}
                onSelect={() => onSelect(room)}
              />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
