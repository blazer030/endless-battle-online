import { zeroBonus } from "./equipmentStats"
import { isAtRefineMaximum, noStoneText } from "./forgeEquipment"
import {
  countInBag,
  DrillSuccessPercent,
  MaxHoles,
  type ForgeResultVo,
  type SynthesisVo,
  type UnsocketVo,
} from "./forge"
import { findRecipe, type ForgeData } from "./forgePlaces"
import { costText, lockText, materialsShort } from "./forgeRecipeRules"
import {
  bonusDifference,
  equipmentHeading,
  findForgeItem,
  holeStones,
  LowRatePercent,
  RecoverPercent,
  refineStonesOfLevel,
  refineSuccessPercent,
  stackRows,
  stoneSeries,
} from "./forgeRules"
import { makeableCount, resultTitle } from "./forgeSynthesis"
import { bonusTags, noteTag, rangeTags, stoneTags, textTag, type ForgeTag } from "./forgeTags"
import { formatNumber } from "./format"
import {
  bagSlotsOf,
  categoryLabel,
  failureText,
  firstKnownReason,
  ForgeToolNames,
  ForgeTools,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  type StatBonus,
} from "./inventory"

// 洛岡在前層說的話：每個動作的確認、結果與下一次，以及失敗（規格 forge-screen）

// 要送出的一次動作，帶著玩家選的東西；stoneId 是道具，不是背包的格子
export type ForgeStep =
  | {
      readonly kind: "refine"
      readonly inventoryId: number
      readonly stoneId: string
      readonly useSafeStone: boolean
    }
  | {
      readonly kind: "socket"
      readonly inventoryId: number
      readonly hole: number
      readonly stoneId: string
    }
  | { readonly kind: "remove"; readonly inventoryId: number; readonly hole: number }
  | { readonly kind: "drill"; readonly inventoryId: number }
  | { readonly kind: "synthesis"; readonly recipeId: string; readonly count: number }
type StepOf<Kind extends ForgeStep["kind"]> = Extract<ForgeStep, { kind: Kind }>

type NamedStone = { readonly itemId: string; readonly name: string }

export type ForgeOutcome =
  | {
      readonly kind: "refine"
      readonly inventoryId: number
      readonly success: boolean
      readonly usedSafeStone: boolean
      readonly stone: NamedStone
      readonly rolled: StatBonus
    }
  | {
      readonly kind: "socket"
      readonly inventoryId: number
      readonly stoneName: string
      readonly rolled: StatBonus
    }
  | { readonly kind: "remove"; readonly stone: NamedStone; readonly recovered: boolean }
  | { readonly kind: "drill"; readonly inventoryId: number; readonly success: boolean }
  | {
      readonly kind: "synthesis"
      readonly recipeId: string
      readonly successes: number
      readonly attempts: number
      readonly cost: number
    }
type OutcomeOf<Kind extends ForgeOutcome["kind"]> = Extract<ForgeOutcome, { kind: Kind }>

export type TalkPicture = { readonly itemId: string; readonly category: ItemCategory }

// 資料卡由上往下的內容，沒有的不畫
export type TalkCard = {
  readonly heading?: TalkPicture & {
    readonly title: string
    readonly subtitle: string
    // 裝備圖上的孔
    readonly stones: readonly (string | null)[]
  }
  // 大箭頭的兩邊
  readonly arrow?: readonly [string, string]
  readonly gains?: readonly (TalkPicture & { readonly name: string; readonly quantity: string })[]
  readonly lines?: readonly {
    readonly label: string
    readonly value: string
    readonly tone?: "good" | "bad"
  }[]
  readonly sections?: readonly { readonly title: string; readonly tags: readonly ForgeTag[] }[]
  // 結果卡：下一次要用的，或不能再做的原因
  readonly next?: readonly ForgeTag[]
  readonly safeStone?: { readonly owned: number; readonly on: boolean }
  readonly count?: { readonly value: number; readonly maximum: number }
}

export type ForgeTalk = {
  readonly result?: { readonly kind: "success" | "failure" | "warning"; readonly text: string }
  readonly line: string
  readonly card: TalkCard
  // 第一個選項；step 是按了要送出的，不能做時是 null
  readonly action: {
    readonly label: string
    readonly danger?: boolean
    readonly step: ForgeStep | null
  } | null
  // 關掉的選項；沒有選項時是 null，點哪裡都關掉
  readonly close: "取消" | "好了" | null
}

