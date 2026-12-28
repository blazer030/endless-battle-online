import type { OfflineSummary, OfflineSummaryRow } from "../../game/offlineSummary"
import { CardBlock } from "../kit/CardBlock"
import { serif } from "../kit/classes"

const tones: Record<OfflineSummaryRow["tone"], string> = {
  plain: "",
  gain: "text-success-200",
  loss: "text-error-300",
}

// 離開期間：時間與勝敗固定在上面，下面的段落太長時自己捲
export const AwayCard = ({ summary }: { summary: OfflineSummary }) => {
  const counts = [
    { label: "勝", value: summary.wins },
    { label: "敗", value: summary.losses },
    { label: "膠著", value: summary.timeouts },
    { label: "逃跑", value: summary.escapes },
  ]
  return (
    <>
      <div className="flex-none px-[12px] pt-[12px] pb-[8px] text-center">
        <b className={`${serif} text-[20px] leading-[1.4] font-bold`}>{summary.away}</b>
        {summary.capNote !== "" && (
          <small className="block text-[12px] text-secondary-200">{summary.capNote}</small>
        )}
        <dl className="mx-0 mt-[6px] mb-0 grid grid-cols-4 rounded-[6px] bg-secondary-50/10 py-[4px]">
          {counts.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-[12px] leading-[16px] text-secondary-200">{label}</dt>
              <dd className="m-0 text-[16px] leading-[22px] font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="min-h-0 [scrollbar-width:none] overflow-y-auto [mask:linear-gradient(0deg,transparent_0,var(--color-black)_18px)] px-[12px] pb-[14px] text-[13px] leading-[1.75]">
        {summary.sections.map((section) => (
          <CardBlock key={section.title}>
            <h4 className="m-0 text-[13px] font-medium text-tertiary-100">{section.title}</h4>
            {section.rows.map((row, index) => (
              <div
                key={index}
                className={`flex justify-between gap-[8px] ${row.muted ? "text-secondary-200" : ""}`}
              >
                <span>{row.label}</span>
                <b
                  className={`flex-none font-bold tabular-nums ${tones[row.tone]}`}
                  data-tone={row.tone}
                >
                  {row.value}
                </b>
              </div>
            ))}
          </CardBlock>
        ))}
      </div>
    </>
  )
}
