import { useId, type CSSProperties, type ReactNode } from "react"
import purse from "../../assets/town/purse.webp"
import { formatNumber } from "../../game/format"
import { PlaceholderPulseMilliseconds } from "../../motion/timings"
import { number, plainButton, sans, serif } from "./classes"
import { PictureFrame } from "./PictureFrame"
import "./kit.css"

type Tone = "plain" | "good" | "bad"

// 一種花費：小圖、需要幾個、朗讀用的名稱；short 是不夠，列照樣能按
type CostEntry = { picture: ReactNode; quantity: number; name: string; short?: boolean }

type Props = {
  // 圖示框裡的東西，可以在道具圖上再疊別的（例如裝備的孔）；沒給就沒有圖示框
  picture?: ReactNode
  // 圖自己有框（技能圖示）時給 false
  framed?: boolean
  name: string
  // 名稱旁邊的狀態標籤
  status?: ReactNode
  // 名稱那一行最右邊的等級
  level?: number
  // 名稱下面的一行字，太長就截掉；more 接在後面、一定看得到
  detail?: { text: string; more?: string | null }
  // 右側的字
  side?: ReactNode
  sideTone?: Tone
  // 右側改放價格；short 是金錢不夠，列照樣能按
  price?: { amount: number; short?: boolean }
  // 右側改放一到五種花費；underName 排到名稱下一行
  cost?: { entries: readonly CostEntry[]; underName?: boolean }
  // 名稱下面一排能力標籤
  tags?: ReactNode
  // 再下面一排條件標籤，前面可以有字（材料、需要）
  requirements?: ReactNode
  // 最下面的內容，例如材料的取得方式
  children?: ReactNode
  // 變淡；還給了 onSelect 就照樣能按
  unavailable?: boolean
  // 圖示框變紅
  unmet?: boolean
  onSelect?: () => void
}

const sideTones: Record<Tone, string> = {
  plain: "font-medium text-secondary-200",
  good: "font-bold text-success-200",
  bad: "font-bold text-error-300",
}

const Price = ({ id, amount, short = false }: { id: string; amount: number; short?: boolean }) => (
  <span
    id={id}
    className={`relative flex flex-none items-center gap-[4px] text-[15px] leading-[24px] font-bold tabular-nums ${short ? "text-error-300" : "text-tertiary-300"}`}
    data-testid="row-price"
    data-short={short ? "" : undefined}
  >
    <img className="size-[17px] object-contain" src={purse} alt="" />
    {`${formatNumber(amount)} `}
    <span className="sr-only">{short ? "金錢（不足）" : "金錢"}</span>
  </span>
)

const Cost = ({ id, entries, underName = false }: { id: string } & NonNullable<Props["cost"]>) => (
  <span
    id={id}
    className={`flex flex-none items-center ${underName ? "gap-[10px]" : "gap-[8px]"}`}
    data-testid="row-cost"
  >
    {entries.map(({ picture, quantity, name, short = false }) => (
      <span
        key={name}
        className={`relative flex items-center gap-[4px] text-[15px] leading-[24px] font-bold tabular-nums [&>img]:size-[24px] [&>img]:object-contain ${short ? "text-error-300" : "text-tertiary-300"}`}
        data-short={short ? "" : undefined}
      >
        {picture}
        {`${formatNumber(quantity)} `}
        <span className="sr-only">{short ? `${name}（不足）` : name}</span>
      </span>
    ))}
  </span>
)

