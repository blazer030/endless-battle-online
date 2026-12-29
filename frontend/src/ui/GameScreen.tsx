import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import type { ApiClient } from "../api/client"
import type { CharacterVo } from "../game/character"
import type { AdventureOfflineVo, MoveVo } from "../game/battleEvents"
import type { SourceTarget } from "../game/itemSources"
import { KeptOfflineReport } from "../game/keptOfflineReport"
import { MissionAttention } from "../game/missionAttention"
import type { TownFacility, TownSegment } from "../game/town"
import { RevealMilliseconds, WarmLightFadeMilliseconds } from "../motion/timings"
import { AdventureMap } from "./adventure/AdventureMap"
import { AdventureScreen } from "./adventure/AdventureScreen"
import { StageFrame } from "./stage/StageFrame"
import { preloadImages } from "./stage/preloadImages"
import {
  bagImages,
  characterImages,
  companionsImages,
  adventureImages,
  forgeImages,
  honourImages,
  innImages,
  missionsImages,
  templeImages,
  shopImages,
  shopInsideImages,
  townImages,
} from "./stage/screenImages"
import { timeOfDay } from "../game/timeOfDay"
import { useBackHold } from "./stage/backStep"
import { RevealLayer, type RevealOrigin } from "./stage/RevealLayer"
import "./stage/RevealLayer.css"
import "./GameScreen.css"
import { innRevealOrigin } from "../game/inn"
import { companionsRevealOrigin } from "../game/companions"
import type { CompanionsOrigin } from "../game/companionsPlaces"
import type { ItemCategory } from "../game/inventory"
import { honourRevealOrigin } from "../game/honour"
import { missionsRevealOrigin } from "../game/missions"
import { templeRevealOrigin } from "../game/rebirth"
import { characterRevealOrigin } from "../game/characterScreen"
import { bagRevealOrigin } from "../game/bag"
import { shopRevealOrigin } from "../game/shop"
import { forgeRevealOrigin } from "../game/forgeScreen"
import { adventureRevealOrigin } from "../game/adventureScreen"
import { BagScreen } from "./bag/BagScreen"
import { CharacterScreen } from "./character/CharacterScreen"
import { InnScreen } from "./inn/InnScreen"
import { CompanionsScreen } from "./companions/CompanionsScreen"
import { ForgeScreen } from "./forge/ForgeScreen"
import { HonourScreen } from "./honour/HonourScreen"
import { MissionsScreen } from "./missions/MissionsScreen"
import { ShopScreen } from "./shop/ShopScreen"
import { TempleScreen } from "./temple/TempleScreen"
import { WarmLight } from "./title/WarmLight"
import { TownScreen } from "./town/TownScreen"

// 每個畫面從城鎮展開：旅館、商店街與鐵舖從市集的名牌，同伴、角色、背包與冒險從城門口，勳章所、任務板與神殿從公會前；收回後城鎮停在原本的段落
const revealed: Record<TownFacility, { origin: RevealOrigin; segment: TownSegment }> = {
  character: { origin: characterRevealOrigin, segment: 0 },
  bag: { origin: bagRevealOrigin, segment: 0 },
  inn: { origin: innRevealOrigin, segment: 1 },
  shop: { origin: shopRevealOrigin, segment: 1 },
  companions: { origin: companionsRevealOrigin, segment: 0 },
  honour: { origin: honourRevealOrigin, segment: 2 },
  missions: { origin: missionsRevealOrigin, segment: 2 },
  temple: { origin: templeRevealOrigin, segment: 2 },
  forge: { origin: forgeRevealOrigin, segment: 1 },
  adventure: { origin: adventureRevealOrigin, segment: 0 },
}

// 展開與收回時城鎮留在底下；完全展開後才卸載城鎮，收回時以原本的段落重新顯示
type RevealPhase = "opening" | "open" | "closing"
type View =
  | { name: "town"; segment: TownSegment }
  // opening：第幾次打開；收回後才回來的回應只收最後打開的那次，較早的不蓋掉較新的角色
  | {
      name: "revealed"
      facility: TownFacility
      phase: RevealPhase
      opening: number
      // 從另一頁直接換過來的：勳章所簽完傭兵「去派遣」、背包與任務板「去獸欄」到同伴頁與回來、角色頁「轉職」到神殿；從城鎮打開是 null
      from: TownFacility | null
    }

// 同伴頁從哪裡打開，就回到那裡
const companionsOriginOf = (from: TownFacility | null): CompanionsOrigin =>
  from === "honour" || from === "bag" || from === "missions" ? from : "town"

type Props = {
  api: ApiClient
  initialCharacter: CharacterVo
  onSignOut: () => void
  // 歡迎回來的畫面：墊在城鎮底下，城鎮從舞台正中間圓形展開蓋過它
  arrival?: ReactNode
  // 剛建立角色：城鎮一開始就在，蓋滿的暖光退掉露出來
  isLit?: boolean
}

