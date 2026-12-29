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
export const DownIcon = () => <LineIcon path="M8 2.8v10M4.2 9.2 8 13l3.8-3.8" width={1.7} />
export const ArrowIcon = () => <LineIcon path="M2.5 8h11M9.5 4l4 4-4 4" width={1.7} />
export const PenIcon = () => (
  <LineIcon path="M10.6 2.9l2.5 2.5L5.6 12.9l-3.2.7.7-3.2zM9 4.5L11.5 7" width={1.7} />
)
export const CheckIcon = () => <LineIcon path="M3.5 8.4l3 3 6-6.6" />
export const CloseIcon = () => <LineIcon path="M3.5 3.5l9 9M12.5 3.5l-9 9" width={1.7} />
export const ExpandIcon = () => <LineIcon path="M3.5 6l4.5 4.5L12.5 6" width={2} />

export const GearIcon = () => (
  <svg
    className="fill-none stroke-current"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.8l1.2 2.6 2.8.6 2.4-1.6 1.6 1.6-1.6 2.4.6 2.8 2.6 1.2-2.6 1.2-.6 2.8 1.6 2.4-1.6 1.6-2.4-1.6-2.8.6-1.2 2.6-1.2-2.6-2.8-.6-2.4 1.6L4 18.8l1.6-2.4-.6-2.8L2.4 12.4 5 11.2l.6-2.8L4 6l1.6-1.6L8 6l2.8-.6z" />
  </svg>
)
