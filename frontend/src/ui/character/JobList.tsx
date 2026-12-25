import type { CharacterVo } from "../../game/character"
import { jobRow, jobTiers } from "../../game/jobPages"
import type { JobChoiceVo } from "../../game/skillOverview"
import { BackButton } from "../companions/BackButton"
import { JobRowButton } from "./JobRowButton"

type Props = {
  jobs: readonly JobChoiceVo[]
  character: CharacterVo
  tier: number
  onTier: (tier: number) => void
  onOpenJob: (jobId: string) => void
  onClose: () => void
}

// 職業列表：公會大廳背景、Class I～V 盾形籤、選中那一階的職業一列一職
export const JobList = ({ jobs, character, tier, onTier, onOpenJob, onClose }: Props) => {
  const tiers = jobTiers(jobs, tier)
  return (
    <section className="job-page job-list" aria-label="職業列表">
      <div className="job-list__hall" aria-hidden="true" />
      <div className="job-list__scroll">
        <div className="job-list__tiers">
          <h4>Job Class</h4>
          <div className="job-list__tier-row">
            {tiers.tabs.map((tab) => (
              <button
                key={tab.tier}
                type="button"
                className={`job-list__tier${tab.open ? "" : " job-list__tier--soon"}`}
                aria-label={tab.label}
                aria-pressed={tab.selected}
                onClick={() => onTier(tab.tier)}
              >
                <b>{tab.roman}</b>
              </button>
            ))}
          </div>
        </div>
        <div className="job-list__heading">
          <b>{tiers.heading}</b>
        </div>
        <div className="job-list__body">
          {tiers.comingSoon ? (
            <div className="job-list__soon">
              <b>敬請期待</b>
              <span>更高階的職業會在之後的版本開放</span>
            </div>
          ) : (
            <ul className="job-list__rows" aria-label="職業">
              {tiers.jobs.map((job) => (
                <li key={job.id}>
                  <JobRowButton row={jobRow(job, jobs, character)} onOpen={onOpenJob} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <BackButton label="角色" onClick={onClose} />
    </section>
  )
}
