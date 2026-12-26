import type { ReactNode } from "react"
import {
  computationRows,
  infoGrowthCells,
  jobBasics,
  jobLinks,
  proficiencyCells,
  tierName,
  type InfoRow,
} from "../../game/infoJobPage"
import type { InfoJobVo } from "../../game/infoJobs"
import { jobTexts } from "../../game/jobTexts"
import { plainButton, serif } from "../kit/classes"
import { cell, cellFace, focusRing, script } from "./classes"
import { PhrasedText } from "./PhrasedText"
import { InfoTag } from "./InfoTag"
import { InfoWindowScroll } from "./InfoWindow"
import { JobBackground, JobPortrait } from "./JobArt"
import { sexOptions, type Sex } from "./sex"
import { SegmentedSwitch } from "./SegmentedSwitch"
import { SkillRow } from "./SkillRow"

type Props = {
  job: InfoJobVo
  jobs: readonly InfoJobVo[]
  sex: Sex
  onSexChange: (sex: Sex) => void
  onOpen: (jobId: string) => void
}

// 背景左右各放大多少，蓋掉圖邊的留白
const backgroundInsets: Partial<Record<string, string>> = {
  "job-9": "-12%",
  "job-14": "-6%",
  "job-7": "-4%",
}

const heading = `m-0 ${serif} text-[17px] leading-[1.4] font-bold tracking-[.05em] text-tertiary-100`
const line = "border-0 border-solid border-secondary-50/16"

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section
    className={`${cell} rounded-[8px] px-[14px] pt-[12px] pb-[10px] md:px-[18px] md:pt-[14px] md:pb-[12px]`}
  >
    <h3 className={`${heading} mb-[6px]`}>{title}</h3>
    {children}
  </section>
)

type RowsProps = { rows: readonly InfoRow[]; className: string }

const Rows = ({ rows, className }: RowsProps) => (
  <dl className="m-0">
    {rows.map(({ label, text, note }) => (
      <div key={label} className={`grid py-[9px] ${line} border-b last:border-b-0 ${className}`}>
        <dt className="text-secondary-200">{label}</dt>
        <dd className="m-0 font-medium">
          <PhrasedText text={text} />
          {note !== undefined && (
            <span className="block text-[13px] font-normal text-secondary-200">{note}</span>
          )}
        </dd>
      </div>
    ))}
  </dl>
)

