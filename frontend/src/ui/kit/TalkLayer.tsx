import { useState, type CSSProperties, type ReactNode } from "react"
import {
  TalkFadeMilliseconds,
  TalkMoveMilliseconds,
  TalkScrimMilliseconds,
} from "../../motion/timings"
import { DialogueBox, type DialogueBoxProps } from "./DialogueBox"
import "./kit.css"

type Props = DialogueBoxProps & {
  open: boolean
  // 說話的人的立繪；left 是離舞台左緣多遠，每張圖不同
  portrait?: { source: string; left: number }
  // 後面的畫面：前層出現時壓暗、按不到
  children: ReactNode
  // 沒有要壓暗的東西時（例如頁面入口的選單）給 false
  dimmed?: boolean
}

// 收起時台詞由呼叫端留著，淡出的過程才不會變空
export const TalkLayer = ({ open, portrait, children, dimmed = true, ...dialogue }: Props) => {
  // 第幾次打開：每次打開卡片都從頂端開始，不沿用上一次捲到的位置
  const [opening, setOpening] = useState({ open, count: 0 })
  if (opening.open !== open) setOpening({ open, count: opening.count + (open ? 1 : 0) })
  return (
    <>
      <div className="contents" inert={open}>
        {children}
      </div>
      <div
        className={`pointer-events-none absolute inset-0 bg-secondary-900/60 transition-[opacity,visibility] duration-(--scrim) starting:opacity-0 ${open && dimmed ? "" : "invisible opacity-0"}`}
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
        {portrait && (
          <img
            className="kit-portrait absolute top-[calc(100%-420px)] h-[560px] max-w-none transition-[translate] duration-(--move) ease-out group-data-closed/talk:-translate-x-[28px] motion-reduce:translate-x-0! motion-reduce:transition-none starting:-translate-x-[28px]"
            style={{ left: portrait.left }}
            src={portrait.source}
            alt=""
          />
        )}
        <DialogueBox {...dialogue} cardKey={opening.count} />
      </div>
    </>
  )
}
