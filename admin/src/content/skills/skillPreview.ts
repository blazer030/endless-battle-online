import type { components } from "../../api/schema"
import { request } from "../../api/request"

export type SkillPreviewRequest = components["schemas"]["SkillPreviewRequest"]
export type SkillPreview = components["schemas"]["SkillPreview"]

export const previewSkillLevel = (body: SkillPreviewRequest, signal: AbortSignal) =>
  request<SkillPreview>("/admin/content/skills/preview", {
    method: "POST",
    body: JSON.stringify(body),
    signal,
  })
