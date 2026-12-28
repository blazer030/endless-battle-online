import type { CharacterSummary as Summary, SummaryBar } from "../../game/characterScreen"
import { usesSmallName } from "../../game/characterStage"
import { ChevronIcon } from "../kit/ChevronIcon"
import { number, plainButton, sans, serif } from "../kit/classes"
import { ProgressBar, type ProgressBarTone } from "../kit/ProgressBar"

type Props = {
  summary: Summary
  loading: boolean
  height: number
  // 面板蓋上來、已經完全淡掉
  covered: boolean
  onOpenJobs: () => void
}

type LineProps = { label: string; level?: string; bar: SummaryBar; tone?: ProgressBarTone }

const Line = ({ label, level, bar, tone }: LineProps) => (
  <div className="mt-[3px]" role="group" aria-label={label}>
    <div className="flex items-baseline gap-[6px] text-[13px] leading-[18px]">
      <span className="font-medium text-secondary-100">{label}</span>
      {level !== undefined && <b className="font-bold text-tertiary-300">{level}</b>}
      <b className="ml-auto font-bold">{bar.text}</b>
    </div>
    <ProgressBar label={label} value={bar.ratio} tone={tone} height={5} />
  </div>
)

// 左邊資料：名字、職業與等級、性別・出生地、轉職、四條
export const CharacterSummary = ({ summary, loading, height, covered, onOpenJobs }: Props) => (
  <div
    className={`absolute top-[58px] left-[14px] w-[188px] ${sans} text-secondary-50 tabular-nums`}
    style={{
      height,
      opacity: "var(--summary-fade, 1)",
      visibility: covered ? "hidden" : undefined,
    }}
    role="group"
    aria-label="角色資料"
    aria-busy={loading}
  >
    <div
      className={`flex h-full flex-col justify-center ${loading ? "kit-placeholder" : ""}`}
      data-testid="character-summary"
    >
      <h2
        className={`m-0 ${serif} ${usesSmallName(summary.name) ? "text-[15px]" : "text-[24px]"} leading-[1.35] font-black whitespace-nowrap`}
      >
        {summary.name}
      </h2>
      <div className="flex items-center gap-[8px]">
        <b className={`${serif} text-[16px] leading-[1.5] font-bold`}>{summary.jobName}</b>
        <span
          className={`rounded-[3px] bg-primary-600 px-[8px] py-px ${number} text-[12px] leading-[18px] font-bold`}
        >
          {summary.level}
        </span>
      </div>
      <div className="flex h-[32px] flex-none items-center justify-between text-[13px] leading-[20px] text-secondary-200">
        {summary.origin}
        <button
          type="button"
          className={`${plainButton} relative inline-flex h-[28px] items-center gap-[3px] rounded-[6px] bg-secondary-50/20 pr-[6px] pl-[10px] ${sans} text-[13px] leading-none font-medium text-secondary-50 transition-colors duration-100 after:absolute after:-inset-x-[6px] after:-inset-y-[8px] enabled:hover:bg-secondary-50/30 enabled:active:bg-secondary-50/38 disabled:text-grey-500`}
          disabled={loading}
          onClick={onOpenJobs}
        >
          轉職
          <ChevronIcon size={12} />
        </button>
      </div>
      <Line label="熟練度" level={summary.proficiency.level} bar={summary.proficiency} />
      <Line label="HP" bar={summary.healthPoints} tone="red" />
      <Line label="SP" bar={summary.manaPoints} tone="blue" />
      <Line label="經驗" bar={summary.experience} />
    </div>
  </div>
)
