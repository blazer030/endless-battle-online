import { useEffect, useState } from "react"
import { createAnswerOrder } from "./answerOrder"

type State<Value> = {
  // 還沒讀到，或讀不到，是 null
  readonly value: Value | null
  // 第幾次讀不到；沒有失敗是 null
  readonly failure: number | null
}

export type Loading<Value> = State<Value> & {
  // 讀不到時才重送，其他時候不動作
  readonly retry: () => void
  // 手上的不能再用：丟掉重讀
  readonly reload: () => void
  // 手上的留著，在背景重讀；讀不到就維持原樣
  readonly refresh: () => void
  // 另外送出會拿到同一份資料的請求時先呼叫，回來時交給拿到的函式換上；較早送出的不蓋掉較晚送出的
  readonly expectNewer: () => (value: Value) => void
}

// 打開時讀一次；request 要是固定的函式
export const useLoad = <Value>(request: () => Promise<Value>): Loading<Value> => {
  const [state, setState] = useState<State<Value>>({ value: null, failure: null })
  const [attempt, setAttempt] = useState(1)
  const [sendRead] = useState(createAnswerOrder)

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

  return {
    ...state,
    retry: () => {
      if (state.failure !== null) reload()
    },
    reload,
    refresh: () => {
      const accept = expectNewer()
      request().then(accept, () => {})
    },
    expectNewer,
  }
}
