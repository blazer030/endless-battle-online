type LineIconProps = { path: string; width?: number }

// 16 格的線條圖示，顏色跟字相同
const LineIcon = ({ path, width = 2.2 }: LineIconProps) => (
  <svg
    className="size-[16px] flex-none fill-none stroke-current"
    viewBox="0 0 16 16"
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={path} />
  </svg>
)

export const MinusIcon = () => <LineIcon path="M3.2 8h9.6" />
export const PlusIcon = () => <LineIcon path="M8 3.2v9.6M3.2 8h9.6" />
export const BackIcon = () => <LineIcon path="M10 3 5 8l5 5M5.5 8H14" width={1.7} />
