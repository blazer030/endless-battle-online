import type { ReactNode } from "react"
import { DefaultExpansionStep, expansionTickets } from "../../game/bag"
import {
  batchSaleTalk,
  boxTalk,
  entranceTalk,
  expansionTalk,
  hatchTalk,
  inactiveQuestionTalk,
  itemCardTalk,
  levelUpTalk,
  loadFailureTalk,
  saleTalk,
  stableFullTalk,
  type BagOption,
  type BagTalk,
  type CardOrigin,
  type ItemCardAction,
  type Talk,
} from "../../game/bagTalk"
import { hatchedPetTags, obtainedTags } from "../../game/bagCard"
import { saleRows, type BatchSelection } from "../../game/batchSale"
import type { LevelUpReport } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import { portraitOffset } from "../../game/characterScreen"
import type { WornEquipment } from "../../game/equipmentActivity"
import {
  bagSlotsOf,
  type EquipmentSlot,
  type HatchedPet,
  type InventoryItem,
  type ItemCategory,
  type ObtainedItem,
} from "../../game/inventory"
import { portraitKey } from "../../game/portrait"
import { portraitFigure } from "../../render/portraitFigure"
import { ContentImage } from "../ContentImage"
import type { DialogueBoxProps } from "../kit/DialogueBox"
import { TalkLayer } from "../kit/TalkLayer"
import { BatchSaleCard } from "./BatchSaleCard"
import type { BagData } from "./EquipmentPage"
import { ExpansionCard, type CapacityGrowth } from "./ExpansionCard"
import { InactiveEquipmentCard } from "./InactiveEquipmentCard"
import { SocketedItemPicture } from "../items/SocketedItemPicture"
import { ItemCard } from "./ItemCard"
import { LevelUpCard } from "./LevelUpCard"
import { GainedShowcase, type Gained } from "./GainedShowcase"
import { SaleCard } from "./SaleCard"

// 開著的道具卡：哪一件、在背包裡還是身上哪一欄、從哪裡開的
export type ItemCardStep = {
  readonly kind: "card"
  readonly item: InventoryItem
  readonly location: "bag" | EquipmentSlot
  readonly origin: CardOrigin
}

// 換上或卸下會讓這些裝備失效，先問
export type InactiveQuestionStep = {
  readonly kind: "question"
  readonly action: "equip" | "unequip"
  readonly card: ItemCardStep
  readonly equipment: readonly WornEquipment[]
  // 什麼時候開始問的（performance.now()）
  readonly askedAt: number
}

export type SaleStep = {
  readonly kind: "sale"
  readonly card: ItemCardStep
  readonly quantity: number
}

// growth 是這一步裡最後一次擴充成功，剛打開時沒有
export type ExpansionStep = {
  readonly kind: "expansion"
  readonly category: ItemCategory
  readonly growth: CapacityGrowth | null
}

// 開了哪個箱子、拿到什麼、同一種還剩幾個
export type BoxStep = {
  readonly kind: "box"
  readonly box: InventoryItem
  readonly obtained: readonly ObtainedItem[]
  readonly left: number
  readonly next: InventoryItem | null
  readonly serial: number
}

// 孵出誰、同一種還剩幾顆
export type HatchStep = {
  readonly kind: "hatch"
  readonly pet: HatchedPet
  readonly left: number
  readonly next: InventoryItem | null
  readonly serial: number
}

// 動作的結果；next 是點掉之後接著說的，沒有就收起
export type OutcomeStep = {
  readonly kind: "outcome"
  readonly speech: BagTalk
  readonly serial: number
  readonly next: BagStep | null
}

// 重讀失敗先留住原本看的內容，只能重讀，不能重送動作
export type PendingStep =
  ItemCardStep | SaleStep | ExpansionStep | { readonly kind: "batchSale" } | null

