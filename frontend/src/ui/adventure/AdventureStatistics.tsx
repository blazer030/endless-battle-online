import experience from "../../assets/adventure/log-level-up.webp"
import medal from "../../assets/bag/icon-medal.webp"
import weapon from "../../assets/bag/icon-weapon.webp"
import purse from "../../assets/town/purse.webp"
import { formatNumber } from "../../game/format"
import type { IdleRates } from "../../game/idleStatistics"
import { BottomPanel } from "../kit/BottomPanel"
import { PanelButton } from "../kit/PanelButton"
import { BackLayer } from "../stage/BackLayer"

const decimal = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 1 })
const percent = new Intl.NumberFormat("zh-TW", { style: "percent", maximumFractionDigits: 1 })

type Props = {
  rates: IdleRates | null
  height: number
  onReset: () => void
  onClose: () => void
}

export const AdventureStatistics = ({ rates, height, onReset, onClose }: Props) => {
  const rows = [
    {
      name: "DPS",
      icon: weapon,
      mask: true,
      value: rates && decimal.format(rates.damagePerSecond),
    },
    {
      name: "每小時經驗",
      icon: experience,
      value: rates && formatNumber(Math.round(rates.experiencePerHour)),
    },
    {
      name: "每小時金錢",
      icon: purse,
      value: rates && formatNumber(Math.round(rates.moneyPerHour)),
    },
    { name: "勝率", icon: medal, mask: true, value: rates && percent.format(rates.winRate) },
  ]

  return (
    <BottomPanel
      label="掛機統計"
      heading={{ title: "掛機統計", note: rates ? "本次線上冒險" : "等待完整戰鬥", onClose }}
      height={height}
    >
      <BackLayer onBack={onClose} />
      <dl className="m-0 grid flex-1 grid-rows-4 px-[14px]">
        {rows.map(({ name, icon, mask, value }) => (
          <div
            key={name}
            className="flex items-center justify-between border-0 border-t border-solid border-secondary-50/12"
          >
            <dt className="flex items-center gap-[10px] text-[15px] font-medium">
              {mask ? (
                <span
                  className="size-[28px] bg-linear-to-b from-tertiary-100 to-tertiary-400"
                  style={{ mask: `url(${icon}) center/contain no-repeat` }}
                />
              ) : (
                <img src={icon} alt="" className="size-[28px] object-contain" />
              )}
              {name}
            </dt>
            <dd className="m-0 text-[20px] font-bold text-tertiary-300 tabular-nums">
              {value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex h-[58px] items-center justify-between border-0 border-t border-solid border-secondary-50/18 px-[14px]">
        <p className="m-0 text-[13px] leading-[19px] text-secondary-200">
          DPS 含角色與寵物的有效傷害
          <br />
          每小時收益含等待與住宿時間
        </p>
        <PanelButton kind="plain" onClick={onReset}>
          歸零
        </PanelButton>
      </div>
    </BottomPanel>
  )
}
