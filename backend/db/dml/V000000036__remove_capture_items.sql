-- 捕捉器三種與舊的寵物蛋從內容刪除，玩家持有的直接刪掉、不補償；
-- 補給欄指向它們的列要先刪，character_equipment 有外鍵指向 character_inventory
DELETE character_equipment
FROM character_equipment
JOIN character_inventory ON character_inventory.id = character_equipment.inventory_id
WHERE character_equipment.slot = 'Supply'
  AND character_inventory.item_id IN ('item-258', 'item-1837', 'item-2236', 'pet-egg');

DELETE FROM character_inventory
WHERE item_id IN ('item-258', 'item-1837', 'item-2236', 'pet-egg');
