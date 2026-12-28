import type { ProficiencyGauge } from "../../game/proficiency"
import { headAlignedLeft } from "../../render/portraitPoints"
import { ContentImage } from "../ContentImage"
import { ChevronIcon } from "./ChevronIcon"
import { plainButton, sans, serif } from "./classes"
import { ProgressBar } from "./ProgressBar"
import { RequirementTag } from "./RequirementTag"
import { StatusTag, type StatusTagKind } from "./StatusTag"

type Requirement = { readonly name: string; readonly value: string; readonly unmet: boolean }

// 名稱下面那一行：熟練度與進度條，或只有一行字
type SecondLine =
  | { proficiency: ProficiencyGauge; caption?: undefined }
  | { proficiency?: undefined; caption: string }

type Props = SecondLine & {
  name: string
  sceneKey: string
  // 沒有立繪是 null，寫「立繪待補」
  portraitKey: string | null
  // 接在名稱後面
  tags?: readonly { readonly text: string; readonly kind?: StatusTagKind }[]
  requirements?: readonly Requirement[]
  height?: number
  // 大頭與場景變暗，字不變
  dimmed?: boolean
  selected?: boolean
  // 右端的箭頭：按下去還有一層
  chevron?: boolean
  // 不能按：不是按鈕，也沒有箭頭
  inert?: boolean
  onSelect: () => void
}

// 大頭：整張立繪畫成 300 見方，頭中心對在 88 寬那一塊的正中間
const BustSize = 300
const BustCenter = 44

const darkened = "brightness-45 saturate-60"

export const JobRow = ({
  name,
  sceneKey,
  portraitKey,
  proficiency,
  caption,
  tags = [],
  requirements = [],
  height = 84,
  dimmed = false,
  selected = false,
  chevron = false,
  inert = false,
  onSelect,
}: Props) => {
  const label = [
    name,
    ...tags.map(({ text }) => text),
    ...requirements.map(
      (entry) => `${entry.name} ${entry.value}${entry.unmet ? "（未達到）" : ""}`,
    ),
  ].join(" ")
  const dimmedMark = dimmed ? "" : undefined
  const look = `group relative flex w-full flex-none items-center overflow-hidden rounded-[6px] bg-secondary-900 pr-[10px] pl-[88px] text-left text-secondary-50 ${sans}`
  const content = (
    <>
      <span
        className={`absolute inset-0 opacity-55 ${inert ? "" : "transition-opacity duration-100 group-hover:opacity-75 group-active:opacity-85"} ${dimmed ? darkened : ""}`}
        data-dimmed={dimmedMark}
      >
        <ContentImage
          className="absolute inset-0 size-full object-cover"
          category="job-scenes"
          assetKey={sceneKey}
          alt=""
        />
        <span className="absolute inset-0 bg-linear-to-r from-transparent from-[60px] to-black/72 to-[130px]" />
      </span>
      <span
        className={`absolute inset-y-0 left-0 w-[88px] overflow-hidden ${dimmed ? darkened : ""}`}
        data-dimmed={dimmedMark}
      >
        {portraitKey === null ? (
          <span className="flex size-full items-center justify-center text-[12px] text-secondary-200">
            立繪待補
          </span>
        ) : (
          <ContentImage
            className="absolute top-[2px] max-w-none"
            style={{
              width: BustSize,
              height: BustSize,
              left: headAlignedLeft(portraitKey, BustSize, BustCenter),
            }}
            category="portraits"
            assetKey={portraitKey}
            alt=""
          />
        )}
      </span>
      <span className="relative flex min-w-0 flex-1 flex-col gap-[3px]">
        <span className="flex items-center gap-[8px]">
          <b className={`${serif} text-[16px] leading-[1.5] font-bold`}>{name}</b>
          {tags.map(({ text, kind }) => (
            <StatusTag key={text} kind={kind}>
              {text}
            </StatusTag>
          ))}
        </span>
        {proficiency ? (
          <span className="flex items-center gap-[6px] text-[12px] leading-[16px] text-secondary-200">
            熟練度
            <b className="min-w-[44px] font-bold text-tertiary-300 tabular-nums">
              {proficiency.level}
            </b>
            <span className="flex-1">
              <ProgressBar label={`${name}熟練度`} value={proficiency.ratio} />
            </span>
          </span>
        ) : (
          <span className="text-[13px] leading-[18px] text-secondary-200">{caption}</span>
        )}
        {requirements.length > 0 && (
          <span className="flex flex-wrap gap-[4px]">
            {requirements.map((entry) => (
              <RequirementTag key={entry.name} {...entry} />
            ))}
          </span>
        )}
      </span>
      {chevron && !inert && <ChevronIcon size={16} className="relative text-secondary-200" />}
      {selected && (
        <span className="absolute inset-0 rounded-[6px] shadow-[inset_0_0_0_1.5px_var(--color-tertiary-300)]" />
      )}
    </>
  )
  if (inert)
    return (
      <div className={look} style={{ height }}>
        {content}
      </div>
    )
  return (
    <button
      type="button"
      className={`${plainButton} ${look} transition-transform duration-100 active:scale-[.985]`}
      style={{ height }}
      aria-label={label}
      aria-pressed={selected || undefined}
      onClick={onSelect}
    >
      {content}
    </button>
  )
}
