import type { CSSProperties } from "react"
import { categoryLabel, type ItemCategory } from "../../game/inventory"
import { BagCapacityGainMilliseconds, BagCapacityGrewMilliseconds } from "../../motion/timings"
import { number, sans } from "../kit/classes"
import "./ExpansionCard.css"

// 這一步裡第幾次擴充成功、這次加了幾格；次數換了就重播
export type CapacityGrowth = { readonly count: number; readonly added: number }

type Props = {
  category: ItemCategory
  capacity: number
  // 一張加幾格
  step: number
  tickets: number
  growth: CapacityGrowth | null
}

const digits = `${number} text-[28px] leading-[1.1] font-bold`

export const ExpansionCard = ({ category, capacity, step, tickets, growth }: Props) => (
  <div
    className={`relative ${sans} text-[14px]`}
    role="group"
    aria-label="卡片"
    style={
      {
        "--grew": `${BagCapacityGrewMilliseconds}ms`,
        "--gain": `${BagCapacityGainMilliseconds}ms`,
      } as CSSProperties
    }
  >
    <div className="flex items-baseline justify-center gap-[6px]">
      <span className="relative">
        <b
          key={growth?.count ?? 0}
          className={`inline-block ${digits} ${growth === null ? "" : "expansion-grew"}`}
        >
          {capacity}
        </b>
        {growth !== null && (
          <span
            key={`gain-${growth.count}`}
            className={`expansion-gain absolute -top-[14px] left-1/2 ${number} text-[15px] font-bold text-success-200`}
            aria-hidden
            data-testid="expansion-gain"
          >
            +{growth.added}
          </span>
        )}
      </span>
      <span className="mx-[6px] self-center text-secondary-200">→</span>
      <b className={`${digits} text-success-200`}>{capacity + step}</b>
      <span>格</span>
    </div>
    <div className="mt-[4px] flex items-baseline text-[13px] leading-[1.75] tabular-nums">
      <span className="flex-1">背包擴充券</span>
      <b className="font-bold">{tickets} 張</b>
    </div>
    <span className="sr-only" role="status" data-testid="expansion-status">
      {growth !== null && `${categoryLabel(category)}欄 +${growth.added} 格，共 ${capacity} 格`}
    </span>
  </div>
)
