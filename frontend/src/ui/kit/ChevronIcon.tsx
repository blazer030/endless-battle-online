type Props = { size: number; className?: string }

// 「點進去還有」的向右箭頭
export const ChevronIcon = ({ size, className = "" }: Props) => (
  <svg
    className={`flex-none fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] ${className}`}
    width={size}
    height={size}
    viewBox="0 0 16 16"
    strokeWidth="1.8"
    aria-hidden
    data-chevron
  >
    <path d="M6 3.5l4.5 4.5L6 12.5" />
  </svg>
)
