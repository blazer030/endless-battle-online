-- 舊的施毒（skill-434）從內容移除：先清技能欄、再清習得紀錄；升級花掉的錢不退（規格 tier-two-hexer-skills「A character who learned the old 施毒 loses it」）
DELETE FROM character_skill_slots WHERE skill_id = 'skill-434';
DELETE FROM character_skills WHERE skill_id = 'skill-434';
