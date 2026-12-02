-- 倉庫拿掉（當初為 PvP 防掉物品而保留，現在不做 PvP）；倉庫裡的道具直接作廢
-- 倉庫櫃 7 種從內容刪除，連同背包裡的持有紀錄一起刪
DELETE FROM character_inventory
WHERE item_id IN ('item-1838', 'item-1839', 'item-1840', 'item-1841', 'item-1850', 'item-1851', 'item-1852');

-- 使用者 2026-12-02 同意這次使用 DROP TABLE（bag-expansion-rules）
DROP TABLE character_depot;

ALTER TABLE characters
    DROP COLUMN depot_bonus;
