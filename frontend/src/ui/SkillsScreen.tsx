import { useCallback, useEffect, useId, useState } from "react"
import { ApiError, type ApiClient } from "../api/client"
import { errorTextOf, GenericErrorText } from "../game/errorText"
import {
  ActiveSlots,
  clearSlot,
  draftsFrom,
  equippedSummary,
  PassiveSlots,
  setSlot,
  slotReasonText,
  toSlotCommands,
  validateLoadout,
} from "../game/skills"
import type { SlotDraft, SlotNumber } from "../game/skills"
import type { Skill, SkillOverviewVo } from "../game/skillOverview"
import "./SkillsScreen.css"
import { usePanelRefresh } from "./usePanelRefresh"

export type SkillsApi = Pick<ApiClient, "getSkills" | "setSkillSlots">

type Props = {
  api: SkillsApi
  // 戰報有升級或熟練度時遞增，開著的技能頁跟著重新載入
  refreshSignal?: number
}

// 「技能欄位不正確：原因」；這頁的表翻不出來的代碼用共用的說法
const describeSlotError = (error: unknown) => {
  if (!(error instanceof ApiError)) return GenericErrorText
  const texts = error.reasons.map(slotReasonText)
  return texts.length > 0 && texts.every((text, index) => text !== error.reasons[index])
    ? `技能欄位不正確：${texts.join("、")}`
    : errorTextOf(error.reasons)
}

// 舊外殼的技能分頁：轉職與學技能已搬到角色頁，這裡只留技能欄
export function SkillsScreen({ api, refreshSignal = 0 }: Props) {
  const slotsId = useId()
  const [overview, setOverview] = useState<SkillOverviewVo | null>(null)
  const [drafts, setDrafts] = useState<SlotDraft[]>([])
  const [loadError, setLoadError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [slotError, setSlotError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const show = useCallback((loaded: SkillOverviewVo) => {
    setOverview(loaded)
    setDrafts(draftsFrom(loaded))
    setLoadError(false)
  }, [])

  const load = async () => show(await api.getSkills())

  useEffect(() => {
    let isCurrent = true
    api.getSkills().then(
      (loaded) => {
        if (isCurrent) show(loaded)
      },
      () => {
        if (isCurrent) setLoadError(true)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, show])

  // 背景重載只換技能資料，不動還沒儲存的欄位；失敗就保留目前內容
  usePanelRefresh(refreshSignal, () => {
    api.getSkills().then(setOverview, () => {})
  })

  const saveSlots = async () => {
    setBusy(true)
    setSlotError(null)
    setSaved(false)
    try {
      const updated = await api.setSkillSlots(toSlotCommands(drafts))
      setOverview(updated)
      setDrafts(draftsFrom(updated))
      setSaved(true)
    } catch (error) {
      setSlotError(describeSlotError(error))
    } finally {
      setBusy(false)
    }
  }

  const editDrafts = (next: SlotDraft[]) => {
    setDrafts(next)
    setSaved(false)
  }

  if (loadError) {
    return (
      <div className="skills">
        <p className="error" role="alert">
          無法載入技能資料。
        </p>
        <div className="actions">
          <button type="button" onClick={() => void load().catch(() => setLoadError(true))}>
            重試
          </button>
        </div>
      </div>
    )
  }
  if (overview === null) {
    return <p className="skills__loading">載入中…</p>
  }

  const loadoutReasons = validateLoadout(drafts, overview)
  const learnedSkills = overview.skills.filter((skill) => skill.level > 0)
  // 主動與被動欄都不限職業：學過就能裝
  const activeOptions = learnedSkills.filter((skill) => skill.slotType === "Active")
  const passiveOptions = learnedSkills.filter((skill) => skill.slotType === "Passive")

  return (
    <div className="skills">
      <section className="skills__card" aria-labelledby={slotsId}>
        <h2 id={slotsId} className="skills__card-title">
          欄位
        </h2>
        <h3 className="skills__group-title">主動 1～3</h3>
        {ActiveSlots.map((slot) => (
          <SlotRow
            key={slot}
            draft={draftOf(drafts, slot)}
            activation={equippedSummary(drafts, overview, slot)}
            options={activeOptions}
            onChange={editDrafts}
            drafts={drafts}
            disabled={busy}
          />
        ))}
        <h3 className="skills__group-title">被動 4～5</h3>
        {PassiveSlots.map((slot) => (
          <SlotRow
            key={slot}
            draft={draftOf(drafts, slot)}
            activation={null}
            options={passiveOptions}
            onChange={editDrafts}
            drafts={drafts}
            disabled={busy}
          />
        ))}
        {loadoutReasons.length > 0 && (
          <ul className="skills__reasons">
            {loadoutReasons.map((code) => (
              <li key={code}>{slotReasonText(code)}</li>
            ))}
          </ul>
        )}
        <div className="actions">
          <button
            type="button"
            disabled={busy || loadoutReasons.length > 0}
            onClick={() => void saveSlots()}
          >
            儲存欄位
          </button>
        </div>
        {saved && (
          <p className="skills__saved" role="status">
            欄位已儲存。
          </p>
        )}
        {slotError !== null && (
          <p className="error" role="alert">
            {slotError}
          </p>
        )}
      </section>
    </div>
  )
}

const draftOf = (drafts: SlotDraft[], slot: SlotNumber): SlotDraft =>
  drafts.find((draft) => draft.slot === slot) ?? { slot, skillId: null }

// activation 是主動欄裝入技能的發動條件（發動率或 HP 門檻），空欄與被動欄為 null
function SlotRow({
  draft,
  drafts,
  activation,
  options,
  onChange,
  disabled,
}: {
  draft: SlotDraft
  drafts: SlotDraft[]
  activation: string | null
  options: Skill[]
  onChange: (drafts: SlotDraft[]) => void
  disabled: boolean
}) {
  const { slot, skillId } = draft
  const label = `欄位 ${slot}`
  return (
    <div className="skills__slot">
      <span className="skills__slot-label">{label}</span>
      <select
        className="skills__select"
        aria-label={`${label} 技能`}
        disabled={disabled}
        value={skillId ?? ""}
        onChange={(event) =>
          onChange(
            event.target.value === ""
              ? clearSlot(drafts, slot)
              : setSlot(drafts, slot, event.target.value),
          )
        }
      >
        <option value="">（空）</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {`${option.name} Lv ${option.level}`}
          </option>
        ))}
      </select>
      {activation !== null && <span className="skills__chance-value">{activation}</span>}
    </div>
  )
}
