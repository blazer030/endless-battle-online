import { useEffect, useState, type CSSProperties } from "react"
import fruitAroma from "../../assets/companions/fruit-aroma.webp"
import fruitSweet from "../../assets/companions/fruit-sweet.webp"
import fruitVigor from "../../assets/companions/fruit-vigor.webp"
import fruitWild from "../../assets/companions/fruit-wild.webp"
import purse from "../../assets/town/purse.webp"
import {
  feedCooldownElapsed,
  FeedCooldownMilliseconds,
  fruitBonusFull,
  fruitDisabled,
  fruitLabel,
  fruitPointsText,
  FruitPointsFull,
  fruitPrices,
  fruitRows,
  intimacyFull,
} from "../../game/companions"
import { formatNumber } from "../../game/format"
import { fruitEffect, type Pet, type PetBonusKind, type PetFood } from "../../game/pets"
import { FeedEffectSeconds } from "../../motion/timings"
import { serif } from "../kit/classes"
import { FruitRow, fruitColumns } from "../kit/FruitRow"
import { RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { HeadCard } from "../kit/HeadCard"
import { IntimacyMeter } from "./PetMeters"
import { PetPicture } from "./PetSummaryRow"
import "./PetFruitsPanel.css"

// 餵成功時浮起的字，沒增加的那部分不寫；key 是第幾次
export type FeedEffect = { readonly lines: readonly string[]; readonly key: number }

type Props = {
  open: boolean
  pet: Pet
  foods: readonly PetFood[]
  money: number
  effect: FeedEffect | null
  onFeed: (food: PetFood) => void
}

const fruitPictures: Record<PetBonusKind, string> = {
  PhysicalDamage: fruitVigor,
  MagicDamage: fruitAroma,
  HealthPoints: fruitSweet,
  Entry: fruitWild,
}

// setTimeout 的上限（32 位元有號整數）
const MaxTimerMilliseconds = 2_147_483_647

// 冷卻結束時重繪，果實才會恢復可按；等多久用實際時間算（讀資料的往返不會讓它晚到）
const useNowUntil = (until: Date) => {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    if (until.getTime() <= now.getTime()) return
    const wait = Math.min(Math.max(0, until.getTime() - Date.now()), MaxTimerMilliseconds)
    const timer = setTimeout(() => setNow(new Date()), wait)
    return () => clearTimeout(timer)
  }, [until, now])
  return now
}

const CooldownLine = ({ until }: { until: Date }) => {
  const [elapsed] = useState(() => feedCooldownElapsed(until, new Date()))
  return (
    <i
      className="feed-cooldown absolute inset-x-0 -bottom-[2px] h-[3px] origin-left rounded-[2px] bg-tertiary-300"
      style={
        {
          "--feed-cooldown": `${FeedCooldownMilliseconds}ms`,
          animationDelay: `${-elapsed}ms`,
        } as CSSProperties
      }
      data-testid="feed-cooldown"
      aria-hidden
    />
  )
}

const FloatingGain = ({ lines }: { lines: readonly string[] }) => {
  const [isOver, setIsOver] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setIsOver(true), FeedEffectSeconds * 1000)
    return () => clearTimeout(timer)
  }, [])
  if (isOver || lines.length === 0) return null
  return (
    <span
      className={`feed-effect pointer-events-none absolute -top-[6px] left-[10px] z-1 grid justify-items-start gap-[2px] ${serif} text-[16px] leading-[1.3] font-black whitespace-nowrap text-success-200 [text-shadow:0_1px_2px_var(--color-black),0_0_4px_--alpha(var(--color-black)/90%)]`}
      style={{ "--feed-effect": `${FeedEffectSeconds}s` } as CSSProperties}
      aria-live="polite"
      data-testid="feed-effect"
    >
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </span>
  )
}

const Price = ({ price, short }: { price: number; short: boolean }) => (
  <span
    className={`flex items-center justify-center gap-[5px] text-[15px] font-bold tabular-nums ${short ? "text-error-300" : "text-tertiary-300"}`}
    data-testid="fruit-price"
    data-short={short ? "" : undefined}
  >
    <img className="size-[20px] object-contain" src={purse} alt="" />
    {formatNumber(price)}
    {short && <span className="sr-only">（不足）</span>}
  </span>
)

// 餵果實：四項加成各一列，價格只寫在欄頭。吃飽不停用，按了由米菈說
export const PetFruitsPanel = ({ open, pet, foods, money, effect, onFeed }: Props) => {
  const now = useNowUntil(pet.nextFeedAt)
  const isCooling = now.getTime() < pet.nextFeedAt.getTime()
  return (
    <Panel
      label="餵果實"
      open={open}
      tall
      header={
        <>
          <HeadCard
            picture={<PetPicture {...pet} />}
            name={pet.name}
            level={pet.level}
            float={effect && <FloatingGain key={effect.key} lines={effect.lines} />}
          >
            <IntimacyMeter pet={pet} />
          </HeadCard>
          <div
            className={`relative mx-[8px] h-[40px] flex-none border-0 border-b border-solid border-secondary-50/18 ${fruitColumns}`}
          >
            <span />
            {fruitPrices(foods).map((price) => (
              <Price key={price} price={price} short={money < price} />
            ))}
            {isCooling && <CooldownLine key={pet.nextFeedAt.getTime()} until={pet.nextFeedAt} />}
          </div>
        </>
      }
    >
      <RowList>
        {fruitRows(pet, foods).map((row) => (
          <li key={row.kind}>
            <FruitRow
              name={row.label}
              value={fruitPointsText(row.points)}
              ratio={row.points / FruitPointsFull}
              fruits={row.foods.map((food, index) => ({
                label: fruitLabel(pet, food),
                size: index === 0 ? "small" : "medium",
                picture: fruitPictures[food.bonus],
                bonus: {
                  text: fruitPointsText(food.points),
                  dimmed: fruitBonusFull(pet, food.bonus),
                },
                love: { text: fruitEffect(food), dimmed: intimacyFull(pet) },
                disabled: fruitDisabled(pet, food, money, now),
                onPress: () => onFeed(food),
              }))}
            />
          </li>
        ))}
      </RowList>
    </Panel>
  )
}