const headingOf = (item: InventoryItem, worn: boolean): TalkCard["heading"] => ({
  itemId: item.itemId,
  category: item.category,
  stones: holeStones(item),
  ...equipmentHeading(item, worn),
})
const isWorn = ({ equipment }: InventoryVo, inventoryId: number) =>
  equipment.some(({ item }) => item.inventoryId === inventoryId)
const stoneHeading = ({ itemId, name }: NamedStone, subtitle: string): TalkCard["heading"] => ({
  itemId,
  category: "Stone",
  title: name,
  subtitle,
  stones: [],
})

const ownedText = (inventory: InventoryVo, itemId: string) =>
  `持有 ${formatNumber(countInBag(inventory, itemId))}`

const refineArrow = ({ refineLevel }: InventoryItem) =>
  [`+${refineLevel}`, `+${refineLevel + 1}`] as const
const holeArrow = ({ holes }: InventoryItem) => [`${holes} 孔`, `${holes + 1} 孔`] as const

const rateLine = (percent: number) =>
  ({
    label: "成功率",
    value: `${percent}%`,
    tone: percent < LowRatePercent ? "bad" : "good",
  }) as const
const rateTag = (percent: number): ForgeTag => ({
  kind: "stat",
  name: "成功率",
  value: `${percent}%`,
  negative: percent < LowRatePercent,
})

const nextLevelStones = (item: InventoryItem, inventory: InventoryVo) =>
  stackRows(refineStonesOfLevel(inventory, item.refineLevel + 1)).map(({ first }) => first)

const confirmRefine = (step: StepOf<"refine">, { inventory }: ForgeData): ForgeTalk | null => {
  const item = findForgeItem(inventory, step.inventoryId)
  if (item === null) return null
  const stone = nextLevelStones(item, inventory).find(({ itemId }) => itemId === step.stoneId)
  if (stone === undefined) return null
  const percent = refineSuccessPercent(item.refineLevel + 1)
  return {
    line:
      percent < LowRatePercent ? "這一級不好敲，\n碎了可別怪我。" : "要敲上去了。\n準備好了嗎？",
    card: {
      heading: headingOf(item, isWorn(inventory, item.inventoryId)),
      arrow: refineArrow(item),
      sections: [{ title: stone.name, tags: rangeTags(stone.refineRanges) }],
      lines: [rateLine(percent)],
      safeStone: {
        owned: countInBag(inventory, ForgeTools.safeRefineStone),
        on: step.useSafeStone,
      },
    },
    action: { label: "精鍊", step },
    close: "取消",
  }
}

const confirmSocket = (step: StepOf<"socket">, { inventory }: ForgeData): ForgeTalk | null => {
  const item = findForgeItem(inventory, step.inventoryId)
  const stone = bagSlotsOf(inventory, "Stone").items.find(({ itemId }) => itemId === step.stoneId)
  if (item === null || stone === undefined) return null
  return {
    line: "這顆配得不錯。\n要鑲上去嗎？",
    card: {
      heading: headingOf(item, isWorn(inventory, item.inventoryId)),
      sections: [{ title: stone.name, tags: stoneTags(stone.stone) }],
    },
    action: { label: "鑲嵌", step },
    close: "取消",
  }
}

const socketAt = (inventory: InventoryVo, inventoryId: number, hole: number) =>
  findForgeItem(inventory, inventoryId)?.sockets.find((socket) => socket.hole === hole) ?? null

const confirmRemove = (step: StepOf<"remove">, { inventory }: ForgeData): ForgeTalk | null => {
  const socket = socketAt(inventory, step.inventoryId, step.hole)
  if (socket === null) return null
  const canRemove = countInBag(inventory, ForgeTools.stoneRemover) > 0
  return {
    result: { kind: "warning", text: "魔石可能會碎" },
    line: canRemove ? "拆下來的石頭\n大多保不住，要拆嗎？" : "沒有拆石頭的工具，\n我拆不下來。",
    card: {
      heading: stoneHeading({ itemId: socket.stoneId, name: socket.stoneName }, "魔石"),
      sections: [{ title: "拆下後失去", tags: bonusTags(socket.rolled) }],
      lines: [
        { label: "魔石回收", value: `${RecoverPercent}%`, tone: "bad" },
        {
          label: ForgeToolNames.stoneRemover,
          value: ownedText(inventory, ForgeTools.stoneRemover),
          tone: canRemove ? undefined : "bad",
        },
      ],
    },
    action: { label: "拆下", danger: true, step: canRemove ? step : null },
    close: "取消",
  }
}

