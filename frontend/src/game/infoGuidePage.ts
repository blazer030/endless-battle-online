// 資訊頁機制分頁的內容。會隨遊戲內容變的數字從 InfoGuideVo 來，其他數字照後端的規則寫死；
// 規則改了要一起改這裡。來源（backend/EndlessBattle.Domain）：
// 戰鬥：WogBattle、CombatFormulas、ElementTable、EscapeRules、PotionRules、SkillCaster、SkillLoadout、RewardFormulas
// 冒險：BattleTiming、AdventureSimulator、Hotel、MonsterLevel、DropRoller、Inn、Buffs、MercenaryRules、DropDenominatorFactor
// 寵物：EggHatching、PetRules、PetAbilities、PetCapture、PetCare、PetBonuses、PetGrowth、PetEntryChance、PetVigor；
//   蛋的掉落機率在 world.json
// 成長：ExperienceCurve、LevelUp、ProficiencyRules、MasterySkill、SkillLearning、EquipmentRules、RebirthRules；
//   轉職需要的熟練度在 jobs.json
// 鍛造：Refine、Socket、ForgeTools、RefineStoneRecipes、Synthesis；配方的費用在 JsonGameContent
import { buffLabel } from "./buffs"
import { formatNumber, formatSigned } from "./format"
import type { GuideArea, InfoGuideVo } from "./infoGuide"
import type { GuideTopic } from "./infoPath"

export type GuideStep = { readonly title: string; readonly text: string }

export type GuideCell = {
  readonly label: string
  readonly value: string
  readonly isMarked?: boolean
}

export type GuideTable = {
  readonly kind: "table"
  // 表上面的名稱
  readonly title?: string
  readonly headers: readonly string[]
  readonly rows: readonly (readonly string[])[]
}

export type GuideBlock =
  | { readonly kind: "paragraph" | "formula"; readonly text: string }
  | { readonly kind: "list" | "cycle"; readonly items: readonly string[] }
  | { readonly kind: "cells"; readonly cells: readonly GuideCell[]; readonly caption?: string }
  | GuideTable
  | {
      readonly kind: "steps"
      readonly columns: readonly { readonly title: string; readonly steps: readonly GuideStep[] }[]
    }
  | { readonly kind: "flow"; readonly steps: readonly GuideStep[] }
  // 電腦左右並排
  | { readonly kind: "columns"; readonly columns: readonly (readonly GuideBlock[])[] }
  // 還沒拿到 InfoGuideVo，原本放表格或數值格的位置
  | { readonly kind: "missing" }

export type GuideCard = {
  readonly title: string
  // 電腦佔滿整列
  readonly isWide?: boolean
  readonly blocks: readonly GuideBlock[]
}

const topicNames: Record<GuideTopic, string> = {
  battle: "戰鬥",
  adventure: "冒險",
  pets: "寵物",
  growth: "成長",
  forge: "鍛造",
}
export const guideTopicName = (topic: GuideTopic) => topicNames[topic]

const NoBreakSpace = "\u00a0"
const SecondsPerHour = 3600

const paragraph = (text: string): GuideBlock => ({ kind: "paragraph", text })
const formula = (text: string): GuideBlock => ({ kind: "formula", text })
const list = (...items: string[]): GuideBlock => ({ kind: "list", items })
const flow = (...steps: [title: string, text: string][]): GuideBlock => ({
  kind: "flow",
  steps: steps.map(([title, text]) => ({ title, text })),
})
const cells = (
  entries: readonly (readonly [label: string, value: string])[],
  { marked, caption }: { marked?: number; caption?: string } = {},
): GuideBlock => ({
  kind: "cells",
  cells: entries.map(([label, value], index) => ({ label, value, isMarked: index === marked })),
  caption,
})
const table = (headers: string[], rows: string[][], title?: string): GuideTable => ({
  kind: "table",
  headers,
  rows,
  title,
})
const missing: GuideBlock = { kind: "missing" }

