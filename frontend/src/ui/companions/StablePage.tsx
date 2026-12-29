import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react"
import type { CharacterVo } from "../../game/character"
import {
  absorbPreview,
  activationRatio,
  activationText,
  canAbsorbAny,
  experienceBar,
  feedCooldownElapsed,
  FeedCooldownMilliseconds,
  feedEffect,
  fruitBonusFull,
  fruitDisabled,
  fruitLabel,
  fruitPointsText,
  fruitPrices,
  fruitRows,
  FruitPointsFull,
  intimacyFull,
  intimacyRatio,
  keeperLine,
  petFull,
  personalityBonus,
  petAbilityRows,
  petCombatSingleRows,
  petCombatTableRows,
  stableCounterTop,
  stallScrollTarget,
  type PetValueRow,
  type KeeperEvent,
} from "../../game/companions"
import { formatNumber } from "../../game/format"
import { PetNameMaxLength } from "../../game/names"
import { fruitEffect, personalityLabel, type Pet, type PetFood, type PetsVo } from "../../game/pets"
import { ContentImage } from "../ContentImage"
import { FeedEffectSeconds, PetHopSeconds } from "../../motion/timings"
import { BackLayer } from "../stage/BackLayer"
import { useStage } from "../stage/stageContext"
import { AbsorbConfirmPopup } from "./AbsorbConfirmPopup"
import { BackButton } from "./BackButton"
import type { CompanionsApi } from "./CompanionsScreen"
import { CounterHeader } from "./KeeperSay"
import { PenButton } from "./PenButton"
import { RenameField } from "./RenameField"
import { ActionWait } from "../feedback/ActionWait"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { useKeeperPage } from "./useKeeperPage"
import petSilhouette from "../../assets/companions/pet-silhouette.webp"
import stallGate from "../../assets/companions/stall-gate.webp"
import fruitVigor from "../../assets/companions/fruit-vigor.webp"
import fruitAroma from "../../assets/companions/fruit-aroma.webp"
import fruitSweet from "../../assets/companions/fruit-sweet.webp"
import fruitWild from "../../assets/companions/fruit-wild.webp"
import purse from "../../assets/town/purse.webp"

type Props = {
  api: CompanionsApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  onBack: () => void
}

// 柵欄一排的格數：伺服器給的上限（讀到之前用 10）
const DefaultStalls = 10
// 滑鼠拖超過這個距離才算拖拉（拖拉放開的那一下不算點選）
const DragThresholdPixels = 5
const PetFailed: KeeperEvent = { kind: "petFailed" }
// setTimeout 的上限（32 位元有號整數）
const MaxTimerMilliseconds = 2_147_483_647

// 果實圖依口味（編號 fruit-<口味>-<大小>）
const fruitImages: Record<string, string> = {
  vigor: fruitVigor,
  aroma: fruitAroma,
  sweet: fruitSweet,
  wild: fruitWild,
}

const fruitImageOf = (food: PetFood) => fruitImages[food.id.split("-")[1] ?? ""] ?? fruitVigor

// 餵食後跳一下；lines 是浮起的字（加成、親密各一行，沒增加的不寫）
type Effect = { petId: number; lines: string[]; key: number }

// 木台捲動區顯示的頁：選中寵物的資料、餵果實、餵寵物的候選
type Page = "details" | "fruits" | "candidates"

// 寬度取到 0.1%
const percentWidth = (ratio: number) => ({ width: `${Math.round(ratio * 1000) / 10}%` })

// 量表：名稱與數字在上一行，條在下面（數字再長條也不變短）
const Meter = ({
  label,
  ratio,
  value,
  kind,
}: {
  label: string
  ratio: number
  value: string
  kind: string
}) => (
  <div className={`stable-meter stable-meter--${kind}`}>
    <span className="stable-meter__label">{label}</span>
    <b className="stable-meter__value">{value}</b>
    <span className="stable-meter__bar">
      <i role="progressbar" aria-label={label} style={percentWidth(ratio)} />
    </span>
  </div>
)

// 兩欄逐列排的數值格（能力、戰鬥數值的單項）
const ValueCells = ({ rows }: { rows: PetValueRow[] }) => (
  <div className="stable-cells">
    {rows.map((row) => (
      <div key={row.label} className="stable-cell">
        <span>{row.label}</span>
        <b>{row.value}</b>
      </div>
    ))}
  </div>
)