export const JobDetail = ({ job, jobs, sex, onSexChange, onOpen }: Props) => {
  const text = jobTexts[job.id]
  const [damageRows, combatRows] = computationRows(job)
  const backgroundInset = backgroundInsets[job.id]
  return (
    <>
      {/* 畫面矮時最多佔視窗一半，立繪跟著縮，下面才捲得到 */}
      <div className="relative h-[min(260px,calc((100dvh-52px)/2))] flex-none overflow-hidden md:h-[min(320px,calc((100dvh-108px)/2))]">
        <div
          className="absolute -inset-[12px] mask-[linear-gradient(0deg,transparent_12px,black_100px)]"
          style={{ left: backgroundInset, right: backgroundInset }}
        >
          <JobBackground jobId={job.id} className="object-[50%_62%]" />
          <div className="absolute inset-0 bg-secondary-100/40" />
        </div>
        <JobPortrait
          jobId={job.id}
          sex={sex}
          className="bottom-[3.85%] aspect-square h-[calc(256/260*100%)] drop-shadow-[0_5px_5px_--alpha(var(--color-black)/40%)] md:bottom-[3.75%] md:h-full"
        />
        <SegmentedSwitch
          label="立繪性別"
          className="absolute top-[16px] right-[16px]"
          offClassName="bg-black/55 text-secondary-50"
          options={sexOptions}
          value={sex}
          onChange={onSexChange}
        />
      </div>
      <InfoWindowScroll>
        <div className="grid gap-[12px] md:gap-x-[20px] md:gap-y-[14px] lg:grid-cols-[372px_1fr] lg:items-start">
          <div className="flex min-w-0 flex-col gap-[12px] md:gap-[14px]">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-[14px] gap-y-[4px]">
                <h2 className={`m-0 ${serif} text-[26px] leading-[1.3] font-bold tracking-[.06em]`}>
                  {job.name}
                </h2>
                {text !== undefined && (
                  <span className={`${script} text-[26px] leading-none text-secondary-200`}>
                    {text.english}
                  </span>
                )}
                <span className="self-center">
                  <InfoTag>{tierName(job.tier)}</InfoTag>
                </span>
              </div>
              {text !== undefined && (
                <p className="m-0 mt-[6px] text-secondary-100">{text.description}</p>
              )}
            </div>
            <Section title="基本">
              <Rows rows={jobBasics(job, jobs)} className="grid-cols-[100px_1fr]" />
            </Section>
            {jobLinks(job, jobs).map(({ title, jobs: linked }) => (
              <Section key={title} title={title}>
                <div className="flex flex-wrap gap-[8px] pb-[4px]">
                  {linked.map(({ id, name }) => (
                    <button
                      key={id}
                      type="button"
                      className={`${plainButton} ${focusRing} ${cellFace} h-[36px] rounded-[6px] px-[14px] font-[inherit] text-[14px] whitespace-nowrap text-secondary-200`}
                      onClick={() => onOpen(id)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </Section>
            ))}
          </div>
          <div className="flex min-w-0 flex-col gap-[12px] md:gap-[14px]">
            <Section title="每級成長">
              <div className="grid grid-cols-3 md:grid-cols-6">
                {infoGrowthCells(job, jobs).map(({ label, text: growth, main }) => (
                  <div
                    key={label}
                    className={`${line} border-l px-[6px] py-[10px] text-center first:border-l-0 max-md:nth-4:border-l-0 max-md:nth-[n+4]:border-t`}
                    data-main={main ? "" : undefined}
                  >
                    <div className="text-[13px] text-secondary-200">{label}</div>
                    <b
                      className={`block text-[17px] whitespace-nowrap tabular-nums ${main ? "text-tertiary-300" : ""}`}
                    >
                      {growth}
                    </b>
                  </div>
                ))}
              </div>
            </Section>
            <Section title="能力計算">
              <div className="grid md:grid-cols-2 md:gap-x-[24px]">
                <div className={`${line} max-md:border-b`}>
                  <Rows
                    rows={damageRows}
                    className="grid-cols-[104px_1fr] md:grid-cols-[106px_1fr]"
                  />
                </div>
                <Rows
                  rows={combatRows}
                  className="grid-cols-[104px_1fr] md:grid-cols-[106px_1fr]"
                />
              </div>
            </Section>
            <Section title="熟練度獎勵">
              <div className="-mx-[11px] grid grid-cols-5 md:mx-0">
                {proficiencyCells(job).map(({ level, bonuses, total }) => (
                  <div
                    key={level}
                    className={`${line} border-l py-[8px] text-center first:border-l-0 md:px-[6px] md:py-[10px]`}
                  >
                    <div className="text-[12px] text-secondary-200 md:text-[13px]">{level}</div>
                    <b className="block text-[12px] leading-[1.4] tabular-nums md:text-[15px] md:leading-[1.6] md:whitespace-nowrap">
                      {bonuses}
                    </b>
                    <span className="block text-[11px] text-secondary-200 tabular-nums md:text-[12px]">
                      {total}
                    </span>
                  </div>
                ))}
              </div>
            </Section>
          </div>
          <section className="lg:col-span-2">
            <h3 className={`${heading} mt-[10px] mb-[8px]`}>技能</h3>
            <div className="grid gap-[12px]">
              {job.skills.map((skill) => (
                <SkillRow key={skill.id} skill={skill} />
              ))}
            </div>
          </section>
        </div>
      </InfoWindowScroll>
    </>
  )
}
