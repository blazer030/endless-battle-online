import { AdminApiError } from "../../api/request"
import { parseObject, parseString } from "./parse"

// API 拒絕時的訊息與欄位路徑（例如 proficiencyLevelBonuses[1]）；不是 API 的拒絕或讀不出來時為 null
export function saveErrorField(error: Error): { field: string; message: string } | null {
  if (!(error instanceof AdminApiError)) return null
  try {
    const body = parseObject(error.body, "body")
    return {
      field: parseString(body.field, "field"),
      message: parseString(body.message, "message"),
    }
  } catch {
    return null
  }
}

// API 拒絕時的訊息：有指出欄位就帶上欄位路徑
export function saveErrorMessage(error: Error): string {
  const refusal = saveErrorField(error)
  if (refusal === null) return error.message
  return refusal.field === "" ? refusal.message : `${refusal.field}：${refusal.message}`
}
