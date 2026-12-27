import type { ForgeTag } from "../../game/forgeTags"
import { ForgeTags } from "./ForgeTags"

// 沒有標籤時不佔一排
export const tagsOf = (tags: readonly ForgeTag[]) =>
  tags.length > 0 ? <ForgeTags tags={tags} /> : undefined
