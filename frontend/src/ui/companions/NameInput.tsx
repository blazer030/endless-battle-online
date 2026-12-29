import { useRef } from "react"
import { fitName, nameLength } from "../../game/names"
import { sans } from "../kit/classes"

type Props = {
  value: string
  maxLength: number
  onChange: (value: string) => void
}

// 改名的資料卡：輸入框與字數 n / 上限（去頭尾空白、以字碼計，與伺服器一致）
// 超過上限時新輸入打不進去；注音、拼音選字中不截，選完才截。不用輸入框的 maxLength，它以 UTF-16 計，emoji 會算兩個字
export const NameInput = ({ value, maxLength, onChange }: Props) => {
  // 選字開始前的名字；選完時拿它比對這次新插入了什麼
  const beforeComposing = useRef<string | null>(null)
  return (
    <span className="grid gap-[4px]">
      <input
        className={`box-border h-[40px] w-full rounded-[6px] border border-solid border-secondary-300 bg-secondary-50 px-[10px] ${sans} text-[16px] leading-none font-bold text-secondary-900 focus:outline-2 focus:outline-offset-1 focus:outline-primary-400`}
        type="text"
        aria-label="名字"
        value={value}
        autoFocus
        onChange={(event) => {
          const next = event.target.value
          onChange(beforeComposing.current === null ? fitName(value, next, maxLength) : next)
        }}
        onCompositionStart={() => {
          beforeComposing.current = value
        }}
        onCompositionEnd={(event) => {
          const previous = beforeComposing.current ?? value
          beforeComposing.current = null
          onChange(fitName(previous, event.currentTarget.value, maxLength))
        }}
      />
      <small className={`text-right ${sans} text-[12px] text-secondary-200 tabular-nums`}>
        {`${nameLength(value)} / ${maxLength}`}
      </small>
    </span>
  )
}