// 經驗條：最高等級時全滿、寫 MAX、換亮金色
const ExperienceMeter = ({ pet }: { pet: Pet }) => {
  const experience = experienceBar(pet)
  return (
    <Meter
      label="經驗"
      kind={experience.max ? "experience stable-meter--max" : "experience"}
      ratio={experience.ratio}
      value={experience.text}
    />
  )
}

// 果實槽上緣的冷卻金線：一律 10 秒縮完，從出現時已經過去的進度接著縮（同一次冷卻只算一次）
const CooldownLine = ({ until }: { until: Date }) => {
  const [elapsed] = useState(() => feedCooldownElapsed(until, new Date()))
  return (
    <i
      className="stable-trough__cooldown"
      style={{ animationDelay: `${-elapsed}ms` }}
      aria-hidden="true"
    />
  )
}

// 柵欄列的滑鼠拖拉：觸控用原生捲動；拖超過門檻才接手，放開後那一下點擊不算選取。
// 按下後在 window 上跟著滑鼠（等於 pointer capture，但不改點擊的目標），拖出柵欄列外也不斷、在列外放開才結束
const useDragScroll = () => {
  const drag = useRef<{
    row: HTMLUListElement
    startX: number
    scrollLeft: number
    moved: boolean
  } | null>(null)
  const stopListening = useRef<(() => void) | null>(null)
  const dragMoved = useRef(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => () => stopListening.current?.(), [])

  const end = () => {
    stopListening.current?.()
    if (drag.current?.moved) {
      dragMoved.current = true
      setTimeout(() => {
        dragMoved.current = false
      }, 0)
    }
    drag.current = null
    setDragging(false)
  }

  return {
    dragging,
    dragMoved,
    handlers: {
      onPointerDown: (event: ReactPointerEvent<HTMLUListElement>) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return
        stopListening.current?.()
        const pointerId = event.pointerId
        drag.current = {
          row: event.currentTarget,
          startX: event.clientX,
          scrollLeft: event.currentTarget.scrollLeft,
          moved: false,
        }
        const move = (moveEvent: PointerEvent) => {
          const current = drag.current
          if (current === null || moveEvent.pointerId !== pointerId) return
          const distance = moveEvent.clientX - current.startX
          if (!current.moved && Math.abs(distance) <= DragThresholdPixels) return
          if (!current.moved) {
            current.moved = true
            setDragging(true)
          }
          current.row.scrollLeft = current.scrollLeft - distance
        }
        const finish = (finishEvent: PointerEvent) => {
          if (finishEvent.pointerId === pointerId) end()
        }
        window.addEventListener("pointermove", move)
        window.addEventListener("pointerup", finish)
        window.addEventListener("pointercancel", finish)
        stopListening.current = () => {
          window.removeEventListener("pointermove", move)
          window.removeEventListener("pointerup", finish)
          window.removeEventListener("pointercancel", finish)
          stopListening.current = null
        }
      },
    },
  }
}

// 選中的格在柵欄列可視範圍外時把它捲進來
const scrollIntoRow = (row: HTMLUListElement | null, index: number) => {
  if (row === null) return
  const stalls = [...row.children].filter((child) => child instanceof HTMLElement)
  const item = stalls[index]
  if (item === undefined) return
  const target = stallScrollTarget(
    stalls.map((stall) => stall.offsetLeft),
    item.offsetLeft,
    item.offsetWidth,
    row.scrollLeft,
    row.clientWidth,
  )
  if (target === null) return
  if (typeof row.scrollTo === "function") row.scrollTo({ left: target, behavior: "smooth" })
  else row.scrollLeft = target
}

// 選中的寵物；沒選或選的那隻不在了時是第一隻
const selectedPetOf = (pets: readonly Pet[], selectedId: number | null) =>
  pets.find((candidate) => candidate.id === selectedId) ?? pets[0] ?? null

