import { effectBlock, statsAfter } from "../../game/bagCard"
import { bonusDifferences, detailRequirements } from "../../game/bagText"
import { holeStones } from "../../game/forgeRules"
import {
  categoryLabel,
  comparisonBaseline,
  equippedIn,
  isEquipment,
  refinedName,
  type EquipmentSlot,
  type InventoryItem,
} from "../../game/inventory"
import { bonusTags } from "../../game/itemTags"
import { ItemTags } from "../items/ItemTags"
import { CardHeading } from "../kit/CardHeading"
import { LockButton } from "../kit/InstanceLock"
import { PictureFrame } from "../kit/PictureFrame"
import { StatLines } from "../kit/StatLines"
import { BagItemPicture } from "./BagItemPicture"
import { CardSection } from "./CardSection"
import type { BagData } from "./EquipmentPage"
import { SocketHole } from "./SocketHole"

type Props = {
  item: InventoryItem
  location: "bag" | EquipmentSlot
  data: BagData
  onToggleLock: () => void
}

const list = "m-0 list-none p-0 text-[13px] leading-[1.75] tabular-nums"
const struckLook = "[&_*]:text-secondary-300 [&_*]:line-through"

const subtitleOf = (item: InventoryItem, worn: boolean) =>
  [
    categoryLabel(item.category),
    ...(worn ? ["裝備中"] : []),
    ...(item.locked ? ["已鎖定"] : []),
    ...(isEquipment(item.category) ? [] : [`持有 ${item.quantity}`]),
  ].join("・")

// 失效的裝備整段劃掉
const struckProps = (struck: boolean) => ({
  className: `${list} ${struck ? struckLook : ""}`,
  "data-struck": struck ? "" : undefined,
})

// 道具卡：這一件是什麼、換上（拿下來）會怎樣；有內容的段才出現
export const ItemCard = ({
  item,
  location,
  onToggleLock,
  data: { inventory, character, jobNames },
}: Props) => {
  const worn = location !== "bag"
  const inactive = worn && equippedIn(inventory, location)?.active === false
  const equipment = isEquipment(item.category)
  const bonuses = equipment
    ? bonusDifferences(item, worn ? "worn" : comparisonBaseline(inventory, item.category))
    : []
  const requirements = equipment ? detailRequirements(item, character, inventory, jobNames) : []
  const after = statsAfter(character, inventory, item, location)
  const { weaponSkill } = item
  const stones = holeStones(item)
  const effect = effectBlock(item)
  return (
    <div role="group" aria-label="卡片">
      <div className="flex items-center justify-between gap-[6px] wrap-anywhere">
        <CardHeading
          picture={
            <PictureFrame unmet={requirements.some(({ met }) => !met)}>
              <BagItemPicture item={item} />
            </PictureFrame>
          }
          title={refinedName(item)}
          subtitle={subtitleOf(item, worn)}
        />
        {equipment && (
          <LockButton name={refinedName(item)} locked={item.locked} onClick={onToggleLock} />
        )}
      </div>
      {bonuses.length > 0 && (
        <CardSection title="能力">
          <StatLines
            struck={inactive}
            lines={bonuses.map(({ label, value, difference }) => ({
              name: label,
              value,
              difference: difference ?? undefined,
            }))}
          />
        </CardSection>
      )}
      {requirements.length > 0 && (
        <CardSection title="裝備條件">
          <ul className={list}>
            {requirements.map(({ label, value, met }) => (
              <li
                key={label}
                className={`relative flex items-baseline ${met ? "" : "text-error-300"}`}
                data-unmet={met ? undefined : ""}
              >
                <span className="flex-1">{label}</span>
                <b className="font-bold">
                  {value}
                  {!met && <span className="sr-only">（未達到）</span>}
                </b>
              </li>
            ))}
          </ul>
        </CardSection>
      )}
      {after.length > 0 && (
        <CardSection title={worn ? "拿下來之後" : "換上之後"}>
          <StatLines lines={after} />
        </CardSection>
      )}
      {weaponSkill !== null && (
        <CardSection title="附帶技能">
          <ul {...struckProps(inactive)}>
            <li className="flex items-baseline">
              <span className="flex-1">{`${weaponSkill.name} Lv ${weaponSkill.level}`}</span>
              <b className="font-bold text-success-200">{`發動率 ${weaponSkill.rate}%`}</b>
            </li>
          </ul>
        </CardSection>
      )}
      {stones.length > 0 && (
        <CardSection title="鑲嵌">
          <ul {...struckProps(inactive)}>
            {stones.map((stoneId, index) => {
              const socket = item.sockets.find(({ hole }) => hole === index + 1)
              return (
                <li key={index} className="grid grid-cols-[18px_1fr] items-center gap-x-[7px]">
                  <span className="size-[16px]">
                    <SocketHole stoneId={stoneId} />
                  </span>
                  <span className={socket === undefined ? "text-secondary-200" : "font-bold"}>
                    {socket?.stoneName ?? "空孔"}
                  </span>
                  {socket !== undefined && (
                    <span className="col-start-2 mt-px mb-[4px] flex flex-wrap gap-[4px]">
                      <ItemTags tags={bonusTags(socket.rolled)} />
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </CardSection>
      )}
      {effect !== null && (
        <CardSection title={effect.heading}>
          <span className="my-[2px] flex flex-wrap gap-[4px]">
            <ItemTags tags={effect.tags} />
          </span>
        </CardSection>
      )}
    </div>
  )
}
