// 資訊頁的網址就是狀態：/info/jobs[/<職業 id>][?view=growth]
export type InfoRoute = {
  readonly view: "list" | "growth"
  // 開著哪個職業的明細
  readonly jobId: string | null
}

export const isInfoPath = (pathname: string) => /^\/info(\/|$)/.test(pathname)

// 不認得的路徑都當成職業清單
export const parseInfoPath = (pathname: string, search: string): InfoRoute => {
  const match = /^\/info\/jobs(?:\/([^/]+))?$/.exec(pathname)
  return {
    view:
      match !== null && new URLSearchParams(search).get("view") === "growth" ? "growth" : "list",
    jobId: match?.[1] ?? null,
  }
}

export const infoPath = ({ view, jobId }: InfoRoute) =>
  `/info/jobs${jobId === null ? "" : `/${jobId}`}${view === "growth" ? "?view=growth" : ""}`
