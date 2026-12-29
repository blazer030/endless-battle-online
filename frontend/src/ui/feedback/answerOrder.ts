// 同一份資料讀了好幾次時，較早送出的回應不能蓋掉較晚送出的。
// 送出時呼叫一次，回來時把要做的事交給拿到的函式；已經用過較晚的回應就不做
export const createAnswerOrder = () => {
  let sent = 0
  let applied = 0
  return () => {
    const order = ++sent
    return (apply: () => void) => {
      if (order < applied) return
      applied = order
      apply()
    }
  }
}
export type AnswerOrder = ReturnType<typeof createAnswerOrder>
