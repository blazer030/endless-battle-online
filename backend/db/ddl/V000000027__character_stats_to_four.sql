-- 角色的基礎 HP、SP 上限（不含裝備）：建角取職業起始值，升級時照職業的範圍成長
ALTER TABLE characters
    ADD COLUMN max_hp INT NOT NULL DEFAULT 0,
    ADD COLUMN max_sp INT NOT NULL DEFAULT 0;
