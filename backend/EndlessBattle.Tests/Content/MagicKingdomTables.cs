namespace EndlessBattle.Tests.Content;

// 規格 magic-kingdom-monsters 的表，逐列照規格抄
internal static class MagicKingdomTables
{
    // 編號 | 名稱 | 種類 | 冷卻 | SP | HP 低於多少 % 才發動（0 是沒有這個條件） | 延後幾回合 | 零件（{0} 是隨等級變的值，寫法見 SkillPartText） | 第 1～5 級的值 | 說明
    internal const string Skills =
        """
        skill-1012 | 連咬 | Attack | 4 | 8 | 0 | 0 | PhysicalDamage Physical {0}%×2 | 60 65 70 75 80 | 撲上來連咬兩口，不給人喘息。
        skill-1013 | 舉燈 | Support | 6 | 8 | 0 | 0 | Caster HitRating {0}% 3 rounds | 20 25 30 35 40 | 把提燈舉高，看清對手的一舉一動。
        skill-1014 | 蝕頁 | Support | 6 | 10 | 0 | 0 | Opponent MagicArmor -{0}% 3 rounds | 20 25 30 35 40 | 書頁翻飛，字跡爬上對手的護具。
        skill-1015 | 蓄力重咬 | Attack | 6 | 12 | 0 | 1 | PhysicalDamage Physical {0}%×1 | 220 235 250 265 280 | 蓋子慢慢張到最大，下一回合狠狠咬下。
        skill-1016 | 腐毒 | Attack | 2 | 6 | 0 | 0 | PhysicalDamage Physical 80%×1 on hit DamageOverTime PhysicalDamage×{0} 4 rounds up to 5 layers by 1 | 0.1 0.12 0.14 0.16 0.18 | 抓痕滲進腐毒，越積越深。
        skill-1017 | 火球 | Attack | 4 | 12 | 0 | 0 | MagicDamage Magic {0}%×1 | 150 160 170 180 190 | 掌心凝出一顆火球，筆直砸過來。
        skill-1018 | 喚獸咒 | Support | 6 | 10 | 0 | 0 | Caster MagicDamage {0}% 3 rounds | 25 30 35 40 45 | 低聲念咒，召來的幻影讓魔力高漲。
        skill-1019 | 灼咬 | Attack | 4 | 8 | 0 | 0 | PhysicalDamage Physical 100%×1 on hit DamageOverTime PhysicalDamage×{0} 3 rounds | 0.2 0.25 0.3 0.35 0.4 | 帶著火星的一咬，傷口持續發燙。
        skill-1020 | 霜息 | Support | 6 | 10 | 0 | 0 | Opponent EvasionRating -{0}% 3 rounds | 20 25 30 35 40 | 呼出一口寒氣，凍得人手腳發僵。
        skill-1021 | 連撲 | Attack | 4 | 10 | 0 | 0 | PhysicalDamage Physical {0}%×2 | 70 75 80 85 90 | 壓低身子，接連撲上來兩次。
        skill-1022 | 治癒微光 | Support | 5 | 12 | 60 | 0 | Restore HitPoints {0}% of maximum | 15 18 21 24 27 | 一點柔和的光落在傷口上。
        skill-1023 | 食夢 | Support | 5 | 6 | 0 | 0 | ReduceSkillPoints {0} | 15 20 25 30 35 | 張口一吸，連精神都被吃掉一塊。
        skill-1024 | 月華 | Support | 5 | 12 | 80 | 0 | RestoreOverTime HitPoints Spirit×{0} 3 rounds | 0.5 0.6 0.7 0.8 0.9 | 月光灑下，傷口一點一點闔上。
        skill-1025 | 堅守 | Support | 6 | 10 | 0 | 0 | Caster PhysicalArmor {0}% 3 rounds | 25 30 35 40 45 | 架起盾牌，一步也不退。
        skill-1026 | 破甲槍 | Attack | 4 | 12 | 0 | 0 | PhysicalDamage Physical 120%×1 IgnoreArmor {0}% | 30 35 40 45 50 | 槍尖專挑護甲的縫隙刺進去。
        skill-1027 | 光羽 | Attack | 5 | 18 | 0 | 0 | MagicDamage Magic {0}%×3 | 60 65 70 75 80 | 六片羽翼同時展開，光羽接連落下。
        skill-1028 | 連射 | Attack | 4 | 10 | 0 | 0 | PhysicalDamage Physical {0}%×2 | 65 70 75 80 85 | 搭箭、放弦，第二支箭緊跟著第一支。
        skill-1029 | 落火 | Attack | 4 | 10 | 0 | 0 | MagicDamage Magic 100%×1 on hit DamageOverTime MagicDamage×{0} 3 rounds | 0.2 0.25 0.3 0.35 0.4 | 枝頭的火星落下，沾上就燒個不停。
        skill-1030 | 放電 | Attack | 5 | 12 | 0 | 0 | MagicDamage Magic 110%×1 on hit Stun {0}% 1 rounds | 25 30 35 40 45 | 水面一亮，電流竄過全身。
        """;

