import type { CSSProperties } from "react"
import { canSend, fieldsOf, type TitleField, type TitleState } from "../../game/titleScreen"
import {
  DialogueShakeMilliseconds,
  TitleFadeMilliseconds,
  TitlePanelGrowMilliseconds,
} from "../../motion/timings"
import { isConfirmKey } from "../confirmKey"
import { flatFaces, plainButton, sans, serif } from "../kit/classes"
import "../kit/kit.css"
import "./TitlePanel.css"

type Props = {
  state: TitleState
  onType: (field: TitleField, text: string) => void
  onSend: () => void
  onSwitchSide: () => void
}

// 登入與註冊共用的毛玻璃面板：註冊多一欄確認密碼
export const TitlePanel = ({ state, onType, onSend, onSwitchSide }: Props) => {
  const { username, password } = fieldsOf(state)
  const isRegistering = state.side === "register"
  const isOpen = state.place === "form"
  const isSendable = canSend(state)

  const field = (name: TitleField, label: string, value: string, autoComplete: string) => (
    <label className="title-field">
      <span>{label}</span>
      <input
        type={name === "username" ? "text" : "password"}
        value={value}
        maxLength={name === "username" ? 32 : undefined}
        autoComplete={autoComplete}
        autoCapitalize="none"
        spellCheck={false}
        onChange={(event) => onType(name, event.target.value)}
        onKeyDown={(event) => {
          if (isConfirmKey(event)) onSend()
        }}
      />
    </label>
  )

  return (
    <section
      className={`title-panel ${sans}`}
      style={
        {
          "--fade": `${TitleFadeMilliseconds}ms`,
          "--grow": `${TitlePanelGrowMilliseconds}ms`,
          "--shake": `${DialogueShakeMilliseconds}ms`,
        } as CSSProperties
      }
      aria-label={isRegistering ? "註冊" : "登入"}
      inert={!isOpen}
      data-hidden={isOpen ? undefined : ""}
    >
      <div className="px-[14px] pt-[36px]">
        {field("username", "帳號", username, "username")}
        {field("password", "密碼", password, isRegistering ? "new-password" : "current-password")}
        <div className="title-confirmation" inert={!isRegistering}>
          <div>
            {field(
              "confirmation",
              "確認密碼",
              state.registration.confirmation,
              isRegistering ? "new-password" : "off",
            )}
          </div>
        </div>
      </div>
      <p
        className="title-error"
        role="alert"
        data-shaking={state.error === null ? undefined : state.error.serial % 2 ? "once" : "again"}
      >
        {state.error?.text}
      </p>
      <div className="px-[14px]">
        <button
          type="button"
          className={`${plainButton} h-[48px] w-full rounded-[6px] ${serif} text-[16px] leading-none font-bold tracking-[.06em] transition-colors duration-100 ${isSendable ? flatFaces.primary : "bg-grey-200 text-grey-400"}`}
          disabled={!isSendable}
          onClick={onSend}
        >
          {isRegistering ? "註冊" : "登入"}
        </button>
      </div>
      <div className="mb-[2px] flex h-[44px] items-center justify-center text-[14px] leading-none">
        {!isRegistering && <span className="text-grey-600">還沒有帳號嗎？</span>}
        <button
          type="button"
          className={`${plainButton} h-[44px] bg-transparent ${isRegistering ? "px-[12px]" : "pr-[12px] pl-[4px]"} ${sans} text-[14px] leading-none font-bold text-primary-700 transition-colors duration-100 hover:text-primary-600 active:text-primary-900`}
          onClick={onSwitchSide}
        >
          {isRegistering ? "返回登入" : "我要註冊"}
        </button>
      </div>
    </section>
  )
}
