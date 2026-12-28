import { screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { makeJobChoice, proficiencyProgressOf } from "../../test/fixtures"
import { allShown, click, pressBackground, shown } from "../../test/talkScreen"
import { jobChoices } from "../character/testing"
import {
  createTempleApi,
  openRow,
  openTier,
  optionNames,
  panel,
  renderTemple,
  rowNames,
  spoken,
} from "./templeScreenTesting"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const offline = () => new TypeError("Failed to fetch")

// 規格 rebirth-screen「Menu options」
test("the entry menu greets the player with two options", async () => {
  const { api } = await renderTemple()

  expect(spoken()).toBe("歡迎回來，旅人。\n今天要向星光祈求什麼呢？")
  expect(optionNames()).toEqual(["轉職", "轉生"])
  expect(api.getJobs).toHaveBeenCalledTimes(1)
  expect(api.getRebirth).toHaveBeenCalledTimes(1)
  await pressBackground()
  expect(optionNames()).toEqual(["轉職", "轉生"])
})

// 規格 rebirth-screen「Back returns to the guild square」
test("back on the entry menu leaves the temple", async () => {
  const { onBack } = await renderTemple()
  await click("公會前")
  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格 rebirth-screen「Back from the rebirth panel」，職業列表也一樣
test.each(["轉生", "轉職"])("back from %s returns to the entry menu", async (option) => {
  const { onBack } = await renderTemple()
  await click(option)
  expect(allShown("status")).toHaveLength(0)
  await click("神殿")

  expect(optionNames()).toEqual(["轉職", "轉生"])
  expect(onBack).not.toHaveBeenCalled()
})

// 規格 temple-jobs「Opens on the current tier」
test("the job list opens on the current tier with the current job fixed on top", async () => {
  await renderTemple()
  await click("轉職")

  expect(shown("tab", "一階")).toHaveAttribute("aria-selected", "true")
  expect(rowNames("職業")).toEqual(["術士 可轉職", "盜賊 可轉職", "樂手 可轉職"])
  expect(shown("button", "戰士 目前").closest("[data-testid=panel-body]")).toBeNull()
})

// 規格「Eligible and locked rows」的畫面部分、再次打開回到目前職業那一階
test("another tier shows its rows and opening the list again goes back to the current tier", async () => {
  await renderTemple()
  await click("轉職")
  await openTier("二階")
  expect(rowNames("職業")[1]).toBe("騎士 戰士 Lv 3（未達到）")

  await click("神殿")
  await click("轉職")
  expect(shown("tab", "一階")).toHaveAttribute("aria-selected", "true")
})

// 規格「Tiers without jobs」
test("tiers without jobs are disabled", async () => {
  await renderTemple()
  await click("轉職")
  for (const tier of ["三階", "四階", "五階"]) expect(shown("tab", tier)).toBeDisabled()
  await openTier("三階")
  expect(shown("tab", "一階")).toHaveAttribute("aria-selected", "true")
})

// 規格「Loading the job list」：還沒回來時只有分頁
test("the job list has no rows until the jobs arrive", async () => {
  await renderTemple({
    api: createTempleApi({ getJobs: vi.fn(() => new Promise<never>(() => undefined)) }),
  })
  await click("轉職")
  expect(panel("職業列表").getAllByRole("tab")).toHaveLength(5)
  expect(rowNames("職業")).toEqual([])
  expect(allShown("alert")).toHaveLength(0)
})

// 規格「The list cannot be loaded」
test("a job list that cannot be loaded offers a retry", async () => {
  const getJobs = vi.fn().mockRejectedValueOnce(offline()).mockResolvedValue(jobChoices())
  const { onBack } = await renderTemple({ api: createTempleApi({ getJobs }) })
  // 入口不說，選了才說
  expect(allShown("alert")).toHaveLength(0)
  await click("轉職")

  expect(spoken("alert")).toBe("讀取失敗星光有些模糊……\n請再等我一下。")
  expect(optionNames()).toEqual(["再試一次", "回公會前"])
  await click("再試一次")
  expect(getJobs).toHaveBeenCalledTimes(2)
  expect(rowNames("職業")).toHaveLength(3)
  expect(onBack).not.toHaveBeenCalled()
})

// 規格 rebirth-screen「Preview fails to load」
test("a rebirth preview that cannot be loaded offers a retry", async () => {
  const getRebirth = vi.fn().mockRejectedValue(offline())
  const { onBack } = await renderTemple({ api: createTempleApi({ getRebirth }) })
  await click("轉生")
  expect(optionNames()).toEqual(["再試一次", "回公會前"])

  await click("再試一次")
  expect(getRebirth).toHaveBeenCalledTimes(2)
  await click("回公會前")
  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格「Arriving from the character screen」
test("arriving from the character screen starts on the job list", async () => {
  const { api, onBack } = await renderTemple({ fromCharacter: true })

  expect(rowNames("職業")).toHaveLength(3)
  expect(allShown("status")).toHaveLength(0)
  expect(api.getRebirth).not.toHaveBeenCalled()
  await click("角色")
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("a load failure after arriving from the character screen leads back to it", async () => {
  const { onBack } = await renderTemple({
    fromCharacter: true,
    api: createTempleApi({ getJobs: vi.fn().mockRejectedValue(offline()) }),
  })
  expect(optionNames()).toEqual(["再試一次", "回角色"])
  await click("回角色")
  expect(onBack).toHaveBeenCalledTimes(1)
})

// ── 職業詳情 ──

// 規格「Current job」
test("the current job's detail has no conditions and cannot be changed to", async () => {
  await renderTemple()
  await click("轉職")
  await openRow("戰士")

  expect(panel("戰士").queryByRole("region", { name: "轉職條件" })).toBeNull()
  expect(panel("戰士").getByText("目前的職業")).not.toHaveAttribute("data-error")
  expect(shown("button", "轉職")).toBeDisabled()
})

// 規格「Locked job」：戰士熟練度 4 級、樂手 0 級看騎士
test("a locked job's detail lists its conditions", async () => {
  const requirement = (jobId: string, name: string, currentLevel: number) => ({
    jobId,
    name,
    level: 3,
    currentLevel,
    met: currentLevel >= 3,
  })
  const jobs = jobChoices().map((job) =>
    job.id === "job-11"
      ? makeJobChoice({
          ...job,
          proficiencyRequirements: [
            requirement("job-6", "戰士", 4),
            requirement("job-9", "樂手", 0),
          ],
        })
      : job,
  )
  await renderTemple({ api: createTempleApi({ getJobs: vi.fn().mockResolvedValue(jobs) }) })
  await click("轉職")
  await openTier("二階")
  await openRow("騎士")

  const conditions = within(panel("騎士").getByRole("region", { name: "轉職條件" }))
  expect(conditions.getAllByRole("listitem").map(({ textContent }) => textContent)).toEqual([
    "戰士熟練度 Lv 3目前 Lv 4",
    "樂手熟練度 Lv 3目前 Lv 0",
  ])
  expect(conditions.getByText("目前 Lv 4")).toHaveAttribute("data-met", "true")
  expect(conditions.getByText("目前 Lv 0")).toHaveAttribute("data-met", "false")
  expect(panel("騎士").getByText("條件未達")).toHaveAttribute("data-error")
  expect(shown("button", "轉職")).toBeDisabled()
})

// 規格「One skill open at a time」：展開的那一招停在自己的等級
test("one skill is open at a time and starts on the character's level", async () => {
  const skill = jobChoices()[0].skills[0]
  const jobs = jobChoices({
    skills: {
      "job-6": [
        { ...skill, id: "skill-1", name: "鐵壁", level: 6 },
        { ...skill, id: "skill-2", name: "連擊", level: 0 },
      ],
    },
  })
  await renderTemple({ api: createTempleApi({ getJobs: vi.fn().mockResolvedValue(jobs) }) })
  await click("轉職")
  await openRow("戰士")

  await click(/^鐵壁/)
  expect(shown("slider")).toHaveAttribute("aria-valuenow", "6")
  await click(/^連擊/)
  expect(shown("slider", "連擊等級")).toHaveAttribute("aria-valuenow", "1")
  expect(shown("button", /^鐵壁/)).toHaveAttribute("aria-expanded", "false")
})

// 規格「Mastery skill not mastered」與熟練度獎勵
test("the detail shows proficiency rewards and an unmastered mastery skill", async () => {
  const jobs = jobChoices().map((job) =>
    job.id === "job-6"
      ? makeJobChoice({
          ...job,
          ...proficiencyProgressOf(27_000),
          proficiencyLevelBonuses: [1, 2, 3, 4, 5].map((level) => ({
            target: "Strength" as const,
            kind: "Flat" as const,
            value: 10,
            level,
            reached: level <= 3,
          })),
          masterySkill: {
            id: "skill-605",
            name: "血怒",
            slotType: "Active",
            timing: "BeforeAttack",
            description: "怒氣化為力量",
            icon: null,
            rows: [{ kind: "Trigger", text: "機率 100%" }],
            mastered: false,
          },
        })
      : job,
  )
  await renderTemple({ api: createTempleApi({ getJobs: vi.fn().mockResolvedValue(jobs) }) })
  await click("轉職")
  await openRow("戰士")

  const rewards = within(panel("戰士").getByRole("region", { name: "熟練度獎勵" }))
  expect(rewards.getAllByRole("listitem").map((cell) => cell.hasAttribute("data-reached"))).toEqual(
    [true, true, true, false, false],
  )
  const mastery = within(panel("戰士").getByRole("region", { name: "奧義" }))
  expect(mastery.getByText("未習得")).toBeInTheDocument()
  expect(mastery.getByText("熟練度")).toHaveTextContent("熟練度Lv Max（未達到）")
  expect(mastery.queryByRole("button")).toBeNull()
})

// 規格「Following a route and going back」：馴獸師的上一階是樂手，另外要求盜賊
test("following a route shows that job and going back lists its tier", async () => {
  await renderTemple()
  await click("轉職")
  await openTier("二階")
  await openRow("馴獸師")
  expect(rowNames("前一階職業")).toEqual(["樂手 可轉職", "盜賊 可轉職"])

  await openRow("樂手")
  expect(rowNames("進階路線")).toEqual([
    "吟遊詩人 樂手 Lv 3（未達到）",
    "馴獸師 樂手 Lv 3（未達到） 盜賊 Lv 3（未達到）",
  ])
  await click("職業列表")
  expect(shown("tab", "一階")).toHaveAttribute("aria-selected", "true")
})

// 換一個職業從頂端開始、技能收起來
test("following a route collapses the skill that was open", async () => {
  const [{ skills }] = jobChoices()
  const jobs = jobChoices({ skills: { "job-10": [...skills], "job-6": [...skills] } })
  await renderTemple({ api: createTempleApi({ getJobs: vi.fn().mockResolvedValue(jobs) }) })
  await click("轉職")
  await openTier("二階")
  await openRow("劍士")
  await click(/^爆氣/)
  const body = screen.getAllByTestId("panel-body").find((each) => !each.closest("[inert]"))
  await openRow("戰士")

  expect(allShown("slider")).toHaveLength(0)
  expect(body?.isConnected).toBe(false)
})
