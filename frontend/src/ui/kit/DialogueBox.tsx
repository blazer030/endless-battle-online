import { useState, type CSSProperties, type MouseEvent, type ReactNode } from "react"
import {
  DialogueMarkerMilliseconds,
  DialogueShakeMilliseconds,
  ResultHopMilliseconds,
  TalkMoveMilliseconds,
} from "../../motion/timings"
import { Button } from "./Button"
import { plainButton, sans, serif, type ButtonKind } from "./classes"
import "./kit.css"

type ResultKind = "success" | "failure" | "warning"

type Option = {
  label: string
  // 沒給就是次要
  kind?: ButtonKind
  amount?: number
  disabled?: boolean
  // 跟相鄰的另一個有標的排成一列，各佔一半
  sharesRow?: boolean
  // 什麼都不做就退回去的那一個（取消、好了、回市集），裝置的返回鍵等於選它
  isWayBack?: boolean
  onSelect: () => void
}

type Speech = {
  // 說話的人；沒有人說的話不給，就沒有名牌
  name?: string
  // 最多兩行
  line: string
  // 對話框上方的資料卡；選項跟它同寬，放在它與對話框之間
  card?: ReactNode
  // 沒有資料卡時選項也跟資料卡一樣寬
  wideOptions?: boolean
  // 內容多的資料卡：寬 236，可以高一點
  wideCard?: boolean
  // 卡片自己排內距、自己捲，上面才能固定；寬高照舊
  cardScrollsInside?: boolean
  // 整份報告：寬 252，再高一點；卡片自己排內距、自己捲，上面才能固定
  reportCard?: boolean
}

// 做完一件事的結果。serial 是第幾次的結果：換了才算新的一次，連續失敗每次都晃
// note 是結果後面的附註，例如「第 2 次」；hops 是再做一次的結果，圖示彈一下
type Result = { kind: ResultKind; text: string; serial: number; note?: string; hops?: boolean }

// 確認的是什麼，例如房間與它的效果
type Subject = { name: string; note: string }

// 台詞上面那一行：結果或主題，只能有一個
type Heading = { result?: Result; subject?: undefined } | { result?: undefined; subject: Subject }

// 有選項或輸入區時只能在裡面操作，都沒有時點哪裡都往下
export type DialogueBoxProps = Speech &
  Heading &
  (
    | { options: readonly Option[]; input?: undefined; onAdvance?: undefined }
    // 輸入區：放在選項的位置、跟對話框同寬
    | { options?: undefined; input: ReactNode; onAdvance?: undefined }
    | { options?: undefined; input?: undefined; onAdvance: () => void }
  )

const resultColors: Record<ResultKind, string> = {
  success: "text-success-600",
  failure: "text-error-500",
  warning: "text-tertiary-700",
}

const ResultIcon = ({ kind }: { kind: ResultKind }) => (
  <svg className="flex-none" width="20" height="20" viewBox="0 0 20 20" aria-hidden>
    <circle className="fill-current" cx="10" cy="10" r="10" />
    <path
      className="fill-none stroke-secondary-50 [stroke-linecap:round] [stroke-linejoin:round]"
      strokeWidth="2.2"
      d={kind === "success" ? "M5.8 10.4l2.9 2.9 5.6-6.2" : "M10 5v6M10 14.6v.1"}
    />
  </svg>
)

const OptionButton = ({ label, kind = "secondary", amount, disabled, onSelect }: Option) => (
  <Button kind={kind} amount={amount} disabled={disabled} onClick={onSelect}>
    {label}
  </Button>
)

// 相鄰兩個有標並排的一列，其他一個一列
const rowsOf = (options: readonly Option[]) =>
  options.reduce<Option[][]>((rows, option) => {
    const last = rows.at(-1)
    if (option.sharesRow && last?.length === 1 && last[0].sharesRow) last.push(option)
    else rows.push([option])
    return rows
  }, [])

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

// 每換一次失敗就在兩個標記之間換，兩個標記的動畫名稱不同，瀏覽器才會重播；
// 不用換 key 重建，鍵盤焦點才不會掉
const useShake = (result: Result | undefined) => {
  const failure = result?.kind === "failure" ? result.serial : null
  const [shake, setShake] = useState({ failure, again: false })
  if (shake.failure !== failure) setShake({ failure, again: !shake.again })
  if (failure === null || prefersReducedMotion()) return undefined
  return shake.again ? "again" : "once"
}

// 資料卡：這一欄的高是舞台高 − 158，所以最高是舞台高 − 334、寬的 − 312、報告 − 236
const scrolling = "[scrollbar-width:none] overflow-y-auto px-[12px] py-[10px]"
const cardLooks = {
  regular: { column: "w-[208px]", card: "max-h-[calc(100%-176px)]" },
  wide: { column: "w-[236px]", card: "max-h-[calc(100%-154px)]" },
  report: {
    column: "w-[252px]",
    card: "max-h-[calc(100%-78px)]",
  },
}

// 按輸入區以外的地方不搶走輸入框的 focus，手機的鍵盤才不會收掉
const keepFocus = (event: MouseEvent) => {
  if (!(event.target as Element).closest("[data-input-area]")) event.preventDefault()
}

// 前層收起時各部分往外退的位移；整層由 TalkLayer 的 data-closed 控制
const moving = "transition-[translate] duration-(--move) ease-out motion-reduce:transition-none"

