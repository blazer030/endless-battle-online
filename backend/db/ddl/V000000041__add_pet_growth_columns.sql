-- 寵物養成（pet-raising）：經驗與四項果實點數（一點 0.1%，上限 100 點）；既有的寵物從 0 開始
ALTER TABLE character_pets
    ADD COLUMN experience INT NOT NULL DEFAULT 0,
    ADD COLUMN fruit_physical_damage SMALLINT NOT NULL DEFAULT 0,
    ADD COLUMN fruit_magic_damage SMALLINT NOT NULL DEFAULT 0,
    ADD COLUMN fruit_health_points SMALLINT NOT NULL DEFAULT 0,
    ADD COLUMN fruit_entry SMALLINT NOT NULL DEFAULT 0;
