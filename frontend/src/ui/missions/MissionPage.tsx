import type { SourceDestination } from "../../game/itemSources"
import type {
  MissionActions,
  MissionPageObjective,
  MissionPageView,
  MissionTag,
} from "../../game/missionTalk"
import { sans, serif } from "../kit/classes"
import { ConditionTag } from "../kit/ConditionTag"
import { ActionRow, HeadCard } from "../kit/HeadCard"
import { ListRow, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { SectionHeading } from "../kit/SectionHeading"
import { StatusTag, type StatusTagKind } from "../kit/StatusTag"
import { SourceLines } from "../items/SourceLines"
import { MissionPicture } from "./MissionPicture"

type Props = {
  page: MissionPageView
  open: boolean
  onAccept: () => void
  onAbandon: () => void
  // 交付或完成
  onComplete: () => void
  checkingDelivery: boolean
  // 按了目標底下的取得方式
  onOpenSource: (destination: SourceDestination) => void
}

const tagKinds: Record<MissionTag, StatusTagKind> = {
  每日: "info",
  可交付: "success",
  達成: "success",
  完成: "muted",
}

const tones = { plain: "", good: "text-success-200", bad: "text-error-300" }

const Heading = ({ page }: { page: MissionPageView }) => (
  <HeadCard
    picture={<MissionPicture picture={page.picture} />}
    name={page.title}
    wraps
    level={page.level}
    status={
      page.tags.length > 0 &&
      page.tags.map((tag) => (
        <StatusTag key={tag} kind={tagKinds[tag]}>
          {tag}
        </StatusTag>
      ))
    }
    subtitle={page.giver}
    aside={page.reset ?? undefined}
    tags={
      page.conditions.length > 0 && (
        <>
          <span className="text-[12px] leading-[16px] font-medium text-secondary-200">需要</span>
          {page.conditions.map((condition) => (
            <ConditionTag key={condition}>{condition}</ConditionTag>
          ))}
        </>
      )
    }
  />
)

type ObjectiveRowProps = {
  objective: MissionPageObjective
  onOpenSource: Props["onOpenSource"]
}

const ObjectiveRow = ({ objective, onOpenSource }: ObjectiveRowProps) => {
  const { picture, text, amount, tone, sourceLines, hint } = objective
  return (
    <ListRow
      picture={<MissionPicture picture={picture} />}
      name={text}
      detail={hint === undefined ? undefined : { text: hint }}
      side={amount}
      sideTone={tone}
    >
      {sourceLines !== null && (
        <SourceLines name={text} linesOf={sourceLines} onOpen={onOpenSource} />
      )}
    </ListRow>
  )
}

const SkillRow = ({ name, amount, tone }: NonNullable<MissionPageView["skill"]>) => (
  <div
    className={`flex items-baseline justify-between px-[6px] py-[10px] ${sans} text-[14px] leading-[24px]`}
  >
    <span className="text-secondary-200">
      技能{" "}
      <b className={`ml-[8px] ${serif} text-[16px] leading-[1.5] font-bold text-secondary-50`}>
        {name}
      </b>
    </span>
    <b className={`flex-none font-bold ${tones[tone]}`} data-tone={tone}>
      {amount}
    </b>
  </div>
)

const Objectives = ({ page, onOpenSource }: Pick<Props, "page" | "onOpenSource">) => (
  <>
    <SectionHeading title="目標" />
    <RowList label="目標">
      {page.objectives.map((objective, index) => (
        <li key={index}>
          <ObjectiveRow objective={objective} onOpenSource={onOpenSource} />
        </li>
      ))}
      {page.skill !== null && (
        <li>
          <SkillRow {...page.skill} />
        </li>
      )}
    </RowList>
  </>
)

const Rewards = ({ values, goods }: MissionPageView["rewards"]) => (
  <>
    <SectionHeading title="報酬" />
    <dl className={`m-0 px-[6px] pt-[6px] pb-[2px] ${sans} text-[14px] leading-[28px]`}>
      {values.map(({ name, value }) => (
        <div key={name} className="flex">
          <dt className="flex-1 text-secondary-200">{name}</dt>
          <dd className="m-0 font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
    {goods.length > 0 && (
      <RowList label="報酬">
        {goods.map(({ picture, name, amount }, index) => (
          <li key={index}>
            <ListRow picture={<MissionPicture picture={picture} />} name={name} side={amount} />
          </li>
        ))}
      </RowList>
    )}
  </>
)

type ActionProps = Pick<Props, "onAccept" | "onAbandon" | "onComplete" | "checkingDelivery">

// 可接的是一行字加「接取」，手邊的是「放棄」與「交付」或「完成」
const actionsOf = (
  actions: MissionActions | null,
  { onAccept, onAbandon, onComplete, checkingDelivery }: ActionProps,
) => {
  if (actions === null) return {}
  if (actions.kind === "accept") {
    const { text, full } = actions
    return { action: { label: "接取", [full ? "reason" : "text"]: text, onAction: onAccept } }
  }
  return {
    footer: (
      <ActionRow
        danger={{ label: "放棄", onAction: onAbandon }}
        action={{
          label: actions.complete,
          disabled: !actions.ready || checkingDelivery,
          onAction: onComplete,
        }}
      />
    ),
  }
}

// 一張委託：標題與底列固定，內容、目標與報酬在中間捲
export const MissionPage = ({ page, open, onOpenSource, ...actions }: Props) => (
  <Panel
    label={page.title}
    tall
    open={open}
    header={<Heading page={page} />}
    {...actionsOf(page.actions, actions)}
  >
    {page.story !== null && (
      <>
        <SectionHeading title={page.story.title} />
        <p
          className={`m-0 px-[6px] pt-[10px] pb-[6px] ${sans} text-[14px] leading-[1.7] whitespace-pre-line`}
        >
          {page.story.text}
        </p>
      </>
    )}
    {(page.objectives.length > 0 || page.skill !== null) && (
      <Objectives page={page} onOpenSource={onOpenSource} />
    )}
    <Rewards {...page.rewards} />
  </Panel>
)