// 主角在前層說的事；serial 是第幾次的結果
export type BagStep =
  | { readonly kind: "entrance" }
  | { readonly kind: "loadFailure"; readonly serial: number; readonly pending?: PendingStep }
  | ItemCardStep
  | InactiveQuestionStep
  | OutcomeStep
  | SaleStep
  | { readonly kind: "batchSale" }
  | ExpansionStep
  | BoxStep
  | HatchStep
  | { readonly kind: "stableFull"; readonly serial: number }
  | { readonly kind: "levelUp"; readonly report: LevelUpReport; readonly serial: number }

export type BagStepActions = {
  readonly openPlace: (place: "equipment" | "bag") => void
  readonly retry: (pending?: PendingStep) => void
  readonly toggleLock: (card: ItemCardStep) => void
  readonly leave: () => void
  readonly chooseOnCard: (action: ItemCardAction, card: ItemCardStep) => void
  readonly answerQuestion: (action: "confirm" | "cancel", question: InactiveQuestionStep) => void
  readonly changeSaleQuantity: (quantity: number) => void
  readonly chooseOnSale: (action: "sell" | "cancel", sale: SaleStep) => void
  readonly changeBatchQuantity: (item: InventoryItem, quantity: number) => void
  readonly chooseOnBatchSale: (action: "sell" | "cancel") => void
  readonly chooseOnExpansion: (action: "expand" | "cancel", expansion: ExpansionStep) => void
  readonly chooseOnGained: (action: "again" | "close", step: BoxStep | HatchStep) => void
  readonly chooseOnStableFull: (action: "stable" | "close") => void
  // 說完了：接著說 next，沒有就收起
  readonly proceed: (next: BagStep | null) => void
}

type Props = {
  open: boolean
  step: BagStep
  character: CharacterVo
  // 入口與讀取失敗以外，說話時一定已經讀到
  data: BagData | null
  batch: BatchSelection | null
  actions: BagStepActions
  children: ReactNode
}

const PortraitHeight = 560
const FeetCenter = 122

// 不同職業的立繪寬度不同，讓腳的中心都落在同一個地方
const portraitOf = ({ jobId, sex }: CharacterVo) => {
  const key = portraitKey(jobId, sex)
  return {
    portraitKey: key,
    height: PortraitHeight,
    left:
      FeetCenter -
      portraitFigure(key, PortraitHeight).width / 2 -
      portraitOffset(jobId, sex) * PortraitHeight,
  }
}

const speech = (name: string, { line, result }: BagTalk, serial = 0) => ({
  name,
  line,
  result: result && { ...result, serial },
})

const waysBack: readonly string[] = ["cancel", "close", "leave"]

const optionsOf = <Action extends string>(
  options: readonly BagOption<Action>[],
  onSelect: (action: Action) => void,
) =>
  options.map(({ action, ...option }) => ({
    ...option,
    isWayBack: waysBack.includes(action),
    onSelect: () => onSelect(action),
  }))

const choice = <Action extends string>(
  name: string,
  talk: Talk<Action>,
  onSelect: (action: Action) => void,
  serial?: number,
) => ({ ...speech(name, talk, serial), options: optionsOf(talk.options, onSelect) })

type Dialogue = DialogueBoxProps & { showcase?: ReactNode }

// 開箱、孵蛋：得到的東西放大站在中間；沒有同一種了就點一下收起
const gainedDialogue = (
  { options, ...talk }: Talk<"again" | "close">,
  step: BoxStep | HatchStep,
  { character, actions }: Props,
  gained: readonly Gained[],
): Dialogue => {
  const spoken = {
    ...speech(character.name, talk, step.serial),
    // 每次結果都重新掛上，連續得到一樣的也會再播一次
    showcase: <GainedShowcase key={step.serial} compact={options.length > 0} gained={gained} />,
  }
  return options.length > 0
    ? { ...spoken, options: optionsOf(options, (action) => actions.chooseOnGained(action, step)) }
    : { ...spoken, onAdvance: () => actions.proceed(null) }
}

