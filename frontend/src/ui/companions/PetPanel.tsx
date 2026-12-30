import type { ReactNode } from "react"
import {
  activationRatio,
  activationText,
  bonusPointsOf,
  canAbsorbAny,
  fruitPointsText,
  personalityBonus,
  petAbilityRows,
  petBonusLabels,
  petCombatSingleRows,
  petCombatTableRows,
} from "../../game/companions"
import { personalityLabel, petBonusKinds, type Pet } from "../../game/pets"
import { serif } from "../kit/classes"
import { LockButton } from "../kit/InstanceLock"
import { Panel } from "../kit/Panel"
import { PanelButton } from "../kit/PanelButton"
import { RarityTag } from "../kit/RarityTag"
import { SectionHeading } from "../kit/SectionHeading"
import { StatTag } from "../kit/StatTag"
import { StatusTag } from "../kit/StatusTag"
import { ActionRow, HeadCard } from "../kit/HeadCard"
import { ExperienceMeter, IntimacyMeter, Meter } from "./PetMeters"
import { PetPicture } from "./PetSummaryRow"

type Props = {
  open: boolean
  pet: Pet
  // 全部的寵物：看有沒有能餵的
  pets: readonly Pet[]
  checking: boolean
  onLock: () => void
  onRename: () => void
  onFeedPets: () => void
  onFeedFruits: () => void
  onRelease: () => void
  onCarry: () => void
  onStore: () => void
}

const numbers = "text-[13px] leading-[24px] tabular-nums"
const Pair = ({ name, value, good }: { name: string; value: string; good?: boolean }) => (
  <div className="flex justify-between">
    <span className="text-secondary-200">{name}</span>
    <b className={`font-bold ${good ? "text-success-200" : ""}`}>{value}</b>
  </div>
)

const Section = ({ label, children }: { label: string; children: ReactNode }) => (
  <section aria-label={label}>{children}</section>
)

// 一隻寵物：上面是牠是誰與三條量條，下面捲動看餵養、能力與戰鬥數值
export const PetPanel = ({
  open,
  pet,
  pets,
  checking,
  onLock,
  onRename,
  onFeedPets,
  onFeedFruits,
  onRelease,
  onCarry,
  onStore,
}: Props) => {
  const bonus = personalityBonus(pet.personality)
  const valueStart = bonus.lastIndexOf(" ") + 1
  return (
    <Panel
      label={pet.name}
      open={open}
      tall
      scrollKey={`${pet.id}`}
      header={
        <HeadCard
          picture={<PetPicture {...pet} />}
          name={pet.name}
          level={pet.level}
          wraps
          status={
            <span className="ml-[6px] flex">
              <LockButton
                name={pet.name}
                locked={pet.locked}
                onClick={onLock}
                disabled={checking}
              />
            </span>
          }
          subtitle={`${pet.species}・${pet.age} 歲`}
          tags={
            <>
              {pet.carried && <StatusTag>攜帶中</StatusTag>}
              <RarityTag rarity={pet.rarity} />
              <StatTag
                name={`${personalityLabel(pet.personality)}\u3000${bonus.slice(0, valueStart).trimEnd()}`}
                value={bonus.slice(valueStart)}
              />
            </>
          }
          onRename={onRename}
        >
          <ExperienceMeter pet={pet} />
          <IntimacyMeter pet={pet} />
          <Meter
            name="登場率"
            ratio={activationRatio(pet.activationPercent)}
            value={activationText(pet.activationPercent)}
            tone="softBlue"
          />
        </HeadCard>
      }
      footer={
        <ActionRow
          danger={{ label: "放生", disabled: pet.locked || checking, onAction: onRelease }}
          action={
            pet.carried
              ? { label: "放回獸欄", onAction: onStore }
              : { label: "攜帶", onAction: onCarry }
          }
        />
      }
    >
      <Section label="餵養">
        <SectionHeading
          title="餵養"
          actions={
            <>
              <PanelButton
                kind="plain"
                disabled={checking || !canAbsorbAny(pets, pet)}
                onClick={onFeedPets}
              >
                餵寵物
              </PanelButton>
              <PanelButton kind="plain" onClick={onFeedFruits}>
                餵果實
              </PanelButton>
            </>
          }
        />
        <div className={`grid grid-cols-2 gap-x-[24px] px-[6px] pt-[5px] ${numbers}`}>
          {petBonusKinds.map((kind) => (
            <Pair
              key={kind}
              name={petBonusLabels[kind]}
              value={fruitPointsText(bonusPointsOf(pet, kind))}
              good
            />
          ))}
        </div>
      </Section>
      <Section label="能力">
        <SectionHeading title="能力" />
        <dl className="m-0 mt-[8px] grid grid-cols-4">
          {petAbilityRows(pet).map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col items-center [&+&]:shadow-[-1px_0_0_--alpha(var(--color-secondary-50)/16%)]"
            >
              <dt className="text-[13px] leading-[16px] text-tertiary-200">{label}</dt>
              <dd className={`m-0 ${serif} text-[20px] leading-[28px] font-bold`}>{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section label="戰鬥數值">
        <SectionHeading title="戰鬥數值" />
        <div
          className={`grid auto-rows-[24px] grid-cols-[1fr_84px_84px] px-[6px] pt-[4px] ${numbers}`}
        >
          <span />
          <span className="text-right font-medium text-tertiary-200">物理</span>
          <span className="text-right font-medium text-tertiary-200">魔法</span>
          {petCombatTableRows(pet).map(({ label, physical, magic }) => (
            <div key={label} className="contents">
              <span className="text-secondary-200">{label}</span>
              <b className="text-right font-bold">{physical}</b>
              <b className="text-right font-bold">{magic}</b>
            </div>
          ))}
        </div>
        <div
          className={`mx-[6px] mt-[6px] grid grid-cols-2 gap-x-[24px] border-0 border-t border-solid border-secondary-50/18 pt-[6px] ${numbers}`}
        >
          {petCombatSingleRows(pet).map(({ label, value }) => (
            <Pair key={label} name={label} value={value} />
          ))}
        </div>
      </Section>
    </Panel>
  )
}
