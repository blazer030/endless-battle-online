import {
  dropRows,
  elementText,
  isRare,
  levelText,
  monsterStatRows,
  placeLine,
  skillEntries,
} from "../../game/infoMonsterPage"
import type { InfoMonster, InfoPlace } from "../../game/infoMonsters"
import { ContentImage } from "../ContentImage"
import { serif } from "../kit/classes"
import { DetailSection, line } from "./DetailSection"
import { DetailTop } from "./DetailTop"
import { InfoTag } from "./InfoTag"
import { InfoWindowScroll } from "./InfoWindow"
import { StarSwitch } from "./StarSwitch"

type Props = {
  monster: InfoMonster
  place: InfoPlace
  stars: number
  onStarsChange: (stars: number) => void
}

const rowName = `${serif} text-[15px] leading-[1.5] font-bold`

// 電腦左欄是名稱與技能、右欄是能力與掉落；窄的時候一欄，能力排在技能前面
const column = "contents lg:flex lg:min-w-0 lg:flex-col lg:gap-[14px]"

export const MonsterDetail = ({ monster, place, stars, onStarsChange }: Props) => {
  const star = monster.stars[stars - 1]
  const skills = skillEntries(star)
  const drops = dropRows(monster, place, star)
  return (
    <>
      <DetailTop phoneHeight={230} desktopHeight={276}>
        <ContentImage
          category="battlefields"
          assetKey={String(place.id)}
          alt=""
          className="absolute inset-0 size-full mask-[linear-gradient(0deg,transparent_0,black_80px)] object-cover object-bottom md:object-[50%_63%]"
        />
        <ContentImage
          category="monsters"
          assetKey={monster.id}
          alt=""
          className="absolute bottom-[calc(14/230*100%)] left-1/2 aspect-square h-[calc(200/230*100%)] -translate-x-1/2 drop-shadow-[0_5px_5px_--alpha(var(--color-secondary-900)/35%)] md:bottom-[calc(16/276*100%)] md:h-[calc(236/276*100%)]"
        />
      </DetailTop>
      <InfoWindowScroll>
        <div className="flex flex-col gap-[12px] md:gap-[14px] lg:grid lg:grid-cols-[352px_1fr] lg:items-start lg:gap-x-[20px]">
          <div className={column}>
            <div>
              <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[4px]">
                <h2
                  className={`m-0 mr-[4px] ${serif} text-[24px] leading-[1.35] font-black tracking-[.05em] md:text-[26px]`}
                >
                  {monster.name}
                </h2>
                <InfoTag>{elementText(monster)}</InfoTag>
                {isRare(monster) && <InfoTag>稀有</InfoTag>}
              </div>
              <p className="m-0 mt-[2px] text-[14px] text-secondary-100">
                {placeLine(monster, place)}
              </p>
            </div>
            <DetailSection title="技能" className="max-lg:order-2">
              {skills.length === 0 ? (
                <p className="m-0 py-[4px] text-[14px] text-secondary-200">沒有技能</p>
              ) : (
                <ul className="m-0 list-none p-0">
                  {skills.map(({ id, name, rate, effects }) => (
                    <li
                      key={id}
                      className={`${line} border-b py-[9px] text-[14px] last:border-b-0`}
                    >
                      <b className={`${rowName} mr-[10px]`}>{name}</b>
                      <span className="text-[13px] text-secondary-200">{rate}</span>
                      {effects.map((effect, index) => (
                        <p key={index} className="m-0 mt-[2px] text-success-200">
                          {effect}
                        </p>
                      ))}
                    </li>
                  ))}
                </ul>
              )}
            </DetailSection>
          </div>
          <div className={column}>
            <DetailSection
              title="能力"
              className="max-lg:order-1"
              aside={
                <>
                  <span className="text-[14px] font-bold tabular-nums">{levelText(star)}</span>
                  <StarSwitch
                    stars={stars}
                    className="max-md:w-full md:ml-auto"
                    desktopHeight="md:h-[32px]"
                    onChange={onStarsChange}
                  />
                </>
              }
            >
              <dl className="m-0 grid grid-cols-2 gap-x-[16px] md:gap-x-[24px]">
                {monsterStatRows(star).map(({ label, text }) => (
                  <div
                    key={label}
                    className={`flex justify-between gap-[4px] ${line} border-b py-[6px] whitespace-nowrap last:border-b-0 max-md:nth-last-[-n+2]:col-span-2 md:gap-[8px] md:nth-last-2:border-b-0`}
                  >
                    <dt className="text-[13px] text-secondary-200 md:text-[14px]">{label}</dt>
                    <dd className="m-0 font-bold tabular-nums">{text}</dd>
                  </div>
                ))}
              </dl>
            </DetailSection>
            {drops.length > 0 && (
              <DetailSection title="掉落" className="max-lg:order-3">
                <ul className="m-0 grid list-none gap-x-[24px] p-0 md:grid-cols-2">
                  {drops.map(({ itemId, name, chance }, index) => (
                    <li
                      key={index}
                      className={`flex min-h-[44px] items-center gap-[10px] ${line} border-b py-[5px] last:border-b-0`}
                    >
                      <ContentImage
                        category="items"
                        assetKey={itemId}
                        alt=""
                        className="size-[36px] flex-none rounded-[5px] bg-secondary-100"
                      />
                      <b className={`${rowName} min-w-0 flex-1`}>{name}</b>
                      <span className="text-[14px] font-bold whitespace-nowrap text-tertiary-100 tabular-nums">
                        {chance}
                      </span>
                    </li>
                  ))}
                </ul>
              </DetailSection>
            )}
          </div>
        </div>
      </InfoWindowScroll>
    </>
  )
}
