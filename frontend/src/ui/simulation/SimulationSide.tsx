import type { RatingView, SideView, StatusView } from "../../game/simulationSide"
import { number, serif } from "../kit/classes"
import { RowPicture, type RowPictureSource } from "./RowPicture"

type Props = {
  side: SideView
  pictureOf: (skillId: string) => RowPictureSource
}

const changeColors = { lower: "text-error-300", higher: "text-success-300" }

const Rating = ({ rating: { value, entry, change } }: { rating: RatingView }) => (
  <span className="text-right whitespace-nowrap">
    {entry !== null && <s className="mr-[5px] text-[12px] text-secondary-300">{entry}</s>}
    <b className={change === null ? "" : changeColors[change]} data-change={change ?? undefined}>
      {value}
    </b>
  </span>
)

const statusBars: Record<StatusView["kind"], string> = {
  debuff: "before:bg-error-400",
  buff: "before:bg-success-300",
  permanent: "before:bg-secondary-500",
}

const Status = ({
  status: { skillName, kind, added, left, effects },
  picture,
}: {
  status: StatusView
  picture: RowPictureSource
}) => (
  <li
    className={`relative mb-[4px] flex gap-[9px] rounded-[6px] pt-[6px] pr-[8px] pb-[7px] pl-[10px] before:absolute before:inset-y-[6px] before:left-0 before:w-[3px] before:rounded-[2px] ${added ? "bg-tertiary-300/24" : "bg-secondary-50/8"} ${statusBars[kind]}`}
    data-added={added ? "" : undefined}
  >
    <RowPicture source={picture} />
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline gap-[8px]">
        <b className={`${serif} text-[14px] leading-[20px] font-bold whitespace-nowrap`}>
          {skillName}
        </b>
        <small className="ml-auto text-[12px] whitespace-nowrap text-secondary-200">{left}</small>
      </span>
      {effects.map((effect, index) => (
        <span key={index} className="block text-[13px] leading-[19px]">
          {effect}
        </span>
      ))}
    </span>
  </li>
)

const section = "flex-none border-0 border-t border-solid border-secondary-50/20"

// 舞台外一側：這一方此刻的能力與狀態；只有狀態清單會捲
export const SimulationSide = ({ side, pictureOf }: Props) => (
  <div className="box-border flex h-full flex-col px-[14px] pt-[14px] font-[family-name:var(--font-ui)] text-secondary-50 tabular-nums">
    <div className="flex h-[30px] flex-none items-baseline gap-[8px]">
      <b className={`min-w-0 truncate ${serif} text-[17px] leading-[24px] font-bold`}>
        {side.name}
      </b>
      <span
        className={`flex-none ${number} text-[12px] leading-[24px] font-bold text-secondary-200`}
      >
        Lv {side.level}
      </span>
      <span className="ml-auto flex-none text-[13px] text-secondary-200">屬性 {side.element}</span>
    </div>
    <div className={`${section} grid grid-cols-4 py-[6px] text-center`}>
      {side.stats.map(({ label, value }) => (
        <span key={label}>
          <span className="block text-[12px] leading-[16px] text-secondary-200">{label}</span>
          <b className="block text-[14px] leading-[19px]">{value}</b>
        </span>
      ))}
    </div>
    <div className={`${section} py-[4px]`}>
      <div className="grid h-[18px] grid-cols-[62px_1fr_1fr] items-center text-right text-[12px] text-secondary-200">
        <span />
        <span>物理</span>
        <span>魔法</span>
      </div>
      {side.pairs.map(({ label, physical, magic }) => (
        <div
          key={label}
          className="grid h-[23px] grid-cols-[62px_1fr_1fr] items-center text-[13px]"
          role="group"
          aria-label={label}
        >
          <span className="text-secondary-200">{label}</span>
          <Rating rating={physical} />
          <Rating rating={magic} />
        </div>
      ))}
    </div>
    <div className={`${section} py-[4px]`}>
      {side.singles.map(({ label, rating }) => (
        <div
          key={label}
          className="flex h-[23px] items-center justify-between text-[13px]"
          role="group"
          aria-label={label}
        >
          <span className="text-secondary-200">{label}</span>
          <Rating rating={rating} />
        </div>
      ))}
    </div>
    <div
      className={`simulation-scroll min-h-0 flex-1 overflow-y-auto border-0 border-t border-solid border-secondary-50/20 pb-[12px]`}
    >
      <div className="sticky top-0 z-1 flex h-[32px] items-center gap-[6px] bg-secondary-900">
        <b className="text-[14px] leading-none">狀態</b>
        <span className="text-[13px] text-secondary-200">{side.statuses.length}</span>
      </div>
      {side.statuses.length === 0 ? (
        <span className="text-[13px] text-secondary-300">沒有狀態</span>
      ) : (
        <ul className="m-0 list-none p-0">
          {side.statuses.map((status, index) => (
            <Status key={index} status={status} picture={pictureOf(status.skillId)} />
          ))}
        </ul>
      )}
    </div>
  </div>
)