const battleCards: readonly GuideCard[] = [
  {
    title: "每回合的流程",
    isWide: true,
    blocks: [
      {
        kind: "steps",
        columns: [
          {
            title: "回合開始",
            steps: [
              {
                title: "持續傷害與回復",
                text: "中毒之類的持續傷害先扣血，再算每回合的回復。",
              },
              {
                title: "喝藥水",
                text: "先看 HP 藥水，再看 SP 藥水：各自低於設定的門檻就喝一瓶，不佔用出手。每種一場最多 9 瓶。",
              },
              { title: "逃跑", text: "第 2 回合起，HP 低於逃跑門檻時判定一次。" },
              {
                title: "寵物",
                text: "還沒登場就判定登場；已經在場就判定這回合動不動。寵物有動，怪物這回合都打寵物；寵物倒下時，那次出手會打完，之後的才改打主角。",
              },
            ],
          },
          {
            title: "行動",
            steps: [
              { title: "輔助技能", text: "主角、寵物、怪物依序施放。一回合可以放好幾招。" },
              { title: "先攻", text: "主角和怪物比敏捷，每回合重新判定。" },
              { title: "先攻的一方出手", text: "主角出手後，這回合有動的寵物接著出手。" },
              { title: "後攻的一方出手", text: "已經被打倒就沒有這一步。" },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "一次出手",
    isWide: true,
    blocks: [
      flow(
        ["暈眩", "暈住就什麼都不能做，技能、藥水、逃跑都停"],
        ["攻擊技能", "照技能欄順序，放第一招放得出來的；都放不出來就普通攻擊"],
        ["命中", "只有物理會打空，魔法必中"],
        ["暴擊", "物理、魔法各自判定"],
        ["傷害", "在上下限之間隨機；暴擊再乘暴擊傷害"],
        ["防禦", "扣掉護甲的減傷，魔法還可能被抵抗"],
      ),
    ],
  },
  {
    title: "命中",
    blocks: [
      paragraph("比自己的命中和對手的迴避，最低 10%。"),
      cells(
        [
          ["迴避 3 倍", "30%"],
          ["迴避 2 倍", "50%"],
          ["相同", "70%"],
          ["命中 1.5 倍", "85%"],
          ["命中 2 倍", "100%"],
        ],
        { marked: 2 },
      ),
    ],
  },
  {
    title: "暴擊",
    blocks: [
      paragraph("比自己的暴擊和對手的暴擊抵抗。"),
      cells(
        [
          ["抵抗 3 倍", "0%"],
          ["抵抗 2 倍", "10%"],
          ["相同", "20%"],
          ["暴擊 2 倍", "60%"],
          ["暴擊 3 倍", "100%"],
        ],
        { marked: 2 },
      ),
    ],
  },
  {
    title: "護甲",
    blocks: [
      formula("減傷＝護甲 ÷（護甲＋傷害）"),
      list(
        "最多減 90%，打中至少 1 點。",
        "物理看物理護甲，魔法看魔法護甲。",
        "穿甲直接扣掉對手的護甲；護甲變成負的，受到的傷害反而增加。",
      ),
    ],
  },
  {
    title: "屬性",
    blocks: [
      { kind: "cycle", items: ["地", "水", "火", "木", "風", "毒", "地"] },
      list("前面剋後面：傷害 × 1.2；被剋：× 0.8。", "主角平常沒有屬性，由技能帶上。"),
    ],
  },
  {
    title: "魔法抵抗",
    blocks: [
      formula(`機率＝魔法抵抗 ÷（魔法抵抗＋對手智力）×${NoBreakSpace}40%`),
      paragraph("抵抗成功，這一下的魔法傷害減半。"),
    ],
  },
  {
    title: "異常狀態抵抗",
    blocks: [
      formula(`抵抗率＝異常狀態抵抗 ÷（異常狀態抵抗＋對手精神）×${NoBreakSpace}60%`),
      paragraph(
        "降低被暈眩、沉默和中毒之類持續傷害的機率。只在中招時判定一次，中了就是完整的效果。",
      ),
    ],
  },
  {
    title: "先攻",
    blocks: [
      formula("機率＝自己敏捷² ÷（自己敏捷²＋怪物敏捷²）"),
      paragraph("最低 5%，最高 95%。"),
    ],
  },
  {
    title: "逃跑",
    blocks: [
      formula(`機率＝10%＋自己敏捷 ÷（自己敏捷＋怪物敏捷）×${NoBreakSpace}80%`),
      paragraph("最高 90%。逃跑成功算一場敗，沒有報酬。"),
    ],
  },
  {
    title: "技能",
    blocks: [
      list(
        "技能欄有主動 3 格、被動 2 格，以前職業學過的技能也能裝。",
        "冷卻結束、條件符合、SP 足夠，再判定發動率。",
        "攻擊技能一次出手放一招；輔助技能一回合可以放好幾招。",
      ),
    ],
  },
  {
    title: "勝負",
    blocks: [
      list(
        "一方 HP 歸零就結束。主角倒下就輸，寵物還在場也一樣。",
        "寵物打倒怪物也算贏，報酬照拿。",
        "最多 40 回合。沒分出勝負時沒有金錢和掉落，依打掉的 HP 給少量經驗。",
      ),
    ],
  },
]

const starRows = ({ stars }: GuideArea) =>
  stars.map(({ stars: star, levelBonus, experienceMultiplier }) => [
    `${star} 星`,
    levelBonus === 0 ? "—" : formatSigned(levelBonus),
    `× ${experienceMultiplier}`,
  ])

// 每個大區都一樣就只畫一張
const starTables = (areas: readonly GuideArea[]): GuideTable[] => {
  const headers = ["星數", "怪物等級", "經驗"]
  const isSame = new Set(areas.map((area) => JSON.stringify(starRows(area)))).size === 1
  return isSame
    ? [table(headers, starRows(areas[0]))]
    : areas.map((area) => table(headers, starRows(area), area.areaName))
}

// 每顆要解放的星都一樣時才有
const commonLiberationKills = (areas: readonly GuideArea[]) => {
  const counts = new Set(
    areas.flatMap(({ stars }) => stars.map(({ liberationKills }) => liberationKills)),
  )
  counts.delete(null)
  return counts.size === 1 ? [...counts][0] : null
}

const liberationText = (areas: readonly GuideArea[]) => {
  const kills = commonLiberationKills(areas)
  return kills === null
    ? "解放下一顆星：在目前最高的星數打倒指定數量的指定怪物。"
    : `解放下一顆星：在目前最高的星數打倒指定的怪物 ${formatNumber(kills)} 隻。`
}

const adventureCards = (rules: InfoGuideVo | null): readonly GuideCard[] => [
  {
    title: "一場接一場",
    blocks: [
      cells([
        ["兩場之間", "5 秒"],
        ["住宿", "10 秒"],
        ["倒下後住宿", "20 秒"],
      ]),
      list(
        "沒在看冒險畫面時（包含離開遊戲）冒險照常進行，等待時間變成 1.5 倍，最多累積 24 小時。",
        "戰鬥中每個動作 0.5 秒。",
      ),
    ],
  },
  {
    title: "自動住宿",
    blocks: [
      list(
        "倒下，或 HP 或 SP 低於設定的門檻時，打完就住宿，HP、SP 回滿。",
        "Lv 100 以下免費；Lv 101 起每次花費等級的 10～21 倍，傷得越重越貴。",
        "錢不夠還是會回滿，但目前累積的經驗少 20%。",
        "倒下沒有其他懲罰。",
      ),
    ],
  },
  {
    title: "怪物等級",
    blocks: [
      list(
        "怪物的等級在地點的範圍裡隨機。",
        "每高 1 級，能力、經驗、金錢都是前一級的 1.05 倍。",
        "每高 10 級，怪物的技能高 1 級。",
      ),
    ],
  },
  {
    title: "報酬",
    blocks: [
      list(
        "打贏得到經驗、金錢和掉落，經驗不受自己的等級影響。",
        "每一項掉落各自判定，一場可以掉好幾件。",
      ),
    ],
  },
  {
    title: "星數與解放",
    isWide: true,
    blocks: [
      {
        kind: "columns",
        columns: [
          rules === null ? [missing] : starTables(rules.areaStars),
          [
            list(
              "每個大區分開解放，要用哪一顆星可以隨時換。",
              liberationText(rules?.areaStars ?? []),
            ),
          ],
        ],
      },
    ],
  },
  {
    title: "旅館房間",
    blocks: [
      rules === null
        ? missing
        : table(
            ["房間", "效果", "每級費用"],
            rules.inn.rooms.map(({ name, kind, multiplier, pricePerLevel }) => [
              name,
              `${buffLabel(kind)} × ${multiplier}`,
              formatNumber(pricePerLevel),
            ]),
          ),
      list(
        rules === null
          ? "費用是等級 × 每級費用。"
          : `住一次 ${rules.inn.seconds / SecondsPerHour} 小時，費用是等級 × 每級費用。`,
        "一次只能住一間；換房間時原本的直接結束。",
        "跟同一種效果的密藥相乘。",
      ),
    ],
  },
  {
    title: "傭兵",
    blocks: [
      rules === null
        ? missing
        : table(
            ["傭兵", "場數", "經驗", "金錢", "寶物", "戰敗扣"],
            rules.mercenaries.map((mercenary) => [
              mercenary.name,
              formatNumber(mercenary.fights),
              `${mercenary.experiencePercent}%`,
              `${mercenary.moneyPercent}%`,
              `${mercenary.dropPercent}%`,
              `${mercenary.deathCost} 場`,
            ]),
          ),
      list(
        "每 100 秒替你打一場，用你的能力、技能和寵物，每場 HP、SP 都是滿的。",
        "經驗、金錢照表上的比例給；掉落機率比自己打低：寶物 30% 時約 59%，80% 時約 83%。",
        "一次僱用一名。C 級、B 級只能在勳章所兌換。",
      ),
    ],
  },
]

const petCards: readonly GuideCard[] = [
  {
    title: "從蛋到上場",
    isWide: true,
    blocks: [
      flow(
        ["蛋", "在地點打贏時有 1% 機率掉落那個地點的蛋"],
        ["孵化", "孵出那個地點的怪物：一般約 91%，稀有約 9%"],
        ["養成", "親密度、果實、升級"],
        ["攜帶", "最多養 50 隻，一次帶 1 隻"],
      ),
    ],
  },
  {
    title: "能力",
    blocks: [
      formula("寵物能力＝同等級怪物 ×（50＋親密度 ÷ 2）%"),
      cells([
        ["親密度 0", "50%"],
        ["親密度 50", "75%"],
        ["親密度 100", "100%"],
      ]),
      list("會原本那種怪物的所有技能。", "果實和個性再加在物理傷害、魔法傷害、HP、登場率上。"),
    ],
  },
  {
    title: "親密度",
    blocks: [
      list(
        "0～100，只會增加不會減少。",
        "剛孵出來是 0。",
        "餵果實：初級 +1，中級 +2。",
        "帶著打贏 50 場 +1，沒登場也算。",
      ),
    ],
  },
  {
    title: "果實",
    blocks: [
      table(
        ["果實", "加成"],
        [
          ["活力果實", "物理傷害"],
          ["香氣果實", "魔法傷害"],
          ["甜味果實", "最大 HP"],
          ["野性果實", "登場率"],
        ],
      ),
      table(
        ["", "費用", "加成", "飽腹"],
        [
          ["初級", "20", "+0.1%", "+10～20"],
          ["中級", "50", "+0.2%", "+18～28"],
        ],
      ),
      list(
        "四項各自累積，每項最多 +10%。",
        "飽腹滿 100 就不能再餵；帶在身上會慢慢變餓，放在獸欄不會。",
        "兩次餵食間隔 10 秒。",
      ),
    ],
  },
  {
    title: "個性",
    blocks: [
      table(
        ["個性", "加成"],
        [
          ["積極", "物理傷害 +10%"],
          ["冷酷", "魔法傷害 +10%"],
          ["鐵壁", "最大 HP +10%"],
          ["危急", "登場率 +10%"],
        ],
      ),
      list("孵出來時隨機決定，不會改變。", "跟果實的加成相加。"),
    ],
  },
  {
    title: "升級",
    blocks: [
      formula("升下一級需要 100 × 目前等級"),
      list(
        "把其他寵物餵給牠，一次可以選好幾隻，經驗加總；被餵的會消失。戰鬥不會給寵物經驗。",
        "一般寵物值 100 × 等級，稀有寵物值 400 × 等級。",
        "最高 Lv 150，不受主角等級限制。",
      ),
    ],
  },
  {
    title: "登場率",
    blocks: [
      formula("20%＋親密度每 10 點 2%＋果實與個性的加成"),
      cells([
        ["親密度 0", "20%"],
        ["親密度 100", "40%"],
        ["加成也全滿", "60%"],
      ]),
      list(
        "每回合判定一次，登場後整場都在。",
        "寵物比主角強太多會降低：平均強過主角就開始變低，到 1.5 倍時叫不出來。",
      ),
    ],
  },
  {
    title: "在場上",
    isWide: true,
    blocks: [
      {
        kind: "columns",
        columns: [
          [
            list(
              "每回合行動的機率＝剩餘 HP 的比例，滿血一定會動；暈眩時不動，也不放技能。",
              "有動的回合，怪物的攻擊和技能都打在寵物身上；寵物倒下時，那次出手會打完，之後的才改打主角。",
            ),
          ],
          [
            list(
              "跟在主角後面出手，用自己的能力和技能。",
              "HP 歸零就退場，這一場不再回來；下一場 HP 回滿。",
            ),
          ],
        ],
      },
    ],
  },
]

const proficiencyBlocks = (rules: InfoGuideVo | null): readonly GuideBlock[] => {
  if (rules === null) return [missing]
  const totals = rules.proficiencyLevelTotals
  if (totals === null) return []
  return [
    cells(
      totals.map((total, index) => [`Lv ${index + 1}`, formatNumber(total)] as const),
      { caption: "累積點數" },
    ),
  ]
}

const growthCards = (rules: InfoGuideVo | null): readonly GuideCard[] => [
  {
    title: "升級",
    blocks: [
      cells(
        [
          ["Lv 1", "1,000"],
          ["Lv 50", "69,000"],
          ["Lv 100", "168,000"],
          ["Lv 200", "456,000"],
        ],
        { caption: "升下一級需要的經驗" },
      ),
      list(
        "依目前職業的每級成長增加能力和 HP、SP 上限，並把 HP、SP 回滿。",
        "每升 1 級，目前職業得到 400 點熟練度。",
        "等級沒有上限。",
      ),
    ],
  },
  {
    title: "熟練度",
    blocks: [
      ...proficiencyBlocks(rules),
      list(
        "每個職業分開累積，轉職和轉生都不會減少。",
        "每一級都有獎勵，練過的職業全部疊加，換職業也有效。",
        "Lv 5 習得這個職業的奧義。",
      ),
    ],
  },
  {
    title: "轉職",
    blocks: [
      list(
        "二階職業需要對應的一階職業熟練度 Lv 3，有些要兩個職業。",
        "等級、能力和學過的技能都保留；之後升級改用新職業的成長。",
        "能力不符條件的裝備會失效，條件符合就恢復。",
      ),
    ],
  },
  {
    title: "技能",
    blocks: [
      list(
        "學習和升級只花金錢。",
        "沒學過的技能要當那個職業才能學；學過的，換了職業也能升級。",
        "奧義不用學，熟練度 Lv 5 就會，只有一級。",
      ),
    ],
  },
  {
    title: "轉生",
    isWide: true,
    blocks: [
      {
        kind: "columns",
        columns: [
          [
            list(
              "Lv 100 起可以轉生，次數不限，不花錢。",
              "等級回到 1，這一輪升級得到的能力保留一部分。",
              "起始能力、藥水加的、前幾輪保留下來的全部留著。",
              "職業、熟練度、技能、裝備、金錢、寵物都不變。",
            ),
          ],
          [
            table(
              ["轉生時的等級", "保留成長"],
              [
                ["Lv 100～299", "5%"],
                ["Lv 300～499", "10%"],
                ["Lv 500 以上", "20%"],
              ],
            ),
          ],
        ],
      },
    ],
  },
]

const forgeCards: readonly GuideCard[] = [
  {
    title: "精鍊",
    isWide: true,
    blocks: [
      cells(
        [
          ["+1", "91%"],
          ["+2", "81%"],
          ["+3", "71%"],
          ["+4", "61%"],
          ["+5", "51%"],
          ["+6", "41%"],
          ["+7", "31%"],
          ["+8", "21%"],
          ["+9", "11%"],
          ["+10", "1%"],
        ],
        { caption: "成功率" },
      ),
      list(
        "+1 用 LV1 的精鍊石，+2 用 LV2，依此類推。",
        "成功時依精鍊石的種類加能力，數字在範圍裡隨機。",
        "失敗只會消耗精鍊石，裝備不會壞也不會降級。用安全精鍊石時，失敗改成消耗安全精鍊石。",
        "每件裝備的精鍊上限不同。",
      ),
    ],
  },
  {
    title: "魔石與孔",
    blocks: [
      cells([
        ["鑽孔成功率", "8%"],
        ["拆下回收率", "24%"],
        ["孔數上限", "4"],
      ]),
      list(
        "每個孔放一顆魔石，同一件裝備同一種魔石只能放一顆，等級不同也不行。",
        "拆下沒回收到，魔石就會消失。",
        "鑽孔每次消耗一顆劣質打孔石，拆下消耗一個分離魔石 LV1。",
      ),
    ],
  },
  {
    title: "精鍊石合成",
    blocks: [
      list("兩顆同種類、同等級的，合成一顆高 1 級的。", "一定成功，不花錢。", "最高 LV10。"),
    ],
  },
  {
    title: "特殊精鍊石",
    blocks: [
      list(
        "加兩項以上能力的精鍊石，用同等級的基本精鍊石合成，每種各 1 顆。",
        "材料 2 種成功率 90%，3 種 80%，4 種 70%，5 種 60%。",
        "成功時花費等級 × 100 金錢；失敗時材料會消失，不花錢。",
      ),
    ],
  },
  {
    title: "配方合成",
    blocks: [
      list("每張配方有自己的材料和成功率。", "成功時花費 1,000 金錢。", "失敗會消耗材料，不花錢。"),
    ],
  },
]

// rules 是 null：還沒讀到或讀取失敗，用到的地方換成 missing，其他照常
export const guideCards = (topic: GuideTopic, rules: InfoGuideVo | null): readonly GuideCard[] => {
  switch (topic) {
    case "battle":
      return battleCards
    case "adventure":
      return adventureCards(rules)
    case "pets":
      return petCards
    case "growth":
      return growthCards(rules)
    case "forge":
      return forgeCards
  }
}
