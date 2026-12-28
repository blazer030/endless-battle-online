import type { HonourExchange } from "../../game/honour"
import { exchangeCard } from "../../game/honourTalk"
import type { InventoryVo } from "../../game/inventory"
import { ItemTags } from "../items/ItemTags"
import { RequirementLines } from "../items/RequirementLines"
import { CardBlock } from "../kit/CardBlock"
import { CardHeading } from "../kit/CardHeading"
import { PictureFrame } from "../kit/PictureFrame"
import { StatLines } from "../kit/StatLines"
import { MedalCosts } from "./MedalCosts"
import { RewardPicture } from "./RewardPicture"

type Props = { exchange: HonourExchange; inventory: InventoryVo }

// 兌換確認的資料卡：沒有東西的一段不出現
export const ExchangeCard = ({ exchange, inventory }: Props) => {
  const card = exchangeCard(exchange, inventory)
  const { title, category, cost, stats, requirements, facts, effects } = card
  return (
    <>
      <CardHeading
        picture={
          <PictureFrame unmet={requirements.some(({ met }) => !met)}>
            <RewardPicture {...exchange} />
          </PictureFrame>
        }
        title={title}
        subtitle={category}
      />
      <CardBlock>
        <MedalCosts cost={cost} />
      </CardBlock>
      {stats.length > 0 && (
        <CardBlock>
          <StatLines
            lines={stats.map(({ label, value, difference }) => ({
              name: label,
              value,
              difference: difference ?? undefined,
            }))}
          />
        </CardBlock>
      )}
      {requirements.length > 0 && (
        <CardBlock>
          <RequirementLines requirements={requirements} />
        </CardBlock>
      )}
      {facts.length > 0 && (
        <CardBlock>
          {facts.map(({ label, value, tone }) => (
            <div
              key={label}
              className="flex items-baseline text-[13px] leading-[1.75] tabular-nums"
            >
              <span className="flex-1">{label}</span>
              <b className={`font-bold ${tone === "bad" ? "text-error-300" : ""}`}>{value}</b>
            </div>
          ))}
        </CardBlock>
      )}
      {effects.length > 0 && (
        <CardBlock>
          <span className="my-[2px] flex flex-wrap gap-[4px]">
            <ItemTags tags={effects} />
          </span>
        </CardBlock>
      )}
    </>
  )
}
