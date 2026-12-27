import { useCallback, useEffect, useState } from "react"

export type Loaded<Data> =
  { readonly status: "loading" | "failed" } | { readonly status: "ready"; readonly data: Data }

export type SectionData<Data> = { readonly loaded: Loaded<Data>; readonly retry: () => void }

export const useSectionData = <Data>(load: () => Promise<Data>): SectionData<Data> => {
  const [loaded, setLoaded] = useState<Loaded<Data>>({ status: "loading" })
  const isLoading = loaded.status === "loading"

  useEffect(() => {
    if (!isLoading) return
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
  }, [load, isLoading])

  return { loaded, retry: useCallback(() => setLoaded({ status: "loading" }), []) }
}
