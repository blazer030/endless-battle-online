-- 最後一次玩家請求造成結算的時刻：沒在看的時間最多結算到這一刻之後 24 小時
-- 現有角色以結算點當作最後一次玩家請求
ALTER TABLE characters
    ADD COLUMN last_seen_at DATETIME(6) NULL AFTER last_settled_at;

UPDATE characters SET last_seen_at = last_settled_at;

ALTER TABLE characters
    MODIFY COLUMN last_seen_at DATETIME(6) NOT NULL;
