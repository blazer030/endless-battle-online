-- 一次性轉換：現有角色的基礎 HP、SP 上限
-- ＝所屬初階職業的起始值＋目前職業每級成長的中間值 ×（等級 − 1），無條件捨去
-- 下面的常數照 2026-12-07 的 jobs.json 抄寫，只用於這次轉換；之後調整職業數字不回頭改這支 migration
UPDATE characters
JOIN (
    SELECT 'job-6' AS job_id, 350 AS start_hp, 60 AS start_sp, 50.0 AS hp_midpoint, 3.0 AS sp_midpoint
    UNION ALL SELECT 'job-7', 250, 120, 32.5, 10.0
    UNION ALL SELECT 'job-8', 300, 70, 37.5, 4.5
    UNION ALL SELECT 'job-9', 300, 100, 37.5, 8.0
    UNION ALL SELECT 'job-10', 350, 60, 57.5, 3.0
    UNION ALL SELECT 'job-11', 350, 60, 75.0, 5.0
    UNION ALL SELECT 'job-12', 250, 120, 35.0, 15.0
    UNION ALL SELECT 'job-13', 250, 120, 45.0, 12.0
    UNION ALL SELECT 'job-14', 300, 70, 45.0, 6.0
    UNION ALL SELECT 'job-15', 300, 70, 55.0, 4.5
    UNION ALL SELECT 'job-16', 300, 100, 40.0, 10.0
    UNION ALL SELECT 'job-17', 300, 100, 50.0, 8.0
) AS job_maximums ON job_maximums.job_id = characters.job_id
SET characters.max_hp = FLOOR(job_maximums.start_hp + job_maximums.hp_midpoint * (characters.level - 1)),
    characters.max_sp = FLOOR(job_maximums.start_sp + job_maximums.sp_midpoint * (characters.level - 1));
