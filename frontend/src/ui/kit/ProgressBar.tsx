type Props = {
  label: string
  // 0 到 1
  value: number
}

export const ProgressBar = ({ label, value }: Props) => {
  const percentage = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div
      className="h-[4px] overflow-hidden rounded-[2px] bg-secondary-50/28"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentage}
    >
      <div className="h-full bg-tertiary-300" style={{ width: `${percentage}%` }} />
    </div>
  )
}