const dialogueOf = (props: Props): Dialogue => {
  const { step, character, data, batch, actions } = props
  const { name } = character
  const atEntrance = choice(name, entranceTalk, actions.openPlace)
  switch (step.kind) {
    case "entrance":
      return atEntrance
    case "loadFailure":
      return {
        ...choice(
          name,
          loadFailureTalk,
          (action) => (action === "retry" ? actions.retry(step.pending) : actions.leave()),
          step.serial,
        ),
        card: step.pending && (
          <fieldset className="m-0 min-w-0 border-0 p-0" disabled>
            {dialogueOf({ ...props, step: step.pending }).card}
          </fieldset>
        ),
      }
    case "card": {
      if (data === null) return atEntrance
      const { item, location, origin } = step
      return {
        ...choice(name, itemCardTalk(item, location, origin, data), (action) =>
          actions.chooseOnCard(action, step),
        ),
        card: (
          <ItemCard
            item={item}
            location={location}
            data={data}
            onToggleLock={() => actions.toggleLock(step)}
          />
        ),
      }
    }
    case "question":
      return {
        ...choice(name, inactiveQuestionTalk(step.action), (action) =>
          actions.answerQuestion(action, step),
        ),
        card: <InactiveEquipmentCard equipment={step.equipment} />,
      }
    case "outcome":
      return {
        ...speech(name, step.speech, step.serial),
        onAdvance: () => actions.proceed(step.next),
      }
    case "sale": {
      const { item } = step.card
      return {
        ...choice(name, saleTalk(item, step.quantity), (action) =>
          actions.chooseOnSale(action, step),
        ),
        card: (
          <SaleCard
            item={item}
            quantity={step.quantity}
            onQuantityChange={actions.changeSaleQuantity}
          />
        ),
      }
    }
    case "batchSale": {
      if (data === null || batch === null) return atEntrance
      const rows = saleRows(batch, data.inventory)
      return {
        ...choice(name, batchSaleTalk(rows), actions.chooseOnBatchSale),
        card: <BatchSaleCard rows={rows} onQuantityChange={actions.changeBatchQuantity} />,
      }
    }
    case "expansion": {
      if (data === null) return atEntrance
      const { category, growth } = step
      const { quantity: tickets, first } = expansionTickets(data.inventory)
      const slots = first?.amount ?? DefaultExpansionStep
      return {
        ...choice(
          name,
          expansionTalk({ category, tickets, step: slots, expanded: growth !== null }),
          (action) => actions.chooseOnExpansion(action, step),
          growth?.count,
        ),
        card: (
          <ExpansionCard
            category={category}
            capacity={bagSlotsOf(data.inventory, category).capacity}
            step={slots}
            tickets={tickets}
            growth={growth}
          />
        ),
      }
    }
    case "box": {
      const { box, obtained, left } = step
      return gainedDialogue(
        boxTalk(box.name, {
          obtained: obtained.reduce((total, { quantity }) => total + quantity, 0),
          left,
        }),
        step,
        props,
        obtained.map((item) => ({
          kind: "item",
          name: item.quantity > 1 ? `${item.name} ×${item.quantity}` : item.name,
          picture: <SocketedItemPicture itemId={item.itemId} category={item.category} />,
          tags: data === null ? [] : obtainedTags(data.inventory, item),
        })),
      )
    }
    case "hatch": {
      const { pet, left } = step
      return gainedDialogue(hatchTalk(pet.name, left), step, props, [
        {
          kind: "pet",
          name: pet.name,
          rarity: pet.rarity,
          picture: <ContentImage category="monsters" assetKey={pet.monsterId} alt="" />,
          tags: hatchedPetTags(pet),
        },
      ])
    }
    case "stableFull":
      return choice(name, stableFullTalk, actions.chooseOnStableFull, step.serial)
    case "levelUp":
      return {
        ...speech(name, levelUpTalk(step.report), step.serial),
        card: <LevelUpCard report={step.report} />,
        onAdvance: () => actions.proceed(null),
      }
  }
}

export const BagTalkLayer = (props: Props) => (
  <TalkLayer
    open={props.open}
    // 入口後面還沒有東西要壓暗
    dimmed={props.step.kind !== "entrance"}
    isMenu={props.step.kind === "entrance"}
    portrait={portraitOf(props.character)}
    {...dialogueOf(props)}
  >
    {props.children}
  </TalkLayer>
)
