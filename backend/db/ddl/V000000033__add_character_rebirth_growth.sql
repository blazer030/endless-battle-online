-- 本輪成長：這一輪靠升級得到的四項能力與基礎 HP、SP 上限，轉生時歸零
-- 轉生次數：每次轉生 +1
ALTER TABLE characters
    ADD COLUMN growth_strength INT NOT NULL DEFAULT 0,
    ADD COLUMN growth_intelligence INT NOT NULL DEFAULT 0,
    ADD COLUMN growth_agility INT NOT NULL DEFAULT 0,
    ADD COLUMN growth_spirit INT NOT NULL DEFAULT 0,
    ADD COLUMN growth_max_hp INT NOT NULL DEFAULT 0,
    ADD COLUMN growth_max_sp INT NOT NULL DEFAULT 0,
    ADD COLUMN rebirth_count INT NOT NULL DEFAULT 0;