// 獸欄：一排十格柵門（寵物從門後探出、可橫向捲動），木台上是選中寵物的資料、果實槽與動作
export const StablePage = ({ api, character, onCharacterChange, onBack }: Props) => {
  const stage = useStage()
  const load = useCallback(() => api.getPets(), [api])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const {
    view,
    setView,
    loadFailed,
    event,
    setEvent,
    feedback,
    unlessBusy,
    perform,
    run: send,
    retry,
  } = useKeeperPage<PetsVo>({
    api,
    load,
    onCharacterChange,
    // 被擋下時說的是按下時選中的那隻（吃飽那句要帶名字）
    rejected: (reason, current) => ({
      kind: "petRejected",
      reason,
      name: selectedPetOf(current?.pets ?? [], selectedId)?.name,
    }),
    failed: PetFailed,
  })
  const [renaming, setRenaming] = useState(false)
  const [releasing, setReleasing] = useState(false)
  const [effect, setEffect] = useState<Effect | null>(null)
  const [page, setPage] = useState<Page>("details")
  // 餵寵物時選中、等確認的那隻
  const [absorbedId, setAbsorbedId] = useState<number | null>(null)
  const [now, setNow] = useState(() => new Date())

  // 餵食冷卻結束時重繪，果實才會恢復可按；等多久用實際時間算（讀資料的往返不會讓它晚到）
  useEffect(() => {
    if (view === null) return
    const cooling = view.pets.filter((pet) => pet.nextFeedAt.getTime() > now.getTime())
    if (cooling.length === 0) return
    const current = Date.now()
    const wait = Math.min(
      ...cooling.map((pet) => Math.max(0, pet.nextFeedAt.getTime() - current)),
      MaxTimerMilliseconds,
    )
    const timer = setTimeout(() => setNow(new Date()), wait)
    return () => clearTimeout(timer)
  }, [view, now])

  const pets = view?.pets ?? []
  const pet = selectedPetOf(pets, selectedId)
  const row = useRef<HTMLUListElement>(null)
  const { dragging, dragMoved, handlers } = useDragScroll()
  const selectedIndex = pet === null ? -1 : pets.indexOf(pet)

  useEffect(() => {
    if (selectedIndex >= 0) scrollIntoRow(row.current, selectedIndex)
  }, [selectedIndex])

  // 成功時換成回應裡的寵物清單並由米菈說一句
  const run = (action: () => Promise<PetsVo>, success: KeeperEvent) =>
    send(action, success).then((done) => {
      if (done) setNow(new Date())
      return done
    })

  const feed = (target: Pet, food: PetFood) =>
    perform(
      () => api.feedPet(target.id, food.id),
      (result) => {
        onCharacterChange(result.character)
        const after = result.pets.pets.find((candidate) => candidate.id === target.id)
        setView(result.pets)
        setNow(new Date())
        if (after !== undefined)
          setEffect((previous) => ({
            petId: target.id,
            lines: feedEffect(target, after, food),
            key: (previous?.key ?? 0) + 1,
          }))
        return null
      },
    )

  // 餵寵物：成功後回資料頁，吃的那隻跳一下、飄升到的等級（沒升級時飄得到的經驗）
  const absorb = (target: Pet, absorbed: Pet) => {
    const preview = absorbPreview(target, absorbed)
    setPage("details")
    return perform(
      () => api.absorbPets(target.id, [absorbed.id]),
      (result) => {
        setView(result)
        setNow(new Date())
        const after = result.pets.find((candidate) => candidate.id === target.id)
        const level = after !== undefined && after.level > target.level ? after.level : null
        setEffect((previous) => ({
          petId: target.id,
          lines: [level === null ? preview.worth : `Lv ${level}`],
          key: (previous?.key ?? 0) + 1,
        }))
        return { kind: "petAbsorbed", name: target.name, level }
      },
    )
  }

  // 吃飽時不送，由米菈說
  const pressFruit = (target: Pet, food: PetFood) => {
    if (petFull(target)) {
      setEffect(null)
      setEvent({ kind: "petRejected", reason: "FULL", name: target.name })
      return
    }
    void feed(target, food)
  }

  const select = (id: number) => {
    setSelectedId(id)
    setPage("details")
    setEvent(null)
    setRenaming(false)
    setReleasing(false)
  }

  // 從餵果實、餵寵物回到資料頁
  const showDetails = () => {
    setEvent(null)
    setPage("details")
  }

  const absorbedPet =
    absorbedId === null ? undefined : pets.find((candidate) => candidate.id === absorbedId)

  const stalls = Array.from(
    { length: view?.maxPets ?? DefaultStalls },
    (_, index) => pets[index] ?? null,
  )

  return (
    <section
      className="companions-page companions-page--stable"
      aria-label="獸欄"
      style={
        {
          "--pt": `${stableCounterTop(stage.height)}px`,
          "--pet-hop": `${PetHopSeconds}s`,
          "--feed-effect": `${FeedEffectSeconds}s`,
          "--feed-cooldown": `${FeedCooldownMilliseconds}ms`,
        } as CSSProperties
      }
    >
      <div className="companions-scene companions-scene--stable">
        <ul
          ref={row}
          className={`stable-stalls${dragging ? " stable-stalls--dragging" : ""}`}
          aria-label="柵欄"
          {...handlers}
        >
          {stalls.map((stall, index) =>
            stall === null ? (
              <li key={`empty-${index}`}>
                <button
                  type="button"
                  className="stable-stall stable-stall--empty"
                  aria-label="空的柵欄"
                  disabled
                >
                  <img className="stable-stall__gate" src={stallGate} alt="" />
                  <span className="stable-stall__plate" />
                </button>
              </li>
            ) : (
              <li key={stall.id}>
                <button
                  type="button"
                  className={`stable-stall${stall.id === pet?.id ? " stable-stall--selected" : ""}${effect?.petId === stall.id ? " stable-stall--fed" : ""}`}
                  aria-label={`${stall.name}（${stall.species}）${stall.carried ? "，攜帶中" : ""}`}
                  aria-pressed={stall.id === pet?.id}
                  onClick={() => {
                    if (!dragMoved.current) select(stall.id)
                  }}
                >
                  <ContentImage
                    key={effect?.petId === stall.id ? effect.key : 0}
                    className="stable-stall__pet"
                    category="monsters"
                    assetKey={stall.monsterId}
                    alt=""
                    placeholder={petSilhouette}
                  />
                  <img className="stable-stall__gate" src={stallGate} alt="" />
                  <span className="stable-stall__plate">{stall.name}</span>
                  <span className="stable-stall__level">{`Lv ${stall.level}`}</span>
                  {stall.carried && <span className="stable-stall__lead">攜帶</span>}
                </button>
                {effect?.petId === stall.id && effect.lines.length > 0 && (
                  <span key={effect.key} className="stable-stall__effect" data-testid="feed-effect">
                    {effect.lines.map((line) => (
                      <span
                        key={line}
                        className={
                          line.startsWith("♥")
                            ? "stable-stall__effect-love"
                            : "stable-stall__effect-bonus"
                        }
                      >
                        {line}
                      </span>
                    ))}
                  </span>
                )}
              </li>
            ),
          )}
        </ul>
      </div>
      <BackButton label="同伴" onClick={onBack} />
      <section className="inn__counter" aria-label="寵物">
        <CounterHeader
          title={
            <>
              <b>獸欄</b>
              <small>{view === null ? "\u00a0" : `寵物 ${pets.length} / ${view.maxPets}`}</small>
            </>
          }
          line={event === null ? null : keeperLine(event)}
          money={character.money}
        />
        <i className="inn__rule" aria-hidden="true" />
        {view !== null && pet === null && (
          <div className="companions-body">
            <div className="inn-now inn-now--none">獸欄是空的</div>
          </div>
        )}
        {pet !== null && page === "details" && (
          <div className="companions-body stable-body" data-testid="stable-scroll">
            <div className="companions-head">
              {renaming ? (
                <RenameField
                  label="寵物名字"
                  initial={pet.name}
                  maxLength={PetNameMaxLength}
                  onCancel={unlessBusy(() => setRenaming(false))}
                  onConfirm={async (name) => {
                    if (await run(() => api.renamePet(pet.id, name), { kind: "petRenamed", name }))
                      setRenaming(false)
                  }}
                />
              ) : (
                <>
                  <b className="companions-head__name">{pet.name}</b>
                  <span className="companions-head__level">{`Lv ${pet.level}`}</span>
                  <PenButton
                    onClick={unlessBusy(() => {
                      setEvent(null)
                      setReleasing(false)
                      setRenaming(true)
                    })}
                  />
                </>
              )}
            </div>
            <div className="stable-species">
              <p className="companions-sub">{`${pet.species}・${pet.age} 歲`}</p>
              <span className="stable-personality">
                <b>{personalityLabel(pet.personality)}</b>
                <span>{personalityBonus(pet.personality)}</span>
              </span>
            </div>
            <div className="stable-meters">
              <ExperienceMeter pet={pet} />
              <Meter
                label="親密"
                kind="intimacy"
                ratio={intimacyRatio(pet.intimacy)}
                value={formatNumber(pet.intimacy)}
              />
              <Meter
                label="登場率"
                kind="entry"
                ratio={activationRatio(pet.activationPercent)}
                value={activationText(pet.activationPercent)}
              />
            </div>
            <section className="stable-section" role="group" aria-label="能力">
              <h4 className="stable-section__title">能力</h4>
              <ValueCells rows={petAbilityRows(pet)} />
            </section>
            <section className="stable-section" role="group" aria-label="戰鬥數值">
              <h4 className="stable-section__title">戰鬥數值</h4>
              <div className="stable-combat">
                <div className="stable-combat__row stable-combat__row--head">
                  <span />
                  <span>物理</span>
                  <span>魔法</span>
                </div>
                {petCombatTableRows(pet).map((row) => (
                  <div key={row.label} className="stable-combat__row">
                    <span>{row.label}</span>
                    <b>{row.physical}</b>
                    <b>{row.magic}</b>
                  </div>
                ))}
              </div>
              <ValueCells rows={petCombatSingleRows(pet)} />
            </section>
          </div>
        )}
        {pet !== null && page === "fruits" && (
          <div className="companions-body stable-body" data-testid="stable-scroll">
            <div className="stable-eater">
              <span className="stable-eater__face">
                <ContentImage
                  category="monsters"
                  assetKey={pet.monsterId}
                  alt=""
                  placeholder={petSilhouette}
                />
              </span>
              <span className="stable-eater__name">
                <b>{pet.name}</b>
                <span>{`Lv ${pet.level}`}</span>
              </span>
              <span className="stable-eater__side">
                <b className="stable-eater__love">{`♥ ${formatNumber(pet.intimacy)}`}</b>
                <span className="stable-meter__bar stable-meter--intimacy">
                  <i
                    role="progressbar"
                    aria-label="親密"
                    style={percentWidth(intimacyRatio(pet.intimacy))}
                  />
                </span>
              </span>
            </div>
            <div className="stable-trough" role="group" aria-label="果實">
              {now.getTime() < pet.nextFeedAt.getTime() && (
                <CooldownLine
                  key={`${pet.id}-${pet.nextFeedAt.getTime()}`}
                  until={pet.nextFeedAt}
                />
              )}
              <div className="stable-trough__row stable-trough__row--head" role="row">
                <span role="cell" />
                {fruitPrices(view?.foods ?? []).map((price) => (
                  <span
                    key={price}
                    role="cell"
                    className="stable-trough__price"
                    data-testid="fruit-price"
                    data-short={character.money < price}
                  >
                    <img src={purse} alt="" />
                    {formatNumber(price)}
                  </span>
                ))}
              </div>
              {fruitRows(pet, view?.foods ?? []).map((row) => {
                const full = row.points >= FruitPointsFull
                return (
                  <div key={row.kind} className="stable-trough__row" role="row">
                    <span role="cell" className="stable-trough__bonus">
                      <span className="stable-trough__label">{row.label}</span>
                      <b
                        className={`stable-trough__points${row.points === 0 ? " stable-trough__points--zero" : ""}${full ? " stable-trough__points--full" : ""}`}
                      >
                        {fruitPointsText(row.points)}
                      </b>
                      <span
                        className={`stable-trough__gauge${full ? " stable-trough__gauge--full" : ""}`}
                      >
                        <i style={percentWidth(Math.min(1, row.points / FruitPointsFull))} />
                      </span>
                    </span>
                    {row.foods.map((food) => (
                      <span key={food.id} role="cell">
                        <button
                          type="button"
                          className={`stable-fruit${food.intimacy > 1 ? " stable-fruit--medium" : ""}`}
                          aria-label={fruitLabel(pet, food)}
                          data-short={character.money < food.cost}
                          disabled={fruitDisabled(pet, food, character.money, now)}
                          onClick={() => pressFruit(pet, food)}
                        >
                          <img className="stable-fruit__image" src={fruitImageOf(food)} alt="" />
                          <span
                            className={`stable-fruit__bonus${fruitBonusFull(pet, food.bonus) ? " stable-fruit__bonus--full" : ""}`}
                          >
                            {fruitPointsText(food.points)}
                          </span>
                          <span
                            className={`stable-fruit__love${intimacyFull(pet) ? " stable-fruit__love--full" : ""}`}
                          >
                            {fruitEffect(food)}
                          </span>
                        </button>
                      </span>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        )}
        {pet !== null && page === "candidates" && (
          <div className="companions-body stable-body" data-testid="stable-scroll">
            <div className="stable-eater">
              <span className="stable-eater__face">
                <ContentImage
                  category="monsters"
                  assetKey={pet.monsterId}
                  alt=""
                  placeholder={petSilhouette}
                />
              </span>
              <span className="stable-eater__name">
                <b>{pet.name}</b>
                <span>{`Lv ${pet.level}`}</span>
              </span>
              <span className="stable-eater__side">
                <b className="stable-eater__experience">{experienceBar(pet).text}</b>
                <span
                  className={`stable-meter__bar stable-meter--experience${experienceBar(pet).max ? " stable-meter--max" : ""}`}
                >
                  <i
                    role="progressbar"
                    aria-label="經驗"
                    style={percentWidth(experienceBar(pet).ratio)}
                  />
                </span>
              </span>
            </div>
            <ul className="stable-candidates" aria-label="候選">
              {pets
                .filter((candidate) => candidate.id !== pet.id)
                .map((candidate) => (
                  <li key={candidate.id}>
                    <button
                      type="button"
                      className="stable-candidate"
                      disabled={candidate.carried}
                      onClick={() => setAbsorbedId(candidate.id)}
                    >
                      <span className="stable-eater__face">
                        <ContentImage
                          category="monsters"
                          assetKey={candidate.monsterId}
                          alt=""
                          placeholder={petSilhouette}
                        />
                      </span>
                      <span className="stable-candidate__name">
                        <b>{candidate.name}</b>
                        <span>
                          <i>{`Lv ${candidate.level}`}</i>
                          {` ${candidate.species}`}
                        </span>
                      </span>
                      {candidate.carried ? (
                        <span className="stable-candidate__lead">攜帶</span>
                      ) : (
                        <span className="stable-candidate__worth">
                          <span>經驗</span>
                          <b>{`+${formatNumber(candidate.absorbWorth)}`}</b>
                        </span>
                      )}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        )}
        {pet !== null && (
          <div className="stable-actions" role="group" aria-label="動作">
            {page !== "details" ? (
              <>
                <BackLayer onBack={showDetails} />
                <button
                  type="button"
                  className="companions-button companions-button--muted"
                  onClick={showDetails}
                >
                  {page === "fruits" ? "返回" : "取消"}
                </button>
              </>
            ) : releasing ? (
              <>
                <BackLayer onBack={unlessBusy(() => setReleasing(false))} />
                <button
                  type="button"
                  className="companions-button companions-button--danger"
                  onClick={() =>
                    void run(() => api.releasePet(pet.id), {
                      kind: "released",
                      name: pet.name,
                    }).then((done) => {
                      setReleasing(false)
                      if (done) setSelectedId((id) => (id === pet.id ? null : id))
                    })
                  }
                >
                  確定放生
                </button>
                <button
                  type="button"
                  className="companions-button companions-button--quiet"
                  onClick={unlessBusy(() => setReleasing(false))}
                >
                  取消
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={`companions-button${pet.carried ? " companions-button--muted" : ""}`}
                  onClick={() =>
                    void (pet.carried
                      ? run(() => api.storePet(pet.id), { kind: "stored", name: pet.name })
                      : run(() => api.carryPet(pet.id), { kind: "carried", name: pet.name }))
                  }
                >
                  {pet.carried ? "放回獸欄" : "攜帶"}
                </button>
                <button
                  type="button"
                  className="companions-button companions-button--small"
                  onClick={() => {
                    setEvent(null)
                    setRenaming(false)
                    setPage("fruits")
                  }}
                >
                  餵果實
                </button>
                <button
                  type="button"
                  className="companions-button companions-button--small"
                  disabled={!canAbsorbAny(pets, pet)}
                  onClick={() => {
                    setEvent(null)
                    setRenaming(false)
                    setPage("candidates")
                  }}
                >
                  餵寵物
                </button>
                <button
                  type="button"
                  className="companions-button companions-button--small"
                  onClick={unlessBusy(() => {
                    setEvent(null)
                    setRenaming(false)
                    setReleasing(true)
                  })}
                >
                  放生
                </button>
              </>
            )}
          </div>
        )}
      </section>
      {pet !== null && absorbedPet !== undefined && (
        <AbsorbConfirmPopup
          pet={pet}
          absorbed={absorbedPet}
          onCancel={() => setAbsorbedId(null)}
          onConfirm={() => {
            setAbsorbedId(null)
            void absorb(pet, absorbedPet)
          }}
        />
      )}
      {view === null && <LoadingStatus />}
      {loadFailed && <LoadFailurePopup leave="close" onRetry={retry} onLeave={onBack} />}
      <ActionWait feedback={feedback} />
    </section>
  )
}
