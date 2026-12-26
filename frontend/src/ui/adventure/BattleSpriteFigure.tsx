import { useRef } from "react"
import { frameBox, frameOffset, SpriteScale, type SpriteSheet } from "../../game/battleSprites"
import type { Pose } from "../../game/poseTimeline"
import { HitFlashStrength } from "../../motion/timings"
import { useEachFrame } from "./useEachFrame"
import type { LoadingSprite } from "./useBattleSprite"

const pixels = (value: number) => `${value}px`

export type Veil = { readonly progress: number; readonly strength: number }

// 最淡時人物剩幾成、淡影多淡、離人物多遠（起點與再飄多遠，舞台 px）
const VeilFade = 0.5
const GhostStrength = 0.22
const GhostDistance = 10
const GhostDrift = 12

type Props = {
  sprite: LoadingSprite
  label: string
  scale?: number
  // 這一刻的樣子，time 是 performance.now()
  poseAt: (sheet: SpriteSheet, time: number) => Pose
  // 身影變淡的輔助技能：人物淡掉一半，左右各飄出一個淡影；沒有在播時 null
  veilAt?: (time: number) => Veil | null
}

// 一張戰鬥圖的一格，外層把腳底中線放在站位；每一幀問姿勢，直接寫行內樣式。圖載入完才畫
export const BattleSpriteFigure = ({
  sprite,
  label,
  scale = SpriteScale,
  poseAt,
  veilAt,
}: Props) => {
  const { sheet, loaded, onLoad, onError } = sprite
  const figure = useRef<HTMLDivElement>(null)
  const whitening = useRef<HTMLDivElement>(null)
  const ghosts = useRef<(HTMLDivElement | null)[]>([])
  useEachFrame((now) => {
    if (figure.current === null || whitening.current === null) return
    const pose = poseAt(sheet, now)
    const offset = frameOffset(sheet, pose.frame, scale)
    const position = `${pixels(offset.x)} ${pixels(offset.y)}`
    figure.current.dataset.frame = String(pose.frame)
    figure.current.style.backgroundPosition = position
    const veil = veilAt?.(now) ?? null
    const shown = 1 - VeilFade * (veil?.strength ?? 0)
    figure.current.style.opacity = String(pose.opacity * shown)
    ghosts.current.forEach((ghost, index) => {
      if (ghost === null) return
      ghost.hidden = veil === null
      if (veil === null) return
      const distance = GhostDistance + GhostDrift * Math.sin(veil.progress * Math.PI)
      ghost.style.backgroundPosition = position
      ghost.style.transform = `translateX(${pixels(index === 0 ? -distance : distance)})`
      // 淡影在人物裡面，先除掉人物自己淡掉的
      ghost.style.opacity = String((GhostStrength * veil.strength) / shown)
    })
    figure.current.style.transform = `translate(${pixels(pose.dx)}, ${pixels(pose.dy)}) rotate(${pose.tilt}rad) scale(${pose.mirrored ? -pose.scaleX : pose.scaleX}, ${pose.scaleY})`
    whitening.current.style.backgroundPosition = position
    whitening.current.style.opacity = String(pose.flash * HitFlashStrength)
  }, loaded)
  const box = frameBox(sheet, 0, 0, scale)
  const picture = {
    backgroundImage: `url("${sheet.url}")`,
    backgroundSize: `${pixels(sheet.columns * sheet.cellWidth * scale)} ${pixels(
      Math.ceil(sheet.frames / sheet.columns) * sheet.cellHeight * scale,
    )}`,
  }
  return (
    <>
      <img
        key={sheet.url}
        className="adventure-sprite__probe"
        src={sheet.url}
        alt=""
        onLoad={onLoad}
        onError={onError}
      />
      {loaded && (
        <div
          ref={figure}
          className="adventure-sprite"
          role="img"
          aria-label={label}
          style={{
            ...picture,
            left: pixels(box.left),
            top: pixels(box.top),
            width: pixels(box.width),
            height: pixels(box.height),
            transformOrigin: `50% ${sheet.anchorY * 100}%`,
          }}
        >
          <div ref={whitening} className="adventure-sprite__flash" style={picture} />
          {[0, 1].map((side) => (
            <div
              key={side}
              ref={(ghost) => {
                ghosts.current[side] = ghost
              }}
              className="adventure-sprite__ghost"
              style={picture}
              hidden
            />
          ))}
        </div>
      )}
    </>
  )
}
