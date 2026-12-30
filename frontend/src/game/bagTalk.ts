import { itemActions, type MainAction } from "./bag"
import { batchTotals, type SaleRow } from "./batchSale"
import type { LevelUpReport } from "./battleEvents"
import { buffLabel, durationMinutes } from "./buffs"
import type { Wearer } from "./equipmentActivity"
import { formatNumber } from "./format"
import type { BonusSources } from "./jobBonus"
import {
  batchSaleFailureText,
  categoryLabel,
  equippedIn,
  failureText,
  firstKnownReason,
  isStaleSale,
  isSupply,
  meetsRequirements,
  sellPrice,
  type EquipmentSlot,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  type ItemUseVo,
} from "./inventory"

// 主角在背包裡說的話與選項（規格 bag-screen）；「\n」是對話框裡的換行

export type BagTalk = {
  readonly line: string
  readonly result?: { readonly kind: "success" | "failure" | "warning"; readonly text: string }
}

export type BagOption<Action extends string> = {
  readonly action: Action
  readonly label: string
  readonly kind: "primary" | "danger" | "secondary"
  readonly disabled?: boolean
  // 跟相鄰的另一個並排成一列
  readonly sharesRow?: boolean
  readonly amount?: number
}

export type Talk<Action extends string> = BagTalk & {
  readonly options: readonly BagOption<Action>[]
}

export type ItemCardAction = MainAction["kind"] | "sell" | "cancel"

// 道具卡從哪裡開的；換裝清單開的不能順手賣掉
export type CardOrigin = "bag" | "pickList"

type Wardrobe = Pick<InventoryVo, "bag" | "equipment"> & BonusSources

const mainLabels: Record<MainAction["kind"], string> = {
  equip: "裝備",
  unequip: "卸下",
  use: "使用",
}

const wornTalk = (fitsBack: boolean, active: boolean): BagTalk => {
  if (!fitsBack)
    return {
      line: "我得先騰出位置，\n才能拿下來。",
      result: { kind: "failure", text: "背包這一類滿了" },
    }
  return active
    ? { line: "要拿下來嗎？\n我會收進背包。" }
    : { line: "條件不夠，\n它現在幫不上我。", result: { kind: "warning", text: "失效中" } }
}

const bagItemLine = (item: InventoryItem, main: MainAction | null) => {
  switch (main?.kind) {
    case "equip":
      return main.disabled ? "條件還不夠，\n我現在用不了。" : "我要換上這件嗎？"
    case "use":
      return "我要現在用掉嗎？"
    default:
      if (item.category === "Medal") return "拿去勳章所，\n我能換些好東西。"
      if (isSupply(item)) return "路上要喝的，\n我先收著。"
      return item.consumable === "BagExpansion"
        ? "格子不夠的時候，\n我會需要它。"
        : "先留著吧，\n我之後用得到。"
  }
}

export const itemCardTalk = (
  item: InventoryItem,
  location: "bag" | EquipmentSlot,
  origin: CardOrigin,
  { inventory, character }: { readonly inventory: Wardrobe; readonly character: Wearer },
): Talk<ItemCardAction> => {
  const { main, sell } = itemActions(item, location, {
    inventory,
    meetsRequirements: meetsRequirements(item, character, inventory),
  })
  const talk =
    location === "bag"
      ? { line: bagItemLine(item, main) }
      : wornTalk(main?.disabled !== true, equippedIn(inventory, location)?.active !== false)
  const mainOption: BagOption<ItemCardAction>[] =
    main === null
      ? []
      : [
          {
            action: main.kind,
            label: mainLabels[main.kind],
            kind: main.kind === "unequip" ? "danger" : "primary",
            disabled: main.disabled,
          },
        ]
  const sellOption: BagOption<ItemCardAction>[] =
    sell && origin === "bag"
      ? [
          {
            action: "sell",
            label: "賣出",
            kind: "secondary",
            disabled: item.locked,
            sharesRow: true,
          },
        ]
      : []
  return {
    ...talk,
    options: [
      ...mainOption,
      ...sellOption,
      { action: "cancel", label: "取消", kind: "secondary", sharesRow: true },
    ],
  }
}

