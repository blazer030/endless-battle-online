import type { InfoGuideVo } from "../../game/infoGuide"
import { guideCards, guideTopicName } from "../../game/infoGuidePage"
import { guideTopics, type GuideRoute, type GuideTopic } from "../../game/infoPath"
import { serif } from "../kit/classes"
import { mainLayout } from "./classes"
import { FilterPanel } from "./FilterPanel"
import { GuideBlocks } from "./GuideBlocks"
import { UnderlineTabs } from "./UnderlineTabs"
import type { SectionData } from "./useSectionData"

type Props = {
  section: SectionData<InfoGuideVo>
  route: GuideRoute
  onSelect: (topic: GuideTopic) => void
}

const topicOptions = guideTopics.map((topic) => ({ value: topic, text: guideTopicName(topic) }))

// 文字不等資料：只有用到遊戲內容的那幾塊顯示讀取狀態
export const GuideSection = ({ section, route, onSelect }: Props) => {
  const rules = section.loaded.status === "ready" ? section.loaded.data : null
  return (
    <main className={mainLayout}>
      <FilterPanel title="機制">
        <UnderlineTabs
          label="類別"
          options={topicOptions}
          value={route.topic}
          onChange={onSelect}
        />
      </FilterPanel>
      <div className="mt-[10px] grid gap-[10px] md:mt-[14px] md:grid-cols-2 md:gap-[14px]">
        {guideCards(route.topic, rules).map(({ title, isWide, blocks }) => (
          <section
            key={title}
            className={`min-w-0 rounded-[8px] bg-black/70 p-[14px] md:px-[22px] md:py-[18px] ${isWide ? "md:col-span-2" : ""}`}
            aria-label={title}
          >
            <h2
              className={`m-0 mb-[10px] ${serif} text-[18px] leading-[1.4] font-bold tracking-[.05em] text-tertiary-100 md:text-[19px]`}
            >
              {title}
            </h2>
            <GuideBlocks blocks={blocks} section={section} />
          </section>
        ))}
      </div>
    </main>
  )
}
