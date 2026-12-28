import { bonusDifferences } from "./bagText"
import { zeroBonus } from "./equipmentStats"
import { formatNumber } from "./format"
import {
  categoryLine,
  type HonourCost,
  type HonourExchange,
  type HonourItemDetail,
  type HonourMedal,
} from "./honour"
import { categoryLabel, comparisonBaseline, isEquipment, type InventoryVo } from "./inventory"
import { bonusTags, type ItemTag } from "./itemTags"
import { consumableTags } from "./shopGoods"
import { statLabel } from "./stats"

// 勳章所的分頁、篩選、莉瑟說的話與卡片資料（規格 honour-screen）；「\n」是對話框裡的換行

const MercenaryLabel = "傭兵"

const equipmentTabIds = ["Weapon", "Head", "Body", "Hand", "Foot"] as const
export const honourTabIds = [...equipmentTabIds, "Item", "Mercenary"] as const
export type HonourTabId = (typeof honourTabIds)[number]

// 五個裝備部位以外的道具都在「道具」
export const tabOf = ({ item }: HonourExchange): HonourTabId => {
  if (item === null) return "Mercenary"
  return equipmentTabIds.find((id) => id === item.category) ?? "Item"
}

const medalsNeeded = ({ cost }: HonourExchange) =>
  cost.reduce((total, { quantity }) => total + quantity, 0)

// 一個分頁裡的兌換：勳章總數由少到多，同數照內容順序
export const exchangesOf = (exchanges: readonly HonourExchange[], tab: HonourTabId) =>
  exchanges
    .filter((exchange) => tabOf(exchange) === tab)
    .toSorted((left, right) => medalsNeeded(left) - medalsNeeded(right))

// 花費含任一種選中的勳章；沒選就是全部
export const exchangesUsing = (
  exchanges: readonly HonourExchange[],
  medalIds: readonly string[],
) =>
  medalIds.length === 0
    ? exchanges
    : exchanges.filter(({ cost }) => cost.some(({ itemId }) => medalIds.includes(itemId)))

const tabLabel = (id: HonourTabId) => {
  if (id === "Mercenary") return MercenaryLabel
  return categoryLabel(id === "Item" ? "Consumable" : id)
}

export const honourTabs = (exchanges: readonly HonourExchange[]) =>
  honourTabIds.map((id) => ({
    id,
    label: tabLabel(id),
    empty: !exchanges.some((exchange) => tabOf(exchange) === id),
  }))

// 選的分頁沒有東西（或還沒選）時是第一個有東西的
export const shownTab = (
  exchanges: readonly HonourExchange[],
  chosen: HonourTabId | null,
): HonourTabId => {
  const filled = honourTabs(exchanges).filter(({ empty }) => !empty)
  return (filled.find(({ id }) => id === chosen) ?? filled.at(0))?.id ?? chosen ?? honourTabIds[0]
}

// 選滿全部等於沒選
export const toggleMedal = (
  selected: readonly string[],
  medalId: string,
  allMedalIds: readonly string[],
): readonly string[] => {
  if (selected.includes(medalId)) return selected.filter((id) => id !== medalId)
  const next = [...selected, medalId]
  return next.length === allMedalIds.length ? [] : next
}

// close 是回清單
export type HonourAction = "exchange" | "deploy" | "close" | "retry" | "leave"

type HonourOption = {
  readonly action: HonourAction
  readonly label: string
  readonly kind?: "primary"
  readonly disabled?: boolean
}

// 沒有選項時點哪裡都回清單
export type HonourTalk = {
  readonly line: string
  readonly result?: { readonly kind: "success" | "failure" | "warning"; readonly text: string }
  readonly options: readonly HonourOption[]
}

// medals 還沒讀到是 null
export const greetingTalk = (medals: readonly HonourMedal[] | null): HonourTalk => ({
  line:
    medals !== null && medals.every(({ owned }) => owned === 0)
      ? "啊，您還沒有勳章呢……\n有了再來找我喔！"
      : "歡迎來到勳章所！\n今天想兌換些什麼呢？",
  options: [],
})

const medalsMissingTalk: HonourTalk = {
  line: "好像還差一點呢……\n收集到再來找我喔。",
  result: { kind: "warning", text: "勳章不夠" },
  options: [],
}

const hiredTalk = (contractName: string): HonourTalk => ({
  line: `${contractName}的契約還在喔，\n一次只能一位。`,
  result: { kind: "warning", text: "已經有傭兵了" },
  options: [],
})

// hiredMercenaryName 是目前契約的名字，沒有契約是 null
export const confirmationTalk = (
  { item, rewardName, affordable }: HonourExchange,
  hiredMercenaryName: string | null,
): HonourTalk => {
  if (item === null && hiredMercenaryName !== null) return hiredTalk(hiredMercenaryName)
  if (!affordable) return medalsMissingTalk
  return {
    line:
      item === null
        ? `要簽下這位${rewardName}嗎？\n我馬上準備契約。`
        : "要換這個嗎？\n我馬上幫您準備。",
    options: [
      { action: "exchange", label: "兌換", kind: "primary" },
      { action: "close", label: "取消" },
    ],
  }
}

export const rewardTitle = ({ rewardName, quantity }: HonourExchange) =>
  quantity > 1 ? `${rewardName} ×${formatNumber(quantity)}` : rewardName

