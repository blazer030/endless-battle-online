import type { ReactNode } from "react"
import { number, plainButton, sans, serif } from "./classes"
import { PenIcon } from "./icons"
import { PanelButton } from "./PanelButton"

type HeadCardProps = {
  // 圖示框裡的東西
  picture: ReactNode
  name: string
  // 名字太長時換行，不截掉
  wraps?: boolean
  level?: number
  status?: ReactNode
  subtitle?: string
  // 副標那一行最右邊的字
  aside?: string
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
  wraps = false,
  level,
  status,
  subtitle,
  aside,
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
          <b
            className={`min-w-0 ${wraps ? "wrap-anywhere" : "truncate"} ${serif} text-[16px] leading-[1.5] font-bold`}
          >
            {name}
          </b>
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
          {status && <span className="ml-auto flex flex-none gap-[4px]">{status}</span>}
        </span>
        {subtitle !== undefined && (
          <span className="flex items-baseline gap-[8px] text-[13px] leading-[18px] text-secondary-200">
            <small className="min-w-0 flex-1 text-[length:inherit]">{subtitle}</small>
            {aside !== undefined && <span className="flex-none tabular-nums">{aside}</span>}
          </span>
        )}
        {tags && <span className="my-[2px] flex flex-wrap gap-[4px]">{tags}</span>}
      </span>
    </div>
    {children && <div className="mt-[7px] grid gap-[3px]">{children}</div>}
    {float}
  </div>
)

type Action = { label: string; disabled?: boolean; onAction: () => void }

// 面板底固定的一列：左邊收不回來的動作（紅），右邊平常的動作
export const ActionRow = ({ danger, action }: { danger: Action; action: Action }) => (
  <div className="grid h-[60px] flex-none grid-cols-[104px_1fr] items-center gap-[8px] border-0 border-t border-solid border-secondary-50/18 px-[10px]">
    <PanelButton kind="danger" size="large" disabled={danger.disabled} onClick={danger.onAction}>
      {danger.label}
    </PanelButton>
    <PanelButton kind="primary" size="large" disabled={action.disabled} onClick={action.onAction}>
      {action.label}
    </PanelButton>
  </div>
)
