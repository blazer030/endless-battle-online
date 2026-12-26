import { useRef, useState, type CSSProperties, type ReactNode } from "react"
import { potionTexts } from "../../game/adventureScreen"
import { petPlacement, type SpriteSheet } from "../../game/battleSprites"
import {
  petBar,
  petBarLevel,
  petDustRises,
  petHitX,
  petPillar,
  petPose,
  petShadow,
  petSmokeRises,
  type PetMotion,
} from "../../game/petPose"
import { still } from "../../game/poseTimeline"
import type { StageState } from "../../game/stageModel"
import {
  PetDustMilliseconds,
  PetHealMotesMilliseconds,
  PetIdleRoundBreathMilliseconds,
} from "../../motion/timings"
import { BattleSpriteFigure, type Veil } from "./BattleSpriteFigure"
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

const Dust = ({ x }: { x: number }) => (
  <div className="adventure-pet-dust" style={{ left: x }} aria-hidden="true">
    {DustPuffs.map(([dx, dy, radius]) => (
      <i
        key={dx}
        style={
          {
            width: radius * 2,
            height: radius * 2,
            margin: -radius,
            "--adventure-dust-drift": `${dx}px, ${dy}px`,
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

// 寵物、影子、空位、煙與光柱；圖從遭遇起就先載入，登場時才來得及
export const PetFigure = ({
  sprite,
  name,
  state,
  motion,
  monsterX,
  veilAt,
}: {
  sprite: LoadingSprite
  name: string
  state: StageState
  motion: PetMotion
  monsterX: number
  veilAt: (time: number) => Veil | null
}) => {
  const placement = petPlacement(sprite.sheet)
  const shadow = useRef<HTMLElement>(null)
  const pillar = useRef<HTMLElement>(null)
  const figure = useRef<HTMLDivElement>(null)
  const [dusty, setDusty] = useState(false)
  const [smoky, setSmoky] = useState(false)
  const poseAt = (now: number) => petPose(motion, state, sprite.sheet, monsterX, now)
  useEachFrame((now) => {
    setDusty(petDustRises(motion, now))
    setSmoky(petSmokeRises(motion, now))
    if (shadow.current === null || pillar.current === null || figure.current === null) return
    const pose = poseAt(now)
    const { dx, opacity } = petShadow(pose, placement)
    shadow.current.style.transform = `translateX(${dx}px)`
    shadow.current.style.opacity = String(opacity)
    const light = petPillar(motion, now)
    pillar.current.style.transform = `scaleY(${light?.height ?? 0})`
    pillar.current.style.opacity = String(light?.opacity ?? 0)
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
      <i ref={pillar} className="adventure-pet-pillar" />
      {dusty && <Dust x={placement.x} />}
      <div ref={figure} className="adventure-pet">
        <BattleSpriteFigure
          sprite={sprite}
          label={name}
          scale={placement.scale}
          poseAt={(_, now) => poseAt(now) ?? { ...still, opacity: 0 }}
          veilAt={veilAt}
        />
        <i className="adventure-pet-sweat" />
      </div>
      {smoky && motion.fall !== null && (
        <Dust x={petHitX(motion, sprite.sheet, monsterX, motion.fall.landsAt)} />
      )}
    </div>
  )
}

// 傷害落下時寵物在哪裡，跳字就固定在那裡，之後不跟著牠走。delay 是過多久落下
export const PetHitPlace = ({
  motion,
  sheet,
  monsterX,
  delay,
  children,
}: {
  motion: PetMotion
  sheet: SpriteSheet
  monsterX: number
  delay: number
  children: ReactNode
}) => {
  const [x] = useState(() => petHitX(motion, sheet, monsterX, performance.now() + delay))
  return <div style={{ "--adventure-pet-x": `${x}px` } as CSSProperties}>{children}</div>
}

// 回血時往上飄的綠十字：離中線多遠、從多低開始、晚多久
const HealMotes = [
  [-19, 34, 0],
  [-11, 48, 90],
  [-5, 26, 180],
  [2, 42, 40],
  [8, 30, 130],
  [14, 50, 60],
  [20, 36, 200],
] as const

// 寵物回的 HP：綠字與綠十字，在站位
export const PetHeal = ({ healthPoints }: { healthPoints: number }) => (
  <div className="adventure-pet-heal">
    <span className="adventure-potion__amount adventure-potion__amount--pet">
      {potionTexts(healthPoints, 0)}
    </span>
    {HealMotes.map(([x, y, delay]) => (
      <i
        key={x}
        aria-hidden="true"
        style={{
          left: x,
          top: y,
          animationDelay: `${delay}ms`,
          animationDuration: `${PetHealMotesMilliseconds - delay}ms`,
        }}
      />
    ))}
  </div>
)

const percent = (value: number, maximum: number) =>
  maximum > 0 ? (Math.min(Math.max(value, 0), maximum) / maximum) * 100 : 0

// 血條固定在站位，不跟著寵物跳出去；倒下時一起淡出，離場時收掉
export const PetBar = ({
  name,
  state,
  motion,
}: {
  name: string
  state: Pick<StageState, "petHp" | "petHpMax">
  motion: PetMotion
}) => {
  const bar = useRef<HTMLDivElement>(null)
  useEachFrame((now) => {
    if (bar.current === null) return
    const { opacity, emptied } = petBar(motion, now)
    bar.current.style.opacity = String(opacity)
    bar.current.dataset.emptied = String(emptied)
    bar.current.setAttribute("aria-hidden", String(opacity === 0))
  })
  const { petHp, petHpMax } = state
  return (
    <div
      ref={bar}
      className="adventure-pet-bar"
      role="meter"
      aria-label={`${name} HP`}
      aria-valuemin={0}
      aria-valuemax={petHpMax}
      aria-valuenow={petHp}
    >
      <div style={{ "--adventure-pet-bar-share": `${percent(petHp, petHpMax)}%` } as CSSProperties}>
        {/* 白色掉血段墊在底下、晚一點才縮，露出剛扣掉的那一截 */}
        <em />
        <i data-level={petBarLevel(petHp, petHpMax)} />
      </div>
    </div>
  )
}
