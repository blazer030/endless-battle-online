import { infoGrowthCells, type JobTier } from "../../game/infoJobPage"
import type { InfoJobVo } from "../../game/infoJobs"
import { plainButton } from "../kit/classes"
import { focusRing } from "./classes"

type Props = { tier: JobTier; jobs: readonly InfoJobVo[]; onOpen: (jobId: string) => void }

const headers = ["力量", "智力", "敏捷", "精神", "HP", "SP"]
// 手機表比畫面寬，左右捲時職業名留在左邊；往左多鋪 2px 底色，畫面縮放時左緣才不會露出後面的字
const firstColumn =
  "text-left max-md:sticky max-md:left-0 max-md:z-1 max-md:bg-grey-900 max-md:pl-[4px] max-md:shadow-[inset_-1px_0_0_--alpha(var(--color-secondary-50)/16%),-2px_0_0_var(--color-grey-900)]"
const padding = "px-0 py-[12px] md:px-[12px] md:py-[10px]"
const line = "border-0 border-b border-solid border-secondary-50/16"

export const GrowthTable = ({ tier, jobs, onOpen }: Props) => (
  <div className="mt-[4px] overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
    <table className="w-[472px] table-fixed border-separate border-spacing-0 py-[4px] pr-[12px] text-[14px] tabular-nums md:w-full md:py-[6px] md:pr-0 md:text-[15px]">
      <thead>
        <tr className="text-[13px] text-secondary-200">
          <th className={`${firstColumn} ${padding} ${line} w-[88px] font-normal md:w-[22%]`}>
            職業
          </th>
          {headers.map((header) => (
            <th
              key={header}
              className={`${padding} ${line} text-center font-normal ${header === "HP" || header === "SP" ? "max-md:w-[70px]" : ""}`}
            >
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tier.jobs.map((job) => (
          <tr key={job.id} className="[&:last-child>*]:border-b-0">
            <th className={`${firstColumn} ${padding} ${line} font-normal`} scope="row">
              <button
                type="button"
                className={`${plainButton} ${focusRing} -my-[10px] h-[44px] bg-transparent font-[inherit] font-bold whitespace-nowrap text-tertiary-100`}
                data-opener={job.id}
                onClick={() => onOpen(job.id)}
              >
                {job.name}
              </button>
            </th>
            {infoGrowthCells(job, jobs).map(({ label, text, main }) => (
              <td
                key={label}
                className={`${padding} ${line} text-center whitespace-nowrap ${main ? "font-bold text-tertiary-300" : ""}`}
                data-main={main ? "" : undefined}
              >
                {text}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
