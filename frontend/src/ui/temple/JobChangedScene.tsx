import type { CSSProperties } from "react"
import { hasContentArt } from "../../render/contentAssets"
import {
  JobPortraitDelayMilliseconds,
  JobPortraitRiseMilliseconds,
  JobSceneFadeMilliseconds,
} from "../../motion/timings"
import { ContentImage } from "../ContentImage"
import "./TempleScreen.css"

type Props = { jobId: string; jobName: string; portraitKey: string; stageHeight: number }

const LargestPortrait = 500
const RestHeight = 204

// 轉職完成：新職業的場景滿版，全身立繪站在正中間
export const JobChangedScene = ({ jobId, jobName, portraitKey, stageHeight }: Props) => {
  const size = Math.min(LargestPortrait, stageHeight - RestHeight)
  return (
    <div
      className="temple-job absolute inset-0 overflow-clip"
      style={
        {
          "--fade": `${JobSceneFadeMilliseconds}ms`,
          "--delay": `${JobPortraitDelayMilliseconds}ms`,
          "--rise": `${JobPortraitRiseMilliseconds}ms`,
        } as CSSProperties
      }
      data-testid="job-changed"
    >
      <ContentImage
        className="absolute inset-0 size-full object-cover"
        category="job-backgrounds"
        assetKey={jobId}
        alt=""
      />
      <div className="temple-job__shade absolute inset-0" />
      {hasContentArt("portraits", portraitKey) ? (
        <ContentImage
          className="temple-job__portrait absolute bottom-[156px] max-w-none"
          style={{ width: size, height: size, left: `calc(50% - ${size / 2}px)` }}
          category="portraits"
          assetKey={portraitKey}
          alt={jobName}
        />
      ) : (
        <span className="absolute inset-x-0 top-1/2 text-center text-secondary-50">立繪待補</span>
      )}
    </div>
  )
}
