import { formatNumber } from "../../game/format"
import type { MedalCost } from "../../game/honourTalk"
import { ContentImage } from "../ContentImage"

// 卡片上每種勳章一行：持有 / 需要
export const MedalCosts = ({ cost }: { cost: readonly MedalCost[] }) =>
  cost.map(({ itemId, name, owned, quantity, short }) => (
    <div
      key={itemId}
      className="flex h-[24px] items-center gap-[6px] text-[13px] tabular-nums"
      data-testid="card-cost"
      data-short={short ? "" : undefined}
    >
      <span className="size-[20px] flex-none [&>img]:size-full">
        <ContentImage category="items" assetKey={itemId} alt="" />
      </span>
      <span className="flex-1 whitespace-nowrap">{name}</span>
      <b className={`font-bold ${short ? "text-error-300" : "text-success-200"}`}>
        {`${formatNumber(owned)} / ${formatNumber(quantity)}`}
      </b>
    </div>
  ))
