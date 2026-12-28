import { liberationRows, type AreaStar, type Liberation } from "../../game/world"
import { ContentImage } from "../ContentImage"
import { BottomPanel } from "../kit/BottomPanel"
import { serif } from "../kit/classes"
import { ActionBar } from "../kit/Panel"
import { PictureFrame } from "../kit/PictureFrame"
import { ProgressBar } from "../kit/ProgressBar"
import { SectionHeading } from "../kit/SectionHeading"
import { BackLayer } from "../stage/BackLayer"
import { StarEffects } from "./MapStars"

type Props = {
  open: boolean
  height: number
  liberation: Liberation
  // 要解放的那顆星
  level: AreaStar | undefined
  onLiberate: () => void
  onClose: () => void
}

// 解放下一顆星要做的事
export const LiberationPanel = ({
  open,
  height,
  liberation,
  level,
  onLiberate,
  onClose,
}: Props) => (
  <BottomPanel
    label="解放任務"
    open={open}
    height={height}
    heading={{ title: `解放 ${liberation.stars} 星`, onClose }}
  >
    <BackLayer onBack={onClose} />
    <div className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto px-[14px]">
      {level !== undefined && <StarEffects level={level} />}
      <SectionHeading title="目標" />
      <ul className="m-0 list-none p-0" aria-label="目標">
        {liberationRows(liberation).map((row) => (
          <li key={`${row.picture.kind}-${row.picture.id}`} data-met={row.met}>
            <span className="flex h-[64px] items-center gap-[10px]">
              <PictureFrame size="medium">
                <ContentImage
                  category={row.picture.kind === "monster" ? "monsters" : "items"}
                  assetKey={row.picture.id}
                  alt=""
                />
              </PictureFrame>
              <span className="flex min-w-0 flex-1 flex-col">
                <b className={`${serif} text-[15px] leading-[1.5] font-bold`}>{row.text}</b>
                {row.note !== null && (
                  <small className="text-[13px] leading-[1.4] text-secondary-200">{row.note}</small>
                )}
              </span>
              <b
                className={`flex-none text-[14px] font-bold tabular-nums ${row.met ? "text-success-200" : "text-error-300"}`}
              >
                {row.amount}
              </b>
            </span>
            <ProgressBar value={row.ratio} tone={row.met ? "gold" : "blue"} height={5} />
          </li>
        ))}
      </ul>
    </div>
    <ActionBar label="解放" disabled={!liberation.ready} onAction={onLiberate} />
  </BottomPanel>
)
