import type {
  InformationSegment,
  SkillInformation as SkillInformationData,
} from "../../game/skillInformation"
import "./SkillInformation.css"

type Props = {
  information: SkillInformationData
  // 主角說話時的資料卡：色票的顏色、「新」放在字後面；其他是冒險頁與職業頁的深色底
  look?: "dark" | "card"
}

// 舊數值後面一定接著新數值，箭頭跟著舊數值寫
const Segment = ({ segment }: { segment: InformationSegment }) => {
  if (segment.kind === "old")
    return (
      <>
        <del>{segment.text}</del>
        <span className="skill-information__arrow"> → </span>
      </>
    )
  return segment.kind === "plain" ? segment.text : <ins>{segment.text}</ins>
}

const Segments = ({ segments }: { segments: readonly InformationSegment[] }) =>
  segments.map((segment, index) => <Segment key={index} segment={segment} />)

// 技能一級的資訊：第一行是發動、機率、消耗、冷卻，下面效果一條一行。
// 冒險頁的技能卡整張是按鈕，裡面只能放行內元素，所以都用 span
export const SkillInformation = ({ information, look = "dark" }: Props) => (
  <span className={`skill-information${look === "card" ? " skill-information--card" : ""}`}>
    {information.facts.length > 0 && (
      <span className="skill-information__facts" data-testid="skill-facts">
        {information.facts.map(({ label, segments }, index) => (
          <span key={index} className="skill-information__fact">
            <small>{label}</small>{" "}
            <b>
              <Segments segments={segments} />
            </b>
          </span>
        ))}
      </span>
    )}
    <span className="skill-information__effects">
      {information.effects.map(({ status, segments }, index) => (
        <span
          key={index}
          className="skill-information__effect"
          data-testid="skill-effect"
          data-status={status}
        >
          {status === "new" && look === "dark" && <em>新</em>}
          {status === "removed" ? (
            <del>
              <Segments segments={segments} />
            </del>
          ) : (
            <Segments segments={segments} />
          )}
          {status === "new" && look === "card" && <em>新</em>}
        </span>
      ))}
    </span>
  </span>
)
