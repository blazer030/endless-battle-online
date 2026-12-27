import { conditionText } from "../../game/infoJobPage"
import type { InfoJobVo } from "../../game/infoJobs"
import { jobTexts } from "../../game/jobTexts"
import { plainButton, serif } from "../kit/classes"
import { cellFace, focusRing, script } from "./classes"
import { JobBackground, JobPortrait } from "./JobArt"
import type { Sex } from "./sex"
import { PhrasedText } from "./PhrasedText"

type Props = { job: InfoJobVo; sex: Sex; onOpen: () => void }

export const JobCard = ({ job, sex, onOpen }: Props) => {
  const text = jobTexts[job.id]
  const condition = conditionText(job)
  return (
    <button
      type="button"
      className={`${plainButton} ${focusRing} ${cellFace} relative flex items-stretch overflow-hidden rounded-[6px] text-left font-[inherit] leading-[inherit] text-inherit md:flex-col`}
      data-opener={job.id}
      onClick={onOpen}
    >
      <span className="relative block min-h-[128px] w-[124px] flex-none overflow-hidden bg-secondary-100 md:h-[212px] md:w-full">
        <span className="absolute -inset-[12px]">
          <JobBackground jobId={job.id} className="object-[50%_60%] opacity-55" />
        </span>
        <JobPortrait
          jobId={job.id}
          sex={sex}
          className="top-[calc(50%-67px)] size-[128px] drop-shadow-[0_3px_4px_--alpha(var(--color-secondary-900)/40%)] md:top-auto md:bottom-[1px] md:size-[213px]"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-[4px] p-[10px] md:justify-start md:px-[11px] md:pt-[12px] md:pb-[14px]">
        <span className="flex flex-wrap items-baseline gap-x-[8px]">
          <b className={`${serif} text-[19px] leading-[1.4]`}>{job.name}</b>
          {text !== undefined && (
            <span className={`${script} text-[18px] leading-none text-secondary-200`}>
              {text.english}
            </span>
          )}
        </span>
        {text !== undefined && (
          <span className="text-[13px] text-pretty text-secondary-100 md:text-[14px]">
            {text.description}
          </span>
        )}
        {condition !== null && (
          <span className="mt-[4px] text-[13px] text-secondary-200">
            <PhrasedText text={condition} />
          </span>
        )}
      </span>
    </button>
  )
}
