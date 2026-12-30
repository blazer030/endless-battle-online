import { useEffect, useRef, useState } from "react"
import { ApiError } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import type { KeeperLines } from "../../game/companionsTalk"
import type { AnswerOrder } from "../feedback/answerOrder"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import type { CompanionsApi } from "./CompanionsScreen"

type Options = {
  api: Pick<CompanionsApi, "getMyCharacter">
  onCharacterChange: (character: CharacterVo) => void
  // 角色回應的先後，兩間共用：離開的那間晚回來的重讀不能蓋掉另一間收到的
  sendCharacterRead: AnswerOrder
  waitingForRead?: boolean
  // 動作失敗後重讀這一頁的資料：回應遺失時伺服器可能已經做了
  onFailure: (reasons: readonly string[] | null) => void
}

type Send<Value> = {
  request: () => Promise<Value>
  // 成功：換上新資料；要說話就回傳結果
  onSuccess: (value: Value) => KeeperLines | null
  // 沒成功說什麼；reasons 沒連到伺服器時是 null
  failureTalk: (reasons: readonly string[] | null) => KeeperLines
  // 失敗後回不回到剛才的問題；不回就是回到頁面，沒給是回到問題
  keepsQuestion?: (reasons: readonly string[] | null) => boolean
  // 花錢的動作：不管怎麼失敗都重讀角色，回應遺失時伺服器可能已經收了錢
  costsMoney?: boolean
  // 狀態不明時指定更嚴格的重讀方式
  onFailure?: Options["onFailure"]
}

// 米菈、巴頓共用：正在問的事、剛說的結果、送出一個動作。
// 結果蓋在問題上面：失敗時問題與填的東西都留著，點掉結果就回到問題；成功時問題收掉
export const useKeeper = <Question>({
  api,
  onCharacterChange,
  sendCharacterRead,
  onFailure,
  waitingForRead,
}: Options) => {
  const [question, setQuestion] = useState<Question | null>(null)
  const [result, setResult] = useState<{ talk: KeeperLines; serial: number } | null>(null)
  // 先讓玩家讀完失敗對話，回到舊資料時才需要擋操作。
  const feedback = useActionFeedback(waitingForRead && result === null)
  const serial = useRef(0)
  // 離開後才回來的不說話，角色也不交上去（可能比外面的舊）
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const say = (talk: KeeperLines) => {
    serial.current += 1
    setResult({ talk, serial: serial.current })
  }

  const changeCharacter = (character: CharacterVo) => {
    if (alive.current) onCharacterChange(character)
  }

  const send = async <Value>({
    request,
    onSuccess,
    failureTalk,
    keepsQuestion = () => true,
    costsMoney = false,
    onFailure: reload = onFailure,
  }: Send<Value>) => {
    const answer = await feedback.run(request)
    if (!alive.current) return
    if (answer.ok) {
      // 回應裡的角色比還沒回來的重讀新，之後不讓重讀蓋掉
      if (costsMoney) sendCharacterRead()(() => {})
      const talk = onSuccess(answer.value)
      setQuestion(null)
      if (talk !== null) say(talk)
      return
    }
    const { error } = answer
    // 登入過期時外層會回標題，不再說話
    if (error instanceof ApiError && error.status === 401) return
    const reasons = error instanceof ApiError ? error.reasons : null
    if (!keepsQuestion(reasons)) setQuestion(null)
    say(failureTalk(reasons))
    reload(reasons)
    if (costsMoney) {
      const inOrder = sendCharacterRead()
      void reloadCharacter(api, (character) => inOrder(() => changeCharacter(character)))
    }
  }

  return {
    question,
    // 要問的事；null 是收回
    ask: setQuestion,
    result,
    say,
    dismissResult: () => setResult(null),
    send,
    feedback,
  }
}
