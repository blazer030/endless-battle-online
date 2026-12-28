// 角色頁上主角自己說的話：技能卡、學習的結果、登出、讀取失敗（規格 character-screen）
import {
  skillIdentity,
  unmetPrerequisite,
  type SkillIdentity,
  type SkillPrerequisiteLine,
} from "./characterSkills"
import {
  comparedSkillInformation,
  skillInformation,
  type SkillInformation,
} from "./skillInformation"
import type { LearnableSkill } from "./skillOverview"
import { LearnConditionText, prerequisiteText } from "./skills"

export type CharacterTalk = {
  readonly line: string
  readonly result?: { readonly kind: "success" | "failure"; readonly text: string }
}

export type SkillTalkCard = SkillIdentity & {
  // 還能升的寫「from → to」，其他只有 to；奧義沒有標題
  readonly heading: { readonly from: string | null; readonly to: string } | null
  // 學過、還能升的是下一級跟目前比，其他是單獨一級
  readonly information: SkillInformation
  readonly prerequisite: SkillPrerequisiteLine | null
}

export type SkillTalk = CharacterTalk & {
  readonly card: SkillTalkCard
  // 升級或學習；滿級與奧義沒有，點哪裡都收起
  readonly action: {
    readonly label: string
    readonly amount: number
    readonly disabled: boolean
  } | null
  readonly closeLabel: string
}

// 剛從 0 級學會，或剛升了一級
export type SkillGain = "learned" | "upgraded"

const headingOf = ({ mastery, level, next }: LearnableSkill): SkillTalkCard["heading"] => {
  if (mastery) return null
  if (next === null) return { from: null, to: `Lv ${level}` }
  return { from: level === 0 ? null : `Lv ${level}`, to: `Lv ${next.level}` }
}

const lineOf = (skill: LearnableSkill, gain: SkillGain | undefined) => {
  if (skill.mastery) return "這是我練到最後，\n才領悟的一招。"
  if (skill.next === null) return "這一招，\n我已經練到頂了。"
  const prerequisite = unmetPrerequisite(skill)
  if (prerequisite !== null) return `我得先把${prerequisite.name}\n練到 ${prerequisite.value}。`
  if (!skill.next.enoughMoney) return "錢不夠了，\n我得再存一些。"
  if (gain !== undefined) return "手感更好了，\n要繼續練嗎？"
  return skill.level === 0 ? "這一招，\n我想學起來。" : "再多練練，\n這招還能更強。"
}

const gainText = (skill: LearnableSkill, gain: SkillGain) =>
  gain === "learned" ? `學會了${skill.name}` : `升到 Lv ${skill.level}`

export const skillTalk = (skill: LearnableSkill, gain?: SkillGain): SkillTalk => {
  const { next, rows } = skill
  return {
    card: {
      ...skillIdentity(skill),
      heading: headingOf(skill),
      information:
        next === null || rows === null
          ? skillInformation(next?.rows ?? rows ?? [])
          : comparedSkillInformation(next.rows, rows),
      prerequisite: unmetPrerequisite(skill),
    },
    line: lineOf(skill, gain),
    ...(gain === undefined
      ? {}
      : { result: { kind: "success", text: gainText(skill, gain) } as const }),
    action:
      skill.mastery || next === null
        ? null
        : {
            label: skill.level === 0 ? "學習" : "升級",
            amount: next.money,
            disabled: !next.canLearn,
          },
    closeLabel: gain === undefined ? "取消" : "好了",
  }
}

const ConnectionFailedText = "連線失敗"

// reasons 是伺服器拒絕的原因，沒連到是 null；取第一個認得的，都不認得也算連線失敗
const failureText = (reasons: readonly string[] | null, { prerequisite }: LearnableSkill) => {
  const texts: Record<string, string> = {
    NOT_ENOUGH_MONEY: LearnConditionText.notEnoughMoney,
    MAX_LEVEL: LearnConditionText.maxLevel,
    WRONG_JOB: LearnConditionText.wrongShownJob,
    ...(prerequisite === null
      ? {}
      : { PREREQUISITE: prerequisiteText(prerequisite.name, prerequisite.level) }),
  }
  const known = (reasons ?? []).find((reason) => reason in texts)
  return known === undefined ? ConnectionFailedText : texts[known]
}

export const learnFailureTalk = (
  reasons: readonly string[] | null,
  skill: LearnableSkill,
): CharacterTalk => ({
  result: { kind: "failure", text: failureText(reasons, skill) },
  line: "剛才沒能集中精神……\n我等一下再試試。",
})

export const signOutLine = "今天就到這裡，\n先去休息吧？"

export const loadFailureTalk = {
  result: { kind: "failure", text: "讀取失敗" },
  line: "奇怪，我一時想不起來……",
} as const satisfies CharacterTalk
