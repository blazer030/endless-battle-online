import { formatNumber } from "../../game/format"
import type { MercenaryCatalogueEntry, MercenaryContract } from "../../game/mercenaries"
import { sans } from "../kit/classes"
import { Panel } from "../kit/Panel"
import { SectionHeading } from "../kit/SectionHeading"
import { StatusTag } from "../kit/StatusTag"
import { GradePicture } from "./GradePicture"
import { ActionRow, HeadCard } from "../kit/HeadCard"
import { Meter } from "./PetMeters"

type Props = {
  open: boolean
  contract: MercenaryContract
  // 這一級已經不在名冊裡時沒有
  grade: MercenaryCatalogueEntry | undefined
  onRename: () => void
  onDismiss: () => void
  onDeploy: () => void
  onRest: () => void
}

// 契約：剩幾場、在哪裡、分到多少
export const ContractPanel = ({
  open,
  contract,
  grade,
  onRename,
  onDismiss,
  onDeploy,
  onRest,
}: Props) => {
  const { name, remaining, fighting, placeName } = contract
  const fights = grade?.fights ?? remaining
  const terms = [
    { label: "冒險地", value: (fighting && placeName) || "—" },
    ...(grade === undefined
      ? []
      : [
          { label: "金錢", value: `${grade.moneyPercent}%` },
          { label: "寶物", value: `${grade.dropPercent}%` },
          { label: "經驗", value: `${grade.experiencePercent}%` },
          { label: "戰敗", value: `−${grade.deathCost} 場` },
        ]),
  ]
  return (
    <Panel
      label={name}
      open={open}
      tall
      header={
        <HeadCard
          picture={<GradePicture name={grade?.name ?? name} />}
          name={name}
          status={
            <StatusTag kind={fighting ? "plain" : "muted"}>
              {fighting ? "戰鬥中" : "休息中"}
            </StatusTag>
          }
          subtitle={grade?.name}
          onRename={onRename}
        >
          <Meter
            name="剩餘戰鬥"
            ratio={fights === 0 ? 0 : remaining / fights}
            value={`${formatNumber(remaining)} / ${formatNumber(fights)}`}
          />
        </HeadCard>
      }
      footer={
        <ActionRow
          danger={{ label: "解約", onAction: onDismiss }}
          action={
            fighting
              ? { label: "召回休息", onAction: onRest }
              : { label: "派遣", onAction: onDeploy }
          }
        />
      }
    >
      <SectionHeading title="契約" />
      <dl className={`m-0 px-[6px] pt-[5px] ${sans} text-[14px] leading-[28px] tabular-nums`}>
        {terms.map(({ label, value }) => (
          <div key={label} className="flex justify-between">
            <dt className="text-secondary-200">{label}</dt>
            <dd className="m-0 font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
