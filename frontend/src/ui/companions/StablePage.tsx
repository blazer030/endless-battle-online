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
  activationRatio,
  feedCooldownElapsed,
  FeedCooldownMilliseconds,
  feedEffect,
  fruitDisabled,
  intimacyRatio,
  keeperLine,
  satietyRatio,
  stableCounterTop,
  type KeeperEvent,
} from "../../game/companions"
import { formatNumber } from "../../game/format"
import { PetNameMaxLength } from "../../game/names"
import { fruitEffect, personalityLabel, type Pet, type PetFood, type PetsVo } from "../../game/pets"
import { ContentImage } from "../ContentImage"
import { FeedEffectSeconds, PetHopSeconds } from "../../motion/timings"
import { useStage } from "../stage/stageContext"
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

// 沒有能力（物種已不在內容裡）時寫破折號
const abilityText = (value: number | null) => (value === null ? "—" : formatNumber(value))

// 餵食後跳一下；text 是浮起的字，親密沒增加時為 null
type Effect = { petId: number; text: string | null; key: number }

const percentWidth = (ratio: number) => ({ width: `${Math.round(ratio * 100)}%` })

const Bar = ({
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
  <>
    <span>{label}</span>
    <span className={`stable-bar stable-bar--${kind}`}>
      <i role="progressbar" aria-label={label} style={percentWidth(ratio)} />
    </span>
    <b>{value}</b>
  </>
)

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

// 柵欄列的滑鼠拖拉：觸控用原生捲動；拖超過門檻才接手，放開後那一下點擊不算選取
const useDragScroll = () => {
  const drag = useRef<{ startX: number; scrollLeft: number; moved: boolean } | null>(null)
  const dragMoved = useRef(false)
  const [dragging, setDragging] = useState(false)

  const end = () => {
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
        drag.current = {
          startX: event.clientX,
          scrollLeft: event.currentTarget.scrollLeft,
          moved: false,
        }
      },
      onPointerMove: (event: ReactPointerEvent<HTMLUListElement>) => {
        const current = drag.current
        if (current === null) return
        const distance = event.clientX - current.startX
        if (!current.moved && Math.abs(distance) <= DragThresholdPixels) return
        if (!current.moved) {
          current.moved = true
          setDragging(true)
        }
        event.currentTarget.scrollLeft = current.scrollLeft - distance
      },
      onPointerUp: end,
      onPointerCancel: end,
      onPointerLeave: end,
    },
  }
}

// 選中的格在柵欄列可視範圍外時把它捲進來
const scrollIntoRow = (row: HTMLUListElement | null, index: number) => {
  const item = row?.children[index]
  if (row === null || !(item instanceof HTMLElement)) return
  const left = item.offsetLeft
  const right = left + item.offsetWidth
  const target =
    left < row.scrollLeft
      ? left
      : right > row.scrollLeft + row.clientWidth
        ? right - row.clientWidth
        : null
  if (target === null) return
  if (typeof row.scrollTo === "function") row.scrollTo({ left: target, behavior: "smooth" })
  else row.scrollLeft = target
}

// 獸欄：一排十格柵門（寵物從門後探出、可橫向捲動），木台上是選中寵物的資料、果實槽與動作
export const StablePage = ({ api, character, onCharacterChange, onBack }: Props) => {
  const stage = useStage()
  const load = useCallback(() => api.getPets(), [api])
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
    rejected: (reason) => ({ kind: "petRejected", reason }),
    failed: PetFailed,
  })
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [renaming, setRenaming] = useState(false)
  const [releasing, setReleasing] = useState(false)
  const [effect, setEffect] = useState<Effect | null>(null)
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
  const pet = pets.find((candidate) => candidate.id === selectedId) ?? pets[0] ?? null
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
            text: feedEffect(target, after),
            key: (previous?.key ?? 0) + 1,
          }))
        return null
      },
    )

  const select = (id: number) => {
    setSelectedId(id)
    setEvent(null)
    setRenaming(false)
    setReleasing(false)
  }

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
                {effect?.petId === stall.id && effect.text !== null && (
                  <span key={effect.key} className="stable-stall__effect" data-testid="feed-effect">
                    {effect.text}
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
        {pet !== null && (
          <div className="companions-body">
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
              <span className="companions-head__tag">{personalityLabel(pet.personality)}</span>
            </div>
            <p className="companions-sub">{`${pet.species}・${pet.age} 歲`}</p>
            <ul className="stable-stats" aria-label="能力">
              {(
                [
                  ["HP", pet.maxHealthPoints],
                  ["物理傷害", pet.physicalDamage],
                  ["魔法傷害", pet.magicDamage],
                  ["物理護甲", pet.physicalArmor],
                  ["魔法護甲", pet.magicArmor],
                  ["敏捷", pet.agility],
                  ["精神", pet.spirit],
                ] as const
              ).map(([label, value]) => (
                <li key={label}>
                  <span>{label}</span>
                  <b>{abilityText(value)}</b>
                </li>
              ))}
            </ul>
            <div className="stable-bars">
              <Bar
                label="飽腹"
                kind="satiety"
                ratio={satietyRatio(pet.satiety)}
                value={formatNumber(pet.satiety)}
              />
              <Bar
                label="親密"
                kind="intimacy"
                ratio={intimacyRatio(pet.intimacy)}
                value={formatNumber(pet.intimacy)}
              />
              <Bar
                label="登場率"
                kind="activation"
                ratio={activationRatio(pet.activationPercent)}
                value={`${pet.activationPercent.toFixed(1)}%`}
              />
            </div>
            <div className="stable-trough" role="group" aria-label="果實">
              {now.getTime() < pet.nextFeedAt.getTime() && (
                <CooldownLine
                  key={`${pet.id}-${pet.nextFeedAt.getTime()}`}
                  until={pet.nextFeedAt}
                />
              )}
              {(view?.foods ?? []).map((food) => {
                const short = character.money < food.cost
                return (
                  <button
                    key={food.id}
                    type="button"
                    className={`stable-fruit${food.intimacy > 1 ? " stable-fruit--medium" : ""}`}
                    aria-label={`${food.name}，${fruitEffect(food)}，${food.cost} 金錢`}
                    data-short={short}
                    disabled={fruitDisabled(pet, food, character.money, now)}
                    onClick={() => void feed(pet, food)}
                  >
                    <img className="stable-fruit__image" src={fruitImageOf(food)} alt="" />
                    <span className="stable-fruit__effect">{fruitEffect(food)}</span>
                    <span className="stable-fruit__price">
                      <img src={purse} alt="" />
                      {formatNumber(food.cost)}
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="companions-actions">
              {releasing ? (
                <>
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
                    className="companions-button companions-button--quiet"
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
          </div>
        )}
      </section>
      {view === null && <LoadingStatus />}
      {loadFailed && <LoadFailurePopup leave="close" onRetry={retry} onLeave={onBack} />}
      <ActionWait feedback={feedback} />
    </section>
  )
}
