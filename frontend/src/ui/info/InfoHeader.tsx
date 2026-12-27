import type { InfoSection } from "../../game/infoPath"
import { plainButton, serif } from "../kit/classes"
import { focusRing, primaryFace } from "./classes"

const tabs: readonly { readonly id: InfoSection; readonly text: string }[] = [
  { id: "jobs", text: "職業" },
  { id: "monsters", text: "怪物" },
  { id: "items", text: "道具" },
  { id: "guide", text: "機制" },
]

type Props = {
  section: InfoSection
  // 明細開著：滑鼠照常能按，鍵盤不會跑到視窗後面來
  isBehindWindow: boolean
  onOpen: (section: InfoSection) => void
}

export const InfoHeader = ({ section, isBehindWindow, onOpen }: Props) => {
  const tabIndex = isBehindWindow ? -1 : undefined
  return (
    <header className="sticky top-0 z-10 bg-grey-900 transition-[opacity,visibility] duration-(--list-fade) max-md:group-has-[[role=dialog]]:invisible max-md:group-has-[[role=dialog]]:opacity-0">
      <div className="mx-auto flex w-[min(1160px,calc(100%-32px))] flex-wrap items-center md:h-[64px] md:flex-nowrap md:gap-[44px]">
        <span
          className={`flex h-[56px] flex-1 items-center whitespace-nowrap md:h-auto md:flex-none md:items-baseline md:gap-[10px] ${serif} text-[20px] leading-none font-black tracking-[.1em] md:text-[22px]`}
        >
          無盡戰記
          <span className="hidden font-[family-name:var(--font-script)] text-[18px] font-normal tracking-normal text-tertiary-300 md:inline">
            Endless Battle Online
          </span>
        </span>
        <nav
          className="order-1 flex h-[48px] basis-full self-stretch md:order-none md:h-auto md:flex-1 md:basis-auto md:gap-[6px]"
          aria-label="資訊分類"
        >
          {tabs.map(({ id, text }) => (
            <button
              key={id}
              type="button"
              className={`${plainButton} ${focusRing} relative flex-1 bg-transparent font-[inherit] text-[15px] md:flex-none md:px-[18px] md:text-[16px] ${id === section ? "font-bold text-secondary-50 after:absolute after:inset-x-[24px] after:bottom-0 after:h-[3px] after:rounded-[2px] after:bg-tertiary-300 md:after:inset-x-[18px]" : "font-medium text-secondary-200"}`}
              aria-current={id === section ? "page" : undefined}
              tabIndex={tabIndex}
              onClick={() => onOpen(id)}
            >
              {text}
            </button>
          ))}
        </nav>
        <a
          className={`${focusRing} ${primaryFace} inline-flex h-[36px] items-center px-[14px] md:h-[38px] md:px-[18px]`}
          href="/"
          tabIndex={tabIndex}
        >
          進入遊戲
        </a>
      </div>
    </header>
  )
}
