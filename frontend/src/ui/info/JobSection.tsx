import { useEffect, useState } from "react"
import { jobsByTier } from "../../game/infoJobPage"
import type { InfoJobVo } from "../../game/infoJobs"
import { sectionStarts, type JobRoute } from "../../game/infoPath"
import { serif } from "../kit/classes"
import { GrowthTable } from "./GrowthTable"
import { InfoWindow } from "./InfoWindow"
import { sexOptions, type Sex } from "./sex"
import { JobCard } from "./JobCard"
import { JobDetail } from "./JobDetail"
import { SegmentedSwitch } from "./SegmentedSwitch"
import { SectionList } from "./SectionList"
import { useReturnFocus } from "./useReturnFocus"
import type { SectionData } from "./useSectionData"
import type { InfoNavigation } from "./useInfoRoute"

type Props = {
  section: SectionData<readonly InfoJobVo[]>
  route: JobRoute
  navigation: InfoNavigation
}

const views = [
  { value: "list", text: "簡介" },
  { value: "growth", text: "每級成長" },
] as const

const noJobs: readonly InfoJobVo[] = []

export const JobSection = ({ section, route, navigation }: Props) => {
  const { canGoBack, open, replace, goBack } = navigation
  const { loaded } = section
  const [sex, setSex] = useState<Sex>(1)
  const jobs = loaded.status === "ready" ? loaded.data : noJobs
  const job = jobs.find(({ id }) => id === route.jobId)
  const isUnknown = loaded.status === "ready" && route.jobId !== null && job === undefined

  useEffect(() => {
    if (isUnknown) replace(sectionStarts.jobs)
  }, [isUnknown, replace])

  const openJob = (jobId: string) => open({ ...route, jobId })

  const isOpen = job !== undefined
  const { listRef, rememberOpener } = useReturnFocus(isOpen)
  const openFromList = (jobId: string) => {
    rememberOpener(jobId)
    openJob(jobId)
  }

  const isGrowth = route.view === "growth"

  return (
    <>
      <SectionList
        listRef={listRef}
        isBehindWindow={isOpen}
        section={section}
        filter={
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
        }
      >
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
      </SectionList>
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
