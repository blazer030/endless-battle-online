import type { ReactNode } from "react"
import { experienceBar, intimacyRatio } from "../../game/companions"
import type { Pet } from "../../game/pets"
import { number, plainButton, sans, serif } from "../kit/classes"
import { PenIcon } from "../kit/icons"
import { PanelButton } from "../kit/PanelButton"
import { ProgressBar, type ProgressBarTone } from "../kit/ProgressBar"

type MeterProps = { name: string; ratio: number; value: string; tone?: ProgressBarTone }

// 一條量條：名稱、條、數字排成一行
export const Meter = ({ name, ratio, value, tone }: MeterProps) => (
  <div className="grid grid-cols-[58px_1fr_auto] items-center gap-[8px] text-[13px] leading-[20px] tabular-nums">
    <span className="text-secondary-200">{name}</span>
    <ProgressBar label={name} value={ratio} tone={tone} height={6} />
    <b className="min-w-[82px] text-right font-bold">{value}</b>
  </div>
)

export const ExperienceMeter = ({ pet }: { pet: Pet }) => {
  const { ratio, text } = experienceBar(pet)
  return <Meter name="經驗" ratio={ratio} value={text} />
}

export const IntimacyMeter = ({ pet }: { pet: Pet }) => (
  <Meter
    name="親密"
    ratio={intimacyRatio(pet.intimacy)}
    value={`${pet.intimacy} / 100`}
    tone="softRed"
  />
)

type HeadCardProps = {
  // 圖示框裡的東西
  picture: ReactNode
  name: string
  level?: number
  status?: ReactNode
  subtitle?: string
  tags?: ReactNode
  // 有給時名字旁邊有改名的筆
  onRename?: () => void
  // 疊在圖上浮起的字
  float?: ReactNode
  // 量條
  children?: ReactNode
}

// 面板最上面固定不捲的一塊：在看哪一隻、哪一位
export const HeadCard = ({
  picture,
  name,
  level,
  status,
  subtitle,
  tags,
  onRename,
  float,
  children,
}: HeadCardProps) => (
  <div
    className={`relative mx-[8px] mt-[8px] mb-[4px] flex-none rounded-[5px] bg-secondary-50/12 px-[10px] pt-[8px] pb-[9px] ${sans} shadow-[0_1px_0_var(--color-tertiary-300)]`}
  >
    <div className="flex gap-[10px]">
      <span className="relative block size-[64px] flex-none rounded-[5px] bg-secondary-100 [&>img]:absolute [&>img]:inset-[4px] [&>img]:size-[56px] [&>img]:object-contain">
        {picture}
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-center">
        <span className="flex items-center gap-[8px]">
          <b className={`min-w-0 truncate ${serif} text-[16px] leading-[1.5] font-bold`}>{name}</b>
          {level !== undefined && (
            <span className={`flex-none ${number} text-[13px] font-bold text-tertiary-300`}>
              {`Lv ${level}`}
            </span>
          )}
          {onRename && (
            <button
              type="button"
              className={`${plainButton} relative -my-[2px] grid size-[28px] flex-none place-items-center rounded-full bg-secondary-50/16 text-secondary-50 after:absolute after:-inset-[8px] active:bg-secondary-50/32`}
              aria-label="改名"
              onClick={onRename}
            >
              <PenIcon />
            </button>
          )}
          {status && <span className="ml-auto flex flex-none">{status}</span>}
        </span>
        {subtitle !== undefined && (
          <small className="text-[13px] leading-[18px] text-secondary-200">{subtitle}</small>
        )}
        {tags && <span className="my-[2px] flex flex-wrap gap-[4px]">{tags}</span>}
      </span>
    </div>
    {children && <div className="mt-[7px] grid gap-[3px]">{children}</div>}
    {float}
  </div>
)

type Action = { label: string; onAction: () => void }

// 面板底固定的一列：左邊收不回來的動作（紅），右邊平常的動作
export const ActionRow = ({ danger, action }: { danger: Action; action: Action }) => (
  <div className="grid h-[60px] flex-none grid-cols-[104px_1fr] items-center gap-[8px] border-0 border-t border-solid border-secondary-50/18 px-[10px]">
    <PanelButton kind="danger" size="large" onClick={danger.onAction}>
      {danger.label}
    </PanelButton>
    <PanelButton kind="primary" size="large" onClick={action.onAction}>
      {action.label}
    </PanelButton>
  </div>
)
