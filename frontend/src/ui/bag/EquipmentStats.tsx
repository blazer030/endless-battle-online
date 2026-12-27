import type { CharacterStats } from "../../game/character"
import { formatNumber } from "../../game/format"
import { sans, serif } from "../kit/classes"

type StatKey = keyof CharacterStats

const maximums = [
  { label: "HP", key: "maxHealthPoints", line: "bg-error-500" },
  { label: "SP", key: "maxManaPoints", line: "bg-info-500" },
] as const
const abilities: readonly { label: string; key: StatKey }[] = [
  { label: "力量", key: "strength" },
  { label: "智力", key: "intelligence" },
  { label: "敏捷", key: "agility" },
  { label: "精神", key: "spirit" },
]
const pairs: readonly { label: string; physical: StatKey; magic: StatKey }[] = [
  { label: "傷害", physical: "physicalDamage", magic: "magicDamage" },
  { label: "護甲", physical: "physicalArmor", magic: "magicArmor" },
  { label: "暴擊", physical: "physicalCritical", magic: "magicCritical" },
  {
    label: "暴擊抵抗",
    physical: "physicalCriticalResistance",
    magic: "magicCriticalResistance",
  },
]
const singles: readonly { label: string; key: StatKey }[] = [
  { label: "命中", key: "hit" },
  { label: "迴避", key: "evasion" },
  { label: "魔法抵抗", key: "magicResistance" },
  { label: "異常狀態抵抗", key: "statusResistance" },
]

// 裝備頁上面固定的能力區：只有目前的值；讀取中（null）每一項都是「—」
export const EquipmentStats = ({ stats }: { stats: CharacterStats | null }) => {
  const valueOf = (key: StatKey) => (stats === null ? "—" : formatNumber(stats[key]))
  return (
    <div
      className={`box-border h-[204px] flex-none rounded-[10px] bg-black/70 px-[12px] pt-[8px] ${sans} tabular-nums`}
      role="group"
      aria-label="能力值"
    >
      <dl className="m-0 grid grid-cols-2 gap-[14px]">
        {maximums.map(({ label, key, line }) => (
          <div key={key} className="relative flex h-[28px] items-baseline justify-between">
            <dt className="text-[13px] leading-none font-bold">{label}</dt>
            <dd className="m-0 text-[18px] leading-[22px] font-bold">{valueOf(key)}</dd>
            <span className={`absolute inset-x-0 bottom-0 h-[4px] rounded-[2px] ${line}`} />
          </div>
        ))}
      </dl>
      <dl className="mx-0 mt-[8px] mb-[7px] grid grid-cols-4">
        {abilities.map(({ label, key }) => (
          <div
            key={key}
            className="flex flex-col items-center not-first:shadow-[-1px_0_--alpha(var(--color-secondary-50)/16%)]"
          >
            <dt className="text-[12px] leading-[16px] text-tertiary-200">{label}</dt>
            <dd className={`m-0 ${serif} text-[20px] leading-[24px] font-bold`}>{valueOf(key)}</dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-[192px_1fr] gap-x-[16px] border-0 border-t border-solid border-secondary-50/16 pt-[6px] text-[12px] leading-[20px]">
        <table className="w-full table-fixed border-collapse text-right [&_td]:p-0 [&_th]:p-0 [&_th]:font-normal">
          <thead>
            <tr className="h-[20px] text-tertiary-200">
              <td />
              <th className="w-[60px] text-right">物理</th>
              <th className="w-[60px] text-right">魔法</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map(({ label, physical, magic }) => (
              <tr key={label} className="h-[20px]">
                <th className="text-left text-secondary-200">{label}</th>
                <td className="text-[13px] font-bold">{valueOf(physical)}</td>
                <td className="text-[13px] font-bold">{valueOf(magic)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="m-0 mt-[20px]">
          {singles.map(({ label, key }) => (
            <div key={key} className="flex h-[20px] justify-between">
              <dt className="text-secondary-200">{label}</dt>
              <dd className="m-0 text-[13px] font-bold">{valueOf(key)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
