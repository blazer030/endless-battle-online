import { useContext, useState, type CSSProperties, type ReactNode } from "react"
import {
  TalkFadeMilliseconds,
  TalkMoveMilliseconds,
  TalkScrimMilliseconds,
} from "../../motion/timings"
import { PortraitFigure } from "../PortraitFigure"
import { useBackStep } from "../stage/backStep"
import { BehindTalkContext } from "./behindTalk"
import { DialogueBox, type DialogueBoxProps } from "./DialogueBox"
import "./kit.css"

// left 是離舞台左緣多遠，每張圖不同
type Portrait =
  // height 是圖高、aboveBottom 是上緣離舞台底多遠
  | { source: string; left: number; height?: number; aboveBottom?: number }
  // 職業立繪：height 是人物從頭頂到腳底的高，缺圖時是佔位圖
  | { portraitKey: string; height: number; left: number; aboveBottom?: number }

type Props = DialogueBoxProps & {
  open: boolean
  // 說話的人的立繪
  portrait?: Portrait
  // 後面的畫面：前層出現時壓暗、按不到，裡面的面板失焦；頁面的背景圖另外用 SceneBackground
  children: ReactNode
  // 沒有要壓暗的東西時（例如頁面入口的選單）給 false
  dimmed?: boolean
  // 頁面入口的選單：上面的返回鍵按得到，裝置的返回鍵也歸它
  isMenu?: boolean
  // 放大站在舞台中間的東西：說話的人先不顯示，選項橫著排在下面
  showcase?: ReactNode
}

const DefaultPictureHeight = 560
const DefaultAboveBottom = 420

const portraitLook =
  "kit-portrait absolute transition-[translate] duration-(--move) ease-out group-data-closed/talk:-translate-x-[28px] motion-reduce:translate-x-0! motion-reduce:transition-none starting:-translate-x-[28px]"

const placeOf = (left: number, aboveBottom: number, hidden: boolean): CSSProperties => ({
  left,
  top: `calc(100% - ${aboveBottom}px)`,
  visibility: hidden ? "hidden" : undefined,
})

const SpeakerPortrait = ({ portrait, hidden }: { portrait: Portrait; hidden: boolean }) => {
  const { left, aboveBottom = DefaultAboveBottom } = portrait
  if ("source" in portrait) {
    const { source, height = DefaultPictureHeight } = portrait
    return (
      <img
        className={`${portraitLook} max-w-none`}
        style={{ ...placeOf(left, aboveBottom, hidden), height }}
        src={source}
        alt=""
      />
    )
  }
  return (
    <div className={portraitLook} style={placeOf(left, aboveBottom, hidden)}>
      <PortraitFigure portraitKey={portrait.portraitKey} height={portrait.height} alt="" />
    </div>
  )
}

// 收起時台詞由呼叫端留著，淡出的過程才不會變空
export const TalkLayer = ({
  open,
  portrait,
  children,
  dimmed = true,
  isMenu = false,
  showcase,
  ...dialogue
}: Props) => {
  // 第幾次打開：每次打開卡片都從頂端開始，不沿用上一次捲到的位置
  const [opening, setOpening] = useState({ open, count: 0 })
  // 整頁又被外面的前層蓋住時，裡面的面板一樣要失焦
  const isBehindOuterTalk = useContext(BehindTalkContext)
  if (opening.open !== open) setOpening({ open, count: opening.count + (open ? 1 : 0) })
  const wayBack =
    dialogue.onAdvance ?? dialogue.options?.find(({ isWayBack }) => isWayBack)?.onSelect
  useBackStep(open && !isMenu ? (wayBack ?? "blocked") : null)
  return (
    <>
      <div className="contents" inert={open}>
        <BehindTalkContext value={open || isBehindOuterTalk}>{children}</BehindTalkContext>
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
