import { useEffect, useState } from "react"
import { InkDots } from "../title/InkDots"
import { ActionWaitDelaySeconds } from "../../motion/timings"
import "./ActionWait.css"

// 舞台正中間的三個點與底板
export const WaitPlate = ({ label }: { label: string }) => (
  <div className="action-wait__plate">
    <InkDots className="action-wait__dots" label={label} />
  </div>
)

type LoadingDotsProps = {
  // 一開始就有，不等 ActionWaitDelaySeconds
  immediately?: boolean
  // 墨點下的一行字：在等什麼
  note?: string
}

// 讀取中：過 ActionWaitDelaySeconds 還沒好才出現
export const LoadingDots = ({ immediately = false, note }: LoadingDotsProps) => {
  const [isShown, setIsShown] = useState(immediately)
  useEffect(() => {
    const timer = setTimeout(() => setIsShown(true), ActionWaitDelaySeconds * 1000)
    return () => clearTimeout(timer)
  }, [])
  if (!isShown && note === undefined) return null
  return (
    <>
      <WaitPlate label="讀取中" />
      {note !== undefined && (
        <p role="status" className="wait-note top-[calc(50%+32px)]">
          {note}
        </p>
      )}
    </>
  )
}
