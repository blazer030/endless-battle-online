namespace EndlessBattle.Tests.Content;

// 規格 central-continent-monsters 的表，一個地點一筆，逐列照規格抄
internal static class CentralContinentTables
{
    // Values：編號 名稱 屬性 HP SP 物理傷害 魔法傷害 物理護甲 魔法護甲 力量 智力 敏捷 精神 迴避值 物理暴擊值 遇敵率 經驗 金錢（— 是內容不寫）
    // Encounters：分區 等級 怪物；Skills：怪物 技能 等級 發動率；Drops：稀有怪自己的掉落（道具:dropRarity）
    internal sealed record PlaceTable(string RecommendedLevels, string Values, string Encounters, string Skills, string RareMonster, string Drops);

    internal static readonly IReadOnlyDictionary<int, PlaceTable> Places = new Dictionary<int, PlaceTable>
    {
        // 中央平原
        [1] = new(
            "1-5",
            """
            monster-1001 香茅史萊姆 0 26 20 8 4 2 2 8 6 6 8 — — 0 14 3
            monster-1002 草帽菇 4 48 20 8 4 4 4 10 8 7 10 — — 0 21 5
            monster-1003 綠風蜂 5 19 20 11 6 2 2 7 7 13 8 22 — 0 21 5
            monster-1004 草原飛兔 5 29 20 11 6 3 3 9 8 17 9 13 10 0 23 5
            monster-1005 草地哥布林 1 34 20 15 8 4 3 11 7 10 8 — — 0 25 6
            monster-1006 泥蟾 2 51 40 6 11 4 5 10 10 6 11 — — 0 26 6
            monster-1007 白沙蟹 2 34 20 12 6 12 2 12 6 8 7 — — 0 26 6
            monster-1008 淺灣水妖 2 24 20 8 16 3 5 7 13 10 11 — — 0 26 6
            monster-1009 洞穴棕熊 1 58 20 17 9 5 3 15 6 6 9 — — 0 37 8
            monster-1010 眠洞幽影 0 24 20 7 13 12 2 10 12 10 8 — — 0 28 6
            monster-1011 謎語貓 0 41 50 4 7 4 4 10 12 15 12 35 — 85 92 20
            """,
            """
            1 1-2 monster-1001
            1 1-2 monster-1002
            1 1-2 monster-1003
            1 1-2 monster-1004
            2 2-3 monster-1002
            2 2-3 monster-1003
            2 2-3 monster-1005
            2 2-3 monster-1006
            3 3-4 monster-1005
            3 3-4 monster-1007
            3 3-4 monster-1008
            3 3-4 monster-1011
            4 4-5 monster-1004
            4 4-5 monster-1006
            4 4-5 monster-1009
            4 4-5 monster-1010
            4 4-5 monster-1011
            """,
            """
            monster-1006 skill-1002 1 15
            """,
            "monster-1011",
            """
            item-289:917
            item-799:140
            item-1067:330
            item-780:140
            item-1048:330
            item-700:140
            item-968:330
            item-745:140
            item-1013:330
            """),
    };
}