export const DialogueBox = ({
  name,
  line,
  result,
  subject,
  card,
  wideOptions = false,
  wideCard = false,
  cardScrollsInside = false,
  reportCard = false,
  options,
  input,
  onAdvance,
  cardKey,
  spreadOptions = false,
}: DialogueBoxProps & {
  // 換了就重建資料卡，捲動位置才會回到頂端
  cardKey?: number
  // 選項橫著排滿一列，中間讓給別的東西
  spreadOptions?: boolean
}) => {
  const shake = useShake(result)
  const hasCard = card !== undefined
  const look = cardLooks[reportCard ? "report" : wideCard ? "wide" : "regular"]
  const cardColumn = `bottom-[158px] gap-[10px] ${look.column}`
  const optionsPlace = spreadOptions
    ? "bottom-[164px] left-[16px] grid auto-cols-fr grid-flow-col gap-[12px]"
    : `top-0 flex flex-col justify-end ${hasCard || wideOptions ? cardColumn : "bottom-[164px] w-[150px] gap-[12px]"}`
  return (
    <div
      className={`absolute inset-0 ${onAdvance ? "cursor-pointer" : ""}`}
      style={
        {
          "--move": `${TalkMoveMilliseconds}ms`,
          "--shake": `${DialogueShakeMilliseconds}ms`,
          "--marker": `${DialogueMarkerMilliseconds}ms`,
          "--hop": `${ResultHopMilliseconds}ms`,
        } as CSSProperties
      }
      onClick={onAdvance}
      onMouseDown={input === undefined ? undefined : keepFocus}
    >
      {/* 沒有選項時只是看不見，不拿掉：下次出現才有位移的起點 */}
      <div
        className={`absolute right-[16px] ${optionsPlace} ${moving} motion-safe:group-data-closed/talk:translate-x-[16px] motion-safe:starting:translate-x-[16px] ${options || hasCard ? "" : "invisible"}`}
      >
        {hasCard && (
          <div
            key={cardKey}
            className={`${look.card} ${reportCard || cardScrollsInside ? "flex flex-col overflow-hidden" : scrolling} rounded-[10px] bg-black/86 ${sans} text-secondary-50`}
            data-testid="talk-card"
            data-wide={wideCard ? "" : undefined}
          >
            {card}
          </div>
        )}
        {options &&
          rowsOf(options).map((row) =>
            row.length === 1 ? (
              <OptionButton key={row[0].label} {...row[0]} />
            ) : (
              <div key={row[0].label} className="grid grid-cols-2 gap-[10px]" data-option-pair>
                {row.map((option) => (
                  <OptionButton key={option.label} {...option} />
                ))}
              </div>
            ),
          )}
      </div>
      {input !== undefined && (
        <div
          className={`absolute inset-x-[16px] bottom-[174px] grid gap-[10px] rounded-[10px] bg-black/86 p-[12px] ${sans} text-secondary-50 ${moving} motion-safe:group-data-closed/talk:translate-x-[16px] motion-safe:starting:translate-x-[16px]`}
          data-input-area
        >
          {input}
        </div>
      )}
      <div
        className={`absolute inset-x-[8px] bottom-[8px] ${moving} motion-safe:group-data-closed/talk:translate-y-[18px] motion-safe:starting:translate-y-[18px]`}
      >
        <div
          className={`kit-dialogue kit-grain relative h-[134px] rounded-[18px] px-[24px] ${name === undefined ? "pt-[28px]" : "pt-[24px]"} ${sans} text-secondary-900 [--face:var(--color-tertiary-50)] [--grain-width:230px]`}
          data-shaking={shake}
        >
          {name !== undefined && (
            <span
              className={`kit-cut absolute top-[-17px] left-[18px] isolate px-[20px] ${serif} text-[14px] leading-[30px] font-bold tracking-[.06em] [--cut:6px] [--edge:var(--color-tertiary-900)] [--face:var(--color-tertiary-300)]`}
              data-name-plate
            >
              {name}
            </span>
          )}
          <div role={result?.kind === "failure" ? "alert" : "status"}>
            {result && (
              <div
                className={`mb-[3px] flex items-center gap-[7px] ${serif} text-[17px] leading-[1.4] font-bold whitespace-nowrap ${resultColors[result.kind]}`}
                data-result={result.kind}
              >
                {/* 換 key 重建，每次結果都從頭彈 */}
                <span key={result.serial} className={`flex ${result.hops ? "kit-hop" : ""}`}>
                  <ResultIcon kind={result.kind} />
                </span>
                <span>{result.text}</span>
                {result.note !== undefined && (
                  <span
                    className={`ml-auto ${sans} text-[13px] leading-[1.4] font-medium text-secondary-700`}
                  >
                    {result.note}
                  </span>
                )}
              </div>
            )}
            {subject && (
              <div className="mb-[3px] flex items-center gap-[10px]">
                <span className={`flex-none ${serif} text-[16px] leading-[1.4] font-bold`}>
                  {subject.name}
                </span>
                <span className="text-[15px] leading-[1.5] font-medium text-success-600">
                  {subject.note}
                </span>
              </div>
            )}
            <p className="m-0 text-[15px] leading-[1.65] whitespace-pre-line">{line}</p>
          </div>
          {onAdvance && (
            // 按下去由外層處理；做成按鈕是讓鍵盤也能往下
            <button
              type="button"
              className={`${plainButton} kit-marker absolute right-[26px] bottom-[20px] block bg-transparent text-secondary-600`}
              aria-label="繼續"
            >
              <svg
                className="block fill-current"
                width="14"
                height="10"
                viewBox="0 0 14 10"
                aria-hidden
              >
                <path d="M1.5 1h11a.8.8 0 0 1 .6 1.3l-5.4 6.3a1 1 0 0 1-1.4 0L.9 2.3A.8.8 0 0 1 1.5 1z" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
