import star from "../../assets/adventure/star-on.webp"
import { readyDescription, type CurrentAreaStars } from "../../game/world"
import { plainButton, sans, serif } from "../kit/classes"
import { ExpandIcon } from "../kit/icons"

type Props = {
  // 地點・小地區
  title: string
  areaStars: CurrentAreaStars | null
  onOpen: () => void
}

// 目前地點與這個大陸的星數；可以解放時星數底色變綠
export const LocationBar = ({ title, areaStars, onOpen }: Props) => {
  const ready = areaStars?.liberationReady === true
  return (
    <button
      type="button"
      className={`${plainButton} relative flex h-[32px] max-w-[236px] items-center gap-[6px] rounded-[16px] bg-black/55 px-[10px] text-secondary-50 transition-colors duration-100 after:absolute after:inset-x-0 after:-inset-y-[6px] hover:bg-black/70 active:bg-black/85`}
      aria-label="開啟地圖"
      onClick={onOpen}
    >
      <svg
        className="flex-none fill-none stroke-current"
        width="13"
        height="15"
        viewBox="0 0 14 18"
        strokeWidth="1.7"
        aria-hidden
      >
        <path d="M7 17s6-6.2 6-10.2A6 6 0 0 0 1 6.8C1 10.8 7 17 7 17z" />
        <circle cx="7" cy="7" r="2" />
      </svg>
      <b className={`min-w-0 truncate ${serif} text-[15px] leading-[1.4] font-bold`}>{title}</b>
      {areaStars !== null && areaStars.total > 1 && (
        <span
          className={`flex flex-none items-center gap-px ${sans} text-[14px] leading-none font-bold ${ready ? "rounded-[9px] bg-success-600 py-[2px] pr-[5px] pl-[3px] text-secondary-50" : "text-tertiary-300"}`}
          role="img"
          aria-label={`${areaStars.selected} 星${ready ? `，${readyDescription}` : ""}`}
        >
          <img className="size-[16px]" src={star} alt="" />
          {areaStars.selected}
        </span>
      )}
      <ExpandIcon />
    </button>
  )
}
