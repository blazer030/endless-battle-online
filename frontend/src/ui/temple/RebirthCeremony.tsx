import { useEffect, useState, type CSSProperties } from "react"
import hall from "../../assets/temple/hall.webp"
import { countdownLevel, retainedTexts, type RebirthResultVo } from "../../game/rebirth"
import {
  RebirthCountdownMilliseconds,
  RebirthCountdownStartMilliseconds,
} from "../../motion/timings"
import { hasContentArt } from "../../render/contentAssets"
import { ceremonyStand } from "../../render/portraitPoints"
import { ContentImage } from "../ContentImage"
import { number } from "../kit/classes"
import { useBackStep } from "../stage/backStep"
import "./TempleScreen.css"

// 往上飄的星星：left %、離底 px、大小 px、第幾秒開始、往旁邊飄 px
const risingStars = [
  [44, 208, 16, 0.45, 37],
  [27, 188, 7, 0.51, 0],
  [61, 184, 9, 0.57, -42],
  [29, 281, 16, 0.62, -38],
  [39, 193, 16, 0.68, -39],
  [60, 201, 9, 0.74, 34],
  [64, 319, 7, 0.8, 27],
  [61, 271, 7, 0.86, -18],
  [26, 312, 9, 0.91, -9],
  [50, 206, 7, 0.97, 27],
  [43, 313, 9, 1.03, -33],
  [61, 316, 9, 1.09, 1],
  [30, 310, 7, 1.15, 26],
  [27, 328, 9, 1.2, 17],
  [67, 306, 16, 1.26, -6],
  [53, 319, 16, 1.32, 0],
  [43, 233, 9, 1.38, 43],
  [73, 232, 7, 1.44, 27],
  [43, 304, 16, 1.49, -3],
  [70, 284, 12, 1.55, 31],
  [28, 200, 16, 1.61, -25],
  [72, 257, 9, 1.67, 16],
  [50, 180, 7, 1.73, 25],
  [60, 250, 12, 1.78, 42],
  [46, 322, 16, 1.84, 28],
  [53, 187, 7, 1.9, -12],
] as const

// 結尾留著的星星：left %、離底 px、大小 px、第幾秒開始
const ambientStars = [
  [21, 387, 10, 1.8],
  [92, 272, 10, 2.3],
  [18, 318, 8, 2.8],
  [77, 215, 6, 3.3],
  [15, 301, 8, 3.8],
  [21, 314, 8, 4.3],
  [23, 409, 8, 4.8],
  [82, 291, 10, 5.3],
] as const

const StarPath = "M10 0c1 6.2 3.8 9 10 10-6.2 1-9 3.8-10 10-1-6.2-3.8-9-10-10 6.2-1 9-3.8 10-10z"

const Star = ({ className, style }: { className: string; style: CSSProperties }) => (
  <svg className={className} style={style} viewBox="0 0 20 20" aria-hidden>
    <path d={StarPath} />
  </svg>
)

const MagicCircle = () => (
  <span className="rebirth__circle">
    <svg viewBox="-100 -100 200 200" aria-hidden>
      <circle r="96" />
      <circle r="86" />
      <path d="M0-86 60.8 60.8-86 0 60.8-60.8 0 86-60.8-60.8 86 0-60.8 60.8z" />
      <circle r="40" />
    </svg>
  </span>
)

// 每一格重畫的只有這個數字
const Countdown = ({ from, ended }: { from: number; ended: boolean }) => {
  const [level, setLevel] = useState(from)
  useEffect(() => {
    if (ended) return
    const start = performance.now()
    let frame = requestAnimationFrame(function draw() {
      const elapsed = performance.now() - start - RebirthCountdownStartMilliseconds
      setLevel(countdownLevel(from, elapsed / RebirthCountdownMilliseconds))
      if (elapsed < RebirthCountdownMilliseconds) frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [from, ended])
  return <>{ended ? 1 : level}</>
}

type Props = {
  result: RebirthResultVo
  portraitKey: string
  jobName: string
  // 轉生前的等級
  fromLevel: number
  stageHeight: number
  // 演完了：停在最後的樣子，只剩法陣慢轉與幾顆星星
  ended: boolean
  // 點一下或按返回鍵；對話框出現之後由對話框接手
  onAdvance: () => void
}

const CellStartSeconds = 1.75
const CellStepSeconds = 0.09

// 轉生演出：神殿變成夜色，光落在法陣上的角色身上，等級倒數到 1，留下的能力一格格落下
export const RebirthCeremony = ({
  result,
  portraitKey,
  jobName,
  fromLevel,
  stageHeight,
  ended,
  onAdvance,
}: Props) => {
  useBackStep(onAdvance)
  const { size, left, bottom, center } = ceremonyStand(portraitKey, stageHeight)
  const delay = (seconds: number) => ({ "--delay": `${seconds}s` })
  return (
    <div
      className="rebirth"
      style={{ "--center": `${center}px`, "--size": `${size}px` } as CSSProperties}
      data-ended={ended ? "" : undefined}
      data-testid="rebirth-ceremony"
      onClick={onAdvance}
    >
      <div className="rebirth__night" style={{ "--hall": `url(${hall})` } as CSSProperties} />
      <div className="rebirth__beam" />
      <MagicCircle />
      {hasContentArt("portraits", portraitKey) ? (
        <ContentImage
          className="rebirth__figure"
          style={{ width: size, height: size, left, bottom }}
          category="portraits"
          assetKey={portraitKey}
          alt={jobName}
        />
      ) : (
        <span className="rebirth__pending">立繪待補</span>
      )}
      <div className="rebirth__wave" />
      {risingStars.map(([x, y, width, seconds, drift], index) => (
        <Star
          key={index}
          className="rebirth__star"
          style={
            {
              left: `${x}%`,
              bottom: y,
              width,
              "--drift": `${drift}px`,
              ...delay(seconds),
            } as CSSProperties
          }
        />
      ))}
      {ambientStars.map(([x, y, width, seconds], index) => (
        <Star
          key={index}
          className="rebirth__ambient"
          style={{ left: `${x}%`, bottom: y, width, ...delay(seconds) } as CSSProperties}
        />
      ))}
      <div className={`rebirth__level ${number}`}>
        <b data-testid="rebirth-level">
          <small>Lv</small> <Countdown from={fromLevel} ended={ended} />
        </b>
        <span>保留 {result.retainPercent}%</span>
      </div>
      <ul className="rebirth__cells" aria-label="保留的能力">
        {retainedTexts(result).map(({ name, amount }, index) => (
          <li key={name} style={delay(CellStartSeconds + index * CellStepSeconds) as CSSProperties}>
            {name}
            <b>{amount}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}
