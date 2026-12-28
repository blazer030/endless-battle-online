import { useId, type CSSProperties, type ReactNode } from "react"
import { SheetRiseMilliseconds } from "../../motion/timings"
import { useBackStep } from "../stage/backStep"
import "./AdventureSheet.css"

type Props = { title: string; onClose: () => void; children: ReactNode }

// 從下方升起的羊皮紙面板（冒險設定、技能欄位）：點暗處或 × 關閉，內容在面板裡捲動
export const AdventureSheet = ({ title, onClose, children }: Props) => {
  const titleId = useId()
  useBackStep(onClose)
  return (
    <>
      <div className="adventure-sheet__scrim" aria-hidden="true" onClick={onClose} />
      <section
        className="adventure-sheet"
        role="dialog"
        aria-labelledby={titleId}
        style={{ "--adventure-sheet-rise-duration": `${SheetRiseMilliseconds}ms` } as CSSProperties}
      >
        <h2 className="adventure-sheet__title" id={titleId}>
          <i className="adventure-sheet__line" />
          <i className="adventure-sheet__diamond" />
          <span>{title}</span>
          <i className="adventure-sheet__diamond" />
          <i className="adventure-sheet__line adventure-sheet__line--right" />
        </h2>
        <button
          type="button"
          className="adventure-sheet__close"
          aria-label="關閉"
          onClick={onClose}
        >
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M7.5 6.2c.9-.6 2-.2 2.8.6 2.3 2.4 4.5 4.9 6.6 7.4 2.3-2.7 4.6-5.3 7-7.8.8-.8 2-.9 2.6-.2.6.7.3 1.7-.5 2.5-2.4 2.5-4.7 5-7 7.6 2.2 2.6 4.4 5.2 6.4 7.9.6.8.6 1.9-.1 2.4-.8.6-1.8.2-2.5-.6-2-2.6-4.1-5.1-6.2-7.6-2.3 2.6-4.6 5.1-7 7.6-.7.7-1.8 1-2.5.4-.7-.6-.4-1.7.3-2.4 2.4-2.5 4.8-5 7.1-7.7-2.2-2.6-4.4-5.1-6.7-7.6-.7-.8-.9-1.9.1-2.5z" />
          </svg>
        </button>
        <div className="adventure-sheet__scroll">{children}</div>
      </section>
    </>
  )
}
