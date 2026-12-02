import "./Seal.css"

type Props = {
  label: string
  disabled?: boolean
  className?: string
  // 說明文字元素的 id（例如停用的原因），螢幕閱讀器會跟著按鈕念出
  describedBy?: string
  onClick: () => void
}

// 紅印章按鈕：入城、登記、出發、就職、重試；字直書
export const Seal = ({ label, disabled = false, className = "", describedBy, onClick }: Props) => (
  <button
    type="button"
    className={`seal ${className}`}
    disabled={disabled}
    aria-describedby={describedBy}
    onClick={onClick}
  >
    <span>{label}</span>
  </button>
)
