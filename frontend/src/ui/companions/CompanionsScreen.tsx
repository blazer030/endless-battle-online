import { useState } from "react"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import {
  companionsBackLabel,
  companionsRoom,
  firstCompanionsPlace,
  type CompanionsDestination,
  type CompanionsOrigin,
  type CompanionsPlace,
  type CompanionsRoom,
} from "../../game/companionsPlaces"
import { defaultPetView } from "../../game/petList"
import { timeOfDay, type TimeOfDay } from "../../game/timeOfDay"
import { SceneBackground } from "../kit/SceneBackground"
import dawn from "../../assets/town/panorama-dawn.webp"
import day from "../../assets/town/panorama-day.webp"
import dusk from "../../assets/town/panorama-dusk.webp"
import night from "../../assets/town/panorama-night.webp"
import { createAnswerOrder } from "../feedback/answerOrder"
import { CompanionsTopBar } from "./CompanionsTopBar"
import { Entrance } from "./Entrance"
import { HallScreen } from "./HallScreen"
import { StableScreen } from "./StableScreen"

export type CompanionsApi = Pick<
  ApiClient,
  | "getPets"
  | "carryPet"
  | "storePet"
  | "releasePet"
  | "setPetLocked"
  | "renamePet"
  | "feedPet"
  | "absorbPets"
  | "getMercenaries"
  | "hireMercenary"
  | "deployMercenary"
  | "restMercenary"
  | "renameMercenary"
  | "dismissMercenary"
  | "getWorld"
  | "getMyCharacter"
>

type Props = {
  api: CompanionsApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 從哪裡來：背包、任務板直接開寵物清單，勳章所直接開契約
  origin?: CompanionsOrigin
  // 回到來的地方
  onBack: () => void
}

const townPictures: Record<TimeOfDay, string> = { dawn, day, dusk, night }

// 每一間最後在哪一頁、第幾次進去；離開後留著淡出，再進去是新的一次、重新讀資料
type Visits = Partial<
  Record<CompanionsRoom, { readonly place: CompanionsPlace; readonly count: number }>
>

// 同伴：入口兩張卡，米菈的獸欄、巴頓的傭兵所
export const CompanionsScreen = ({
  api,
  character,
  onCharacterChange,
  origin = "town",
  onBack,
}: Props) => {
  const [place, setPlace] = useState(() => firstCompanionsPlace(origin))
  const [visits, setVisits] = useState<Visits>(() => ({
    [companionsRoom(place)]: { place, count: 1 },
  }))
  const [townPicture] = useState(() => townPictures[timeOfDay(new Date().getHours())])
  const [petView, setPetView] = useState(defaultPetView)
  const [sendCharacterRead] = useState(createAnswerOrder)
  const room = companionsRoom(place)

  const go = (destination: CompanionsDestination) => {
    if (destination === "leave") {
      onBack()
      return
    }
    const next = companionsRoom(destination)
    setPlace(destination)
    setVisits((current) => ({
      ...current,
      [next]: { place: destination, count: (current[next]?.count ?? 0) + (next === room ? 0 : 1) },
    }))
  }

  const { entrance, stable, hall } = visits
  return (
    <div className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]">
      <SceneBackground
        picture={townPicture}
        talking={false}
        placement="bg-[length:auto_100%] bg-left-top bg-no-repeat"
      />
      {room === "entrance" && (
        <CompanionsTopBar
          label={companionsBackLabel(place, origin)}
          money={character.money}
          onBack={() => go("leave")}
        />
      )}
      {entrance && (
        <Entrance
          key={`entrance-${entrance.count}`}
          api={api}
          open={room === "entrance"}
          onEnter={(kind) => go({ kind })}
        />
      )}
      {/* 離開之後留著淡出的那一間疊在入口上面，不能擋住點擊 */}
      {stable && (
        <div className="contents" inert={room !== "stable"}>
          <StableScreen
            key={`stable-${stable.count}`}
            api={api}
            character={character}
            onCharacterChange={onCharacterChange}
            sendCharacterRead={sendCharacterRead}
            origin={origin}
            place={stable.place}
            shown={room === "stable"}
            petView={petView}
            onPetViewChange={setPetView}
            onGo={go}
          />
        </div>
      )}
      {hall && (
        <div className="contents" inert={room !== "hall"}>
          <HallScreen
            key={`hall-${hall.count}`}
            api={api}
            character={character}
            onCharacterChange={onCharacterChange}
            sendCharacterRead={sendCharacterRead}
            origin={origin}
            place={hall.place}
            shown={room === "hall"}
            onGo={go}
          />
        </div>
      )}
    </div>
  )
}
