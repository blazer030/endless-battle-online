import { plainButton } from "./classes"

const Padlock = ({ locked }: { locked: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full" fill="none">
    <path
      d={locked ? "M7 11V7a5 5 0 0 1 10 0v4" : "M7 11V7a5 5 0 0 1 10 0"}
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M6 10h12q2 0 2 2v8q0 2-2 2H6q-2 0-2-2v-8q0-2 2-2Zm5 6.65V19h2v-2.35a2 2 0 1 0-2 0Z"
      fill="currentColor"
      fillRule="evenodd"
    />
  </svg>
)

// 清單上的鎖頭只是標記，不攔截原本的點選
export const LockMark = ({ className = "" }: { className?: string }) => (
  <span
    className={`pointer-events-none inline-flex size-[18px] flex-none rounded-full bg-secondary-900 p-[2px] text-tertiary-300 ${className}`}
  >
    <Padlock locked />
    <span className="sr-only">已鎖定</span>
  </span>
)

type Props = {
  name: string
  locked: boolean
  onClick: () => void
  disabled?: boolean
}

export const LockButton = ({ name, locked, onClick, disabled }: Props) => {
  const label = `${locked ? "解鎖" : "鎖定"}${name}`
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={locked}
      aria-description={locked ? "已鎖定" : "未鎖定"}
      title={label}
      className={`${plainButton} relative grid size-[30px] flex-none place-items-center rounded-full p-[6px] after:absolute after:-inset-[5px] enabled:active:scale-95 disabled:opacity-45 ${locked ? "bg-tertiary-300 text-tertiary-900" : "bg-secondary-800 text-secondary-100 ring-1 ring-secondary-200/40"}`}
      disabled={disabled}
      onClick={onClick}
    >
      <Padlock locked={locked} />
    </button>
  )
}
