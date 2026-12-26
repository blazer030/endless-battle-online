export class AdminApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.status = status
    this.body = body
  }
}

// 回應本體的型別由呼叫端指定；內容紀錄要再經過 Converter 檢查
export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  })
  const text = await response.text()
  const body: unknown = text === "" ? undefined : JSON.parse(text)
  if (!response.ok) {
    throw new AdminApiError(
      invalidDraftMessage(body) ?? `${init?.method ?? "GET"} ${url} 失敗：${response.status}`,
      response.status,
      body,
    )
  }
  return body as T
}

// 草稿讀不成紀錄（409 invalidDraft）時，用回應帶的訊息當錯誤訊息；其他回應是 null
function invalidDraftMessage(body: unknown): string | null {
  return typeof body === "object" &&
    body !== null &&
    "reason" in body &&
    body.reason === "invalidDraft" &&
    "error" in body &&
    typeof body.error === "string"
    ? body.error
    : null
}
