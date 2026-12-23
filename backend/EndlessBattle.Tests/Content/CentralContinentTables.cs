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
        // 黑暗沼澤
        [3] = new(
            "6-10",
            """
            monster-1012 沼地毒蝠 6 38 50 14 7 4 4 11 10 21 11 — — 0 43 11
            monster-1013 泥沼蛇女 2 52 50 10 19 4 6 11 18 14 15 — — 0 47 12
            monster-1014 腐藤南瓜 4 93 50 10 5 6 6 15 11 8 20 — — 0 47 12
            monster-1015 沼原餓狼 1 52 30 16 8 4 4 14 8 20 11 — 31 0 49 13
            monster-1016 腐葉甲蟲 6 58 30 14 7 15 4 18 8 10 13 — — 0 47 12
            monster-1017 祭壇火靈 3 35 30 12 24 3 6 10 21 15 14 — — 0 49 13
            monster-1018 祭火巫徒 3 58 50 8 15 5 6 13 17 14 15 — — 0 49 13
            monster-1019 沼霧精 5 46 30 8 15 4 6 11 15 18 15 31 — 0 49 13
            monster-1020 墳場鏡妖 0 58 30 8 15 2 18 10 17 13 21 — — 0 49 13
            monster-1021 鏽釜骷髏兵 1 70 30 16 8 15 4 18 7 8 11 — — 0 52 13
            monster-1022 盜墓者 0 93 60 18 9 6 5 15 13 28 14 21 36 85 172 44
            """,
            """
            1 6-7 monster-1012
            1 6-7 monster-1013
            1 6-7 monster-1014
            2 7-8 monster-1013
            2 7-8 monster-1014
            2 7-8 monster-1015
            2 7-8 monster-1016
            2 7-8 monster-1022
            3 8-9 monster-1017
            3 8-9 monster-1018
            3 8-9 monster-1019
            4 9-10 monster-1015
            4 9-10 monster-1019
            4 9-10 monster-1020
            4 9-10 monster-1021
            4 9-10 monster-1022
            """,
            """
            monster-1012 skill-1001 1 35
            monster-1013 skill-1003 1 35
            monster-1014 skill-1004 1 50
            monster-1018 skill-1005 1 40
            """,
            "monster-1022",
            """
            item-284:1078
            item-894:320
            item-1162:700
            item-675:320
            item-943:700
            item-688:320
            item-956:700
            item-789:320
            item-1057:700
            item-708:320
            item-976:700
            item-707:320
            item-975:700
            """),
        // 王者之路
        [7] = new(
            "11-15",
            """
            monster-1023 見習劍士 0 65 60 19 10 9 5 16 13 16 14 — — 0 64 21
            monster-1024 石道衛兵 1 72 40 17 9 21 5 21 10 11 14 — — 0 67 22
            monster-1025 幼火蜥 3 59 40 28 14 3 4 16 11 18 13 — — 0 67 22
            monster-1026 棧橋遊魂 5 42 40 11 21 6 7 11 18 21 18 35 — 0 67 22
            monster-1027 落魄貴族亡靈 6 62 60 12 24 7 8 13 21 14 19 — — 0 70 23
            monster-1028 塔底石像 1 124 40 12 6 18 12 24 8 8 19 — — 0 79 26
            monster-1029 高塔刺客 5 42 40 22 11 6 5 14 11 24 13 — 42 0 70 23
            monster-1030 塔樓鬥士 3 72 40 26 13 9 5 32 10 16 13 — — 0 76 25
            monster-1031 熔岩蟲 3 104 60 9 17 9 7 19 16 10 18 — — 0 73 24
            monster-1032 灰翼墮者 5 85 40 12 23 11 9 19 21 19 19 — — 0 98 32
            monster-1033 熔岩幼龍 3 150 90 13 26 12 10 22 22 14 21 — — 85 305 100
            """,
            """
            1 11-12 monster-1023
            1 11-12 monster-1024
            1 11-12 monster-1025
            2 12-13 monster-1023
            2 12-13 monster-1026
            2 12-13 monster-1027
            3 13-14 monster-1028
            3 13-14 monster-1029
            3 13-14 monster-1030
            4 14-15 monster-1025
            4 14-15 monster-1031
            4 14-15 monster-1032
            4 14-15 monster-1033
            """,
            """
            monster-1023 skill-1006 1 35
            monster-1027 skill-1007 1 40
            monster-1031 skill-1008 1 30
            monster-1033 skill-1009 1 30
            """,
            "monster-1033",
            """
            item-231:1101
            item-864:240
            item-1132:500
            item-862:240
            item-1130:600
            item-1211:150
            item-1215:150
            item-1261:100
            """),
        // 水晶之間
        [13] = new(
            "16-20",
            """
            monster-1034 幻影兵 0 48 50 20 10 5 8 13 13 21 16 35 — 0 78 32
            monster-1035 晶霜石人 2 111 50 17 9 18 10 22 10 10 18 — — 0 85 35
            monster-1036 步道幽靈 5 59 50 11 21 21 3 14 19 18 14 — — 0 78 32
            monster-1037 鏡面妖 0 74 50 10 20 5 24 13 19 16 22 — — 0 85 35
            monster-1038 水池晶精 2 74 70 10 19 6 10 14 18 16 19 — — 0 81 33
            monster-1039 藍晶魔石 2 67 50 15 29 7 11 13 38 6 19 — — 0 96 39
            monster-1040 晶甲騎士 1 96 50 24 12 13 11 21 11 14 18 — — 0 104 42
            monster-1041 礦脈晶蟲 6 74 70 18 9 18 7 19 10 13 14 — — 0 85 35
            monster-1042 晶核人偶 0 81 50 11 22 7 11 16 19 14 42 — — 0 93 38
            monster-1043 水晶王 1 192 100 13 25 14 16 24 24 18 26 — — 85 444 180
            """,
            """
            1 16-17 monster-1034
            1 16-17 monster-1035
            1 16-17 monster-1036
            1 16-17 monster-1037
            2 17-18 monster-1035
            2 17-18 monster-1038
            2 17-18 monster-1039
            2 17-18 monster-1040
            3 18-19 monster-1034
            3 18-19 monster-1038
            3 18-19 monster-1040
            3 18-19 monster-1041
            4 19-20 monster-1037
            4 19-20 monster-1039
            4 19-20 monster-1042
            4 19-20 monster-1043
            """,
            """
            monster-1038 skill-1010 1 60
            monster-1041 skill-1001 1 30
            monster-1043 skill-1011 1 35
            """,
            "monster-1043",
            """
            item-305:945
            item-488:580
            item-406:620
            item-676:80
            item-944:240
            item-288:250
            """),
    };
}
