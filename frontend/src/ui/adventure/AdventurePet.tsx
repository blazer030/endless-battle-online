import { useRef, useState, type CSSProperties } from "react"
import { petPlacement } from "../../game/battleSprites"
import { petBarLevel, petDustRises, petPose, petShadow, type PetMotion } from "../../game/petPose"
import { still } from "../../game/poseTimeline"
import type { StageState } from "../../game/stageModel"
import { PetDustMilliseconds, PetIdleRoundBreathMilliseconds } from "../../motion/timings"
import { BattleSpriteFigure } from "./BattleSpriteFigure"
import { useEachFrame } from "./useEachFrame"
import type { LoadingSprite } from "./useBattleSprite"
import "./AdventurePet.css"

// 腳邊的一團煙，每個圓：飄到哪裡（往右、往下為正）、散開後的半徑
const DustPuffs = [
  [-20, -5, 7],
  [-11, -9, 8],
  [0, -7, 7],
  [11, -9, 8],
  [20, -5, 7],
] as const

const Dust = () => (
  <div className="adventure-pet-dust" aria-hidden="true">
    {DustPuffs.map(([x, y, radius]) => (
      <i
        key={x}
        style={
          {
            width: radius * 2,
            height: radius * 2,
            margin: -radius,
            "--adventure-dust-drift": `${x}px, ${y}px`,
          } as CSSProperties
        }
      />
    ))}
  </div>
)

const durations = {
  "--adventure-dust-duration": `${PetDustMilliseconds}ms`,
  "--adventure-dust-delay": "0ms",
  "--adventure-pet-sweat-duration": `${PetIdleRoundBreathMilliseconds}ms`,
} as CSSProperties

// 寵物、影子、空位與登場的煙；圖從遭遇起就先載入，登場時才來得及。
// shown 是還在場上，retired 是倒下、正在淡出
export const PetFigure = ({
  sprite,
  name,
  state,
  motion,
  monsterX,
  shown,
  retired,
}: {
  sprite: LoadingSprite
  name: string
  state: StageState
  motion: PetMotion
  monsterX: number
  shown: boolean
  retired: boolean
}) => {
  const placement = petPlacement(sprite.sheet)
  const shadow = useRef<HTMLElement>(null)
  const figure = useRef<HTMLDivElement>(null)
  const [dusty, setDusty] = useState(false)
  const poseAt = (now: number) =>
    shown ? petPose(motion, state, sprite.sheet, monsterX, now) : null
  useEachFrame((now) => {
    setDusty(petDustRises(motion, now))
    if (shadow.current === null || figure.current === null) return
    const pose = poseAt(now)
    const { dx, opacity } = petShadow(pose, placement)
    shadow.current.style.transform = `translateX(${dx}px)`
    shadow.current.style.opacity = String(retired ? 0 : opacity)
    figure.current.dataset.inFront = String(pose?.inFront ?? false)
    figure.current.dataset.resting = String(pose?.resting ?? false)
    // 不在場上時輔助技術也不讀
    figure.current.setAttribute("aria-hidden", String(pose === null))
  })
  return (
    <div className="adventure-pet-place" style={durations}>
      {motion.awaited && (
        <svg className="adventure-pet-slot" data-testid="pet-slot" aria-hidden="true">
          <ellipse cx="50%" cy="50%" rx="24" ry="6.5" />
        </svg>
      )}
      <i ref={shadow} className="adventure-shadow adventure-shadow--pet" />
      {dusty && <Dust />}
      <div ref={figure} className={`adventure-pet${retired ? " adventure-pet--retired" : ""}`}>
        <BattleSpriteFigure
          sprite={sprite}
          label={name}
          scale={placement.scale}
          poseAt={(_, now) => poseAt(now) ?? { ...still, opacity: 0 }}
        />
        <i className="adventure-pet-sweat" />
      </div>
    </div>
  )
}

const percent = (value: number, maximum: number) =>
  maximum > 0 ? (Math.min(Math.max(value, 0), maximum) / maximum) * 100 : 0

// 血條固定在站位，不跟著寵物跳出去
export const PetBar = ({
  name,
  healthPoints,
  maximum,
  retired,
}: {
  name: string
  healthPoints: number
  maximum: number
  retired: boolean
}) => {
  const width = `${percent(healthPoints, maximum)}%`
  return (
    <div
      className={`adventure-pet-bar${retired ? " adventure-pet--retired" : ""}`}
      role="meter"
      aria-label={`${name} HP`}
      aria-valuemin={0}
      aria-valuemax={maximum}
      aria-valuenow={healthPoints}
    >
      <div>
        {/* 白色掉血段墊在底下、晚一點才縮，露出剛扣掉的那一截 */}
        <em style={{ width }} />
        <i data-level={petBarLevel(healthPoints, maximum)} style={{ width }} />
      </div>
    </div>
  )
}
