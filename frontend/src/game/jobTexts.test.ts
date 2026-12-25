import { describe, expect, it } from "vitest"
import { jobTexts } from "./jobTexts"

// backend/content/jobs.json 的職業（2026-12-02 抽出 12 個，2026-12-20 加元素劍士，2026-12-21 加咒術師）；前端測試不讀後端內容檔
const jobIds = [
  "job-6",
  "job-7",
  "job-8",
  "job-9",
  "job-10",
  "job-11",
  "job-12",
  "job-13",
  "job-14",
  "job-15",
  "job-16",
  "job-17",
  "job-18",
  "job-19",
]

describe("jobTexts", () => {
  it.each(jobIds)("%s 有英文名與介紹", (id) => {
    expect(jobTexts[id]?.english).toMatch(/^[A-Z][a-z]+$/)
    expect(jobTexts[id]?.description).not.toBe("")
  })

  // 規格 tier-two-elemental-swordsman「The job pages and the skill pages name 元素劍士」
  it("元素劍士用 Spellblade 與規格的介紹", () => {
    expect(jobTexts["job-18"]).toEqual({
      english: "Spellblade",
      description:
        "打破「習武不修法」成見的雙修者。將元素魔力纏繞在劍鋒上，讓每一次揮砍都兼顧物理重擊與魔法侵襲。",
    })
  })

  // 規格 tier-two-hexer-skills「The job pages and the skill pages name the hexer」
  it("咒術師用 Hexer 與規格的介紹", () => {
    expect(jobTexts["job-19"]).toEqual({
      english: "Hexer",
      description:
        "游走在禁忌邊緣的施法者。不追求瞬間炸裂的火力，而是擅長用劇毒與詛咒侵蝕對手，讓敵人在不知不覺中步向衰弱。",
    })
  })

  it.each([
    ["job-10", "Swordsman"],
    ["job-13", "Priest"],
    ["job-17", "Tamer"],
  ])("%s 的英文名是 %s", (id, english) => {
    expect(jobTexts[id]?.english).toBe(english)
  })

  // 規格 tier-two-bard-skills「job-16 is 吟遊詩人 and teaches three skills」
  it("吟遊詩人用 Minstrel，介紹不寫舞者", () => {
    expect(jobTexts["job-16"]?.english).toBe("Minstrel")
    expect(jobTexts["job-16"]?.description).not.toContain("舞者")
  })

  // 規格 tier-two-fighter-skills「The job detail shows the new English name」
  it("格鬥家用 Fighter，介紹不寫武術家", () => {
    expect(jobTexts["job-15"]?.english).toBe("Fighter")
    expect(jobTexts["job-15"]?.description).not.toContain("武術家")
  })
})
