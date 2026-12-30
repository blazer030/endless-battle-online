import type { CSSProperties } from "react"
import { equipmentRows, fitTags, type EquipmentRow } from "../../game/bagCard"
import { statsWith } from "../../game/bagStats"
import type { JobNames } from "../../game/bagText"
import type { CharacterVo } from "../../game/character"
import { equipmentSlotIds, type EquipmentSlot, type InventoryVo } from "../../game/inventory"
import {
  PanelAppearMilliseconds,
  PlaceholderPulseMilliseconds,
  TalkScrimMilliseconds,
} from "../../motion/timings"
import { ItemTags } from "../items/ItemTags"
import { useBehindTalk } from "../kit/behindTalk"
import { plainButton, serif } from "../kit/classes"
import { LockMark } from "../kit/InstanceLock"
import { PictureFrame } from "../kit/PictureFrame"
import { StatusTag } from "../kit/StatusTag"
import { BagItemPicture } from "./BagItemPicture"
import { categoryIcons } from "./categoryIcons"
import { EquipmentStats } from "./EquipmentStats"

export type BagData = {
  readonly inventory: InventoryVo
  readonly character: CharacterVo
  // 一開始只有自己的職業
  readonly jobNames: JobNames
}

type Props = {
  open: boolean
  // 還沒讀到是 null
  data: BagData | null
  // 第幾次從入口進來：再進來從最上面看
  visit: number
  onSelect: (slot: EquipmentSlot) => void
}

// 左邊一條部位軌（菱形與直線），右邊是那個部位的裝備
const rowLook =
  "relative box-border grid h-[54px] w-full grid-cols-[44px_1fr] items-center gap-x-[15px] rounded-[3px] bg-transparent bg-[linear-gradient(90deg,--alpha(var(--color-black)/88%)_40px,--alpha(var(--color-black)/72%)_40px)] pr-[12px] pl-[55px] text-left text-secondary-50 before:absolute before:top-1/2 before:left-[36px] before:size-[8px] before:-translate-y-1/2 before:rotate-45 before:bg-tertiary-300 after:absolute after:inset-y-0 after:left-[40px] after:w-px after:bg-[linear-gradient(transparent,var(--color-tertiary-300),transparent)]"

const Row = ({ row, onSelect }: { row: EquipmentRow; onSelect: () => void }) => {
  const { slot, slotName, title, tags, worn } = row
  const inactive = worn?.active === false
  const id = `bag-row-${slot}`
  return (
    <button
      type="button"
      className={`${plainButton} ${rowLook} transition-[scale,filter] duration-100 hover:brightness-112 active:scale-[.985] active:brightness-85`}
      aria-labelledby={`${id}-slot ${id}-name`}
      aria-describedby={`${id}-state ${id}-tags`}
      onClick={onSelect}
    >
      <span
        className="absolute top-1/2 left-[9px] size-[22px] -translate-y-1/2 bg-tertiary-200 [mask:var(--icon)_center/contain_no-repeat]"
        style={
          {
            "--icon": `url(${categoryIcons[slot]})`,
          } as CSSProperties
        }
        aria-hidden
      />
      {worn === null ? (
        <span className="size-[44px] rounded-[5px] bg-secondary-50/8" />
      ) : (
        <PictureFrame size="medium" unmet={inactive}>
          <BagItemPicture item={worn.item} />
        </PictureFrame>
      )}
      <span className="min-w-0">
        <span className="flex min-w-0 items-center gap-[6px]">
          <span
            id={`${id}-name`}
            className={`truncate leading-[20px] ${worn === null ? "text-[14px] font-medium text-secondary-300" : `${serif} text-[15px] font-bold`}`}
          >
            {title}
          </span>
          <span id={`${id}-state`} className="contents">
            {worn?.item.locked && <LockMark />}
            {inactive && <StatusTag kind="error">失效</StatusTag>}
          </span>
          <span
            id={`${id}-slot`}
            className="ml-auto flex-none pl-[8px] text-[12px] text-secondary-200"
          >
            {slotName}
          </span>
        </span>
        <span
          id={`${id}-tags`}
          className={`mt-[3px] flex gap-[4px] overflow-hidden ${inactive ? "[&_*]:text-secondary-300 [&_*]:line-through" : ""}`}
          data-struck={inactive ? "" : undefined}
        >
          <ItemTags tags={fitTags(tags)} />
        </span>
      </span>
    </button>
  )
}

// 裝備頁：上面固定的能力區，下面六個部位的列（只有列會捲）
export const EquipmentPage = ({ open, data, visit, onSelect }: Props) => (
  <section
    className={`kit-panel absolute inset-x-[8px] top-[56px] bottom-0 flex flex-col text-secondary-50 starting:opacity-0 ${open ? "" : "invisible opacity-0"}`}
    style={
      {
        "--appear": `${PanelAppearMilliseconds}ms`,
        "--focus": `${TalkScrimMilliseconds}ms`,
        "--pulse": `${PlaceholderPulseMilliseconds}ms`,
      } as CSSProperties
    }
    aria-label="裝備"
    inert={!open}
    {...useBehindTalk()}
  >
    <EquipmentStats
      stats={data === null ? null : statsWith(data.character, data.inventory, null)}
    />
    <h2
      className={`m-0 mt-[6px] mb-[4px] flex h-[22px] flex-none items-center gap-[10px] bg-[linear-gradient(90deg,transparent,--alpha(var(--color-black)/60%)_30%,--alpha(var(--color-black)/60%)_70%,transparent)] ${serif} text-[15px] leading-none font-bold text-tertiary-100 before:h-px before:flex-1 before:bg-[linear-gradient(90deg,transparent,var(--color-tertiary-300))] after:h-px after:flex-1 after:bg-[linear-gradient(270deg,transparent,var(--color-tertiary-300))]`}
    >
      目前裝備
    </h2>
    <div
      key={visit}
      className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto overscroll-contain pb-[16px] [mask:linear-gradient(0deg,transparent_0,var(--color-black)_16px)]"
      data-testid="equipment-rows"
    >
      <ul className="m-0 grid list-none gap-[6px] p-0">
        {data === null
          ? equipmentSlotIds.map((slot) => (
              <li key={slot} className={rowLook} data-testid="placeholder-row">
                <span className="kit-placeholder size-[44px] rounded-[5px] bg-secondary-50/10" />
                <span className="kit-placeholder h-[14px] w-[112px] rounded-[3px] bg-secondary-50/10" />
              </li>
            ))
          : equipmentRows(data.inventory).map((row) => (
              <li key={row.slot}>
                <Row row={row} onSelect={() => onSelect(row.slot)} />
              </li>
            ))}
      </ul>
    </div>
  </section>
)
