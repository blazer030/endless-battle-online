import type { SkillDetailKind, SkillDetailRow, SkillType } from "./skillOverview"

// 一段文字的標記：一般、比較時的舊數值與新數值、這一級多出來的
export type InformationSegment = {
  readonly kind: "plain" | "old" | "changed" | "added"
  readonly text: string
}

// 第一行的一項：發動、機率、消耗、冷卻
export type InformationFact = {
  readonly label: string
  readonly segments: readonly InformationSegment[]
}

// 一條效果；new 是這一級新增的，removed 是前一級有、這一級沒有的
export type InformationEffect = {
  readonly status: "kept" | "new" | "removed"
  readonly segments: readonly InformationSegment[]
}

// 技能資訊區塊（規格 character-screen「Skill information block」）：第一行各項，下面效果一條一行；類型不進區塊
export type SkillInformation = {
  readonly facts: readonly InformationFact[]
  readonly effects: readonly InformationEffect[]
}

type Comparison = "changes" | "additions"
type Fact = { readonly kind: SkillDetailKind; readonly label: string; readonly text: string }

const factOf = ({ kind, text }: SkillDetailRow): Fact | null => {
  if (kind === "Timing") return { kind, label: "發動", text }
  if (kind === "Cost") return { kind, label: "消耗", text }
  if (kind === "Cooldown") return { kind, label: "冷卻", text }
  if (kind !== "Trigger" || text === "常駐") return null
  const chance = /^機率 (\d+(?:\.\d+)?%)$/.exec(text)
  return chance === null ? { kind, label: "發動", text } : { kind, label: "機率", text: chance[1] }
}

const factOrder: readonly SkillDetailKind[] = ["Timing", "Trigger", "Cost", "Cooldown"]
const factsOf = (rows: readonly SkillDetailRow[]) =>
  factOrder.flatMap((kind) =>
    rows.filter((row) => row.kind === kind).flatMap((row) => factOf(row) ?? []),
  )

const effectsOf = (rows: readonly SkillDetailRow[]) =>
  rows.filter((row) => row.kind === "Effect").map((row) => row.text)

const segment = (kind: InformationSegment["kind"], text: string): InformationSegment => ({
  kind,
  text,
})
const plain = (text: string) => segment("plain", text)

// ── 比較：把數字拿掉後相同，就是同一句換了數字 ──
const numbers = /[+-]?\d+(?:\.\d+)?%?/g
const withoutNumbers = (text: string) => text.replace(numbers, "#")
const isSameText = (text: string, earlier: string) =>
  withoutNumbers(text) === withoutNumbers(earlier)

// 同一句的兩級：只標新增時照寫這一級，否則變了的數字寫「舊 → 新」
const numberChanges = (text: string, earlier: string, comparison: Comparison) => {
  if (comparison === "additions" || text === earlier) return [plain(text)]
  const before = earlier.match(numbers) ?? []
  const after = text.match(numbers) ?? []
  return text
    .split(numbers)
    .flatMap((words, index): InformationSegment[] => [
      ...(words === "" ? [] : [plain(words)]),
      ...(index >= after.length
        ? []
        : before[index] === after[index]
          ? [plain(after[index])]
          : [segment("old", before[index]), segment("changed", after[index])]),
    ])
}

// 這一級的句子拿掉 addition 之後和 earlier 是同一句；addition 原本接在 kept 的第 at 個字
type Addition = {
  readonly kept: string
  readonly earlier: string
  readonly addition: string
  readonly at: number
}

const escaped = (words: string) => words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// 句尾多出文字；前一級以括號結尾時，多出來的也可以寫在那個括號裡
const appendedTo = (text: string, earlier: string): Addition | null => {
  const base = earlier.replace(/）$/, "")
  const pattern = new RegExp(`^${base.split(numbers).map(escaped).join(numbers.source)}`)
  const kept = pattern.exec(text)?.[0]
  if (kept === undefined || kept.length === text.length) return null
  return { kept, earlier: base, addition: text.slice(kept.length), at: kept.length }
}

// 句子中間插入一個括號
const insertedInto = (text: string, earlier: string): Addition | null => {
  for (const { 0: addition, index: at } of text.matchAll(/（[^（）]*）/g)) {
    const kept = text.slice(0, at) + text.slice(at + addition.length)
    if (isSameText(kept, earlier)) return { kept, earlier, addition, at }
  }
  return null
}

