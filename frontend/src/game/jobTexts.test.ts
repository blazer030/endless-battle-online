import { describe, expect, it } from "vitest"
import { jobTexts } from "./jobTexts"

// backend/content/jobs.json 的 12 個職業（2026-12-02 抽出）；前端測試不讀後端內容檔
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
]

describe("jobTexts", () => {
  it.each(jobIds)("%s 有英文名與介紹", (id) => {
    expect(jobTexts[id]?.english).toMatch(/^[A-Z][a-z]+$/)
    expect(jobTexts[id]?.description).not.toBe("")
  })

  it("Class II 的劍士用 Swordsman 與一句介紹", () => {
    expect(jobTexts["job-10"]).toEqual({
      english: "Swordsman",
      description: "一劍接一劍、越打越破甲的劍士。",
    })
  })

  it("Class II 的吟遊詩人用 Minstrel，介紹寫吟遊詩人、不再寫舞者", () => {
    expect(jobTexts["job-16"]?.english).toBe("Minstrel")
    expect(jobTexts["job-16"]?.description).toContain("吟遊詩人")
    expect(jobTexts["job-16"]?.description).not.toContain("舞者")
  })

  // 規格 tier-two-fighter-skills「The job detail shows the new English name」
  it("Class II 的格鬥家用 Fighter，介紹寫格鬥家、不再寫武術家", () => {
    expect(jobTexts["job-15"]?.english).toBe("Fighter")
    expect(jobTexts["job-15"]?.description).toContain("格鬥家")
    expect(jobTexts["job-15"]?.description).not.toContain("武術家")
  })

  it("Class II 的祈禱師用 Priest 與一句介紹", () => {
    expect(jobTexts["job-13"]).toEqual({
      english: "Priest",
      description: "以祝禱癒合傷勢、越戰越久的祈禱師。",
    })
  })
})
