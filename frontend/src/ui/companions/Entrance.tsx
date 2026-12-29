import { useCallback, useId } from "react"
import barn from "../../assets/companions/barn.webp"
import barton from "../../assets/companions/barton.webp"
import guild from "../../assets/companions/guild.webp"
import mira from "../../assets/companions/mira.webp"
import { hallChip, stableChip } from "../../game/companions"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { useLoad } from "../feedback/useLoad"
import { plainButton, sans, serif } from "../kit/classes"
import { Panel } from "../kit/Panel"
import type { CompanionsApi } from "./CompanionsScreen"

type Status = { text: string; active: boolean }

type CardProps = {
  name: string
  keeper: string
  picture: string
  portrait: string
  // 還沒讀到或讀不到是 null
  status: Status | null
  onEnter: () => void
}

// 管理人往上冒出卡片 62，下緣切在卡片底
const PlaceCard = ({ name, keeper, picture, portrait, status, onEnter }: CardProps) => {
  const id = useId()
  return (
    <button
      type="button"
      className={`${plainButton} group relative block h-[150px] w-full rounded-[6px] bg-transparent text-secondary-50 transition-[scale,filter] duration-100 active:scale-[.985] active:brightness-85`}
      aria-label={name}
      aria-describedby={status === null ? undefined : id}
      onClick={onEnter}
    >
      <span
        className="absolute inset-0 overflow-hidden rounded-[6px] bg-secondary-900 bg-[length:125%_auto] bg-[position:100%_51%] bg-no-repeat transition-[filter] duration-150 group-hover:brightness-112 after:absolute after:-inset-px after:bg-[linear-gradient(90deg,--alpha(var(--color-secondary-900)/0%)_0%,--alpha(var(--color-secondary-900)/10%)_32%,--alpha(var(--color-secondary-900)/78%)_62%,--alpha(var(--color-secondary-900)/88%)_100%)]"
        style={{ backgroundImage: `url(${picture})` }}
      />
      <span className="pointer-events-none absolute -top-[62px] bottom-0 left-0 w-[160px] overflow-hidden rounded-bl-[6px]">
        <img
          className="absolute top-[8px] left-[80px] h-[400px] max-w-none -translate-x-1/2 drop-shadow-[2px_0_6px_--alpha(var(--color-secondary-900)/35%)]"
          src={portrait}
          alt=""
        />
      </span>
      <span
        className={`absolute inset-y-0 right-[14px] flex flex-col items-end justify-center gap-[5px] ${sans}`}
      >
        <b
          className={`bg-[linear-gradient(180deg,var(--color-secondary-50)_20%,var(--color-tertiary-300)_85%)] bg-clip-text ${serif} text-[24px] leading-[1.3] font-black tracking-[.1em] text-transparent drop-shadow-[0_1px_1px_--alpha(var(--color-black)/90%)]`}
        >
          {name}
        </b>
        <span className="text-[12px] leading-[1.4] font-medium tracking-[.04em] text-secondary-100 [text-shadow:0_1px_2px_--alpha(var(--color-black)/90%)]">
          {keeper}
        </span>
        {status !== null && (
          <span
            id={id}
            className={`mt-[4px] rounded-[3px] px-[8px] py-[2px] text-[13px] leading-[1.6] font-medium whitespace-nowrap ${status.active ? "bg-success-700" : "bg-secondary-50/16"}`}
          >
            {status.text}
          </span>
        )}
      </span>
    </button>
  )
}

type Props = {
  api: Pick<CompanionsApi, "getPets" | "getMercenaries">
  open: boolean
  onEnter: (room: "stable" | "hall") => void
}

// 同伴的入口：兩張卡。狀態讀不到就不顯示，照樣能進去，進去後那一頁自己再讀
export const Entrance = ({ api, open, onEnter }: Props) => {
  const pets = useLoad(useCallback(() => api.getPets(), [api]))
  const mercenaries = useLoad(useCallback(() => api.getMercenaries(), [api]))
  const isLoading = [pets, mercenaries].some(
    ({ value, failure }) => value === null && failure === null,
  )
  return (
    <>
      <Panel title="同伴" open={open} fadeTop>
        <div className="grid gap-[70px] px-[8px] pt-[62px] pb-[14px]">
          <PlaceCard
            name="獸欄"
            keeper="Mira"
            picture={barn}
            portrait={mira}
            status={
              pets.value && {
                text: stableChip(pets.value),
                active: pets.value.pets.some(({ carried }) => carried),
              }
            }
            onEnter={() => onEnter("stable")}
          />
          <PlaceCard
            name="傭兵所"
            keeper="Barton"
            picture={guild}
            portrait={barton}
            status={
              mercenaries.value && {
                text: hallChip(mercenaries.value.contract),
                active: mercenaries.value.contract?.fighting ?? false,
              }
            }
            onEnter={() => onEnter("hall")}
          />
        </div>
      </Panel>
      {open && isLoading && <LoadingStatus />}
    </>
  )
}
