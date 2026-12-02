-- 背包每個分類各自記擴充格數（鍵是分類名稱，只存大於 0 的）；舊的 bag_bonus 只給道具與魔石，轉成這兩類
ALTER TABLE characters
    ADD COLUMN bag_expansions JSON NOT NULL DEFAULT (JSON_OBJECT()) AFTER bag_bonus;

UPDATE characters
SET bag_expansions = JSON_OBJECT('Consumable', bag_bonus, 'Stone', bag_bonus)
WHERE bag_bonus > 0;

ALTER TABLE characters
    DROP COLUMN bag_bonus;
