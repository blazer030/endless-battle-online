import type { CSSProperties, ReactNode } from "react"
import { PanelAppearMilliseconds, TalkScrimMilliseconds } from "../../motion/timings"
import { PutAway } from "../stage/PutAway"
import { useBehindTalk } from "./behindTalk"
import { flatFaces, plainButton, sans, serif } from "./classes"
import "./kit.css"

type Action = {
  label: string
  // 左邊那一行：成功率、可以做幾次
  text?: string
  // 不能做的原因；有給就換掉 text、停用按鈕
  reason?: string
  // 原因不是玩家缺了什麼時用一般字色，例如「目前的職業」
  reasonTone?: "error" | "plain"
  // 停用但不寫原因，例如還沒改過
  disabled?: boolean
  onAction: () => void
}

type Props = {
  title?: string
  // 標題後面的小字，例如「2 / 3」
  titleNote?: string
  // 標題列右端的內容，跟標題同一行；沒有標題就不顯示
  aside?: ReactNode
  // 沒有標題列時給輔助技術的名稱
  label?: string
  // 固定撐到舞台底（清單頁），不隨內容縮短
  tall?: boolean
  // 換了就捲回最上面，例如換分頁
  scrollKey?: string
  // 標題列下面固定不捲的部分，例如分頁
  header?: ReactNode
  action?: Action
  // 貼在面板底、不跟著捲的一列；內容自己寫時用這個，不用 action
  footer?: ReactNode
  // 捲動時上緣淡出（沒有 tall 時用；tall 是下緣淡出）
  fadeTop?: boolean
  // 底下還有會動的畫面時底色深一點，字才看得清楚
  deep?: boolean
  // 收起時淡出但留在畫面上，下次打開才有起點可以動
  open?: boolean
  children: ReactNode
}

export const ActionBar = ({
  label,
  text,
  reason,
  reasonTone = "error",
  disabled = false,
  onAction,
}: Action) => {
  const blocked = disabled || reason !== undefined
  const isError = reason !== undefined && reasonTone === "error"
  return (
    <div className="flex h-[54px] flex-none items-center gap-[8px] border-0 border-t border-solid border-secondary-50/18 px-[10px]">
      <span
        className={`min-w-0 flex-1 text-[14px] leading-[1.4] ${isError ? "text-error-300" : ""}`}
        data-error={isError ? "" : undefined}
      >
        {reason ?? text}
      </span>
      <button
        type="button"
        className={`${plainButton} h-[44px] min-w-[168px] flex-none rounded-[6px] px-[12px] ${serif} text-[16px] leading-none font-bold tracking-[.06em] transition-colors duration-100 ${flatFaces[blocked ? "disabled" : "primary"]}`}
        disabled={blocked}
        onClick={onAction}
      >
        {label}
      </button>
    </div>
  )
}

type FrameProps = Pick<Props, "tall" | "deep" | "open" | "children"> & { label?: string }

// 黑色半透明的外框，出現與收起時淡入淡出
export const PanelFrame = ({
  label,
  tall = false,
  deep = false,
  open = true,
  children,
}: FrameProps) => (
  <section
    className={`kit-panel absolute inset-x-[8px] ${tall ? "top-[56px] bottom-[8px]" : "top-[60px] max-h-[calc(100%-68px)]"} flex flex-col rounded-[10px] ${deep ? "bg-black/84" : "bg-black/70"} text-secondary-50 starting:opacity-0 motion-safe:starting:translate-y-[12px] ${open ? "" : "invisible opacity-0 motion-safe:translate-y-[12px]"}`}
    style={
      {
        "--appear": `${PanelAppearMilliseconds}ms`,
        "--focus": `${TalkScrimMilliseconds}ms`,
      } as CSSProperties
    }
    {...useBehindTalk()}
    aria-label={label}
    inert={!open}
  >
    <PutAway when={!open}>{children}</PutAway>
  </section>
)

type TitleProps = { title: string; note?: string; aside?: ReactNode }

const PanelTitle = ({ title, note, aside }: TitleProps) => (
  <div className="flex h-[52px] flex-none items-center justify-between px-[14px]">
    <h2 className={`m-0 ${serif} text-[18px] leading-[1.4] font-bold`}>
      {title}
      {note !== undefined && (
        <>
          {" "}
          <small
            className={`ml-[6px] ${sans} text-[13px] leading-none text-secondary-200 tabular-nums`}
          >
            {note}
          </small>
        </>
      )}
    </h2>
    {aside !== undefined && <span className={`${sans} text-[13px]`}>{aside}</span>}
  </div>
)

export const Panel = ({
  title,
  titleNote,
  aside,
  label,
  tall = false,
  scrollKey,
  header,
  action,
  footer,
  fadeTop = false,
  deep = false,
  open = true,
  children,
}: Props) => (
  <PanelFrame label={title ?? label} tall={tall} deep={deep} open={open}>
    {title !== undefined && <PanelTitle title={title} note={titleNote} aside={aside} />}
    {header}
    <div
      key={scrollKey}
      className={`min-h-0 flex-auto [scrollbar-width:none] overflow-y-auto ${tall ? "[mask:linear-gradient(0deg,transparent_0,var(--color-black)_14px)] px-[8px] pt-[2px] pb-[16px]" : ""} ${fadeTop ? "[mask:linear-gradient(180deg,transparent_0,var(--color-black)_10px)]" : ""}`}
      data-testid="panel-body"
    >
      {children}
    </div>
    {action !== undefined && <ActionBar {...action} />}
    {footer}
  </PanelFrame>
)
