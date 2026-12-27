import { useState, type CSSProperties, type ReactNode } from "react"
import {
  TalkFadeMilliseconds,
  TalkMoveMilliseconds,
  TalkScrimMilliseconds,
} from "../../motion/timings"
import { PortraitFigure } from "../PortraitFigure"
import { BehindTalkContext } from "./behindTalk"
import { DialogueBox, type DialogueBoxProps } from "./DialogueBox"
import "./kit.css"

// left 是離舞台左緣多遠，每張圖不同
type Portrait =
  | { source: string; left: number }
  // 職業立繪：height 是人物從頭頂到腳底的高，缺圖時是佔位圖
  | { portraitKey: string; height: number; left: number }

type Props = DialogueBoxProps & {
  open: boolean
  // 說話的人的立繪
  portrait?: Portrait
  // 後面的畫面：前層出現時壓暗、按不到，裡面的面板失焦；頁面的背景圖另外用 SceneBackground
  children: ReactNode
  // 沒有要壓暗的東西時（例如頁面入口的選單）給 false
  dimmed?: boolean
  // 放大站在舞台中間的東西：說話的人先不顯示，選項橫著排在下面
  showcase?: ReactNode
}

const portraitLook =
  "kit-portrait absolute top-[calc(100%-420px)] transition-[translate] duration-(--move) ease-out group-data-closed/talk:-translate-x-[28px] motion-reduce:translate-x-0! motion-reduce:transition-none starting:-translate-x-[28px]"

const SpeakerPortrait = ({ portrait, hidden }: { portrait: Portrait; hidden: boolean }) =>
  "source" in portrait ? (
    <img
      className={`${portraitLook} h-[560px] max-w-none`}
      style={{ left: portrait.left, visibility: hidden ? "hidden" : undefined }}
      src={portrait.source}
      alt=""
    />
  ) : (
    <div
      className={portraitLook}
      style={{ left: portrait.left, visibility: hidden ? "hidden" : undefined }}
    >
      <PortraitFigure portraitKey={portrait.portraitKey} height={portrait.height} alt="" />
    </div>
  )

// 收起時台詞由呼叫端留著，淡出的過程才不會變空
export const TalkLayer = ({
  open,
  portrait,
  children,
  dimmed = true,
  showcase,
  ...dialogue
}: Props) => {
  // 第幾次打開：每次打開卡片都從頂端開始，不沿用上一次捲到的位置
  const [opening, setOpening] = useState({ open, count: 0 })
  if (opening.open !== open) setOpening({ open, count: opening.count + (open ? 1 : 0) })
  return (
    <>
      <div className="contents" inert={open}>
        <BehindTalkContext value={open}>{children}</BehindTalkContext>
      </div>
      <div
        className={`pointer-events-none absolute inset-0 bg-secondary-900/42 transition-[opacity,visibility] duration-(--scrim) starting:opacity-0 ${open && dimmed ? "" : "invisible opacity-0"}`}
        style={{ "--scrim": `${TalkScrimMilliseconds}ms` } as CSSProperties}
      />
      <div
        className={`group/talk absolute inset-0 overflow-clip transition-[opacity,visibility] duration-(--fade) starting:opacity-0 ${open ? "" : "invisible opacity-0"}`}
        style={
          {
            "--fade": `${TalkFadeMilliseconds}ms`,
            "--move": `${TalkMoveMilliseconds}ms`,
          } as CSSProperties
        }
        data-closed={open ? undefined : ""}
        inert={!open}
      >
        {portrait && <SpeakerPortrait portrait={portrait} hidden={showcase !== undefined} />}
        {showcase}
        <DialogueBox {...dialogue} cardKey={opening.count} spreadOptions={showcase !== undefined} />
      </div>
    </>
  )
}
