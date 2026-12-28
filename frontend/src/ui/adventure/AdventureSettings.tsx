import { useState, type CSSProperties, type ReactNode } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { AdventureSettings as Settings, CharacterVo } from "../../game/character"
import {
  settingsErrorMessage,
  stepSetting,
  thresholdText,
  type ThresholdKey,
} from "../../game/settings"
import { ThresholdGaugeMilliseconds } from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { FailurePopup } from "../feedback/FailurePopup"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { AdventureSheet } from "./AdventureSheet"
import "./AdventureSettings.css"

type Props = {
  api: Pick<ApiClient, "updateSettings">
  character: CharacterVo
  // 關閉時存設定前先把到現在為止的戰鬥結算完，回應由輪詢照常排進播放佇列
  settle: () => Promise<void>
  onCharacterChange: (character: CharacterVo) => void
  onClose: () => void
}

const icon = (path: string) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={path} />
  </svg>
)

const groups: { title: string; icon: string; rows: { key: ThresholdKey; tag: "HP" | "SP" }[] }[] = [
  {
    title: "自動用藥",
    icon: "M10 3h4M10.5 3v4.2a6 6 0 1 0 3 0V3M7.2 14h9.6",
    rows: [
      { key: "potionHealthPointsPercent", tag: "HP" },
      { key: "potionManaPointsPercent", tag: "SP" },
    ],
  },
  {
    title: "自動住宿",
    icon: "M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5zM15 4h3l-3 3h3",
    rows: [
      { key: "restHealthPointsPercent", tag: "HP" },
      { key: "restManaPointsPercent", tag: "SP" },
    ],
  },
  {
    title: "逃跑",
    icon: "M5 12h11M12 7l5 5-5 5M19 4v16",
    rows: [{ key: "escapeHealthPointsPercent", tag: "HP" }],
  },
]

const Section = ({
  title,
  path,
  children,
}: {
  title: string
  path: string
  children: ReactNode
}) => (
  <div className="adventure-settings__section" role="group" aria-label={title}>
    <div className="adventure-settings__heading">
      <span className="adventure-settings__emblem">{icon(path)}</span>
      <b>{title}</b>
    </div>
    {children}
  </div>
)

// 冒險設定：按 ＋／− 只改畫面，關閉時有改動才存一次（先結算、再送整份設定）；存失敗就不關，退回上次存好的值
export const AdventureSettings = ({
  api,
  character,
  settle,
  onCharacterChange,
  onClose,
}: Props) => {
  const [saved] = useState(character.settings)
  const [settings, setSettings] = useState(saved)
  const [failure, setFailure] = useState<string | null>(null)
  const feedback = useActionFeedback()

  const close = async () => {
    const changed = (Object.keys(saved) as (keyof Settings)[]).some(
      (key) => settings[key] !== saved[key],
    )
    if (!changed) {
      onClose()
      return
    }
    const outcome = await feedback.run(async () => {
      await settle()
      return api.updateSettings(settings)
    })
    if (outcome.ok) {
      onCharacterChange(outcome.value)
      onClose()
      return
    }
    setSettings(saved)
    setFailure(
      outcome.error instanceof ApiError ? settingsErrorMessage(outcome.error.reasons) : "連線失敗",
    )
  }

  // 等回應時等待層擋住點擊，鍵盤由 unlessBusy 擋
  const change = (next: Settings | null) =>
    feedback.unlessBusy(() => {
      if (next !== null) setSettings(next)
    })

  return (
    <>
      <AdventureSheet title="冒險設定" onClose={feedback.unlessBusy(() => void close())}>
        <div
          className="adventure-settings"
          style={
            {
              "--adventure-settings-gauge-duration": `${ThresholdGaugeMilliseconds}ms`,
            } as CSSProperties
          }
        >
          {groups.map((group) => (
            <Section key={group.title} title={group.title} path={group.icon}>
              {group.rows.map(({ key, tag }) => {
                const value = settings[key]
                const lower = stepSetting(settings, key, -1)
                const higher = stepSetting(settings, key, 1)
                const text = thresholdText(key, value)
                return (
                  <div
                    key={key}
                    className={`adventure-settings__threshold adventure-settings__threshold--${tag.toLowerCase()}`}
                  >
                    <span className="adventure-settings__tag">{tag}</span>
                    <span className="adventure-settings__below">低於</span>
                    <button
                      type="button"
                      className="adventure-settings__step"
                      aria-label={`${tag} 門檻減少`}
                      disabled={lower === null}
                      onClick={change(lower)}
                    >
                      {icon("M6 12h12")}
                    </button>
                    <span
                      className={`adventure-settings__gauge${value < 0 ? " adventure-settings__gauge--skipped" : ""}`}
                    >
                      <i style={{ width: `${Math.max(0, value)}%` }} />
                    </span>
                    <button
                      type="button"
                      className="adventure-settings__step"
                      aria-label={`${tag} 門檻增加`}
                      disabled={higher === null}
                      onClick={change(higher)}
                    >
                      {icon("M6 12h12M12 6v12")}
                    </button>
                    <b
                      className={`adventure-settings__value${value < 0 ? " adventure-settings__value--skipped" : text.endsWith("%") ? "" : " adventure-settings__value--word"}`}
                      data-testid={`threshold-${tag.toLowerCase()}`}
                    >
                      {text}
                    </b>
                  </div>
                )
              })}
            </Section>
          ))}
        </div>
      </AdventureSheet>
      <ActionWait feedback={feedback} />
      {failure !== null && <FailurePopup text={failure} onClose={() => setFailure(null)} />}
    </>
  )
}
