import type { ReactNode } from "react"
import type { GrowthCell } from "../../game/jobBook"
import type { JobBonusCell } from "../../game/jobBonus"
import { hasContentArt } from "../../render/contentAssets"
import { headAlignedLeft } from "../../render/portraitPoints"
import { ContentImage } from "../ContentImage"
import { serif } from "../kit/classes"
import { SectionHeading } from "../kit/SectionHeading"
import { StatTag } from "../kit/StatTag"
import { StatusTag } from "../kit/StatusTag"

// 職業介紹的版面：神殿的職業詳情與建立角色的職業介紹共用

// 橫幅的立繪：畫布 350 見方，頭中心對在離橫幅左緣 261
const BannerPortraitSize = 350
const BannerHeadCenter = 261

type BannerProps = {
  jobId: string
  name: string
  portraitKey: string
  // 還不能轉的職業，立繪壓暗
  dimmed?: boolean
  // 職業名後面與下面的字
  children: ReactNode
}

export const JobBanner = ({ jobId, name, portraitKey, dimmed = false, children }: BannerProps) => (
  <div className="relative -mx-[8px] -mt-[2px] h-[226px] overflow-hidden rounded-t-[10px]">
    <ContentImage
      className="absolute inset-0 size-full object-cover"
      category="job-backgrounds"
      assetKey={jobId}
      alt=""
    />
    {hasContentArt("portraits", portraitKey) ? (
      <ContentImage
        className={`absolute top-[8px] max-w-none ${dimmed ? "brightness-40 saturate-60" : ""}`}
        style={{
          width: BannerPortraitSize,
          height: BannerPortraitSize,
          left: headAlignedLeft(portraitKey, BannerPortraitSize, BannerHeadCenter),
        }}
        category="portraits"
        assetKey={portraitKey}
        alt={name}
      />
    ) : (
      <span className="absolute top-[100px] right-[60px] text-[13px]">立繪待補</span>
    )}
    <div className="absolute inset-0 bg-linear-to-r from-black/78 from-34% via-black/35 via-56% to-transparent to-72%" />
    <div className="absolute top-[14px] left-[14px] w-[184px]">
      <h2 className={`m-0 inline ${serif} text-[24px] leading-[1.3] font-black`}>{name}</h2>
      {children}
    </div>
  </div>
)

export const JobSection = ({
  title,
  empty,
  children,
}: {
  title: string
  empty?: string
  children?: ReactNode
}) => (
  <section aria-label={title}>
    <SectionHeading title={title} empty={empty} />
    {children}
  </section>
)

// HP、SP 與四項能力，主能力強調；欄數與留白由使用的地方決定
export const JobStats = ({
  cells,
  className = "grid-cols-6 pt-[8px] pb-[4px]",
}: {
  cells: readonly GrowthCell[]
  className?: string
}) => (
  <ul className={`m-0 grid list-none px-0 text-center ${className}`}>
    {cells.map(({ label, text, main }) => (
      <li key={label} className="grid gap-[2px]">
        <span className="text-[12px] leading-[16px] font-medium text-secondary-200">{label}</span>
        <b className={`text-[14px] leading-[20px] tabular-nums ${main ? "text-tertiary-300" : ""}`}>
          {text}
        </b>
      </li>
    ))}
  </ul>
)

export const JobBonuses = ({ bonuses }: { bonuses: readonly JobBonusCell[] }) => (
  <JobSection title="職業補正" empty={bonuses.length === 0 ? "無" : undefined}>
    {bonuses.length > 0 && (
      <div className="flex flex-wrap gap-[6px] px-[6px] pt-[8px] pb-[4px]">
        {bonuses.map(({ label, text, positive }) => (
          <StatTag key={label} name={label} value={text} negative={!positive} size="large" />
        ))}
      </div>
    )}
  </JobSection>
)

type SkillHeadingProps = {
  skill: {
    readonly name: string
    readonly slotType: "Active" | "Passive"
    readonly typeLabel: string
    readonly description: string
  }
  // 名字那一行右端的字
  aside: ReactNode
}

export const SkillHeading = ({ skill, aside }: SkillHeadingProps) => (
  <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
    <span className="flex items-center gap-[8px]">
      <b className={`${serif} text-[16px] leading-[1.5] font-bold`}>{skill.name}</b>
      <StatusTag kind={skill.slotType === "Active" ? "plain" : "muted"}>
        {skill.typeLabel}
      </StatusTag>
      {aside}
    </span>
    <span className="text-[13px] leading-[1.5] text-secondary-200">{skill.description}</span>
  </span>
)