const confirmDrill = (step: StepOf<"drill">, { inventory }: ForgeData): ForgeTalk | null => {
  const item = findForgeItem(inventory, step.inventoryId)
  if (item === null) return null
  return {
    line: "打孔全看運氣。\n要試試嗎？",
    card: {
      heading: headingOf(item, isWorn(inventory, item.inventoryId)),
      arrow: holeArrow(item),
      lines: [
        rateLine(DrillSuccessPercent),
        {
          label: ForgeToolNames.holeDriller,
          value: ownedText(inventory, ForgeTools.holeDriller),
        },
      ],
    },
    action: { label: "鑽孔", step },
    close: "取消",
  }
}

const confirmSynthesis = (step: StepOf<"synthesis">, data: ForgeData): ForgeTalk | null => {
  const recipe = findRecipe(data, step.recipeId)
  if (recipe === null) return null
  return {
    line: "材料給我，\n剩下的交給爐子。",
    card: {
      heading: {
        itemId: recipe.resultItemId,
        category: recipe.resultCategory,
        title: resultTitle(recipe),
        subtitle: categoryLabel(recipe.resultCategory),
        stones: [],
      },
      lines: [rateLine(recipe.successRate), { label: "花費", value: costText(recipe, step.count) }],
      count: { value: step.count, maximum: Math.max(step.count, makeableCount(recipe, data)) },
    },
    action: { label: "合成", step },
    close: "取消",
  }
}

// 要確認的東西已經不在時是 null
export const confirmationTalk = (step: ForgeStep, data: ForgeData): ForgeTalk | null => {
  switch (step.kind) {
    case "refine":
      return confirmRefine(step, data)
    case "socket":
      return confirmSocket(step, data)
    case "remove":
      return confirmRemove(step, data)
    case "drill":
      return confirmDrill(step, data)
    case "synthesis":
      return confirmSynthesis(step, data)
  }
}

const refineBonusOf = (inventory: InventoryVo, inventoryId: number) =>
  findForgeItem(inventory, inventoryId)?.refineBonus ?? zeroBonus

// before 是送出時的資料：這次擲出什麼＝前後的精鍊加成相減
export const refineOutcome = (
  step: StepOf<"refine">,
  before: ForgeData,
  { success, inventory }: ForgeResultVo,
): OutcomeOf<"refine"> => ({
  kind: "refine",
  inventoryId: step.inventoryId,
  success,
  usedSafeStone: step.useSafeStone,
  stone: {
    itemId: step.stoneId,
    name:
      bagSlotsOf(before.inventory, "RefineStone").items.find(
        ({ itemId }) => itemId === step.stoneId,
      )?.name ?? "",
  },
  rolled: bonusDifference(
    refineBonusOf(before.inventory, step.inventoryId),
    refineBonusOf(inventory, step.inventoryId),
  ),
})

export const socketOutcome = (
  { inventoryId, hole }: StepOf<"socket">,
  inventory: InventoryVo,
): OutcomeOf<"socket"> => {
  const socket = socketAt(inventory, inventoryId, hole)
  return {
    kind: "socket",
    inventoryId,
    stoneName: socket?.stoneName ?? "",
    rolled: socket?.rolled ?? zeroBonus,
  }
}

export const removeOutcome = (
  { inventoryId, hole }: StepOf<"remove">,
  before: ForgeData,
  { recovered }: UnsocketVo,
): OutcomeOf<"remove"> => {
  const socket = socketAt(before.inventory, inventoryId, hole)
  return {
    kind: "remove",
    stone: { itemId: socket?.stoneId ?? "", name: socket?.stoneName ?? "" },
    recovered,
  }
}

export const drillOutcome = (
  { inventoryId }: StepOf<"drill">,
  { success }: ForgeResultVo,
): OutcomeOf<"drill"> => ({ kind: "drill", inventoryId, success })

export const synthesisOutcome = (
  { recipeId }: StepOf<"synthesis">,
  { successes, attempts, cost }: SynthesisVo,
): OutcomeOf<"synthesis"> => ({ kind: "synthesis", recipeId, successes, attempts, cost })

// 下一次要送出什麼、卡上怎麼寫，或不能再做的原因
export type NextAttempt =
  { readonly step: ForgeStep; readonly tags: readonly ForgeTag[] } | { readonly reason: string }

