-- 舊的 5 種背包（2～6 格）從內容刪除，玩家持有的換成同數量的背包擴充券；每列最多 99，不超過堆疊上限
UPDATE character_inventory
SET item_id = 'bag-expansion-ticket'
WHERE item_id IN ('item-455', 'item-456', 'item-533', 'item-542', 'item-1332');

UPDATE character_depot
SET item_id = 'bag-expansion-ticket'
WHERE item_id IN ('item-455', 'item-456', 'item-533', 'item-542', 'item-1332');
