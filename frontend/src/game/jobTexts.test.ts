import { describe, expect, it } from "vitest"
import { jobTexts } from "./jobTexts"

// 只檢查這份表自己的寫法；哪些職業有文字、寫了什麼是內容，不在這裡核對
describe("jobTexts", () => {
  it.each(Object.entries(jobTexts))("%s 有英文名與介紹", (_id, text) => {
    expect(text.english).toMatch(/^[A-Z][a-z]+$/)
    expect(text.description).not.toBe("")
  })
})
