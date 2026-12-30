import { useEffect, useState } from "react"
import { clearAccessToken, readAccessToken } from "../api/authStorage"
import type { ApiClient } from "../api/client"
import type { AdventureOfflineVo } from "../game/battleEvents"
import type { CharacterVo } from "../game/character"
import { HiddenTime } from "../game/hiddenTime"
import { isInfoPath } from "../game/infoPath"
import { openTitle, returnToTitle, type TitleState } from "../game/titleScreen"
import { CreateScreen } from "./create/CreateScreen"
import { GameScreen } from "./GameScreen"
import { InfoPage } from "./info/InfoPage"
import { StageFrame } from "./stage/StageFrame"
import { useDeviceBack } from "./stage/useDeviceBack"
import { TownView, WelcomeBack } from "./title/TitleScene"
import { TitleScreen, type CreationStart } from "./title/TitleScreen"

export type SessionExpiryListener = (listener: () => void) => () => void

// 讀角色在標題頁做：有角色先歡迎回來再進遊戲、沒有就建立角色
type Phase =
  | { name: "title"; initial: TitleState }
  | { name: "create"; creation: CreationStart }
  // from：從哪裡進城。歡迎回來的城鎮從正中間展開，剛建立角色的由暖光退掉露出來
  // awayReport：進遊戲時補算完的離開期間，城鎮上回報
  | {
      name: "game"
      character: CharacterVo
      awayReport: AdventureOfflineVo | null
      from: "welcome" | "departure"
    }

type Props = {
  api: ApiClient
  subscribeToSessionExpiry: SessionExpiryListener
}

const titlePhase = (account = ""): Phase => ({ name: "title", initial: returnToTitle(account) })

// 公開的資訊頁跟遊戲是兩個畫面：不建遊戲的狀態、不請求角色
export const App = (props: Props) =>
  isInfoPath(window.location.pathname) ? <InfoPage api={props.api} /> : <Game {...props} />

const Game = ({ api, subscribeToSessionExpiry }: Props) => {
  const [phase, setPhase] = useState<Phase>(() => ({
    name: "title",
    initial: openTitle(readAccessToken() !== null),
  }))

  useDeviceBack(phase.name === "game")

  // token 失效（任何請求 401）：回到登入面板；已經在標題（例如密碼打錯）由標題自己處理
  useEffect(
    () =>
      subscribeToSessionExpiry(() =>
        setPhase((current) => {
          if (current.name === "title") return current
          return titlePhase(current.name === "create" ? current.creation.account : "")
        }),
      ),
    [subscribeToSessionExpiry],
  )

  // 隱藏很久再回來：遊戲裡不論在哪個畫面，都像已登入時打開網頁一樣重新讀取、歡迎回來
  useEffect(() => {
    const hidden = new HiddenTime()
    const changed = () => {
      if (document.visibilityState === "hidden") {
        hidden.hide(Date.now())
        return
      }
      if (!hidden.show(Date.now())) return
      setPhase((current) =>
        current.name === "game" ? { name: "title", initial: openTitle(true) } : current,
      )
    }
    document.addEventListener("visibilitychange", changed)
    return () => document.removeEventListener("visibilitychange", changed)
  }, [])

  switch (phase.name) {
    case "title":
      return (
        <StageFrame>
          <TitleScreen
            api={api}
            initial={phase.initial}
            onEnter={(character, awayReport) =>
              setPhase({ name: "game", character, awayReport, from: "welcome" })
            }
            onCreate={(creation) => setPhase({ name: "create", creation })}
          />
        </StageFrame>
      )
    case "create":
      return (
        <StageFrame>
          <CreateScreen
            api={api}
            jobs={phase.creation.jobs}
            options={phase.creation.options}
            onCreated={(character) =>
              setPhase({ name: "game", character, awayReport: null, from: "departure" })
            }
            onLeave={() => setPhase(titlePhase(phase.creation.account))}
          />
        </StageFrame>
      )
    case "game":
      return (
        <GameScreen
          api={api}
          initialCharacter={phase.character}
          awayReport={phase.awayReport}
          arrival={
            phase.from === "welcome" ? (
              <>
                <TownView near />
                <WelcomeBack name={phase.character.name} />
              </>
            ) : undefined
          }
          isLit={phase.from === "departure"}
          onSignOut={() => {
            clearAccessToken()
            setPhase(titlePhase())
          }}
        />
      )
  }
}
