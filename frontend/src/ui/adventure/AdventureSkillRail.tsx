import { useEffect, useRef, useState } from "react"
import { isActiveSlot, type RailSeal, type SlotNumber } from "../../game/skills"
import { LongPressMilliseconds } from "../../motion/timings"
import { ContentImage } from "../ContentImage"

type Props = {
  seals: RailSeal[]
  // 正在施展的主角技能，那一格發光
  castSkillId: string | null
  // 第一個回應前印章空白（空欄也不寫「空」）
  loaded: boolean
  onPick: (slot: SlotNumber) => void
}

// 技能列：五顆印章，1～3 主動、4～5 被動，中間一條分隔線；
// 滑鼠滑過或手指長按出提示泡泡，長按放開後的那一下點擊不開面板
export const AdventureSkillRail = ({ seals, castSkillId, loaded, onPick }: Props) => {
  const [tipSlot, setTipSlot] = useState<SlotNumber | null>(null)
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const heldSlot = useRef<SlotNumber | null>(null)

  const cancelPress = () => {
    if (pressTimer.current !== null) clearTimeout(pressTimer.current)
    pressTimer.current = null
  }
  useEffect(() => cancelPress, [])

  return (
    <div className="adventure-rail" role="group" aria-label="戰鬥技能欄位">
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
          ]
            .filter((name) => name !== "")
            .join(" ")}
          aria-label={seal.label === "" ? "讀取中" : seal.label}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setTipSlot(seal.slot)
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== "mouse") cancelPress()
            setTipSlot(null)
          }}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse") return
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
          {tipSlot === seal.slot && seal.tooltip !== null && (
            <span className="adventure-seal__tip" role="tooltip">
              {`${seal.tooltip.name}  ${seal.tooltip.level}`}
              <small>{seal.tooltip.condition}</small>
            </span>
          )}
        </button>,
      ])}
    </div>
  )
}
