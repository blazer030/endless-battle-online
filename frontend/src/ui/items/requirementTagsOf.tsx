import type { DetailRequirement } from "../../game/bagText"
import { RequirementTag } from "../kit/RequirementTag"

// 清單列上的條件標籤；沒有條件時不佔一排
export const requirementTagsOf = (requirements: readonly DetailRequirement[]) =>
  requirements.length > 0 ? (
    <>
      需要
      {requirements.map(({ label, value, met }) => (
        <RequirementTag key={label} name={label} value={value} unmet={!met} />
      ))}
    </>
  ) : undefined
