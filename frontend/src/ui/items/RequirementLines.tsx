import type { DetailRequirement } from "../../game/bagText"

// 確認卡上的條件，一行一項
export const RequirementLines = ({
  requirements,
}: {
  requirements: readonly DetailRequirement[]
}) =>
  requirements.map(({ label, value, met }) => (
    <div
      key={label}
      className={`flex items-baseline text-[13px] leading-[1.75] tabular-nums ${met ? "" : "text-error-300"}`}
      data-unmet={met ? undefined : ""}
    >
      <span className="flex-1 whitespace-nowrap">需要{label}</span>
      <b className="font-bold">{value}</b>
    </div>
  ))
