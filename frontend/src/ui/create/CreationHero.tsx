import type { CSSProperties } from "react"
import {
  DepartureCutWalkMilliseconds,
  DepartureDelayMilliseconds,
  DepartureWalkMilliseconds,
} from "../../motion/timings"
import { headAlignedLeft } from "../../render/portraitPoints"
import { ContentImage } from "../ContentImage"
import "./CreationHero.css"

const StandingSize = 600
const StandingHeadAt = 92
const StandingAboveBottom = 574

const StageMiddle = 195
const LargestDepartedSize = 500
const DepartedRestHeight = 204
const DepartedBottom = 150

type Props = {
  portraitKey: string
  jobName: string
  stageHeight: number
  // 出發後走到正中間
  departed: boolean
  cut: boolean
}

// 自己的角色：確認時站在左邊，出發後走到舞台正中間
export const CreationHero = ({ portraitKey, jobName, stageHeight, departed, cut }: Props) => {
  const left = headAlignedLeft(portraitKey, StandingSize, StandingHeadAt)
  const size = Math.min(LargestDepartedSize, stageHeight - DepartedRestHeight)
  const right = StageMiddle - size / 2 - left
  const down = StandingAboveBottom - DepartedBottom - size
  return (
    <div
      className="creation-hero"
      style={
        {
          left,
          top: `calc(100% - ${StandingAboveBottom}px)`,
          width: StandingSize,
          height: StandingSize,
          "--departed": `translate(${right}px, ${down}px) scale(${size / StandingSize})`,
          "--walk": `${cut ? DepartureCutWalkMilliseconds : DepartureWalkMilliseconds}ms`,
          "--delay": `${cut ? 0 : DepartureDelayMilliseconds}ms`,
        } as CSSProperties
      }
      data-departed={departed ? "" : undefined}
      data-testid="creation-hero"
    >
      <ContentImage
        className="size-full"
        category="portraits"
        assetKey={portraitKey}
        alt={jobName}
      />
    </div>
  )
}
