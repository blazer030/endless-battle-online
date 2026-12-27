import type { ReactNode } from "react"
import type { TalkCard } from "../../game/forgeTalk"
import type { ItemTag } from "../../game/itemTags"
import { ForgeToolNames } from "../../game/inventory"
import { number, sans, serif } from "../kit/classes"
import { PictureFrame } from "../kit/PictureFrame"
import { Slider } from "../kit/Slider"
import { Switch } from "../kit/Switch"
import { SocketedItemPicture } from "../items/SocketedItemPicture"
import { ItemTags } from "../items/ItemTags"

type Props = {
  card: TalkCard
  // 再做一次的新結果是第幾個：道具圖彈一下
  hop: number | null
  onSafeStoneChange: (on: boolean) => void
  onCountChange: (count: number) => void
}

const lineTones = { good: "text-success-200", bad: "text-error-300" }

// 換 key 重建，每次都從頭彈
const Hop = ({ hop, children }: { hop: number | null; children: ReactNode }) => (
  <span className={hop === null ? undefined : "kit-hop"}>{children}</span>
)

const Block = ({ children }: { children: ReactNode }) => (
  <div className="mt-[8px] border-0 border-t border-solid border-secondary-50/18 pt-[6px] first:mt-0 first:border-t-0 first:pt-0">
    {children}
  </div>
)

const TagBlock = ({ title, tags }: { title: string; tags: readonly ItemTag[] }) => (
  <Block>
    <h4 className={`m-0 ${sans} text-[12px] leading-[1.6] font-medium text-secondary-200`}>
      {title}
    </h4>
    <span className="mt-[3px] mb-[2px] flex flex-wrap gap-[4px]">
      <ItemTags tags={tags} />
    </span>
  </Block>
)

// 確認與結果的資料卡
export const ForgeTalkCard = ({ card, hop, onSafeStoneChange, onCountChange }: Props) => {
  const { heading, arrow, gains = [], sections = [], lines = [], next, safeStone, count } = card
  return (
    <>
      {heading !== undefined && (
        <div className="flex items-center gap-[10px]">
          <Hop key={hop} hop={hop}>
            <PictureFrame>
              <SocketedItemPicture {...heading} />
            </PictureFrame>
          </Hop>
          <span className="min-w-0">
            <b className={`block ${serif} text-[16px] leading-[1.35] font-bold`}>{heading.title}</b>
            <span className="text-[13px] text-secondary-200">{heading.subtitle}</span>
          </span>
        </div>
      )}
      {arrow !== undefined && (
        <div
          className={`flex items-center justify-center pt-[8px] pb-[2px] ${number} text-[28px] leading-[1.1] font-bold`}
          role="group"
          aria-label={`${arrow[0]} → ${arrow[1]}`}
        >
          <b>{arrow[0]}</b>
          <svg
            className="mx-[12px] fill-none stroke-current text-secondary-200 [stroke-linecap:round] [stroke-linejoin:round]"
            strokeWidth="1.8"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            aria-hidden
          >
            <path d="M2.5 8h11M9.5 4l4 4-4 4" />
          </svg>
          <b className="text-success-200">{arrow[1]}</b>
        </div>
      )}
      {gains.map(({ itemId, category, name, quantity }) => (
        <div key={itemId} className="flex items-start gap-[10px] py-[4px]">
          <Hop key={hop} hop={hop}>
            <PictureFrame size="small">
              <SocketedItemPicture itemId={itemId} category={category} />
            </PictureFrame>
          </Hop>
          <span className="flex min-w-0 flex-1 flex-col">
            <b className={`${serif} text-[15px] leading-[1.4] font-bold`}>{name}</b>
            <span className="text-[13px] text-secondary-200">{quantity}</span>
          </span>
        </div>
      ))}
      {sections.map((section) => (
        <TagBlock key={section.title} {...section} />
      ))}
      {lines.length > 0 && (
        <Block>
          {lines.map(({ label, value, tone }) => (
            <div
              key={label}
              className="flex items-baseline text-[13px] leading-[1.75] tabular-nums"
            >
              <span className="flex-1 whitespace-nowrap">{label}</span>
              <b
                className={`font-bold whitespace-nowrap ${tone === undefined ? "" : lineTones[tone]}`}
                data-tone={tone}
              >
                {value}
              </b>
            </div>
          ))}
        </Block>
      )}
      {next !== undefined && <TagBlock title="下一次" tags={next} />}
      {safeStone !== undefined && (
        <Block>
          <Switch
            name={ForgeToolNames.safeRefineStone}
            note={`持有 ${safeStone.owned}`}
            on={safeStone.on}
            disabled={safeStone.owned === 0}
            onChange={onSafeStoneChange}
          />
        </Block>
      )}
      {count !== undefined && (
        <Block>
          <Slider
            label="數量"
            fill="quantity"
            minimum={1}
            maximum={count.maximum}
            step={1}
            value={count.value}
            stacked
            onChange={onCountChange}
          />
        </Block>
      )}
    </>
  )
}
