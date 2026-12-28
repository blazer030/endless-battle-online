import { fireEvent, render } from "@testing-library/react"
import { beforeEach, expect, test, vi } from "vitest"
import { standingMarch } from "../../game/march"
import { genericMarchLayers, type MarchLayers } from "../../render/marchLayers"
import { MarchBackground } from "./MarchBackground"

// 假清單：每個地點都有自己的三層
const own = (placeId: number): MarchLayers => ({
  far: `https://assets.test/${placeId}-far.webp`,
  mid: `https://assets.test/${placeId}-mid.webp`,
  ground: `https://assets.test/${placeId}-ground.webp`,
})
vi.mock("../../render/marchLayers", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../render/marchLayers")>()),
  marchLayers: (placeId: number) => own(placeId),
}))

const stage = (placeId: number) => (
  <MarchBackground placeId={placeId} march={standingMarch(0)} groundLine={371} />
)
const requested = () =>
  [...document.querySelectorAll("img")].map((image) => image.getAttribute("src")!)
const imageOf = (url: string) =>
  [...document.querySelectorAll("img")].find((image) => image.getAttribute("src") === url)!
const load = (url: string) => {
  const image = imageOf(url)
  Object.defineProperties(image, { naturalWidth: { value: 1900 }, naturalHeight: { value: 822 } })
  fireEvent.load(image)
}
const loadAll = (layers: MarchLayers) => Object.values(layers).forEach(load)
// 畫出來的三層，由後到前
const shown = () =>
  [...document.querySelectorAll<HTMLElement>(".adventure-march__layer")].map(
    (layer) => /url\("(.+)"\)/.exec(layer.style.backgroundImage)![1],
  )

beforeEach(() => {
  vi.useFakeTimers()
  return () => vi.useRealTimers()
})

test("MarchBackground_OnlyWhenAllThreeAreLoaded_ShowsThePlacesOwn", () => {
  render(stage(7))
  loadAll(genericMarchLayers)
  load(own(7).far)
  load(own(7).mid)
  expect(shown()).toEqual(Object.values(genericMarchLayers))

  load(own(7).ground)

  expect(shown()).toEqual(Object.values(own(7)))
})

// 規格 A layer fails to load
test("MarchBackground_OneLayerFails_ShowsAllThreeGenericOnes", () => {
  render(stage(7))
  loadAll(genericMarchLayers)
  load(own(7).far)
  load(own(7).ground)

  fireEvent.error(imageOf(own(7).mid))

  expect(shown()).toEqual(Object.values(genericMarchLayers))
})

// 規格 Moving to another place
test("MarchBackground_MovingToAnotherPlace_ShowsTheGenericUntilItsOwnAreLoaded", () => {
  const { rerender } = render(stage(1))
  loadAll(genericMarchLayers)
  loadAll(own(1))

  rerender(stage(7))

  expect(shown()).toEqual(Object.values(genericMarchLayers))
  const requestedOwn = requested().filter((url) => url.startsWith("https://assets.test/"))
  expect(requestedOwn).toEqual(Object.values(own(7)))
  loadAll(own(7))
  expect(shown()).toEqual(Object.values(own(7)))
})

// 一次載入失敗不會讓那個地點之後都用通用的
test("MarchBackground_ComingBackAfterAFailure_TriesAgain", () => {
  const { rerender } = render(stage(7))
  loadAll(genericMarchLayers)
  fireEvent.error(imageOf(own(7).mid))
  rerender(stage(1))

  rerender(stage(7))
  loadAll(own(7))

  expect(shown()).toEqual(Object.values(own(7)))
})

// 瀏覽器可能已經丟掉上次的圖，這次的三張載到才換上
test("MarchBackground_ComingBackToAVisitedPlace_WaitsForItsOwnAgain", () => {
  const { rerender } = render(stage(7))
  loadAll(genericMarchLayers)
  loadAll(own(7))
  rerender(stage(1))

  rerender(stage(7))

  expect(shown()).toEqual(Object.values(genericMarchLayers))
  loadAll(own(7))
  expect(shown()).toEqual(Object.values(own(7)))
})

test("MarchBackground_GenericPartlyLoaded_DrawsNothingUntilAllThree", () => {
  render(stage(7))
  load(genericMarchLayers.far)
  load(genericMarchLayers.mid)
  expect(shown()).toEqual([])

  load(genericMarchLayers.ground)

  expect(shown()).toEqual(Object.values(genericMarchLayers))
})
