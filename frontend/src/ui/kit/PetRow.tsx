import { useId, type ReactNode } from "react"
import { number, plainButton, sans, serif } from "./classes"
import { CheckIcon } from "./icons"
import { PictureFrame } from "./PictureFrame"

type Props = {
  // 圖示框裡的東西
  picture: ReactNode
  name: string
  level: number
  // 名稱右邊的狀態標籤，例如攜帶中
  status?: ReactNode
  // 第二行的標籤
  tags: ReactNode
  // 第二行最右邊
  species?: string
  // 可以勾選的清單才給：右邊多一個圓圈
  selected?: boolean
  disabled?: boolean
  onPress: () => void
}

const Tick = ({ selected, disabled }: { selected: boolean; disabled: boolean }) => (
  <span
    className={`grid size-[24px] flex-none place-items-center rounded-full ${selected ? "bg-primary-600 text-secondary-50" : "text-transparent shadow-[inset_0_0_0_1.5px_--alpha(var(--color-secondary-50)/60%)]"} ${disabled ? "opacity-30" : ""}`}
  >
    <CheckIcon />
  </span>
)

// 寵物清單的一列；名稱太長時截掉名稱，等級留著
export const PetRow = ({
  picture,
  name,
  level,
  status,
  tags,
  species,
  selected,
  disabled = false,
  onPress,
}: Props) => {
  const id = useId()
  const dimmed = disabled ? "opacity-55" : ""
  return (
    <button
      type="button"
      className={`${plainButton} flex min-h-[68px] w-full items-center gap-[10px] rounded-[5px] px-[6px] py-[8px] text-left ${sans} text-secondary-50 transition-[scale,background-color] duration-100 ${selected ? "bg-secondary-50/16" : "bg-transparent enabled:hover:bg-secondary-50/8"} enabled:active:scale-[.985] enabled:active:bg-secondary-50/12`}
      aria-label={`${name} Lv ${level}`}
      aria-describedby={`${id}-status ${id}-tags`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onPress}
    >
      <span className={dimmed}>
        <PictureFrame>{picture}</PictureFrame>
      </span>
      <span className={`flex min-w-0 flex-1 flex-col ${dimmed}`}>
        <span className="flex items-center gap-[8px]">
          <b className={`min-w-0 truncate ${serif} text-[16px] leading-[1.5] font-bold`}>{name}</b>
          <span
            className={`flex-none ${number} text-[13px] text-tertiary-300`}
          >{`Lv ${level}`}</span>
          <span id={`${id}-status`} className="ml-auto flex flex-none">
            {status}
          </span>
        </span>
        <span id={`${id}-tags`} className="my-[2px] flex flex-wrap items-center gap-[4px]">
          {tags}
          {species !== undefined && (
            <span className="ml-auto text-[13px] leading-[17px] text-secondary-200">{species}</span>
          )}
        </span>
      </span>
      {selected !== undefined && <Tick selected={selected} disabled={disabled} />}
    </button>
  )
}
