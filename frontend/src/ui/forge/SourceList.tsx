import { useState, type ReactNode } from "react"
import type { DropPlace, ItemSources } from "../../game/forge"
import { formatNumber } from "../../game/format"
import { dropList, hasNoSource, type SourceTarget } from "../../game/itemSources"

type SourceButtonProps = {
  text: string
  // 後面較小的字（推薦等級、店的等級）
  detail?: string
  onClick: () => void
}

// 來源的小按鈕：字後面一個「›」
export const SourceButton = ({ text, detail, onClick }: SourceButtonProps) => (
  <button type="button" className="forge-source__go" onClick={onClick}>
    {text}
    {detail !== undefined && (
      <>
        {" "}
        <small>{detail}</small>
      </>
    )}
    <span aria-hidden="true"> ›</span>
  </button>
)

// 一種來源一行：左邊的字、右邊的按鈕
export const SourceLine = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="forge-source">
    <i>{label}</i>
    <span>{children}</span>
  </div>
)

type DropLineProps = {
  drops: readonly DropPlace[]
  onOpen: (target: SourceTarget) => void
}

// 掉落地點：超過 4 個先列 3 個，「其他 N 處」就地展開
export const DropLine = ({ drops, onOpen }: DropLineProps) => {
  const [expanded, setExpanded] = useState(false)
  if (drops.length === 0) return null
  const { shown, moreText } = dropList(drops, expanded)
  return (
    <SourceLine label="掉落">
      {shown.map(({ placeId, placeName, subPlace, recommendedMinimum }) => (
        <SourceButton
          key={`${placeId}-${subPlace ?? ""}`}
          text={placeName}
          detail={`Lv ${recommendedMinimum}`}
          onClick={() => onOpen({ kind: "place", placeId, subPlace })}
        />
      ))}
      {moreText !== null && <SourceButton text={moreText} onClick={() => setExpanded(true)} />}
    </SourceLine>
  )
}

type SourceListProps = {
  itemId: string
  name: string
  sources: ItemSources
  onOpen: (target: SourceTarget) => void
  onRecipe: (recipeId: string) => void
}

// 材料的取得方式：掉落、商店、兌換、配方；都沒有時寫一句
export const SourceList = ({ itemId, name, sources, onOpen, onRecipe }: SourceListProps) => {
  const { drops, shop, honour, recipeId } = sources
  return (
    <div className="forge-sources" role="group" aria-label={`${name}的取得方式`}>
      <DropLine drops={drops} onOpen={onOpen} />
      {shop !== null && (
        <SourceLine label="商店">
          <SourceButton
            text={`Lv ${shop.level}`}
            onClick={() => onOpen({ kind: "shop", level: shop.level, itemId })}
          />
          <u>{formatNumber(shop.price)} 金錢</u>
        </SourceLine>
      )}
      {honour !== null && (
        <SourceLine label="兌換">
          <SourceButton
            text="勳章所"
            onClick={() => onOpen({ kind: "honour", exchangeId: honour.exchangeId })}
          />
        </SourceLine>
      )}
      {recipeId !== null && <SourceButton text="配方" onClick={() => onRecipe(recipeId)} />}
      {hasNoSource(sources) && <p className="forge-source__none">目前沒有取得方式</p>}
    </div>
  )
}
