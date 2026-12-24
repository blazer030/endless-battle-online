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
}
