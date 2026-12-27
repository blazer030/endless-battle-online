import { useCallback, useEffect, useState } from "react"

export type Loaded<Data> =
  { readonly status: "loading" | "failed" } | { readonly status: "ready"; readonly data: Data }

export type SectionData<Data> = { readonly loaded: Loaded<Data>; readonly retry: () => void }

// 第一次顯示才請求；請求中切到別的分頁也不中斷、不重來
export const useSectionData = <Data>(
  load: () => Promise<Data>,
  isShown: boolean,
): SectionData<Data> => {
  const [isRequested, setIsRequested] = useState(isShown)
  if (isShown && !isRequested) setIsRequested(true)
  const [loaded, setLoaded] = useState<Loaded<Data>>({ status: "loading" })
  const isLoading = loaded.status === "loading"

  useEffect(() => {
    if (!isRequested || !isLoading) return
    let isCurrent = true
    load()
      .then((data): Loaded<Data> => ({ status: "ready", data }))
      .catch((): Loaded<Data> => ({ status: "failed" }))
      .then((next) => {
        if (isCurrent) setLoaded(next)
      })
    return () => {
      isCurrent = false
    }
  }, [load, isRequested, isLoading])

  return { loaded, retry: useCallback(() => setLoaded({ status: "loading" }), []) }
}
