import type { ItemTag } from "../../game/itemTags"
import { ItemTags } from "./ItemTags"

// 沒有標籤時不佔一排
export const tagsOf = (tags: readonly ItemTag[]) =>
  tags.length > 0 ? <ItemTags tags={tags} /> : undefined
