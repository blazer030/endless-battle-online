import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"
import { plainButton, serif } from "../kit/classes"
import { focusRing } from "./classes"

type Props = {
  // 手機標題列的字
  title: string
  // 視窗的名稱，給輔助技術
  label: string
  // 電腦版最寬多少；畫面不夠寬時縮到留得下兩側的圓鈕
  maximumWidth: number
  onClose: () => void
  // 從另一個明細過來時才有
  onBack?: () => void
  children: ReactNode
}

type ControlProps = { label: string; path: string; className: string; onClick: () => void }

const WindowControl = ({ label, path, className, onClick }: ControlProps) => (
  <button
    type="button"
    className={`${plainButton} ${focusRing} absolute top-[4px] grid size-[44px] place-items-center bg-transparent text-secondary-50 transition-colors duration-(--press) md:top-0 md:size-[40px] md:rounded-full md:bg-secondary-100 md:text-secondary-900 md:shadow-[inset_0_0_0_1px_var(--color-secondary-700)] md:hover:bg-secondary-50 ${className}`}
    aria-label={label}
    onClick={onClick}
  >
    <svg
      className="size-[20px] fill-none stroke-current stroke-2"
      viewBox="0 0 20 20"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={path} />
    </svg>
  </button>
)

// 蓋在清單上的明細：電腦是上方列下面的視窗，手機是整頁。開著時整頁不能捲，關掉還在原位
export const InfoWindow = ({ title, label, maximumWidth, onClose, onBack, children }: Props) => {
  const windowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const { style } = document.documentElement
    style.overflow = "hidden"
    // 捲軸收起來時版面不左右跳
    style.scrollbarGutter = "stable"
    return () => {
      style.overflow = ""
      style.scrollbarGutter = ""
    }
  }, [])

  // 打開與換成另一個明細時；點的那一列已經不在了
  useEffect(() => windowRef.current?.focus({ preventScroll: true }), [label])

  return (
    <div
      className="fixed inset-0 z-20 md:top-[64px] md:bg-black/15"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={windowRef}
        className="relative flex h-full flex-col bg-black/70 outline-none md:mx-auto md:mt-[22px] md:h-auto md:max-h-[calc(100%-44px)] md:w-[min(var(--window-width),calc(100%-124px))] md:rounded-[10px]"
        style={{ "--window-width": `${maximumWidth}px` } as CSSProperties}
        role="dialog"
        aria-modal
        aria-label={label}
        tabIndex={-1}
      >
        <div
          className={`h-[52px] flex-none bg-black/50 text-center ${serif} text-[17px] leading-[52px] font-black tracking-[.08em] md:hidden`}
          aria-hidden
        >
          {title}
        </div>
        {onBack !== undefined && (
          <WindowControl
            label="返回"
            path="M12.5 4.5L7.5 10l5 5.5"
            className="left-[4px] md:-left-[54px]"
            onClick={onBack}
          />
        )}
        <WindowControl
          label="關閉"
          path="M5 5l10 10M15 5L5 15"
          className="right-[4px] md:-right-[54px]"
          onClick={onClose}
        />
        <div className="flex min-h-0 flex-auto flex-col overflow-hidden md:rounded-[10px]">
          {children}
        </div>
      </div>
    </div>
  )
}

// 視窗裡會捲的部分；上緣 14px 淡出
export const InfoWindowScroll = ({ children }: { children: ReactNode }) => (
  <div
    className="min-h-0 flex-auto overflow-y-auto overscroll-contain mask-[linear-gradient(180deg,transparent_0,black_14px)] px-[16px] pt-[12px] pb-[28px] [scrollbar-color:--alpha(var(--color-secondary-50)/40%)_transparent] [scrollbar-width:thin] md:px-[20px] md:pt-[14px] md:pb-[24px]"
    data-testid="window-scroll"
  >
    {children}
  </div>
)