const cancelOption = { action: "cancel", label: "取消", kind: "secondary" } as const

export const entranceTalk: Talk<"equipment" | "bag"> = {
  line: "出發前，\n我該先整理哪邊？",
  options: [
    { action: "equipment", label: "裝備", kind: "secondary" },
    { action: "bag", label: "背包", kind: "secondary" },
  ],
}

export const loadFailureTalk: Talk<"retry" | "leave"> = {
  line: "奇怪，我的背包打不開……",
  result: { kind: "failure", text: "讀取失敗" },
  options: [
    { action: "retry", label: "再試一次", kind: "primary" },
    { action: "leave", label: "回城鎮", kind: "secondary" },
  ],
}

// 做成了的動作；擴充、開箱、升級另外說
export type ActionOutcome =
  | { readonly kind: "equip" | "unequip"; readonly item: InventoryItem }
  | {
      readonly kind: "sell"
      readonly item: InventoryItem
      readonly quantity: number
      readonly money: number
    }
  | { readonly kind: "sellBatch"; readonly quantity: number; readonly money: number }
  | {
      readonly kind: "use"
      readonly item: InventoryItem
      readonly result: Pick<ItemUseVo, "buff">
      readonly now: Date
    }

const ReadyLine = "嗯，我準備好了。"

const success = (text: string, line: string): BagTalk => ({
  line,
  result: { kind: "success", text },
})

const earned = (money: number) => `獲得 ${formatNumber(money)} 金錢。`

const usedTalk = ({ item, result, now }: Extract<ActionOutcome, { kind: "use" }>) => {
  if (result.buff !== null) {
    const { kind, multiplier, endsAt } = result.buff
    return success(
      `${item.name} 生效`,
      `${buffLabel(kind)} ×${multiplier}，持續 ${durationMinutes(endsAt, now)} 分鐘。`,
    )
  }
  return success(
    `使用了 ${item.name}`,
    item.consumable === "ExperienceCapsule" ? `經驗值 +${formatNumber(item.amount)}。` : ReadyLine,
  )
}

export const actionResultTalk = (outcome: ActionOutcome): BagTalk => {
  switch (outcome.kind) {
    case "equip":
      return success(`已裝備 ${outcome.item.name}`, ReadyLine)
    case "unequip":
      return success(`已卸下 ${outcome.item.name}`, "我先收進背包。")
    case "sell":
      return success(
        `賣出 ${outcome.item.name}${outcome.quantity > 1 ? ` ×${outcome.quantity}` : ""}`,
        earned(outcome.money),
      )
    case "sellBatch":
      return success(`賣出 ${formatNumber(outcome.quantity)} 件`, earned(outcome.money))
    case "use":
      return usedTalk(outcome)
  }
}

const failure = (text: string, line = "我等一下再試試看吧。"): BagTalk => ({
  line,
  result: { kind: "failure", text },
})

// reasons 為 null 表示沒連到伺服器
export const actionFailureTalk = (reasons: readonly string[] | null) => {
  switch (firstKnownReason(reasons)) {
    case "EQUIPMENT_LOCKED":
      return failure(failureText(reasons), "這件裝備無法賣出。")
    case "CONCURRENT_UPDATE":
      return failure("資料已更新", "再確認一次背包吧。")
    case "BAG_FULL":
      return failure(failureText(reasons), "我得先騰出一些位置。")
    default:
      return failure(failureText(reasons))
  }
}

// 蛋孵不出來是因為獸欄住滿了：可以直接過去整理
export const isStableFull = (reasons: readonly string[] | null) =>
  firstKnownReason(reasons) === "PETS_FULL"

export const stableFullTalk: Talk<"stable" | "close"> = {
  ...failure(failureText(["PETS_FULL"]), "牠沒地方住了，\n我得先去獸欄整理一下。"),
  options: [
    { action: "stable", label: "去獸欄", kind: "primary" },
    { action: "close", label: "先不要", kind: "secondary" },
  ],
}