    // 欄位的寫法同 CentralContinentTables，Values 在精神後面多一欄命中值：
    // 編號 名稱 屬性 HP SP 物理傷害 魔法傷害 物理護甲 魔法護甲 力量 智力 敏捷 精神 命中值 迴避值 物理暴擊值 遇敵率 經驗 金錢（— 是內容不寫）
    internal static readonly IReadOnlyDictionary<int, CentralContinentTables.PlaceTable> Places = new Dictionary<int, CentralContinentTables.PlaceTable>
    {
        // 試鍊洞窟
        [2] = new(
            "21-25",
            """
            monster-1044 燈影蝙蝠 5 49 80 20 10 11 11 16 16 20 16 — — — 0 65 39
            monster-1045 提燈侏儒 3 76 80 20 10 11 11 16 16 16 16 — — — 0 89 39
            monster-1046 書頁怪 0 49 80 11 23 11 11 16 16 16 16 — — — 0 77 39
            monster-1047 晶礦石人 1 121 60 20 10 31 11 16 16 16 16 — — — 0 116 39
            monster-1048 礦坑蜥蜴 1 75 60 26 13 5 5 16 16 16 16 — — — 0 106 39
            monster-1049 擬態寶箱 0 75 80 20 10 11 11 15 15 7 15 — — 31 0 94 39
            monster-1050 地道腐屍 6 119 80 16 8 11 11 15 15 15 15 — — — 0 110 39
            monster-1051 空洞魔女 3 74 80 13 25 11 11 15 15 15 15 — — — 0 110 38
            monster-1052 試鍊石牛 1 85 60 23 11 12 12 18 18 18 18 — — — 0 114 38
            monster-1053 喚獸師 0 164 110 10 20 11 11 15 15 15 25 — — — 85 522 135
            """,
            """
            1 21-22 monster-1044
            1 21-22 monster-1045
            1 21-22 monster-1046
            2 22-23 monster-1046
            2 22-23 monster-1047
            2 22-23 monster-1048
            2 22-23 monster-1053
            3 23-24 monster-1044
            3 23-24 monster-1048
            3 23-24 monster-1049
            3 23-24 monster-1050
            4 24-25 monster-1050
            4 24-25 monster-1051
            4 24-25 monster-1052
            4 24-25 monster-1053
            """,
            """
            monster-1044 skill-1012 1 35
            monster-1045 skill-1013 1 35
            monster-1046 skill-1014 1 35
            monster-1049 skill-1015 1 30
            monster-1050 skill-1016 1 40
            monster-1051 skill-1017 1 35
            monster-1053 skill-1018 1 30
            monster-1053 skill-1007 1 30
            """,
            "monster-1053",
            """
            item-287:1008
            """),
        // 幻獸森林
        [8] = new(
            "26-30",
            """
            monster-1054 迷途幼獸 0 58 70 15 8 8 8 12 12 12 12 — — — 0 67 38
            monster-1055 長腿走鳥 5 72 70 19 9 10 10 15 15 19 15 — — — 0 85 38
            monster-1056 苔背土獸 1 115 70 19 9 30 10 15 15 15 15 — — — 0 112 38
            monster-1057 焰鬃獸 3 71 90 24 12 10 10 15 15 15 15 — — — 0 102 37
            monster-1058 霜角鹿 2 71 90 9 19 10 10 14 14 14 14 — — — 0 91 37
            monster-1059 雷羽鳥 5 46 70 9 18 10 10 14 23 14 14 — — — 0 74 37
            monster-1060 草原白虎 5 70 90 18 9 10 10 14 14 14 14 — — 28 0 93 37
            monster-1061 花冠精靈 4 69 90 9 18 10 29 14 14 14 14 — — — 0 94 36
            monster-1062 食夢獸 0 69 90 9 18 10 10 14 14 14 23 — — — 0 97 36
            monster-1063 月光獨角獸 0 200 120 12 24 13 13 18 18 18 18 — — — 85 648 128
            """,
            """
            1 26-27 monster-1054
            1 26-27 monster-1055
            1 26-27 monster-1056
            2 27-28 monster-1055
            2 27-28 monster-1056
            2 27-28 monster-1057
            2 27-28 monster-1058
            3 28-29 monster-1058
            3 28-29 monster-1059
            3 28-29 monster-1060
            3 28-29 monster-1063
            4 29-30 monster-1060
            4 29-30 monster-1061
            4 29-30 monster-1062
            4 29-30 monster-1063
            """,
            """
            monster-1057 skill-1019 1 35
            monster-1058 skill-1020 1 35
            monster-1060 skill-1021 1 35
            monster-1061 skill-1022 1 50
            monster-1062 skill-1023 1 35
            monster-1063 skill-1024 1 50
            """,
            "monster-1063",
            """
            item-285:878
            item-1247:150
            item-1254:320
            item-358:140
            item-406:140
            """),
        // 天空之城
        [12] = new(
            "31-35",
            """
            monster-1064 雲端哨鳥 5 43 80 17 9 10 10 14 14 14 14 — 30 — 0 63 35
            monster-1065 城門衛士 1 66 100 17 9 27 10 13 13 13 13 — — — 0 80 35
            monster-1066 浮雲精 2 43 80 10 19 10 10 13 13 13 13 — — — 0 71 35
            monster-1067 巡城武者 3 66 100 19 10 9 9 13 13 13 13 — — — 0 90 35
            monster-1068 鐘樓石像 1 104 80 17 8 22 22 13 13 6 13 — — — 0 109 34
            monster-1069 見習天使 0 64 100 8 17 9 9 13 13 13 13 — — — 0 87 34
            monster-1070 持槍天使 5 64 100 16 8 9 9 13 13 13 13 21 — 26 0 88 34
            monster-1071 聖堂怨靈 6 64 100 8 17 27 4 13 13 13 13 — — — 0 93 34
            monster-1072 殿堂審判者 3 72 80 9 19 10 10 15 15 15 15 — — — 0 106 33
            monster-1073 六翼使者 0 270 130 11 21 12 12 17 17 17 17 — — — 85 732 117
            """,
            """
            1 31-32 monster-1064
            1 31-32 monster-1065
            1 31-32 monster-1066
            2 32-33 monster-1065
            2 32-33 monster-1066
            2 32-33 monster-1067
            2 32-33 monster-1068
            3 33-34 monster-1068
            3 33-34 monster-1069
            3 33-34 monster-1070
            3 33-34 monster-1071
            4 34-35 monster-1070
            4 34-35 monster-1072
            4 34-35 monster-1073
            """,
            """
            monster-1065 skill-1025 1 35
            monster-1067 skill-1006 1 35
            monster-1069 skill-1022 1 50
            monster-1070 skill-1026 1 35
            monster-1071 skill-1007 1 40
            monster-1073 skill-1027 1 35
            """,
            "monster-1073",
            """
            item-3307:900
            item-3308:900
            """),
        // 最果之島
        [15] = new(
            "36-40",
            """
            monster-1074 沙灘毛蟹 2 60 90 16 8 25 3 12 12 12 12 — — — 0 73 32
            monster-1075 淺灘鱷 2 94 90 20 10 9 9 12 12 8 12 — — — 0 104 31
            monster-1076 椰影妖精 4 60 90 8 15 9 9 12 12 12 12 — 26 — 0 77 32
            monster-1077 巡林人馬 1 59 110 15 8 9 9 12 12 12 12 19 — — 0 78 31
            monster-1078 人馬戰士 3 58 90 19 10 8 8 12 12 12 12 — — 23 0 88 31
            monster-1079 火樹 3 94 110 8 15 9 9 12 12 5 12 — — — 0 107 31
            monster-1080 湖泊電鰻 2 58 110 7 15 8 8 12 12 15 12 — — — 0 83 31
            monster-1081 深水元素 2 58 90 7 15 3 24 12 12 12 12 — — — 0 86 31
            monster-1082 山峰長嘴鷹 5 37 90 14 7 8 8 11 11 16 11 — — — 0 68 30
            monster-1083 島龜王 1 326 140 12 6 32 32 11 11 11 11 — — — 85 637 106
            """,
            """
            1 36-37 monster-1074
            1 36-37 monster-1075
            1 36-37 monster-1076
            2 37-38 monster-1076
            2 37-38 monster-1077
            2 37-38 monster-1078
            2 37-38 monster-1079
            3 38-39 monster-1075
            3 38-39 monster-1080
            3 38-39 monster-1081
            3 38-39 monster-1083
            4 39-40 monster-1078
            4 39-40 monster-1082
            4 39-40 monster-1083
            """,
            """
            monster-1077 skill-1028 1 35
            monster-1079 skill-1029 1 35
            monster-1080 skill-1030 1 30
            monster-1083 skill-1025 1 30
            """,
            "monster-1083",
            """
            item-1254:205
            item-1255:250
            item-285:430
            item-333:190
            item-376:500
            item-1923:420
            """),
    };
}
