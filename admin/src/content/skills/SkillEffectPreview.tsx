import { Form, Typography } from "antd"
import { useEffect, useMemo, useState } from "react"
import { levelPreviewOf, type LevelRow, type SkillFormValues } from "./skillFormValues"
import { previewSkillLevel, type SkillPreview, type SkillPreviewRequest } from "./skillPreview"
import type { SkillRole, SkillTiming } from "./SkillVo"

// 停止輸入這麼久之後才向後台要預覽
const previewDelayMilliseconds = 300

// 這一級的效果文字，與遊戲裡的寫法相同；零件不合規時顯示與草稿檢查相同的問題
export function EffectPreview({ levelIndex }: { levelIndex: number }) {
  const form = Form.useFormInstance<SkillFormValues>()
  const role = Form.useWatch("role", form) as SkillRole | undefined
  const timing = Form.useWatch("timing", form) as SkillTiming | undefined
  const level = Form.useWatch(["levels", levelIndex], form) as LevelRow | undefined
  const [preview, setPreview] = useState<SkillPreview | null>(null)

  // 編輯中的一列可能還缺欄位，轉不出來就不預覽
  const body = useMemo(() => {
    if (role === undefined || timing === undefined || level === undefined) {
      return null
    }
    try {
      // VO 的一級就是 API 的形狀，只差 readonly（同 SkillConverter.toDto）
      const request = {
        role,
        timing,
        level: levelPreviewOf(level, levelIndex, role, timing),
      } as SkillPreviewRequest
      return JSON.stringify(request)
    } catch {
      return null
    }
  }, [role, timing, level, levelIndex])

  useEffect(() => {
    if (body === null) {
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(() => {
      previewSkillLevel(JSON.parse(body) as SkillPreviewRequest, controller.signal)
        .then(setPreview)
        .catch(() => {
          if (!controller.signal.aborted) {
            setPreview(null)
          }
        })
    }, previewDelayMilliseconds)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [body])

  return (
    <Form.Item label="效果預覽">
      <Typography.Text aria-label="效果預覽" type={preview?.problem ? "danger" : undefined}>
        {preview?.effects ?? preview?.problem ?? ""}
      </Typography.Text>
    </Form.Item>
  )
}
