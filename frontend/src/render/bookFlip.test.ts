import { describe, expect, test, vi } from "vitest"
import { Texture, type Application } from "pixi.js"
import { createPixiHost } from "./pixiHost"
import { createBookFlip } from "./bookFlip"

// jsdom 沒有 WebGL：用假的 Application 驗證建立、失敗與銷毀
const fakeApplication = (init: () => Promise<void> = () => Promise.resolve()) => {
  const destroy = vi.fn()
  const application = {
    init: vi.fn(init),
    canvas: document.createElement("canvas"),
    destroy,
    renderer: { resize: vi.fn() },
    stage: { removeChildren: vi.fn(), addChild: vi.fn() },
    ticker: { add: vi.fn(), remove: vi.fn() },
  }
  return { application: application as unknown as Application, destroy }
}

describe("createPixiHost", () => {
  test("bookFlip_FailsGracefullyWithoutWebGL", async () => {
    const host = document.createElement("div")
    const { application, destroy } = fakeApplication(() => Promise.reject(new Error("沒有 WebGL")))

    const created = await createPixiHost(host, { width: 390, height: 700 }, () => application)

    expect(created).toBeNull()
    expect(host.querySelector("canvas")).toBeNull()
    expect(destroy).toHaveBeenCalled()
  })

  test("建立函式本身丟例外也回 null", async () => {
    const created = await createPixiHost(
      document.createElement("div"),
      { width: 390, height: 700 },
      () => {
        throw new Error("沒有 WebGL")
      },
    )
    expect(created).toBeNull()
  })

  test("建立成功時畫布放進 host", async () => {
    const host = document.createElement("div")
    const { application } = fakeApplication()

    const created = await createPixiHost(host, { width: 390, height: 700 }, () => application)

    expect(created?.application).toBe(application)
    expect(host.querySelector("canvas")).toBe(application.canvas)
  })
})

describe("createBookFlip", () => {
  test("bookFlip_DestroysApplicationOnDispose", async () => {
    const host = document.createElement("div")
    const { application, destroy } = fakeApplication()
    const flip = await createBookFlip(host, 700, "page.webp", {
      createHost: (element, size) => createPixiHost(element, size, () => application),
      loadTexture: () => Promise.resolve(Texture.EMPTY),
    })

    flip?.dispose()

    expect(flip).not.toBeNull()
    expect(destroy).toHaveBeenCalledTimes(1)
    expect(host.querySelector("canvas")).toBeNull()
  })

  test("Application 起不來時回 null，呼叫端改用直接切換", async () => {
    const flip = await createBookFlip(document.createElement("div"), 700, "page.webp", {
      createHost: () => Promise.resolve(null),
      loadTexture: () => Promise.resolve(Texture.EMPTY),
    })
    expect(flip).toBeNull()
  })
})
