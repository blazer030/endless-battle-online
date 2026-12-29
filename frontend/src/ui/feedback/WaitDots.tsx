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

// 讀取中：過 ActionWaitDelaySeconds 還沒好才出現；immediately 是一開始就有
export const LoadingDots = ({ immediately = false }: { immediately?: boolean }) => {
  const [isShown, setIsShown] = useState(immediately)
  useEffect(() => {
    const timer = setTimeout(() => setIsShown(true), ActionWaitDelaySeconds * 1000)
    return () => clearTimeout(timer)
  }, [])
  return isShown ? <WaitPlate label="讀取中" /> : null
}
