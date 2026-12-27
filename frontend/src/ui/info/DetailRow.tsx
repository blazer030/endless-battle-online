import { ContentImage } from "../ContentImage"
import { plainButton, serif } from "../kit/classes"
import { line } from "./DetailSection"

export const rowName = `${serif} text-[15px] leading-[1.5] font-bold`

const layout = "flex min-h-[44px] w-full items-center gap-[10px] py-[5px]"

type Props = {
  image?: { readonly category: "items" | "monsters"; readonly key: string }
  name: string
  note?: string
  value?: string
  // 沒給就是不能點的一列
  onSelect?: () => void
}

// 明細裡的一列：圖、名稱、右邊的數值；能點的會換成那一個的明細
export const DetailRow = ({ image, name, note, value, onSelect }: Props) => {
  const content = (
    <>
      {image !== undefined && (
        <ContentImage
          category={image.category}
          assetKey={image.key}
          alt=""
          className="size-[36px] flex-none rounded-[5px] bg-secondary-100 object-contain"
        />
      )}
      <span className="min-w-0 flex-1">
        <b className={rowName}>{name}</b>
        {note !== undefined && (
          <small className="block text-[12px] text-secondary-200">{note}</small>
        )}
      </span>
      {value !== undefined && (
        <span className="text-[14px] font-bold whitespace-nowrap text-tertiary-100 tabular-nums">
          {value}
        </span>
      )}
    </>
  )
  return (
    <li className={`${line} border-b last:border-b-0`}>
      {onSelect === undefined ? (
        <div className={layout}>{content}</div>
      ) : (
        <button
          type="button"
          className={`${plainButton} ${layout} rounded-[5px] bg-transparent text-left font-[inherit] leading-[inherit] text-inherit transition-colors duration-(--press) hover:bg-secondary-50/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-400 active:bg-secondary-50/16`}
          onClick={onSelect}
        >
          {content}
        </button>
      )}
    </li>
  )
}