const nextRefine = (outcome: OutcomeOf<"refine">, { inventory }: ForgeData): NextAttempt => {
  const item = findForgeItem(inventory, outcome.inventoryId)
  if (item === null) return { reason: failureText(["ITEM_NOT_FOUND"]) }
  if (isAtRefineMaximum(item)) return { reason: `已達上限 +${item.refineMax}` }
  const level = item.refineLevel + 1
  const stones = nextLevelStones(item, inventory)
  const isSameKind = ({ name }: NamedStone) => stoneSeries(name) === stoneSeries(outcome.stone.name)
  const stone = stones.find(isSameKind) ?? stones[0]
  if (stone === undefined) return { reason: noStoneText(level) }
  const hasSafeStone = countInBag(inventory, ForgeTools.safeRefineStone) > 0
  const useSafeStone = outcome.usedSafeStone && hasSafeStone
  return {
    step: { kind: "refine", inventoryId: item.inventoryId, stoneId: stone.itemId, useSafeStone },
    tags: [
      textTag(isSameKind(stone) ? stone.name : `改用 ${stone.name}`),
      ...(useSafeStone ? [textTag(ForgeToolNames.safeRefineStone)] : []),
      rateTag(refineSuccessPercent(level)),
      ...(outcome.usedSafeStone && !hasSafeStone
        ? [noteTag(`${ForgeToolNames.safeRefineStone}用完了`)]
        : []),
    ],
  }
}

const nextDrill = ({ inventoryId }: OutcomeOf<"drill">, { inventory }: ForgeData): NextAttempt => {
  const item = findForgeItem(inventory, inventoryId)
  if (item === null) return { reason: failureText(["ITEM_NOT_FOUND"]) }
  if (item.holes >= MaxHoles) return { reason: "孔已滿" }
  if (countInBag(inventory, ForgeTools.holeDriller) === 0)
    return { reason: `${ForgeToolNames.holeDriller}用完了` }
  return {
    step: { kind: "drill", inventoryId },
    tags: [textTag(ownedText(inventory, ForgeTools.holeDriller)), rateTag(DrillSuccessPercent)],
  }
}

const nextSynthesis = (
  { recipeId, attempts }: OutcomeOf<"synthesis">,
  data: ForgeData,
): NextAttempt => {
  const recipe = findRecipe(data, recipeId)
  if (recipe === null) return { reason: failureText(["ITEM_NOT_FOUND"]) }
  const locked = lockText(recipe)
  if (locked !== null) return { reason: locked }
  if (materialsShort(recipe, data.inventory, 1)) return { reason: "材料不夠了" }
  const count = Math.min(attempts, makeableCount(recipe, data))
  if (count === 0) return { reason: "金錢不夠了" }
  return {
    step: { kind: "synthesis", recipeId, count },
    tags: [textTag(`${formatNumber(count)} 次`)],
  }
}

export const nextAttempt = (
  outcome: OutcomeOf<"refine" | "drill" | "synthesis">,
  data: ForgeData,
): NextAttempt => {
  switch (outcome.kind) {
    case "refine":
      return nextRefine(outcome, data)
    case "drill":
      return nextDrill(outcome, data)
    case "synthesis":
      return nextSynthesis(outcome, data)
  }
}

const nextTags = (next: NextAttempt) => ("reason" in next ? [noteTag(next.reason)] : next.tags)
const nextStep = (next: NextAttempt) => ("reason" in next ? null : next.step)

const refineTalk = (outcome: OutcomeOf<"refine">, data: ForgeData): ForgeTalk | null => {
  const item = findForgeItem(data.inventory, outcome.inventoryId)
  if (item === null) return null
  const next = nextRefine(outcome, data)
  const { success, usedSafeStone, stone, rolled } = outcome
  const failedLine = usedSafeStone
    ? "安全石替它擋下了，\n精鍊石還在。"
    : "石頭碎了。\n裝備沒事，放心。"
  const successLine = item.category === "Weapon" ? "成了！\n這把更利了。" : "成了！\n這件更結實了。"
  return {
    result: success ? { kind: "success", text: "精鍊成功" } : { kind: "failure", text: "精鍊失敗" },
    line: success ? successLine : failedLine,
    card: {
      heading: headingOf(item, false),
      // 還能再做時，箭頭是下一次要做的
      ...("reason" in next ? {} : { arrow: refineArrow(item) }),
      sections: [
        ...(success
          ? [
              { title: "剛才加上", tags: bonusTags(rolled) },
              { title: "精鍊加成合計", tags: bonusTags(item.refineBonus) },
            ]
          : [
              {
                title: "碎了",
                tags: [textTag(usedSafeStone ? ForgeToolNames.safeRefineStone : stone.name)],
              },
            ]),
      ],
      next: nextTags(next),
    },
    action: { label: "再精鍊", step: nextStep(next) },
    close: "好了",
  }
}

