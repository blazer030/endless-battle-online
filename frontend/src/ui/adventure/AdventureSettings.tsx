import { useState, type CSSProperties, type ReactNode } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { AdvanceVo } from "../../game/battleEvents"
import type { AdventureSettings as Settings, CharacterVo } from "../../game/character"
import {
  attackChoices,
  settingsErrorMessage,
  stepSetting,
  thresholdText,
  withAttack,
  type AttackChoice,
  type ThresholdKey,
} from "../../game/settings"
import { ThresholdGaugeMilliseconds } from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { FailurePopup } from "../feedback/FailurePopup"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { AdventureSheet } from "./AdventureSheet"
import "./AdventureSettings.css"

type Props = {
  api: Pick<ApiClient, "advance" | "updateSettings">
  character: CharacterVo
  // 存設定前先推進一次，回應照常排進播放佇列
  onAdvanced: (response: AdvanceVo) => void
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

const attackIcons: Record<AttackChoice, string> = {
  auto: "M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4",
  Physical: "M20 4L9.5 14.5M20 4h-3.5M20 4v3.5M7 12l5 5M9.5 14.5L4 20",
  Magic: "M5 20L15 10M15 4v3M12.5 7H18M20 9l-1.5 1.5M17 2l1 1M19 13l1 1",
}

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

// 冒險設定：按一下就存（先推進、再送整份設定），失敗時退回按之前的值
export const AdventureSettings = ({
  api,
  character,
  onAdvanced,
  onCharacterChange,
  onClose,
}: Props) => {
  const [settings, setSettings] = useState(character.settings)
  const [failure, setFailure] = useState<string | null>(null)
  const feedback = useActionFeedback()

  const save = async (next: Settings) => {
    const before = settings
    setSettings(next)
    const outcome = await feedback.run(async () => {
      try {
        onAdvanced(await api.advance())
      } catch (reason) {
        // 409：另一個推進正在結算，照樣存設定
        if (!(reason instanceof ApiError && reason.status === 409)) throw reason
      }
      return api.updateSettings(next)
    })
    if (outcome.ok) {
      setSettings(outcome.value.settings)
      onCharacterChange(outcome.value)
      return
    }
    setSettings(before)
    setFailure(
      outcome.error instanceof ApiError ? settingsErrorMessage(outcome.error.reasons) : "連線失敗",
    )
  }

  const chosenAttack: AttackChoice = settings.attack ?? "auto"
  return (
    <>
      <AdventureSheet title="冒險設定" onClose={onClose}>
        <div
          className="adventure-settings"
          style={
            {
              "--adventure-settings-gauge-duration": `${ThresholdGaugeMilliseconds}ms`,
            } as CSSProperties
          }
        >
          <div className="adventure-settings__section" role="group" aria-label="攻擊方式">
            <div className="adventure-settings__heading">
              <span className="adventure-settings__emblem">
                {icon(
                  "M4 4l9 9M4 4h4M4 4v4M20 4l-9 9M20 4h-4M20 4v4M8 16l-3 3M16 16l3 3M9.5 14.5l-2 2M14.5 14.5l2 2",
                )}
              </span>
              <b>攻擊方式</b>
            </div>
            <div className="adventure-settings__attacks">
              {attackChoices.map((choice) => (
                <button
                  key={choice.value}
                  type="button"
                  className="adventure-settings__attack"
                  aria-pressed={choice.value === chosenAttack}
                  onClick={() => {
                    if (choice.value !== chosenAttack) void save(withAttack(settings, choice.value))
                  }}
                >
                  {icon(attackIcons[choice.value])}
                  {choice.label}
                </button>
              ))}
            </div>
          </div>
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
                      onClick={() => lower !== null && void save(lower)}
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
                      onClick={() => higher !== null && void save(higher)}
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
