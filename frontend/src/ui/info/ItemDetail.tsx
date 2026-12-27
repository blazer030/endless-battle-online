import {
  abilityTags,
  extraRows,
  headLine,
  itemRow,
  requirementTags,
  sourceGroups,
  type SourceRow,
} from "../../game/infoItemPage"
import type { InfoItem } from "../../game/infoItems"
import { ContentImage } from "../ContentImage"
import { serif } from "../kit/classes"
import { DetailRow } from "./DetailRow"
import { DetailSection } from "./DetailSection"
import { ItemTags } from "./ItemTags"
import { SkillEntry } from "./SkillEntry"

export type DetailLinks = {
  // 還沒有對方的資料、或資料裡沒有那一個時是 undefined
  itemLink: (itemId: string) => (() => void) | undefined
  monsterLink: (monsterId: string) => (() => void) | undefined
  openArea: (areaId: string) => void
}

type Props = {
  item: InfoItem
  items: ReadonlyMap<string, InfoItem>
  links: DetailLinks
}

const column = "flex min-w-0 flex-col gap-[12px] md:gap-[14px]"

export const ItemDetail = ({ item, items, links }: Props) => {
  const tags = abilityTags(item)
  const extras = extraRows(item)
  const requirements = requirementTags(item)
  const groups = sourceGroups(item, items)
  const { weaponSkill, usedIn } = item
  const hasAbilities = tags.length > 0 || extras.length > 0
  const hasLeft = hasAbilities || requirements.length > 0 || weaponSkill !== null
  return (
    <div className="min-h-0 flex-auto overflow-y-auto overscroll-contain [scrollbar-color:--alpha(var(--color-secondary-50)/40%)_transparent] [scrollbar-width:thin]">
      <header className="flex items-center gap-[18px] bg-secondary-50/8 px-[16px] pt-[18px] pb-[20px] md:px-[24px] md:py-[22px]">
        <ContentImage
          category="items"
          assetKey={item.id}
          alt=""
          className="size-[84px] flex-none rounded-[5px] bg-secondary-100"
        />
        <div className="min-w-0">
          <h2
            className={`m-0 ${serif} text-[22px] leading-[1.35] font-black tracking-[.05em] md:text-[26px]`}
          >
            {item.name}
          </h2>
          <p className="m-0 mt-[4px] text-[14px] text-secondary-200">{headLine(item)}</p>
        </div>
      </header>
      <div
        className={`grid items-start gap-[12px] px-[16px] pt-[12px] pb-[28px] md:gap-[14px] md:px-[20px] md:pt-[20px] md:pb-[24px] ${hasLeft ? "md:grid-cols-2" : ""}`}
      >
        {hasLeft && (
          <div className={column}>
            {hasAbilities && (
              <DetailSection title="能力">
                {tags.length > 0 && <ItemTags tags={tags} isLarge />}
                {extras.length > 0 && (
                  <dl className="m-0 grid grid-cols-2 gap-x-[16px] md:gap-x-[24px]">
                    {extras.map(({ label, text }) => (
                      <div
                        key={label}
                        className="flex justify-between gap-[8px] py-[6px] whitespace-nowrap"
                      >
                        <dt className="text-[13px] text-secondary-200 md:text-[14px]">{label}</dt>
                        <dd className="m-0 font-bold tabular-nums">{text}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </DetailSection>
            )}
            {requirements.length > 0 && (
              <DetailSection title="裝備條件">
                <ItemTags tags={requirements} isLarge isOutlined />
              </DetailSection>
            )}
            {weaponSkill !== null && (
              <DetailSection title="附帶技能">
                <SkillEntry
                  name={`${weaponSkill.name} Lv ${weaponSkill.level}`}
                  rate={`發動率 ${weaponSkill.rate}%`}
                  effects={weaponSkill.rows
                    .filter(({ kind }) => kind === "Effect")
                    .map(({ text }) => text)}
                />
              </DetailSection>
            )}
          </div>
        )}
        <div className={column}>
          <DetailSection title="取得方式">
            {groups.length === 0 && (
              <p className="m-0 pb-[8px] font-medium text-error-300">目前沒有取得方式</p>
            )}
            {groups.map(({ title, rows, note }, index) => (
              <div key={index} className="mt-[12px] first-of-type:mt-0">
                <h4 className="m-0 text-[13px] font-bold text-tertiary-100">{title}</h4>
                <RowList label={title} rows={rows} links={links} />
                {note !== undefined && (
                  <small className="block text-[12px] text-secondary-200">{note}</small>
                )}
              </div>
            ))}
          </DetailSection>
          {usedIn.length > 0 && (
            <DetailSection title="可以做成">
              <RowList
                label="可以做成"
                rows={usedIn.map((id) => itemRow(id, items))}
                links={links}
              />
            </DetailSection>
          )}
        </div>
      </div>
    </div>
  )
}

type RowListProps = { label: string; rows: readonly SourceRow[]; links: DetailLinks }

const RowList = ({ label, rows, links }: RowListProps) => (
  <ul className="m-0 list-none p-0" aria-label={label}>
    {rows.map((row, index) => (
      <DetailRow key={index} {...row} {...rowTarget(row, links)} />
    ))}
  </ul>
)

const rowTarget = (row: SourceRow, { itemLink, monsterLink, openArea }: DetailLinks) => {
  switch (row.kind) {
    case "item":
      return { image: { category: "items", key: row.id } as const, onSelect: itemLink(row.id) }
    case "monster":
      return {
        image: { category: "monsters", key: row.id } as const,
        onSelect: monsterLink(row.id),
      }
    case "place":
      return { onSelect: () => openArea(row.areaId) }
    case "text":
      return {}
  }
}