// times 是從確認打開算起換了幾次；exchange 用換完之後的，才知道還夠不夠再換
export const successTalk = (exchange: HonourExchange, times: number): HonourTalk => {
  const { item, rewardName, affordable } = exchange
  if (item === null)
    return {
      line: "契約簽好囉！\n要現在就派去冒險嗎？",
      result: { kind: "success", text: `簽下${rewardName}` },
      options: [
        { action: "deploy", label: "去派遣", kind: "primary" },
        { action: "close", label: "繼續兌換" },
      ],
    }
  return {
    line:
      times > 1
        ? `又換好一份囉！\n這次總共換了 ${formatNumber(times)} 份。`
        : "換好了！\n已經幫您放進背包囉。",
    result: { kind: "success", text: `換到 ${rewardTitle(exchange)}` },
    options: isEquipment(item.category)
      ? []
      : [
          { action: "exchange", label: "再換一次", kind: "primary", disabled: !affordable },
          { action: "close", label: "好了" },
        ],
  }
}

// reasons 為 null 表示沒連到伺服器；只看第一個原因
export const failureTalk = (
  { item }: HonourExchange,
  reasons: readonly string[] | null,
  hiredMercenaryName: string | null,
): HonourTalk => {
  const reason = reasons?.at(0)
  if (reason === "MERCENARY_HIRED") return hiredTalk(hiredMercenaryName ?? MercenaryLabel)
  if (reason === "MEDALS_MISSING") return medalsMissingTalk
  if (reason === "BAG_FULL" && item !== null)
    return {
      line: "哎呀，背包放不下了……\n先整理一下再來吧。",
      result: { kind: "failure", text: `${categoryLabel(item.category)}的格子滿了` },
      options: [],
    }
  return {
    line: "咦，剛剛沒送出去……\n再試一次吧？",
    result: { kind: "failure", text: "沒有換成" },
    options: [],
  }
}

// backLabel 是返回鍵上的地方
export const loadFailureTalk = (backLabel: string): HonourTalk => ({
  line: "咦，帳冊翻不到了……\n我再找找看喔。",
  result: { kind: "failure", text: "讀取失敗" },
  options: [
    { action: "retry", label: "再試一次", kind: "primary" },
    { action: "leave", label: `回${backLabel}` },
  ],
})

const statTag = (name: string, value: string): ItemTag => ({
  kind: "stat",
  name,
  value,
  negative: false,
})

const effectTags = (item: HonourItemDetail) => consumableTags({ ...item, eggPlaceName: null })

const rowTags = ({ item, mercenary }: HonourExchange): ItemTag[] => {
  if (item !== null) return isEquipment(item.category) ? bonusTags(item.bonus) : effectTags(item)
  if (mercenary === null) return []
  return [
    statTag("金錢", `${mercenary.moneyPercent}%`),
    statTag("寶物", `${mercenary.dropPercent}%`),
    statTag("經驗", `${mercenary.experiencePercent}%`),
    statTag("戰鬥", `${formatNumber(mercenary.fights)} 場`),
  ]
}

export type MedalCost = HonourCost & { readonly short: boolean }

const costRows = ({ cost }: HonourExchange): MedalCost[] =>
  cost.map((entry) => ({ ...entry, short: entry.owned < entry.quantity }))

// 夠不夠由伺服器判斷（換上後的判斷，同背包與商店）
const requirementsOf = ({ item }: HonourExchange) =>
  (item?.requirements ?? []).map(({ stat, minimum, met }) => ({
    label: statLabel(stat),
    value: String(minimum),
    met,
  }))

// 清單上的一列
export const exchangeRow = (exchange: HonourExchange) => ({
  title: rewardTitle(exchange),
  cost: costRows(exchange),
  tags: rowTags(exchange),
  requirements: requirementsOf(exchange),
})

export type CardFact = { readonly label: string; readonly value: string; readonly tone?: "bad" }

const factsOf = ({ item, mercenary }: HonourExchange): CardFact[] => {
  if (item !== null)
    return isEquipment(item.category)
      ? [
          { label: "孔", value: String(item.holes) },
          { label: "精鍊上限", value: `+${item.refineMax}` },
        ]
      : []
  if (mercenary === null) return []
  return [
    { label: "戰鬥", value: `${formatNumber(mercenary.fights)} 場` },
    { label: "金錢", value: `${mercenary.moneyPercent}%` },
    { label: "寶物", value: `${mercenary.dropPercent}%` },
    { label: "經驗", value: `${mercenary.experiencePercent}%` },
    { label: "戰敗", value: `-${mercenary.deathCost} 場`, tone: "bad" },
  ]
}

// 確認卡：沒有東西的區塊是空的
export const exchangeCard = (
  exchange: HonourExchange,
  inventory: Pick<InventoryVo, "equipment">,
) => {
  const { item } = exchange
  const equipment = item !== null && isEquipment(item.category)
  return {
    title: rewardTitle(exchange),
    category: item === null ? MercenaryLabel : categoryLine(item),
    cost: costRows(exchange),
    // 還沒精鍊、孔都是空的
    stats: equipment
      ? bonusDifferences(
          { bonus: item.bonus, refineBonus: zeroBonus, sockets: [] },
          comparisonBaseline(inventory, item.category),
        )
      : [],
    requirements: requirementsOf(exchange),
    facts: factsOf(exchange),
    effects: item === null || equipment ? [] : effectTags(item),
  }
}

// 再換一次的卡片：從確認打開算起總共換到幾個
export const repeatSubtitle = ({ quantity }: HonourExchange, times: number) =>
  `換到 ×${formatNumber(quantity * times)}`
