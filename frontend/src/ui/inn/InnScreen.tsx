import { useEffect, useRef, useState } from "react"
import lobby from "../../assets/inn/lobby.webp"
import { ApiError, type ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { activeRoom, InnVo, type InnRoom } from "../../game/inn"
import { backLabelOf, type InnArrival, type InnOutcome, type InnPlace } from "../../game/innTalk"
import { canAfford } from "../../game/inventory"
import {
  restThresholdsOf,
  settingsWithRestThresholds,
  type RestThresholds,
} from "../../game/innThresholds"
import { CountdownTickMilliseconds } from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../kit/BackButton"
import { MoneyPill } from "../kit/MoneyPill"
import { SceneBackground } from "../kit/SceneBackground"
import { TopBar } from "../kit/TopBar"
import { InnkeeperTalk, type Talk } from "./InnkeeperTalk"
import { RestPanel } from "./RestPanel"
import { RoomsPanel } from "./RoomsPanel"

export type InnApi = Pick<ApiClient, "getInn" | "bookInn" | "updateSettings" | "getMyCharacter">

type Props = {
  api: InnApi
  character: CharacterVo
  // 伺服器確認過的角色（入住、存門檻、重讀）交給外層保管，回城鎮時顯示
  onCharacterChange: (character: CharacterVo) => void
  onBack: () => void
}

const findRoom = (inn: InnVo | null, room: InnRoom) =>
  inn?.rooms.find(({ id }) => id === room.id) ?? room

// 旅館「暖爐亭」：瑪莎在入口問要做什麼，選了換成黑色面板；確認、結果與失敗都由瑪莎在前層說
export const InnScreen = ({ api, character, onCharacterChange, onBack }: Props) => {
  const [inn, setInn] = useState<InnVo | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [place, setPlace] = useState<InnPlace>("entrance")
  const [arrival, setArrival] = useState<InnArrival>("opened")
  // 關掉之後內容留著，淡出的過程才不會變空；換到別的位置才清掉
  const [talk, setTalk] = useState<{ open: boolean; content: Talk | null; serial: number }>({
    open: false,
    content: null,
    serial: 0,
  })
  const [now, setNow] = useState(() => new Date())
  // 改了還沒存的門檻；沒改過是 null
  const [changedThresholds, setChangedThresholds] = useState<RestThresholds | null>(null)
  const saved = restThresholdsOf(character.settings)
  const thresholds = changedThresholds ?? saved
  const feedback = useActionFeedback()
  const { unlessBusy } = feedback

  const show = (content: Talk) => setTalk((current) => ({ ...current, open: true, content }))
  const showOutcome = (outcome: InnOutcome) =>
    setTalk(({ serial }) => ({
      open: true,
      content: { kind: "outcome", outcome, serial: serial + 1 },
      serial: serial + 1,
    }))
  const close = () => setTalk((current) => ({ ...current, open: false }))

  useEffect(() => {
    let isCurrent = true
    api.getInn().then(
      (loaded) => {
        if (isCurrent) setInn(loaded)
      },
      () => {
        if (isCurrent) showOutcome("loadFailed")
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, loadAttempt])

  // 離開後才回來的角色不交上去，可能比外面的舊
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // 房價與住宿費跟著等級走：角色的等級跟清單的不同就在背景重讀，失敗維持原樣、下次動作再試
  const listedLevel = useRef(character.level)
  const refreshPrices = async (level: number) => {
    const previous = listedLevel.current
    listedLevel.current = level
    try {
      const { rooms, restFee } = await api.getInn()
      if (listedLevel.current !== level) return
      // 入住只會由這一頁改變，重讀送出後可能又訂了房，留著畫面上的
      setInn((current) => current && InnVo.create({ rooms, restFee, lodging: current.lodging }))
    } catch {
      if (listedLevel.current === level) listedLevel.current = previous
    }
  }
  const changeCharacter = (next: CharacterVo) => {
    if (!alive.current) return
    onCharacterChange(next)
    if (next.level !== listedLevel.current) void refreshPrices(next.level)
  }

  // 剩餘時間每秒重算，到期就換成沒有入住
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), CountdownTickMilliseconds)
    return () => clearInterval(timer)
  }, [])

  const isEntrance = place === "entrance"
  const isTalking = talk.open
  const stay = inn === null ? undefined : activeRoom(inn.lodging, inn.rooms, now)

  // 確認中的房間用最新的清單，價錢才會跟著換
  const shownTalk =
    talk.content?.kind === "booking"
      ? { ...talk.content, room: findRoom(inn, talk.content.room) }
      : talk.content

  const selectRoom = (room: InnRoom) => {
    if (canAfford(character.money, room.price, 1)) show({ kind: "booking", room })
    else showOutcome("notEnoughMoney")
  }

  const book = async (room: InnRoom) => {
    const answer = await feedback.run(() => api.bookInn(room.id))
    if (answer.ok) {
      const { character: paid, lodging } = answer.value
      changeCharacter(paid)
      setInn((current) => current && InnVo.create({ ...current, lodging }))
      showOutcome("booked")
      return
    }
    const { error } = answer
    if (error instanceof ApiError && error.reasons.includes("NOT_ENOUGH_MONEY")) {
      showOutcome("notEnoughMoney")
      void reloadCharacter(api, changeCharacter)
      return
    }
    showOutcome("bookFailed")
  }

  const saveThresholds = async () => {
    const settings = settingsWithRestThresholds(character.settings, thresholds)
    const answer = await feedback.run(() => api.updateSettings(settings))
    if (!answer.ok) {
      showOutcome("saveFailed")
      return
    }
    changeCharacter(answer.value)
    setChangedThresholds(null)
    showOutcome("saved")
  }

  const goTo = (next: InnPlace) => {
    setPlace(next)
    // 打開時才放掉沒存的，離開時面板還在淡出，數字不跳回去
    if (next !== "entrance") setChangedThresholds(null)
    setTalk((current) => ({ ...current, open: false, content: null }))
  }
  const goBack = () => {
    if (isEntrance) {
      onBack()
      return
    }
    setArrival("returned")
    goTo("entrance")
  }

  return (
    <div className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]">
      <SceneBackground
        picture={lobby}
        talking={isEntrance || isTalking}
        placement="bg-[length:auto_112%] bg-[position:62%_0]"
      />
      {/* 入口的選單蓋著整個舞台，頂列要在它上面才按得到 */}
      <div
        className={`absolute inset-x-0 top-0 ${isEntrance && !isTalking ? "z-1" : ""}`}
        inert={isTalking}
        data-testid="inn-top-bar"
      >
        <TopBar>
          <BackButton label={backLabelOf(place)} onClick={unlessBusy(goBack)} />
          <MoneyPill amount={character.money} />
        </TopBar>
      </div>
      <InnkeeperTalk
        open={isEntrance || isTalking}
        dimmed={isTalking}
        // 沒在說事情的入口是選單，不是上一次說的
        talk={isEntrance && !isTalking ? null : shownTalk}
        arrival={arrival}
        stay={stay}
        onOpenPanel={goTo}
        onBook={(room) => void book(room)}
        onClose={unlessBusy(close)}
        onRetryLoad={() => {
          close()
          setLoadAttempt((count) => count + 1)
        }}
        onLeave={onBack}
      >
        <RoomsPanel
          open={place === "rooms"}
          inn={inn}
          money={character.money}
          now={now}
          onSelect={selectRoom}
        />
        <RestPanel
          open={place === "rest"}
          inn={inn}
          saved={saved}
          thresholds={thresholds}
          onChange={(changed) => unlessBusy(() => setChangedThresholds(changed))()}
          onConfirm={() => void saveThresholds()}
        />
      </InnkeeperTalk>
      {inn === null && !isTalking && <LoadingStatus />}
      <ActionWait feedback={feedback} />
    </div>
  )
}
