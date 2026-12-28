import { useEffect, useRef, useState, type CSSProperties } from "react"
import type { SkillCooldown } from "../../game/battleEvents"
import { isActiveSlot, type RailSeal, type SlotNumber } from "../../game/skills"
import { cooldownPassed, type CooledSeal } from "../../game/stageModel"
import {
  LongPressMilliseconds,
  SkillSealGlowMilliseconds,
  SkillSealReadyMilliseconds,
  SkillSealSwapMilliseconds,
} from "../../motion/timings"
import { ContentImage } from "../ContentImage"
import { SkillInformation } from "../skills/SkillInformation"
import "./AdventureSkillRail.css"

type Props = {
  seals: RailSeal[]
  // 正在施展的主角技能，那一格發光
  castSkillId: string | null
  // 戰鬥中還在冷卻的，與這一回合剛冷卻完、要閃一次的；帶打那一場時的技能，欄位換了別招就不算這一格的
  cooldowns: readonly SkillCooldown[]
  readySeals: readonly CooledSeal[]
  // 第一個回應前印章空白（空欄也不寫「空」）
  loaded: boolean
  onPick: (slot: SlotNumber) => void
  // 點一格是選起來時，選了哪一格（沒選是 null）；點了會打開別的東西時不給
  selectedSlot?: SlotNumber | null
  // 這個動作減了冷卻的格子，外框亮一下
  reducedSlots?: readonly number[]
  // 選技能頁的五格：沒選的變淡，不出說明框
  choosing?: boolean
  // 剛換好的格子彈一下；serial 換了就重播
  swapped?: { readonly slots: readonly SlotNumber[]; readonly serial: number } | null
  // 版位由外層決定
  className?: string
}

const durations = {
  "--adventure-seal-glow-duration": `${SkillSealGlowMilliseconds}ms`,
  "--adventure-seal-ready-duration": `${SkillSealReadyMilliseconds}ms`,
  "--adventure-seal-swap-duration": `${SkillSealSwapMilliseconds}ms`,
} as CSSProperties

const sealName = ({ label }: RailSeal, cooldown: SkillCooldown | undefined) => {
  if (label === "") return "讀取中"
  return cooldown === undefined ? label : `${label}，冷卻 ${cooldown.remainingRounds} 回合`
}

const SealCooldown = ({ cooldown }: { cooldown: SkillCooldown | undefined }) =>
  cooldown === undefined ? null : (
    <span
      className="adventure-seal__cooldown"
      style={{ "--passed": cooldownPassed(cooldown) } as CSSProperties}
    >
      {cooldown.remainingRounds}
    </span>
  )

// 技能列：五顆印章，1～3 主動、4～5 被動，中間一條分隔線；
// 滑鼠滑過或手指長按出提示泡泡，長按放開後的那一下點擊不開面板
export const AdventureSkillRail = ({
  seals,
  castSkillId,
  cooldowns,
  readySeals,
  loaded,
  onPick,
  selectedSlot,
  reducedSlots = [],
  choosing = false,
  swapped = null,
  className = "",
}: Props) => {
  // 說明框正在說哪一格
  const [tipSlot, setTipSlot] = useState<SlotNumber | null>(null)
  const tooltip = seals.find((seal) => seal.slot === tipSlot)?.tooltip ?? null
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const heldSlot = useRef<SlotNumber | null>(null)

  const cancelPress = () => {
    if (pressTimer.current !== null) clearTimeout(pressTimer.current)
    pressTimer.current = null
  }
  useEffect(() => cancelPress, [])
  // 沒有技能的格子（空欄、讀不到）不顯示冷卻
  const isOf = (seal: RailSeal) => (cooled: CooledSeal) =>
    cooled.slot === seal.slot && cooled.skillId === seal.skillId
  const cooldownOf = (seal: RailSeal) =>
    loaded && seal.iconKey !== null ? cooldowns.find(isOf(seal)) : undefined
  const isSwapped = (slot: SlotNumber) => swapped?.slots.includes(slot) === true

  return (
    <div
      className={`adventure-rail ${choosing ? "adventure-rail--choosing" : ""} ${className}`}
      style={durations}
      role="group"
      aria-label="戰鬥技能欄位"
    >
      {seals.map((seal) => [
        seal.slot === 4 && (
          <i key="divider" className="adventure-rail__divider" aria-hidden="true" />
        ),
        <button
          key={seal.slot}
          type="button"
          className={[
            "adventure-seal",
            isActiveSlot(seal.slot) ? "" : "adventure-seal--passive",
            seal.tooltip === null ? "adventure-seal--empty" : "",
            seal.mastery ? "adventure-seal--mastery" : "",
            seal.skillId !== null && seal.skillId === castSkillId ? "adventure-seal--glowing" : "",
            cooldownOf(seal) === undefined ? "" : "adventure-seal--cooling",
            readySeals.some(isOf(seal)) ? "adventure-seal--ready" : "",
            selectedSlot === seal.slot ? "adventure-seal--selected" : "",
            reducedSlots.includes(seal.slot) ? "adventure-seal--reduced" : "",
            isSwapped(seal.slot) ? "adventure-seal--swapped" : "",
          ]
            .filter((name) => name !== "")
            .join(" ")}
          data-swap={isSwapped(seal.slot) ? (swapped?.serial ?? 0) % 2 : undefined}
          aria-label={sealName(seal, cooldownOf(seal))}
          aria-pressed={selectedSlot === undefined ? undefined : selectedSlot === seal.slot}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse" && !choosing) setTipSlot(seal.slot)
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== "mouse") cancelPress()
            setTipSlot(null)
          }}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" || choosing) return
            // 觸控預設把指標鎖在按下的元素上，放開鎖定，手指移開才收得到 pointerleave
            event.currentTarget.releasePointerCapture?.(event.pointerId)
            heldSlot.current = null
            cancelPress()
            pressTimer.current = setTimeout(() => {
              heldSlot.current = seal.slot
              setTipSlot(seal.slot)
            }, LongPressMilliseconds)
          }}
          onPointerUp={(event) => {
            if (event.pointerType === "mouse") return
            cancelPress()
            setTipSlot(null)
          }}
          onPointerCancel={() => {
            cancelPress()
            setTipSlot(null)
          }}
          onContextMenu={(event) => event.preventDefault()}
          onClick={() => {
            if (heldSlot.current === seal.slot) {
              heldSlot.current = null
              return
            }
            setTipSlot(null)
            onPick(seal.slot)
          }}
        >
          {/* 讀取中只有框；有技能放圖示，空欄寫「空」 */}
          <span className="adventure-seal__disc">
            {loaded &&
              (seal.iconKey === null ? (
                seal.label
              ) : (
                <ContentImage category="skills" assetKey={seal.iconKey} alt="" />
              ))}
          </span>
          <SealCooldown cooldown={cooldownOf(seal)} />
        </button>,
      ])}
      {tooltip !== null && (
        <span className="adventure-seal__tip" role="tooltip">
          <b>
            {tooltip.name}
            <em>{tooltip.level}</em>
          </b>
          <SkillInformation information={tooltip.information} look="card" />
        </span>
      )}
    </div>
  )
}
