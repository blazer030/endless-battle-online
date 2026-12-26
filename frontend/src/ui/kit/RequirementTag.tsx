import { sans } from "./classes"

type Props = {
  name: string
  value: number | string
  unmet?: boolean
}

export const RequirementTag = ({ name, value, unmet = false }: Props) => (
  <span
    className={`relative rounded-[3px] px-[6px] ${sans} text-[12px] leading-[16px] font-medium whitespace-nowrap tabular-nums ${unmet ? "text-error-300 shadow-[inset_0_0_0_1px_var(--color-error-300)]" : "text-secondary-200 shadow-[inset_0_0_0_1px_--alpha(var(--color-secondary-50)/32%)]"}`}
    data-unmet={unmet ? "" : undefined}
  >
    {name}
    <b className="ml-[5px] font-bold">{value}</b>
    {unmet && <span className="sr-only">（未達到）</span>}
  </span>
)
