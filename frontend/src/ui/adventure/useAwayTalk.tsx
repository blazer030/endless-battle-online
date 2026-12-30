import { useState } from "react"
import { awayLine, awaySteps, levelUpLine, type AwayStep } from "../../game/adventureTalk"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import { AwayCard } from "./AwayCard"
import { AwayLevelUpCard } from "./AwayLevelUpCard"
import type { HeroSpeech } from "./HeroTalk"

// order：第幾步；連著兩份摘要時卡片各自從頂端開始
const speechOf = (step: AwayStep, order: number, onAdvance: () => void): HeroSpeech =>
  step.kind === "away"
    ? {
        line: awayLine(step.summary.fights),
        card: <AwayCard key={order} summary={step.summary} />,
        reportCard: true,
        onAdvance,
      }
    : { line: levelUpLine, card: <AwayLevelUpCard report={step.report} />, onAdvance }

// 離開回來要說的，一次一步；report 是一開始就有的那份，先說
export const useAwayTalk = (report: AdventureOfflineVo | null) => {
  const [steps, setSteps] = useState(() => (report === null ? [] : awaySteps(report)))
  const [toldSteps, setToldSteps] = useState(0)
  const [step] = steps
  const speech =
    step === undefined
      ? null
      : speechOf(step, toldSteps, () => {
          setSteps((current) => current.slice(1))
          setToldSteps((count) => count + 1)
        })
  const add = (settled: AdventureOfflineVo) =>
    setSteps((current) => [...current, ...awaySteps(settled)])
  return { speech, add }
}
