import type { HandCard } from "../../game/missionTalk"
import { plainButton, sans, serif } from "../kit/classes"
import { PictureFrame } from "../kit/PictureFrame"
import { ProgressBar } from "../kit/ProgressBar"
import { MissionPicture } from "./MissionPicture"

type Props = {
  // 每一格一張，空格是 null
  cards: readonly (HandCard | null)[]
  onSelect: (missionId: string) => void
}

const shape = "h-[128px] min-w-0 rounded-[6px]"
const looks = {
  plain:
    "bg-secondary-50/16 shadow-[inset_0_-2px_0_var(--color-tertiary-300)] hover:bg-secondary-50/24 active:bg-secondary-50/32",
  ready:
    "bg-success-700/75 shadow-[inset_0_0_0_1.5px_var(--color-success-300)] hover:bg-success-600 active:bg-success-800",
}

const Card = ({ card, onSelect }: { card: HandCard; onSelect: () => void }) => {
  const { picture, title, daily, ready, text, progress, ratio } = card
  return (
    <button
      type="button"
      className={`${plainButton} ${shape} relative flex w-full flex-col items-center px-[8px] pt-[9px] pb-[7px] ${sans} text-secondary-50 transition-[scale,background-color] duration-100 active:scale-[.97] ${ready ? looks.ready : looks.plain}`}
      data-ready={ready ? "" : undefined}
      onClick={onSelect}
    >
      {daily && (
        <span className="absolute top-0 left-0 rounded-tl-[6px] rounded-br-[5px] bg-info-700 px-[5px] py-[4px] text-[11px] leading-none font-bold">
          每日
        </span>
      )}{" "}
      <PictureFrame>
        <MissionPicture picture={picture} />
      </PictureFrame>
      <b className={`mt-[5px] w-full truncate ${serif} text-[14px] leading-[20px] font-bold`}>
        {title}
      </b>{" "}
      <span className="mt-[5px] mb-[4px] block w-full flex-none">
        <ProgressBar value={ratio} tone={ready ? "brightGreen" : "gold"} height={6} />
      </span>
      <span
        className={`flex w-full justify-center gap-[4px] text-[12px] leading-[16px] ${ready ? "font-bold text-success-200" : "text-secondary-100"}`}
      >
        <span className="min-w-0 truncate">{text}</span>{" "}
        {progress !== null && <b className="flex-none font-bold tabular-nums">{progress}</b>}
      </span>
    </button>
  )
}

// 手邊的委託：一格一張，等寬並排，空格不能按
export const HandCards = ({ cards, onSelect }: Props) => (
  <ul
    className="m-0 grid flex-none list-none auto-cols-fr grid-flow-col gap-[8px] px-[10px] pt-0 pb-[10px]"
    aria-label="手邊的委託"
  >
    {cards.map((card, index) => (
      <li key={card?.id ?? index} className="min-w-0">
        {card === null ? (
          <div
            className={`${shape} bg-black/20 shadow-[inset_0_0_0_1px_--alpha(var(--color-secondary-50)/16%)]`}
          />
        ) : (
          <Card card={card} onSelect={() => onSelect(card.id)} />
        )}
      </li>
    ))}
  </ul>
)
