import type { ReactNode } from "react"

type Props = {
  label: string
  title: string
  // 有清單的視窗用寬版
  wide?: boolean
  onCancel: () => void
  children: ReactNode
}

// 背包頁的確認視窗（賣出、擴充）：遮罩點了等於取消
export const BagDialog = ({ label, title, wide = false, onCancel, children }: Props) => (
  <>
    <div className="bag-dialog__backdrop" data-testid="dialog-backdrop" onClick={onCancel} />
    <section
      className={`bag-dialog${wide ? " bag-dialog--wide" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <h3>{title}</h3>
      {children}
    </section>
  </>
)

type ItemLineProps = { picture: ReactNode; name: ReactNode; note: string }

// 視窗裡的道具列：圖、名稱、一行小字
export const DialogItemLine = ({ picture, name, note }: ItemLineProps) => (
  <div className="bag-dialog__item">
    <span className="bag-cell bag-dialog__picture">{picture}</span>
    <span className="bag-dialog__text">
      <b>{name}</b>
      {note !== "" && <small>{note}</small>}
    </span>
  </div>
)
