-- 一次性換算：現有角色的本輪成長
-- 四項＝能力 − 10、HP 上限 − 250、SP 上限 − 60，都不低於 0（250、60 是 2026-12-10 jobs.json 四個初階職業起始值裡最小的）
-- 主能力多的 5、較高的起始 HP／SP 與喝過的藥水會一起算進去；轉生次數維持預設 0
UPDATE characters
SET growth_strength = GREATEST(base_str - 10, 0),
    growth_intelligence = GREATEST(base_smart - 10, 0),
    growth_agility = GREATEST(base_agi - 10, 0),
    growth_spirit = GREATEST(base_spirit - 10, 0),
    growth_max_hp = GREATEST(max_hp - 250, 0),
    growth_max_sp = GREATEST(max_sp - 60, 0);
