import type { ReactNode } from "react"
import type { CharacterVo } from "../../game/character"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { canPurchase, purchaseTotal } from "../../game/shop"
import { clampQuantity } from "../../game/shopGoods"
import {
  confirmationTalk,
  goodsFailureTalk,
  greetingTalk,
  keeperName,
  type ShopTalk,
} from "../../game/shopTalk"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"
import { PurchaseConfirmationCard } from "./PurchaseConfirmationCard"
import { shopKeeper } from "./shopImages"

// 店長在前層說的事；serial 是第幾次的結果
export type Talk =
  | { readonly kind: "greeting" }
  | {
      readonly kind: "confirmation"
      readonly item: InventoryItem
      readonly quantity: number
      readonly serial: number
    }
  | { readonly kind: "outcome"; readonly speech: ShopTalk; readonly serial: number }
  | { readonly kind: "goodsFailure"; readonly serial: number }

export type ShopData = { readonly character: CharacterVo; readonly inventory: InventoryVo }

type Props = {
  level: number
  open: boolean
  talk: Talk
  // 確認時一定已經讀到
  data: ShopData | null
  // 讀取失敗的第二個選項
  leaveLabel: string
  onQuantityChange: (item: InventoryItem, quantity: number) => void
  onBuy: (item: InventoryItem, quantity: number) => void
  onClose: () => void
  onRetryGoods: () => void
  onLeave: () => void
  children: ReactNode
}

// 頭的中心對到離左緣 96，每張立繪的寬度不同；依店的等級
const portraitLefts = [-43, -48, -15, -24, -31, -15, -80]

const speechOf = (level: number, { line, result }: ShopTalk, serial: number) => ({
  name: keeperName(level),
  line,
  result: result && { ...result, serial },
})

const dialogueOf = ({
  level,
  talk,
  data,
  leaveLabel,
  onQuantityChange,
  onBuy,
  onClose,
  onRetryGoods,
  onLeave,
}: Props): DialogueBoxProps => {
  if (talk.kind === "confirmation" && data !== null) {
    const { item, serial } = talk
    const { money } = data.character
    // 開著的時候金錢可能重讀變少
    const quantity = clampQuantity(item, money, talk.quantity)
    const affordable = canPurchase(item, 1, money)
    return {
      ...speechOf(level, confirmationTalk(level, affordable), serial),
      card: (
        <PurchaseConfirmationCard
          item={item}
          quantity={quantity}
          {...data}
          onQuantityChange={(next) => onQuantityChange(item, next)}
        />
      ),
      options: [
        {
          label: "購買",
          kind: "primary",
          amount: purchaseTotal(item, quantity),
          disabled: !affordable,
          onSelect: () => onBuy(item, quantity),
        },
        { label: "取消", isWayBack: true, onSelect: onClose },
      ],
    }
  }
  if (talk.kind === "goodsFailure")
    return {
      ...speechOf(level, goodsFailureTalk(level), talk.serial),
      options: [
        { label: "再試一次", kind: "primary", onSelect: onRetryGoods },
        { label: leaveLabel, isWayBack: true, onSelect: onLeave },
      ],
    }
  if (talk.kind === "outcome")
    return { ...speechOf(level, talk.speech, talk.serial), onAdvance: onClose }
  return { ...speechOf(level, greetingTalk(level), 0), onAdvance: onClose }
}

export const ShopkeeperTalk = (props: Props) => (
  <TalkLayer
    open={props.open}
    // 招呼時後面還沒有東西要壓暗
    dimmed={props.talk.kind !== "greeting"}
    portrait={{ source: shopKeeper(props.level), left: portraitLefts[props.level - 1] ?? 0 }}
    {...dialogueOf(props)}
  >
    {props.children}
  </TalkLayer>
)
