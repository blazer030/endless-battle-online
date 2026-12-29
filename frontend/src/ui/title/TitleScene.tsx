import type { CSSProperties } from "react"
import {
  TalkScrimMilliseconds,
  TitleApproachMilliseconds,
  TitleFadeMilliseconds,
  WelcomeFadeMilliseconds,
} from "../../motion/timings"
import { useTimeOfDay } from "./useTimeOfDay"
import "../kit/kit.css"
import "./TitleScene.css"

type TownViewProps = {
  // 讀角色、歡迎回來：鏡頭慢慢推近
  near?: boolean
  // 前面有人說話：跟其他頁一樣失焦
  talking?: boolean
}

// 依時段換的城鎮遠景
export const TownView = ({ near = false, talking = false }: TownViewProps) => (
  <div
    className="kit-scene absolute inset-0"
    style={
      {
        "--picture-fade": "0ms",
        "--focus": `${TalkScrimMilliseconds}ms`,
        "--approach": `${TitleApproachMilliseconds}ms`,
      } as CSSProperties
    }
    data-behind-talk={talking ? "" : undefined}
    aria-hidden="true"
  >
    <div className="title-town" data-time={useTimeOfDay()} data-near={near ? "" : undefined} />
  </div>
)

export const TitleSign = ({ shown }: { shown: boolean }) => (
  <h1
    className="title-sign"
    style={{ "--fade": `${TitleFadeMilliseconds}ms` } as CSSProperties}
    aria-label="無盡戰記 Endless Battle Online"
    aria-hidden={!shown}
    data-hidden={shown ? undefined : ""}
  >
    <b>無盡戰記</b>
    <small>Endless Battle Online</small>
  </h1>
)

// 歡迎回來與角色名，蓋在城鎮遠景上
export const WelcomeBack = ({ name }: { name: string }) => (
  <div
    className="title-welcome"
    style={{ "--fade": `${WelcomeFadeMilliseconds}ms` } as CSSProperties}
    data-time={useTimeOfDay()}
    aria-live="polite"
  >
    <b>歡迎回來</b>
    <span>{name}</span>
  </div>
)
