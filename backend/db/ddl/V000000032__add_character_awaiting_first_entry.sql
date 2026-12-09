-- 還沒送過冒險請求（offline 或 advance）的角色；第一次送時把那一刻當結算點並改回 FALSE
-- 現有角色一律當成已經開始；建角時寫 TRUE（預設 FALSE：EF 寫入與資料庫預設相同的值時會略過）
ALTER TABLE characters
    ADD COLUMN awaiting_first_entry BOOLEAN NOT NULL DEFAULT FALSE;