// 進城時城鎮的圓心在舞台正中間
const arrivalReveal = { "--ox": "50%", "--oy": "50%" } as CSSProperties

// 進遊戲後先在城鎮（不連線）；「出發」打開冒險頁開始掛機，收回城鎮時冒險頁卸載、輪詢停止
export const GameScreen = ({ api, initialCharacter, onSignOut, arrival, isLit = false }: Props) => {
  const [character, setCharacter] = useState(initialCharacter)
  const [arriving, setArriving] = useState(arrival !== undefined || isLit)
  const isRevealing = arriving && !isLit
  useEffect(() => {
    if (!arriving) return
    const timer = setTimeout(
      () => setArriving(false),
      isLit ? WarmLightFadeMilliseconds : RevealMilliseconds,
    )
    return () => clearTimeout(timer)
  }, [arriving, isLit])
  const [view, setView] = useState<View>({ name: "town", segment: 0 })
  // 在城鎮時先把旅館、同伴、勳章所、任務板、神殿、角色頁、背包頁與鐵舖的圖載好，第一次打開時不會從空的慢慢冒出來；
  // 等城鎮的圖（過場時已開始載，同一張只載一次）載完才開始，慢網路時不跟城鎮搶頻寬；店內的大圖最後載
  const [openedJobId] = useState(initialCharacter.jobId)
  useEffect(() => {
    let isCurrent = true
    const preload = async () => {
      await preloadImages(townImages(timeOfDay(new Date().getHours())))
      if (!isCurrent) return
      await preloadImages([
        ...innImages(),
        ...companionsImages(),
        ...honourImages(),
        ...missionsImages(),
        ...characterImages(openedJobId),
        ...bagImages(),
        ...shopImages(),
        ...forgeImages(),
        ...adventureImages(),
        ...templeImages(),
      ])
      if (isCurrent) await preloadImages(shopInsideImages())
    }
    void preload()
    return () => {
      isCurrent = false
    }
  }, [openedJobId])
  // 背包用道具時先結算好的離開期間報告：留到下次打開冒險頁才顯示，打開時就拿走
  const [keptOffline] = useState(() => new KeptOfflineReport())
  // 任務板名牌紅點的上一次結果：城鎮卸載再顯示時沿用到新的讀取回來
  const [missionAttention] = useState(() => new MissionAttention())
  const [adventureKept, setAdventureKept] = useState<AdventureOfflineVo | null>(null)
  const latestOpening = useRef(0)
  const show = (facility: TownFacility, phase: RevealPhase, from: TownFacility | null = null) => {
    latestOpening.current += 1
    if (facility === "adventure") setAdventureKept(keptOffline.take())
    setView({ name: "revealed", facility, phase, opening: latestOpening.current, from })
  }
  const open = (facility: TownFacility) => show(facility, "opening")
  // 從鐵舖直接打開的地方：蓋在鐵舖上，回來時鐵舖照舊
  const [forgeSource, setForgeSource] = useState<SourceTarget | null>(null)
  const backToForge = () => setForgeSource(null)
  // 在鐵舖打開的地圖按了「前往」：鐵舖關掉，換成冒險畫面
  const adventureFromForge = (move: MoveVo) => {
    setCharacter(move.character)
    setForgeSource(null)
    show("adventure", "open")
  }
  // 勳章所簽下傭兵後「去派遣」：直接換成傭兵所，從鐵舖開的勳章所也一樣
  const deployMercenary = () => {
    setForgeSource(null)
    show("companions", "open", "honour")
  }
  // 獸欄滿了的「去獸欄」：直接換成寵物清單，回來時背包停在蛋的分類、任務板重讀
  const [eggCategory, setEggCategory] = useState<ItemCategory | null>(null)
  const openStableFromBag = (category: ItemCategory) => {
    setEggCategory(category)
    show("companions", "open", "bag")
  }
  const openStableFromMissions = () => show("companions", "open", "missions")
  // 角色頁的「轉職」：直接換成神殿的職業列表，回來時角色頁重讀
  const openJobs = () => show("temple", "open", "character")
  const backToCharacter = () => show("character", "open")
  const keepOffline = (report: AdventureOfflineVo) => keptOffline.keep(report)
  const signOut = () => {
    keptOffline.clear()
    onSignOut()
  }

  const revealedFacility = view.name === "revealed" ? view.facility : null
  const revealPhase = view.name === "revealed" ? view.phase : null
  // 只看最上面的層擋不住：動畫中才出現的彈窗會蓋在上面
  useBackHold(arriving || revealPhase === "opening" || revealPhase === "closing")
  useEffect(() => {
    if (revealedFacility === null || (revealPhase !== "opening" && revealPhase !== "closing"))
      return
    const timer = setTimeout(
      () =>
        setView((current) =>
          current.name !== "revealed"
            ? current
            : revealPhase === "opening"
              ? { ...current, phase: "open" }
              : { name: "town", segment: revealed[revealedFacility].segment },
        ),
      RevealMilliseconds,
    )
    return () => clearTimeout(timer)
  }, [revealedFacility, revealPhase])

  const showTown = view.name === "town" || view.phase !== "open"
  const close = () => {
    if (view.name === "revealed") setView({ ...view, phase: "closing" })
  }
  const leaveCompanions = () => {
    if (view.name !== "revealed") return
    const origin = companionsOriginOf(view.from)
    if (origin === "town") close()
    else show(origin, "open", "companions")
  }
  // 離開後才回來的角色：之後又打開過別的畫面就不收，免得蓋掉比較新的
  const setLatestCharacter = (latest: CharacterVo) => {
    if (view.name === "revealed" && view.opening === latestOpening.current) setCharacter(latest)
  }
  return (
    <StageFrame>
      {isRevealing && <div className="game-arrival">{arrival}</div>}
      {showTown && (
        // 進城展開時套圓形展開的樣式；展開完只拿掉樣式，城鎮不重新掛載
        <div
          inert={view.name === "revealed"}
          className={isRevealing ? "reveal-layer" : undefined}
          style={isRevealing ? arrivalReveal : undefined}
        >
          <TownScreen
            api={api}
            character={character}
            onOpen={open}
            missionAttention={missionAttention}
            initialSegment={view.name === "town" ? view.segment : revealed[view.facility].segment}
          />
        </div>
      )}
      {view.name === "revealed" && (
        <RevealLayer origin={revealed[view.facility].origin} closing={view.phase === "closing"}>
          {view.facility === "inn" ? (
            <InnScreen
              api={api}
              character={character}
              onCharacterChange={setCharacter}
              onBack={close}
            />
          ) : view.facility === "companions" ? (
            <CompanionsScreen
              api={api}
              character={character}
              onCharacterChange={setCharacter}
              origin={companionsOriginOf(view.from)}
              onBack={leaveCompanions}
            />
          ) : view.facility === "honour" ? (
            <HonourScreen
              api={api}
              onCharacterChange={setCharacter}
              returnTab={view.from === "companions" ? "Mercenary" : null}
              onBack={close}
              onDeploy={deployMercenary}
            />
          ) : view.facility === "shop" ? (
            <ShopScreen
              api={api}
              character={character}
              onCharacterChange={setCharacter}
              onBack={close}
            />
          ) : view.facility === "forge" ? (
            <>
              <ForgeScreen
                api={api}
                character={character}
                onCharacterChange={setCharacter}
                onBack={close}
                away={forgeSource !== null}
                onOpenSource={(target) => {
                  if (view.phase !== "closing") setForgeSource(target)
                }}
              />
              {forgeSource?.kind === "shop" && (
                <ShopScreen
                  api={api}
                  character={character}
                  onCharacterChange={setCharacter}
                  arrival={forgeSource}
                  onBack={backToForge}
                />
              )}
              {forgeSource?.kind === "honour" && (
                <HonourScreen
                  api={api}
                  onCharacterChange={setCharacter}
                  arrivalExchangeId={forgeSource.exchangeId}
                  onBack={backToForge}
                  onDeploy={deployMercenary}
                />
              )}
              {forgeSource?.kind === "place" && (
                <div className="adventure-screen">
                  <AdventureMap
                    api={api}
                    character={character}
                    backLabel="鐵舖"
                    arrival={forgeSource}
                    onClose={backToForge}
                    onMoved={adventureFromForge}
                    onBattleRestarted={(change) => setCharacter(change.character)}
                    onAreaStarsChange={() => undefined}
                    onAdventureSettled={keepOffline}
                  />
                </div>
              )}
            </>
          ) : view.facility === "bag" ? (
            <BagScreen
              api={api}
              character={character}
              onCharacterChange={setLatestCharacter}
              onAdventureSettled={keepOffline}
              onBack={close}
              onOpenStable={openStableFromBag}
              returnCategory={view.from === "companions" ? eggCategory : null}
            />
          ) : view.facility === "adventure" ? (
            <AdventureScreen
              api={api}
              character={character}
              keptOffline={adventureKept}
              onCharacterChange={setLatestCharacter}
              onAdventureSettled={keepOffline}
              onBack={close}
            />
          ) : view.facility === "temple" ? (
            <TempleScreen
              api={api}
              character={character}
              onCharacterChange={setCharacter}
              onAdventureSettled={keepOffline}
              fromCharacter={view.from === "character"}
              onBack={view.from === "character" ? backToCharacter : close}
            />
          ) : view.facility === "character" ? (
            <CharacterScreen
              api={api}
              character={character}
              onCharacterChange={setCharacter}
              onOpenJobs={openJobs}
              onBack={close}
              onSignOut={signOut}
            />
          ) : (
            <MissionsScreen
              api={api}
              character={character}
              onCharacterChange={setCharacter}
              onBack={close}
              greets={view.from !== "companions"}
              onOpenStable={openStableFromMissions}
            />
          )}
        </RevealLayer>
      )}
      {arriving && isLit && <WarmLight covering={false} />}
    </StageFrame>
  )
}