export const batchSaleFailureTalk = (reasons: readonly string[] | null) =>
  isStaleSale(reasons) ? failure(batchSaleFailureText(reasons)) : actionFailureTalk(reasons)

export const inactiveQuestionTalk = (kind: "equip" | "unequip"): Talk<"confirm" | "cancel"> => ({
  line: `${kind === "equip" ? "換上" : "拿下來"}的話，\n我就用不了這些了。`,
  result: { kind: "warning", text: "有裝備會失效" },
  options: [
    {
      action: "confirm",
      label: mainLabels[kind],
      kind: kind === "equip" ? "primary" : "danger",
    },
    cancelOption,
  ],
})

// 強化過的先提醒，賣出換成危險色
const sellingTalk = (line: string, money: number, enhanced: boolean): Talk<"sell" | "cancel"> => ({
  line,
  ...(enhanced && { result: { kind: "warning", text: "精鍊與鑲嵌不會補償" } }),
  options: [
    { action: "sell", label: "賣出", kind: enhanced ? "danger" : "primary", amount: money },
    cancelOption,
  ],
})

export const saleTalk = (item: Pick<InventoryItem, "price" | "enhanced">, quantity: number) =>
  sellingTalk("我真的\n不需要它了嗎？", sellPrice(item.price, quantity), item.enhanced)

export const batchSaleTalk = (rows: readonly SaleRow[]) => {
  const { quantity, money } = batchTotals(rows)
  return sellingTalk(
    `一共 ${formatNumber(quantity)} 件，\n我都不需要了嗎？`,
    money,
    rows.some(({ item }) => item.enhanced),
  )
}

// expanded：這一步裡剛擴充成功
export const expansionTalk = ({
  category,
  tickets,
  step,
  expanded,
}: {
  readonly category: ItemCategory
  readonly tickets: number
  readonly step: number
  readonly expanded: boolean
}): Talk<"expand" | "cancel"> => {
  const heldLine = expanded ? "我又能多帶一些了。" : `用一張擴充券，\n我就能多帶 ${step} 格。`
  return {
    line: tickets > 0 ? heldLine : "擴充券都用完了，\n我得再找找。",
    ...(expanded && {
      result: { kind: "success", text: `${categoryLabel(category)}欄 +${step} 格` },
    }),
    options: [
      { action: "expand", label: "擴充", kind: "primary", disabled: tickets === 0 },
      expanded ? { ...cancelOption, label: "好了" } : cancelOption,
    ],
  }
}

// left：背包裡還剩幾個同一種箱子；沒有了就沒有選項
// 拿到東西之後：還有同一種就問要不要再來一個
const gainedTalk = (
  result: string,
  line: string,
  left: number,
  { ask, again }: { ask: string; again: string },
): Talk<"again" | "close"> => ({
  ...success(result, left > 0 ? `${line}\n${ask}` : line),
  options:
    left > 0
      ? [
          { action: "again", label: again, kind: "primary" },
          { action: "close", label: "收好", kind: "secondary" },
        ]
      : [],
})

export const boxTalk = (name: string, { obtained, left }: { obtained: number; left: number }) =>
  gainedTalk(`打開了 ${name}`, obtained > 1 ? "我拿到這些！" : "我拿到這個！", left, {
    ask: `剩 ${formatNumber(left)} 個，還要開嗎？`,
    again: "再開一個",
  })

export const hatchTalk = (petName: string, left: number) =>
  gainedTalk(`孵出了 ${petName}`, "以後請多指教！", left, {
    ask: `蛋還有 ${formatNumber(left)} 顆，要接著孵嗎？`,
    again: "再孵一個",
  })

export const levelUpTalk = ({ levelAfter }: Pick<LevelUpReport, "levelAfter">) =>
  success(`升到 Lv ${formatNumber(levelAfter)}`, "我又變強了！")