const socketTalk = (outcome: OutcomeOf<"socket">, { inventory }: ForgeData): ForgeTalk | null => {
  const item = findForgeItem(inventory, outcome.inventoryId)
  if (item === null) return null
  return {
    result: { kind: "success", text: "鑲嵌完成" },
    line: "嵌得剛剛好。",
    card: {
      heading: headingOf(item, false),
      sections: [{ title: outcome.stoneName, tags: bonusTags(outcome.rolled) }],
    },
    action: null,
    close: null,
  }
}

const removeTalk = ({ stone, recovered }: OutcomeOf<"remove">): ForgeTalk => ({
  result: recovered
    ? { kind: "success", text: "魔石回收了" }
    : { kind: "failure", text: "魔石碎了" },
  line: recovered ? "運氣不錯，\n石頭完好無缺。" : "石頭碎了，\n不過孔空出來了。",
  card: { heading: stoneHeading(stone, recovered ? "回到背包" : "碎了") },
  action: null,
  close: null,
})

const drillTalk = (outcome: OutcomeOf<"drill">, data: ForgeData): ForgeTalk | null => {
  const item = findForgeItem(data.inventory, outcome.inventoryId)
  if (item === null) return null
  const next = nextDrill(outcome, data)
  return {
    result: outcome.success
      ? { kind: "success", text: "鑽孔成功" }
      : { kind: "failure", text: "鑽孔失敗" },
    line: outcome.success ? "打通了！\n又能多放一顆。" : "沒打穿。\n裝備沒事，放心。",
    card: {
      heading: headingOf(item, false),
      ...("reason" in next ? {} : { arrow: holeArrow(item) }),
      next: nextTags(next),
    },
    action: { label: "再鑽孔", step: nextStep(next) },
    close: "好了",
  }
}

const synthesisTalk = (outcome: OutcomeOf<"synthesis">, data: ForgeData): ForgeTalk | null => {
  const recipe = findRecipe(data, outcome.recipeId)
  if (recipe === null) return null
  const { successes, attempts, cost } = outcome
  const next = nextSynthesis(outcome, data)
  const failures = attempts - successes
  return {
    result:
      successes > 0 ? { kind: "success", text: "合成成功" } : { kind: "failure", text: "合成失敗" },
    line: successes > 0 ? "出爐了，\n拿去看看。" : "爐子沒給面子，\n材料都燒掉了。",
    card: {
      gains:
        successes > 0
          ? [
              {
                itemId: recipe.resultItemId,
                category: recipe.resultCategory,
                name: recipe.resultName,
                quantity: `×${formatNumber(successes * recipe.resultQuantity)}`,
              },
            ]
          : [],
      lines: [
        {
          label: "成功",
          value: `${formatNumber(successes)} 次`,
          tone: successes > 0 ? "good" : undefined,
        },
        ...(failures > 0
          ? [{ label: "失敗", value: `${formatNumber(failures)} 次`, tone: "bad" as const }]
          : []),
        { label: "花費", value: formatNumber(cost) },
      ],
      next: nextTags(next),
    },
    action: { label: "再合成", step: nextStep(next) },
    close: "好了",
  }
}

export const outcomeTalk = (outcome: ForgeOutcome, data: ForgeData): ForgeTalk | null => {
  switch (outcome.kind) {
    case "refine":
      return refineTalk(outcome, data)
    case "socket":
      return socketTalk(outcome, data)
    case "remove":
      return removeTalk(outcome)
    case "drill":
      return drillTalk(outcome, data)
    case "synthesis":
      return synthesisTalk(outcome, data)
  }
}

// 背包滿的時候是哪一類的格子滿了
export const bagCategoryOf = (step: ForgeStep, data: ForgeData): ItemCategory | null => {
  if (step.kind === "remove") return "Stone"
  return step.kind === "synthesis"
    ? (findRecipe(data, step.recipeId)?.resultCategory ?? null)
    : null
}

// reasons 為 null 表示沒連到伺服器；只說第一個認得的原因
export const failureTalk = (
  reasons: readonly string[] | null,
  bagCategory: ItemCategory | null,
): { readonly text: string; readonly line: string } => {
  const text = failureText(reasons)
  switch (firstKnownReason(reasons)) {
    case undefined:
      return { text, line: "風箱卡住了，\n等一下再來一次。" }
    case "BAG_FULL":
      return {
        text: bagCategory === null ? text : `${categoryLabel(bagCategory)}的格子滿了`,
        line: "先騰出位置，\n我再動手。",
      }
    case "NOT_ENOUGH_MONEY":
      return { text, line: "工錢不夠，\n攢夠了再來。" }
    default:
      return { text, line: "東西不在了？\n再找找看。" }
  }
}
