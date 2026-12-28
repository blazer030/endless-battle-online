import { useEffect, useEffectEvent, useState, type ReactNode } from "react"
import { ApiError, type ApiClient } from "../../api/client"
import {
  choosePotion,
  potionList,
  potionRow,
  potionTitle,
  settingsChanged,
  settingsDraft,
  thresholdOffText,
  thresholdText,
  type AdventurePotions,
  type PotionKind,
  type PotionRow,
  type ThresholdKey,
} from "../../game/adventureSettings"
import { changeFailureTalk } from "../../game/adventureTalk"
import type { AdventureSettings as Settings, CharacterVo } from "../../game/character"
import type { CharacterTalk } from "../../game/characterTalk"
import { ContentImage } from "../ContentImage"
import { ActionWait } from "../feedback/ActionWait"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../kit/BackButton"
import { ChevronIcon } from "../kit/ChevronIcon"
import { plainButton, sans, serif } from "../kit/classes"
import { ListRow, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { PictureFrame } from "../kit/PictureFrame"
import { SectionHeading } from "../kit/SectionHeading"
import { Slider } from "../kit/Slider"
import { StatTag } from "../kit/StatTag"
import { StatusTag } from "../kit/StatusTag"
import { TopBar } from "../kit/TopBar"

type Props = {
  api: Pick<ApiClient, "updateSettings" | "getAdventurePotions">
  character: CharacterVo
  // 存設定前先把到現在為止的戰鬥結算完，回應由輪詢照常排進播放佇列
  settle: () => Promise<void>
  onSaved: (character: CharacterVo) => void
  onFailure: (talk: CharacterTalk) => void
  // 藥水清單讀不到；retry 重讀
  onPotionsUnread: (retry: () => void) => void
  onClose: () => void
}

type Stat = "HP" | "SP"

const tagLooks: Record<Stat, string> = { HP: "bg-error-600", SP: "bg-info-700" }

const ThresholdStep = 5

type ThresholdProps = {
  group: string
  stat: Stat
  settingKey: ThresholdKey
  draft: Settings
  onChange: (draft: Settings) => void
}

const Threshold = ({ group, stat, settingKey, draft, onChange }: ThresholdProps) => {
  const value = draft[settingKey]
  return (
    <div className={`flex h-[52px] items-center gap-[8px] px-[6px] ${sans}`}>
      <span
        className={`w-[32px] flex-none rounded-full text-center text-[12px] leading-[20px] font-bold ${tagLooks[stat]}`}
      >
        {stat}
      </span>
      <span className="flex-none text-[14px]">低於</span>
      <span className="min-w-0 flex-1">
        <Slider
          label={`${group} ${stat}`}
          fill={stat === "HP" ? "hp" : "sp"}
          minimum={0}
          maximum={100}
          step={ThresholdStep}
          value={value}
          offLabel={thresholdOffText(settingKey)}
          onChange={(next) => onChange({ ...draft, [settingKey]: next })}
        />
      </span>
      <b
        className={`w-[46px] flex-none text-right text-[15px] font-bold tabular-nums ${value === 0 ? "text-success-200" : ""}`}
        data-testid={`threshold-${settingKey}`}
      >
        {thresholdText(settingKey, value)}
      </b>
    </div>
  )
}

const PotionPicture = ({ itemId }: { itemId: string | null }) => (
  <PictureFrame size="medium">
    <ContentImage category="items" assetKey={itemId ?? "unknown"} alt="" />
  </PictureFrame>
)

const PotionRowButton = ({ row, onOpen }: { row: PotionRow; onOpen: () => void }) => (
  <button
    type="button"
    className={`${plainButton} flex min-h-[56px] w-full items-center gap-[10px] rounded-[5px] bg-transparent px-[6px] py-[4px] text-left ${sans} text-secondary-50 transition-[scale,background-color] duration-100 enabled:hover:bg-secondary-50/8 enabled:active:scale-[.985] enabled:active:bg-secondary-50/12`}
    disabled={!row.pressable}
    onClick={onOpen}
  >
    <PotionPicture itemId={row.itemId} />
    <span className="flex min-w-0 flex-1 flex-col">
      <small className="text-[12px] leading-[16px] text-secondary-200">{row.title}</small>
      {row.itemId === null ? (
        <span className="text-[15px] leading-[1.4] font-medium text-secondary-200">{row.name}</span>
      ) : (
        <b className={`${serif} text-[15px] leading-[1.4] font-bold`}>{row.name}</b>
      )}
    </span>
    {row.quantity !== null && (
      <span className="text-[14px] font-bold tabular-nums">{row.quantity}</span>
    )}
    {row.pressable && <ChevronIcon size={16} className="text-secondary-200" />}
  </button>
)

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title}>
    <SectionHeading title={title} />
    {children}
  </section>
)

