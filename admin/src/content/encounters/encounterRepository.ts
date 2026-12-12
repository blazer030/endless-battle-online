import { request } from "../../api/request"
import { createContentRepository } from "../shared/repository"
import { EncounterConverter } from "./EncounterConverter"

const repository = createContentRepository("encounters", EncounterConverter)

// 內容種類裡只有遭遇能刪除
export const encounterRepository = {
  ...repository,
  remove: async (id: string) => {
    await request<void>(`/admin/content/encounters/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
  },
}
