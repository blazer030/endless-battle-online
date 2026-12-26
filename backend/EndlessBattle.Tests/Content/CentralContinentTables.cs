namespace EndlessBattle.Tests.Content;

// 規格 central-continent-monsters 的表，一個地點一筆，逐列照規格抄
internal static class CentralContinentTables
{
    // Encounters：分區 等級 怪物；Skills：怪物 技能 等級 發動率；Drops：稀有怪自己的掉落（道具:dropRarity）
    internal sealed record PlaceTable(string RecommendedLevels, string Encounters, string Skills, string RareMonster, string Drops);

    internal static readonly IReadOnlyDictionary<int, PlaceTable> Places = new Dictionary<int, PlaceTable>
    {
        // 中央平原
        [1] = new(
            "1-5",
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
            """),
        // 黑暗沼澤
        [3] = new(
            "6-10",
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
            """),
        // 王者之路
        [7] = new(
            "11-15",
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
            item-1211:150
            item-1215:150
            """),
        // 水晶之間
        [13] = new(
            "16-20",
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
            item-488:580
            item-406:620
            item-288:250
            """),
    };
}