// 把多出來的文字放回第 at 個字；舊數值不是這一級的字，不算位置
const withAddition = (
  { kept, earlier, addition, at }: Addition,
  comparison: Comparison,
): InformationSegment[] => {
  const result: InformationSegment[] = []
  const added = segment("added", addition)
  let position = 0
  let placed = false
  for (const part of numberChanges(kept, earlier, comparison)) {
    const end = part.kind === "old" ? position : position + part.text.length
    if (placed || part.kind === "old" || at >= end) {
      result.push(part)
    } else {
      const cut = at - position
      if (cut > 0) result.push({ ...part, text: part.text.slice(0, cut) })
      result.push(added, { ...part, text: part.text.slice(cut) })
      placed = true
    }
    position = end
  }
  return placed ? result : [...result, added]
}

const comparedFacts = (
  rows: readonly SkillDetailRow[],
  earlierRows: readonly SkillDetailRow[],
  comparison: Comparison,
): InformationFact[] => {
  const earlierFacts = factsOf(earlierRows)
  return factsOf(rows).map(({ kind, label, text }) => {
    const earlier = earlierFacts.find((fact) => fact.kind === kind && fact.label === label)
    return {
      label,
      segments:
        earlier !== undefined && isSameText(text, earlier.text)
          ? numberChanges(text, earlier.text, comparison)
          : [segment("added", text)],
    }
  })
}

const comparedEffects = (
  rows: readonly SkillDetailRow[],
  earlierRows: readonly SkillDetailRow[],
  comparison: Comparison,
): InformationEffect[] => {
  const unpaired = effectsOf(earlierRows)
  const texts = effectsOf(rows)
  const paired: (InformationSegment[] | null)[] = texts.map(() => null)
  // 每一種配法都從頭走一遍還沒配到的效果，配到的前一級就不再用
  const pairWith = (segmentsOf: (text: string, earlier: string) => InformationSegment[] | null) =>
    texts.forEach((text, index) => {
      if (paired[index] !== null) return
      for (const [position, earlier] of unpaired.entries()) {
        const segments = segmentsOf(text, earlier)
        if (segments === null) continue
        paired[index] = segments
        unpaired.splice(position, 1)
        return
      }
    })
  pairWith((text, earlier) =>
    isSameText(text, earlier) ? numberChanges(text, earlier, comparison) : null,
  )
  for (const additionOf of [appendedTo, insertedInto])
    pairWith((text, earlier) => {
      const addition = additionOf(text, earlier)
      return addition === null ? null : withAddition(addition, comparison)
    })

  const effects = texts.map((text, index): InformationEffect => {
    const segments = paired[index]
    return segments === null
      ? { status: "new", segments: [segment("added", text)] }
      : { status: "kept", segments }
  })
  if (comparison === "additions") return effects
  const removed = unpaired.map((text): InformationEffect => ({
    status: "removed",
    segments: [plain(text)],
  }))
  const firstNew = effects.findIndex((effect) => effect.status === "new")
  return effects.toSpliced(firstNew === -1 ? effects.length : firstNew, 0, ...removed)
}

export const skillInformation = (rows: readonly SkillDetailRow[]): SkillInformation => ({
  facts: factsOf(rows).map(({ label, text }) => ({ label, segments: [plain(text)] })),
  effects: effectsOf(rows).map((text) => ({ status: "kept", segments: [plain(text)] })),
})

// 與前一級比較：變了的數字寫「舊 → 新」，前一級有而這一級沒有的效果也列出來
export const comparedSkillInformation = (
  rows: readonly SkillDetailRow[],
  earlierRows: readonly SkillDetailRow[],
): SkillInformation => ({
  facts: comparedFacts(rows, earlierRows, "changes"),
  effects: comparedEffects(rows, earlierRows, "changes"),
})

// 只標這一級比前一級多了什麼：不寫舊數值，也不列拿掉的效果
export const skillInformationWithAdditions = (
  rows: readonly SkillDetailRow[],
  earlierRows: readonly SkillDetailRow[],
): SkillInformation => ({
  facts: comparedFacts(rows, earlierRows, "additions"),
  effects: comparedEffects(rows, earlierRows, "additions"),
})

// 等級條上要標出來的等級：比前一級多了效果、多出文字或拿掉效果；只有數字變的不標
export const milestoneLevels = (
  levels: readonly { readonly level: number; readonly rows: readonly SkillDetailRow[] }[],
): number[] =>
  levels
    .filter(
      ({ rows }, index) =>
        index > 0 &&
        comparedEffects(rows, levels[index - 1].rows, "changes").some(
          ({ status, segments }) =>
            status !== "kept" || segments.some(({ kind }) => kind === "added"),
        ),
    )
    .map(({ level }) => level)

// 技能卡右上的標籤：主動技能帶類型
export const skillTypeLabel = (slotType: SkillType, rows: readonly SkillDetailRow[]) => {
  if (slotType === "Passive") return "被動"
  const role = rows.find((row) => row.kind === "Role")?.text
  return role === undefined ? "主動" : `主動・${role}`
}