// 還沒讀到清單：藥水列空著、不能按；門檻照樣能改
const noPotions: AdventurePotions = { healthPotions: [], manaPotions: [] }
const waitingRow = (row: PotionRow): PotionRow => ({ ...row, name: "", pressable: false })

// 冒險設定：改的時候不送，按「確認」先結算、再送整份；返回就丟掉
export const AdventureSettings = ({
  api,
  character,
  settle,
  onSaved,
  onFailure,
  onPotionsUnread,
  onClose,
}: Props) => {
  const [saved] = useState(character.settings)
  const [draft, setDraft] = useState(() => settingsDraft(saved))
  const [potions, setPotions] = useState<AdventurePotions | null>(null)
  const [attempt, setAttempt] = useState(0)
  // 正在選哪一種藥水
  const [choosing, setChoosing] = useState<PotionKind | null>(null)
  const feedback = useActionFeedback()

  // 重畫時換了函式不重讀
  const reportUnread = useEffectEvent(() => onPotionsUnread(() => setAttempt((count) => count + 1)))
  useEffect(() => {
    let isCurrent = true
    api.getAdventurePotions().then(
      (loaded) => {
        if (isCurrent) setPotions(loaded)
      },
      () => {
        if (isCurrent) reportUnread()
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, attempt])

  const confirm = async () => {
    const outcome = await feedback.run(async () => {
      await settle()
      return api.updateSettings(draft)
    })
    if (outcome.ok) onSaved(outcome.value)
    else
      onFailure(changeFailureTalk(outcome.error instanceof ApiError ? outcome.error.reasons : null))
  }

  const potionBlock = (kind: PotionKind) => {
    const row = potionRow(draft, potions ?? noPotions, kind)
    return (
      <PotionRowButton
        row={potions === null ? waitingRow(row) : row}
        onOpen={feedback.unlessBusy(() => setChoosing(kind))}
      />
    )
  }
  const threshold = (group: string, stat: Stat, settingKey: ThresholdKey) => (
    <Threshold
      group={group}
      stat={stat}
      settingKey={settingKey}
      draft={draft}
      onChange={(next) => feedback.unlessBusy(() => setDraft(next))()}
    />
  )

  if (choosing !== null)
    return (
      <>
        <TopBar>
          <BackButton key="potions" label="冒險設定" onClick={() => setChoosing(null)} />
        </TopBar>
        <Panel key="potions" title={potionTitle(choosing)} tall deep>
          <RowList label={potionTitle(choosing)}>
            {potionList(draft, potions ?? noPotions, choosing).map((choice) => (
              <li
                key={choice.itemId}
                className={
                  choice.chosen
                    ? "rounded-[5px] shadow-[inset_0_0_0_1.5px_var(--color-tertiary-300)]!"
                    : ""
                }
              >
                <ListRow
                  picture={<ContentImage category="items" assetKey={choice.itemId} alt="" />}
                  name={choice.name}
                  status={choice.chosen && <StatusTag>使用中</StatusTag>}
                  side={<b className="font-bold text-secondary-50">{choice.quantity}</b>}
                  tags={choice.restores.map((restore) => (
                    <StatTag key={restore.name} {...restore} />
                  ))}
                  onSelect={() => {
                    setDraft(choosePotion(draft, choosing, choice.itemId))
                    setChoosing(null)
                  }}
                />
              </li>
            ))}
          </RowList>
        </Panel>
      </>
    )

  return (
    <>
      <TopBar>
        <BackButton key="settings" label="冒險" onClick={feedback.unlessBusy(onClose)} />
      </TopBar>
      <Panel
        key="settings"
        title="冒險設定"
        tall
        deep
        action={{
          label: "確認",
          disabled: !settingsChanged(saved, draft),
          onAction: () => void confirm(),
        }}
      >
        <Group title="自動用藥">
          {potionBlock("health")}
          {threshold("自動用藥", "HP", "potionHealthPointsPercent")}
          <div className="mx-[6px] my-[2px] h-px bg-secondary-50/12" />
          {potionBlock("mana")}
          {threshold("自動用藥", "SP", "potionManaPointsPercent")}
        </Group>
        <Group title="自動住宿">
          {threshold("自動住宿", "HP", "restHealthPointsPercent")}
          {threshold("自動住宿", "SP", "restManaPointsPercent")}
        </Group>
        <Group title="逃跑">{threshold("逃跑", "HP", "escapeHealthPointsPercent")}</Group>
      </Panel>
      <ActionWait feedback={feedback} />
    </>
  )
}
