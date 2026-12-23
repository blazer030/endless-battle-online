import { useLayoutEffect, useRef } from "react"
import { frameBox, frameOffset, SpriteScale, type SpriteSheet } from "../../game/battleSprites"
import type { Pose } from "../../game/poseTimeline"
import { HitFlashStrength } from "../../motion/timings"
import type { LoadingSprite } from "./useBattleSprite"

const pixels = (value: number) => `${value}px`

type Props = {
  sprite: LoadingSprite
  label: string
  // 這一刻的樣子，time 是 performance.now()
  poseAt: (sheet: SpriteSheet, time: number) => Pose
  // 每畫一幀通知一次，讓圖外面的東西（影子）跟著
  onPose?: (sheet: SpriteSheet, pose: Pose, time: number) => void
}

// 一張戰鬥圖的一格，外層把腳底中線放在站位；每一幀問姿勢，直接寫行內樣式。圖載入完才畫
export const BattleSpriteFigure = ({ sprite, label, poseAt, onPose }: Props) => {
  const { sheet, loaded, onLoad, onError } = sprite
  const figure = useRef<HTMLDivElement>(null)
  const whitening = useRef<HTMLDivElement>(null)
  const latestPoseAt = useRef(poseAt)
  const latestOnPose = useRef(onPose)
  useLayoutEffect(() => {
    latestPoseAt.current = poseAt
    latestOnPose.current = onPose
  })
  useLayoutEffect(() => {
    if (!loaded) return
    let request = 0
    const draw = () => {
      const now = performance.now()
      const pose = latestPoseAt.current(sheet, now)
      latestOnPose.current?.(sheet, pose, now)
      const offset = frameOffset(sheet, pose.frame)
      const position = `${pixels(offset.x)} ${pixels(offset.y)}`
      if (figure.current !== null && whitening.current !== null) {
        figure.current.dataset.frame = String(pose.frame)
        figure.current.style.backgroundPosition = position
        figure.current.style.opacity = String(pose.opacity)
        figure.current.style.transform = `translate(${pixels(pose.dx)}, ${pixels(pose.dy)}) rotate(${pose.tilt}rad) scale(${pose.mirrored ? -pose.scaleX : pose.scaleX}, ${pose.scaleY})`
        whitening.current.style.backgroundPosition = position
        whitening.current.style.opacity = String(pose.flash * HitFlashStrength)
      }
      request = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(request)
  }, [loaded, sheet])
  const box = frameBox(sheet, 0, 0)
  const picture = {
    backgroundImage: `url("${sheet.url}")`,
    backgroundSize: `${pixels(sheet.columns * sheet.cellWidth * SpriteScale)} ${pixels(
      Math.ceil(sheet.frames / sheet.columns) * sheet.cellHeight * SpriteScale,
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
        </div>
      )}
    </>
  )
}
