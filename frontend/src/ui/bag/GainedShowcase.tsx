import type { CSSProperties, ReactNode } from "react"
import type { MonsterRarity } from "../../game/infoMonsters"
import type { ItemTag } from "../../game/itemTags"
import { BagGainedMilliseconds } from "../../motion/timings"
import { ItemTags } from "../items/ItemTags"
import { sans, serif } from "../kit/classes"
import { StatusTag } from "../kit/StatusTag"
import "./GainedShowcase.css"

export type Gained = {
  kind: "item" | "pet"
  name: string
  // 寵物的稀有度；道具沒有
  rarity?: MonsterRarity
  picture: ReactNode
  tags: readonly ItemTag[]
}

type Props = {
  gained: readonly Gained[]
  // 下面還有一排選項，留給圖的高度比較少
  compact: boolean
}

// 剛得到的東西放大站在舞台中間；一樣置中，兩樣並排
export const GainedShowcase = ({ gained, compact }: Props) => {
  const several = gained.length > 1
  return (
    <div
      className="gained-stage absolute inset-0"
      style={{ "--gained": `${BagGainedMilliseconds}ms` } as CSSProperties}
    >
      <ul
        className={`absolute inset-x-0 top-[56px] isolate m-0 flex list-none flex-wrap content-center items-start justify-center gap-[12px] p-0 ${compact ? "bottom-[220px]" : "bottom-[173px]"}`}
        aria-label="得到的東西"
      >
        {gained.map(({ kind, name, rarity, picture, tags }, index) => (
          <li
            key={index}
            className="gained relative flex min-w-0 flex-col items-center"
            data-size={kind === "pet" ? "pet" : several ? "half" : "single"}
            data-compact={compact ? "" : undefined}
          >
            <span className="gained-picture block">{picture}</span>
            <div
              className={`gained-plate rounded-[10px] bg-black/78 pt-[7px] pb-[9px] text-center text-secondary-50 ${several ? "w-[173px] px-[8px]" : "max-w-[300px] px-[16px]"}`}
            >
              <div
                className="flex flex-wrap items-center justify-center gap-x-[8px]"
                data-gained-name
              >
                <b
                  className={`${serif} font-bold ${several ? "text-[16px] leading-[1.5]" : "text-[20px] leading-[1.3]"}`}
                >
                  {name}
                </b>
                {rarity === "Rare" && <StatusTag kind="rare">稀有</StatusTag>}
                {rarity === "Legendary" && <StatusTag kind="legendary">傳說</StatusTag>}
              </div>
              {tags.length > 0 && (
                <div
                  className={`mt-[4px] flex flex-wrap justify-center gap-[4px] ${sans}`}
                  data-gained-tags
                >
                  <ItemTags tags={tags} size="large" />
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
