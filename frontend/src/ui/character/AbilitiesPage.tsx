import { useEffect, useState } from "react"
import { abilityRows, combatSingleRows, combatTableRows } from "../../game/characterScreen"
import { bonusRows, effectParts, type BonusRow } from "../../game/town"
import { CountdownTickMilliseconds } from "../../motion/timings"
import { sans, serif } from "../kit/classes"
import { RowList } from "../kit/ListRow"
import { PanelButton } from "../kit/PanelButton"
import { PictureFrame } from "../kit/PictureFrame"
import { SectionHeading } from "../kit/SectionHeading"
import { StatTag } from "../kit/StatTag"
import { BonusBadgeImage } from "../town/BonusBadgeImage"
import type { CharacterData } from "./CharacterScreen"

type Props = {
  // 還沒讀到是 null
  data: CharacterData | null
  onAskSignOut: () => void
}

const label = "whitespace-nowrap text-secondary-200"
const value = "text-right font-bold"
const columnHead = "text-right text-[13px] font-medium text-tertiary-200"
const tableRow = "grid h-[28px] grid-cols-[1fr_92px_92px] items-center"

const Bonus = ({ row }: { row: BonusRow }) => (
  <div className="flex min-h-[60px] items-center gap-[10px] p-[6px]">
    {row.isLodging ? (
      <span className="block size-[48px] flex-none overflow-hidden rounded-[5px] [&>img]:block [&>img]:size-full [&>img]:object-cover">
        <BonusBadgeImage row={row} />
      </span>
    ) : (
      <PictureFrame>
        <BonusBadgeImage row={row} />
      </PictureFrame>
    )}
    <span className="flex min-w-0 flex-1 flex-col items-start">
      <b className={`${serif} text-[15px] leading-[1.5] font-bold`}>{row.name}</b>
      {row.effect !== null && <StatTag {...effectParts(row.effect)} />}
    </span>
    <b
      className={`flex-none text-[15px] font-bold ${row.endingSoon ? "text-error-300" : ""}`}
      data-ending-soon={row.endingSoon ? "" : undefined}
    >
      {row.remaining}
    </b>
  </div>
)

// 密藥與住宿：每秒倒數，到期的直接拿掉
const Bonuses = ({ data }: { data: CharacterData }) => {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), CountdownTickMilliseconds)
    return () => clearInterval(timer)
  }, [])
  const rows = bonusRows(data.buffs, data.inn.lodging, data.inn.rooms, now)
  if (rows.length === 0)
    return <p className="m-0 px-[6px] py-[14px] text-[14px] text-secondary-200">目前沒有</p>
  return (
    <RowList label="密藥與住宿">
      {rows.map((row) => (
        <li key={row.key}>
          <Bonus row={row} />
        </li>
      ))}
    </RowList>
  )
}

// 能力分頁：四項能力（含裝備的有效值）、戰鬥數值、密藥與住宿、帳號與登出
export const AbilitiesPage = ({ data, onAskSignOut }: Props) => {
  const character = data?.character ?? null
  return (
    <div
      className={`px-[12px] pt-[8px] pb-[14px] ${sans} text-[14px] tabular-nums ${data === null ? "kit-placeholder" : ""}`}
    >
      <dl className="m-0 grid grid-cols-4 border-0 border-b border-solid border-secondary-50/18 pb-[8px]">
        {abilityRows(character).map((row) => (
          <div
            key={row.label}
            className="flex flex-col items-center [&+&]:shadow-[-1px_0_0_--alpha(var(--color-secondary-50)/16%)]"
            data-testid="ability"
          >
            <dt className="text-[13px] leading-[16px] text-tertiary-200">{row.label}</dt>
            <dd className={`m-0 ${serif} text-[22px] leading-[28px] font-bold`}>{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="pt-[4px]">
        <div className={`${tableRow} h-[22px]!`} data-testid="combat-row">
          <span />
          <span className={columnHead}>物理</span>
          <span className={columnHead}>魔法</span>
        </div>
        {combatTableRows(character).map((row) => (
          <div key={row.label} className={tableRow} data-testid="combat-row">
            <span className={label}>{row.label}</span>
            <b className={value}>{row.physical}</b>
            <b className={value}>{row.magic}</b>
          </div>
        ))}
      </div>
      <div className="mt-[4px] grid grid-cols-[1fr_1.25fr] gap-x-[24px] border-0 border-t border-solid border-secondary-50/12 py-[4px]">
        {combatSingleRows(character).map((row) => (
          <div
            key={row.label}
            className="flex h-[28px] items-center justify-between"
            data-testid="combat-single"
          >
            <span className={label}>{row.label}</span>
            <b className={value}>{row.value}</b>
          </div>
        ))}
      </div>
      <SectionHeading title="密藥與住宿" />
      {data !== null && <Bonuses data={data} />}
      <div className="mt-[6px] flex h-[56px] items-center gap-[10px] border-0 border-t border-solid border-secondary-50/18 px-[6px]">
        <span className="text-secondary-200">帳號</span>
        <span className="min-w-0 flex-1 truncate font-medium">
          {data === null ? "—" : data.account.username}
        </span>
        <PanelButton kind="plain" onClick={onAskSignOut}>
          登出
        </PanelButton>
      </div>
    </div>
  )
}
