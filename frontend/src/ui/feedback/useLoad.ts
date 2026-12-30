import { useEffect, useRef, useState } from "react"
import { createAnswerOrder } from "./answerOrder"

type State<Value> = {
  // 還沒讀到，或讀不到，是 null
  readonly value: Value | null
  // 第幾次讀不到；沒有失敗是 null
  readonly failure: number | null
  // 保留舊值等待確認中，會消耗個體的操作要等新清單回來
  readonly rereading?: boolean
}

export type Loading<Value> = State<Value> & {
  // 讀不到時才重送，其他時候不動作
  readonly retry: () => void
  // 手上的不能再用：丟掉重讀
  readonly reload: () => void
  // 手上的留著，在背景重讀；讀不到就維持原樣
  readonly refresh: () => void
  // 手上的留著重讀，讀不到算失敗：留著的還在，retry 也照樣留著重讀
  readonly reread: () => void
  // 另外送出會拿到同一份資料的請求時先呼叫，回來時交給拿到的函式換上；較早送出的不蓋掉較晚送出的
  readonly expectNewer: () => (value: Value) => void
}

// 打開時讀一次；request 要是固定的函式
export const useLoad = <Value>(request: () => Promise<Value>): Loading<Value> => {
  const [state, setState] = useState<State<Value>>({ value: null, failure: null })
  const [attempt, setAttempt] = useState(1)
  const [sendRead] = useState(createAnswerOrder)
  const rereads = useRef(0)

  useEffect(() => {
    let isCurrent = true
    request().then(
      (value) => {
        if (isCurrent) setState({ value, failure: null })
      },
      () => {
        if (isCurrent) setState({ value: null, failure: attempt })
      },
    )
    return () => {
      isCurrent = false
    }
  }, [request, attempt])

  // 清空也排進順序：之前送出、還沒回來的不再蓋上來
  const reload = () => {
    sendRead()(() => setState({ value: null, failure: null }))
    setAttempt((count) => count + 1)
  }

  const expectNewer = () => {
    const inOrder = sendRead()
    return (value: Value) => inOrder(() => setState({ value, failure: null }))
  }

  const reread = () => {
    const inOrder = sendRead()
    rereads.current += 1
    const turn = rereads.current
    const failure = attempt + turn
    // 又重讀了一次之後，前一次讀到或讀不到都不算
    const ifLatest = (apply: () => void) => {
      if (turn === rereads.current) inOrder(apply)
    }
    setState(({ value }) => ({ value, failure: null, rereading: true }))
    request().then(
      (value) => ifLatest(() => setState({ value, failure: null })),
      () => ifLatest(() => setState(({ value }) => ({ value, failure }))),
    )
  }

  return {
    ...state,
    retry: () => {
      if (state.failure === null) return
      if (state.value === null) reload()
      else reread()
    },
    reread,
    reload,
    refresh: () => {
      const accept = expectNewer()
      request().then(accept, () => {})
    },
    expectNewer,
  }
}
