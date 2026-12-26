import { portraitKey } from "../../game/portrait"
import { ContentImage } from "../ContentImage"
import type { Sex } from "./sex"

// 身體中心離圖正中間多遠（立繪寬度的 %，[男, 女]）：往左移這麼多，身體才在正中間
const bodyOffsets: Partial<Record<string, readonly [number, number]>> = {
  "job-6": [-3.1, -1.4],
  "job-7": [0.8, 1.0],
  "job-8": [-1.4, -0.3],
  "job-9": [-1.3, -1.1],
  "job-10": [-1.3, 3.1],
  "job-11": [2.9, 1.1],
  "job-12": [2.1, 0.7],
  "job-13": [1.2, 1.2],
  "job-14": [1.9, 2.8],
  "job-15": [0.9, -1.0],
  "job-16": [-2.4, 1.0],
  "job-17": [0.8, 0.5],
  "job-18": [3.5, 0.9],
  "job-19": [0.3, 0.9],
}

type PortraitProps = { jobId: string; sex: Sex; className: string }

export const JobPortrait = ({ jobId, sex, className }: PortraitProps) => (
  <span
    className={`absolute left-1/2 block ${className}`}
    style={{ translate: `${-50 - (bodyOffsets[jobId]?.[sex - 1] ?? 0)}% 0` }}
  >
    <ContentImage
      className="block size-full object-contain"
      category="portraits"
      assetKey={portraitKey(jobId, sex)}
      alt=""
    />
  </span>
)

export const JobBackground = ({ jobId, className }: { jobId: string; className: string }) => (
  <ContentImage
    className={`block size-full object-cover ${className}`}
    category="job-backgrounds"
    assetKey={jobId}
    alt=""
  />
)
