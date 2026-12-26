import { useEffect, useRef, useState } from "react"
import type { ApiClient } from "../../api/client"
import { jobsByTier } from "../../game/infoJobPage"
import type { InfoJobVo } from "../../game/infoJobs"
import { plainButton, serif } from "../kit/classes"
import { focusRing, primaryFace } from "./classes"
import { GrowthTable } from "./GrowthTable"
import { InfoHeader } from "./InfoHeader"
import { InfoWindow } from "./InfoWindow"
import { sexOptions, type Sex } from "./sex"
import { JobCard } from "./JobCard"
import { JobDetail } from "./JobDetail"
import { SegmentedSwitch } from "./SegmentedSwitch"
import { useInfoJobs } from "./useInfoJobs"
import type { useInfoRoute } from "./useInfoRoute"

type Props = {
  api: Pick<ApiClient, "getInfoJobs">
  location: ReturnType<typeof useInfoRoute>
}

const views = [
  { value: "list", text: "簡介" },
  { value: "growth", text: "每級成長" },
] as const

const noJobs: readonly InfoJobVo[] = []

export const JobSection = ({ api, location }: Props) => {
  const { route, canGoBack, open, replace, goBack } = location
  const { loaded, retry } = useInfoJobs(api)
  const [sex, setSex] = useState<Sex>(1)
  const jobs = loaded.status === "ready" ? loaded.jobs : noJobs
  const job = jobs.find(({ id }) => id === route.jobId)
  const isUnknown = loaded.status === "ready" && route.jobId !== null && job === undefined

  useEffect(() => {
    if (isUnknown) replace({ view: "list", jobId: null })
  }, [isUnknown, replace])

  const openJob = (jobId: string) => open({ ...route, jobId })

  // 從清單打開的職業；明細關掉後（不論怎麼關）焦點回到那張卡片或那個職業名
  const listRef = useRef<HTMLElement>(null)
  const openedJobId = useRef<string | null>(null)
  const openFromList = (jobId: string) => {
    openedJobId.current = jobId
    openJob(jobId)
  }
  const isOpen = job !== undefined
  useEffect(() => {
    if (isOpen || openedJobId.current === null) return
    listRef.current
      ?.querySelector<HTMLElement>(`[data-job="${openedJobId.current}"]`)
      ?.focus({ preventScroll: true })
    openedJobId.current = null
  }, [isOpen])

  const isGrowth = route.view === "growth"

  return (
    <>
      <InfoHeader isBehindWindow={isOpen} onOpenJobs={() => open({ view: "list", jobId: null })} />
      <main
        ref={listRef}
        className={`mx-auto w-[min(1160px,calc(100%-16px))] pt-[10px] pb-[56px] transition-opacity duration-(--list-fade) md:w-[min(1160px,calc(100%-32px))] md:pt-[20px] md:pb-[72px] ${isOpen ? "opacity-0" : ""}`}
        inert={isOpen}
      >
        <div className="flex flex-wrap items-center gap-[14px] rounded-[10px] bg-black/70 px-[12px] py-[10px] md:gap-[24px] md:px-[20px] md:py-[14px]">
          <h1
            className={`m-0 flex-1 md:flex-none ${serif} text-[21px] leading-[40px] font-bold tracking-[.06em] md:text-[24px] md:leading-[1.3]`}
          >
            職業
          </h1>
          <SegmentedSwitch
            label="顯示內容"
            className="order-1 basis-full md:order-none md:basis-auto"
            buttonClassName="px-[18px] whitespace-nowrap max-md:flex-1"
            options={views}
            value={route.view}
            onChange={(view) => open({ ...route, view })}
          />
          {!isGrowth && (
            <SegmentedSwitch
              label="立繪性別"
              className="md:ml-auto"
              options={sexOptions}
              value={sex}
              onChange={setSex}
            />
          )}
        </div>
        {loaded.status !== "ready" && (
          <div
            className="mt-[10px] rounded-[10px] bg-black/70 py-[70px] text-center text-secondary-200 md:mt-[14px]"
            role="status"
          >
            {loaded.status === "loading" ? (
              "讀取中"
            ) : (
              <>
                <p className="m-0">讀取失敗</p>
                <button
                  type="button"
                  className={`${plainButton} ${focusRing} ${primaryFace} mt-[14px] h-[38px] px-[18px] font-[inherit]`}
                  onClick={retry}
                >
                  重試
                </button>
              </>
            )}
          </div>
        )}
        {jobsByTier(jobs).map((tier) => (
          <section
            key={tier.tier}
            className={`mt-[10px] rounded-[10px] p-[12px] md:mt-[14px] md:px-[20px] md:pt-[16px] md:pb-[20px] ${isGrowth ? "bg-grey-900 md:bg-black/70" : "bg-black/70"}`}
            aria-label={tier.name}
          >
            <h2
              className={`m-0 ${serif} text-[17px] leading-[1.35] font-bold tracking-[.05em] text-tertiary-100 md:text-[19px]`}
            >
              {tier.name}
            </h2>
            {isGrowth ? (
              <GrowthTable tier={tier} jobs={jobs} onOpen={openFromList} />
            ) : (
              <div className="mt-[12px] grid gap-[10px] md:grid-cols-3 md:gap-[16px] lg:grid-cols-5">
                {tier.jobs.map((item) => (
                  <JobCard
                    key={item.id}
                    job={item}
                    sex={sex}
                    onOpen={() => openFromList(item.id)}
                  />
                ))}
              </div>
            )}
          </section>
        ))}
      </main>
      {isOpen && (
        <InfoWindow
          title="職業"
          label={job.name}
          maximumWidth={1080}
          onClose={() => open({ ...route, jobId: null })}
          onBack={canGoBack ? goBack : undefined}
        >
          <JobDetail
            key={job.id}
            job={job}
            jobs={jobs}
            sex={sex}
            onSexChange={setSex}
            onOpen={openJob}
          />
        </InfoWindow>
      )}
    </>
  )
}
