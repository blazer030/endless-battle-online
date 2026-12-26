import { useCallback, useEffect, useState } from "react"
import type { ApiClient } from "../../api/client"
import type { InfoJobVo } from "../../game/infoJobs"

type Loaded =
  | { readonly status: "loading" | "failed" }
  | { readonly status: "ready"; readonly jobs: readonly InfoJobVo[] }

export const useInfoJobs = (api: Pick<ApiClient, "getInfoJobs">) => {
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" })
  const isLoading = loaded.status === "loading"

  useEffect(() => {
    if (!isLoading) return
    let isCurrent = true
    api
      .getInfoJobs()
      .then((jobs): Loaded => ({ status: "ready", jobs }))
      .catch((): Loaded => ({ status: "failed" }))
      .then((next) => {
        if (isCurrent) setLoaded(next)
      })
    return () => {
      isCurrent = false
    }
  }, [api, isLoading])

  return { loaded, retry: useCallback(() => setLoaded({ status: "loading" }), []) }
}
