import { describe, expect, test, vi } from "vitest"
import { Texture } from "pixi.js"
import type { BookFlip } from "./bookFlip"
import { createForgeLedgerBook, type LedgerBookDependencies } from "./forgeLedgerBook"

const fakeFlip = () => ({
  play: vi.fn<BookFlip["play"]>(() => Promise.resolve()),
  turn: vi.fn<BookFlip["turn"]>(() => Promise.resolve()),
  resize: vi.fn<BookFlip["resize"]>(),
  dispose: vi.fn<BookFlip["dispose"]>(),
})

const dependencies = (flip: BookFlip | null): LedgerBookDependencies => ({
  createFlip: vi.fn(() => Promise.resolve(flip)),
  loadTexture: vi.fn(() => Promise.resolve(Texture.EMPTY)),
})

describe("createForgeLedgerBook", () => {
  test("forgeLedgerBook_ReturnsNullWithoutWebGL", async () => {
    const book = await createForgeLedgerBook(document.createElement("div"), 700, dependencies(null))

    expect(book).toBeNull()
  })

  test("forgeLedgerBook_DisposesTheFlip", async () => {
    const flip = fakeFlip()
    const book = await createForgeLedgerBook(document.createElement("div"), 700, dependencies(flip))

    book?.dispose()

    expect(flip.dispose).toHaveBeenCalledOnce()
  })

  test("開書從那本在櫃檯上的位置展開，用那本的紙頁收縮比例", async () => {
    const flip = fakeFlip()
    const book = await createForgeLedgerBook(document.createElement("div"), 780, dependencies(flip))

    await book?.open(1, 780)

    const [direction, options] = flip.play.mock.calls[0]
    expect(direction).toBe("open")
    expect(options.closedRect).toEqual({ x: 84, y: 383, w: 222, h: 340 })
    expect(options.insets).toEqual([5.7, 3.3, 4.1, 2.5])
    expect(flip.resize).toHaveBeenCalledWith(780)
  })

  test("矮舞台時闔著的帳簿跟著縮小", async () => {
    const flip = fakeFlip()
    const book = await createForgeLedgerBook(document.createElement("div"), 624, dependencies(flip))

    await book?.close(0, 624)

    const [direction, options] = flip.play.mock.calls[0]
    expect(direction).toBe("close")
    expect(options.closedRect.x).toBeCloseTo(195 - 111 * 0.76, 3)
    expect(options.closedRect.y).toBeCloseTo(344, 3)
    expect(options.closedRect.w).toBeCloseTo(222 * 0.76, 3)
    expect(options.closedRect.h).toBeCloseTo(340 * 0.76, 3)
    expect(options.insets).toEqual([4.8, 5.2, 4.1, 1.5])
  })
})
