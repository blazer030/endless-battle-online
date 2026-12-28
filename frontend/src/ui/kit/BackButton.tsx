import { useBackStep } from "../stage/backStep"
import { plainButton, serif } from "./classes"
import { BackIcon } from "./icons"
import "./kit.css"

type Props = {
  // 回到哪裡
  label: string
  onClick: () => void
}

export const BackButton = ({ label, onClick }: Props) => {
  useBackStep(onClick, "screen")
  return (
    <button
      type="button"
      className={`${plainButton} kit-scene-text inline-flex h-[44px] items-center gap-[6px] bg-transparent pr-[12px] ${serif} text-[16px] leading-none font-bold tracking-[.06em] text-secondary-50 transition-opacity duration-100 active:opacity-60`}
      onClick={onClick}
    >
      <BackIcon />
      {label}
    </button>
  )
}