export const ListRow = ({
  picture,
  framed = true,
  name,
  status,
  level,
  detail,
  side,
  sideTone = "plain",
  price,
  cost,
  tags,
  requirements,
  children,
  unavailable = false,
  unmet = false,
  onSelect,
}: Props) => {
  const id = useId()
  const dimmed = unavailable ? "opacity-55" : ""
  const costs = cost && <Cost id={`${id}-cost`} {...cost} />
  const content = (
    <>
      {picture !== undefined && (
        <span className={dimmed}>
          {framed ? <PictureFrame unmet={unmet}>{picture}</PictureFrame> : picture}
        </span>
      )}
      <span className={`flex min-w-0 flex-1 flex-col ${dimmed}`}>
        <span className="flex gap-[8px]">
          <b id={`${id}-name`} className={`${serif} text-[16px] leading-[1.5] font-bold`}>
            {name}
          </b>
          <span id={`${id}-state`} className="flex flex-[1_0_auto] items-center gap-[8px]">
            {status}
            {level !== undefined && (
              <span
                className={`ml-auto flex-none ${number} text-[13px] leading-[24px] font-bold text-tertiary-300`}
              >
                {`Lv ${level}`}
              </span>
            )}
            {price === undefined && side !== undefined && (
              <span
                className={`ml-auto flex-none text-[14px] leading-[24px] tabular-nums ${sideTones[sideTone]}`}
                data-tone={sideTone}
              >
                {side}
              </span>
            )}
          </span>
          {price && <Price id={`${id}-price`} {...price} />}
          {!cost?.underName && costs}
        </span>
        {cost?.underName && costs}
        <span id={`${id}-more`} className="contents">
          {detail && (
            <span className="flex items-baseline gap-[6px] text-[13px] leading-[20px] text-secondary-100">
              <span className="min-w-0 truncate">{detail.text}</span>
              {detail.more && (
                <small className="flex-none text-[12px] text-secondary-200">{detail.more}</small>
              )}
            </span>
          )}
          {tags && <span className="my-[2px] flex flex-wrap gap-[4px]">{tags}</span>}
          {requirements && (
            <span className="mt-[3px] mb-px flex flex-wrap items-center gap-[4px] text-[12px] leading-[16px] font-medium text-secondary-200">
              {requirements}
            </span>
          )}
        </span>
        {children && (
          <span id={`${id}-content`} className="contents">
            {children}
          </span>
        )}
      </span>
    </>
  )
  const layout = `flex w-full gap-[10px] rounded-[5px] px-[6px] text-left ${sans} text-secondary-50 ${children ? "items-start py-[10px]" : "min-h-[68px] items-center py-[8px]"}`

  if (onSelect === undefined) {
    return (
      <div className={layout} data-unavailable={unavailable ? "" : undefined}>
        {content}
      </div>
    )
  }
  return (
    <button
      type="button"
      className={`${plainButton} ${layout} bg-transparent transition-[scale,background-color] duration-100 hover:bg-secondary-50/8 active:scale-[.985] active:bg-secondary-50/12`}
      aria-labelledby={[`${id}-name`, price && `${id}-price`, cost && `${id}-cost`]
        .filter(Boolean)
        .join(" ")}
      aria-describedby={[`${id}-state`, `${id}-more`, children && `${id}-content`]
        .filter(Boolean)
        .join(" ")}
      data-unavailable={unavailable ? "" : undefined}
      onClick={onSelect}
    >
      {content}
    </button>
  )
}

// 置頂列：放在面板固定不捲的部分（Panel 的 header）
export const PinnedRow = (props: Props) => (
  <div className="mx-[8px] mt-[8px] mb-[4px] flex-none rounded-[5px] bg-secondary-50/12 shadow-[0_1px_0_var(--color-tertiary-300)]">
    <ListRow {...props} />
  </div>
)

// 列與列之間一條細線
export const RowList = ({ label, children }: { label?: string; children: ReactNode }) => (
  <ul
    className="m-0 list-none p-0 [&>li+li]:shadow-[0_-1px_0_--alpha(var(--color-secondary-50)/12%)]"
    aria-label={label}
  >
    {children}
  </ul>
)

const PlaceholderRowCount = 6

// 讀取中的清單：幾列空白；朗讀的「讀取中」由畫面另外放
export const PlaceholderRows = () => (
  <div
    style={{ "--pulse": `${PlaceholderPulseMilliseconds}ms` } as CSSProperties}
    data-testid="placeholder-rows"
    aria-hidden
  >
    {Array.from({ length: PlaceholderRowCount }, (_, index) => (
      <div key={index} className="kit-placeholder flex h-[68px] items-center gap-[10px] px-[6px]">
        <span className="size-[48px] rounded-[5px] bg-secondary-50/10" />
        <span className="flex flex-col gap-[8px]">
          <span className="h-[14px] w-[112px] rounded-[3px] bg-secondary-50/10" />
          <span className="h-[12px] w-[72px] rounded-[3px] bg-secondary-50/10" />
        </span>
      </div>
    ))}
  </div>
)

// 整個清單沒有東西時置中的一行
export const EmptyList = ({ children }: { children: string }) => (
  <p className={`m-0 py-[26px] text-center ${sans} text-[14px] text-secondary-200`}>{children}</p>
)
