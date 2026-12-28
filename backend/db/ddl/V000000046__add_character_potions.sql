-- 補給欄拿掉：HP 藥水與 SP 藥水改成角色設定，從背包直接喝。
-- 補給欄的藥水全數退回背包，並設成對應的那一種藥水。supply_quantity 留著不用
ALTER TABLE characters
    ADD COLUMN health_potion_item_id VARCHAR(32) NULL AFTER potion_sp_percent,  -- 選好的 HP 藥水，NULL 是沒選
    ADD COLUMN mana_potion_item_id   VARCHAR(32) NULL AFTER health_potion_item_id,
    ALTER COLUMN potion_sp_percent SET DEFAULT 20;

-- 哪些道具回 HP、哪些回 SP 照當時的 items.json，只用於這次轉換；沒有兩種都回的。
-- 用藥門檻不再有 -1（略過），改成 0；SP 門檻只有帶 SP 藥水的照搬，其他人改成新的預設 20
UPDATE characters
LEFT JOIN character_equipment ON character_equipment.character_id = characters.id AND character_equipment.slot = 'Supply'
LEFT JOIN character_inventory ON character_inventory.id = character_equipment.inventory_id
SET characters.health_potion_item_id = IF(
        character_inventory.item_id IN (
            'item-223', 'item-224', 'item-225', 'item-226', 'item-227', 'item-228', 'item-249', 'item-259',
            'item-260', 'item-437', 'item-438', 'item-439', 'item-532', 'item-1353', 'item-2234', 'item-2235'),
        character_inventory.item_id, NULL),
    characters.mana_potion_item_id = IF(character_inventory.item_id IN ('item-2237', 'item-2238'), character_inventory.item_id, NULL),
    characters.potion_hp_percent = GREATEST(0, characters.potion_hp_percent),
    characters.potion_sp_percent = IF(character_inventory.item_id IN ('item-2237', 'item-2238'), GREATEST(0, characters.potion_sp_percent), 20);

-- 退回背包：跟背包收道具的規則一樣，先照編號疊到同種道具上、每格最多 99，剩下的留在原本那一列；總數不變，不看分類容量
WITH returned AS (
    SELECT character_inventory.id,
           character_inventory.character_id,
           character_inventory.item_id,
           COALESCE(character_equipment.supply_quantity, character_inventory.quantity) AS quantity
    FROM character_equipment
    JOIN character_inventory ON character_inventory.id = character_equipment.inventory_id
    WHERE character_equipment.slot = 'Supply'
),
stacks AS (
    SELECT character_inventory.id,
           character_inventory.character_id,
           character_inventory.quantity,
           returned.quantity AS returned_quantity,
           GREATEST(0, 99 - character_inventory.quantity) AS room,
           SUM(GREATEST(0, 99 - character_inventory.quantity)) OVER (PARTITION BY character_inventory.character_id ORDER BY character_inventory.id) AS room_so_far
    FROM character_inventory
    JOIN returned ON returned.character_id = character_inventory.character_id
        AND returned.item_id = character_inventory.item_id
        AND returned.id <> character_inventory.id
)
UPDATE character_inventory
JOIN (
    SELECT id, quantity + LEAST(room, GREATEST(0, returned_quantity - (room_so_far - room))) AS quantity
    FROM stacks
    UNION ALL
    SELECT returned.id, GREATEST(0, returned.quantity - COALESCE(total.room, 0)) AS quantity
    FROM returned
    LEFT JOIN (SELECT character_id, SUM(room) AS room FROM stacks GROUP BY character_id) AS total ON total.character_id = returned.character_id
) AS settled ON settled.id = character_inventory.id
SET character_inventory.quantity = settled.quantity;

-- 先刪補給欄那一列（外鍵指向背包），再刪掉整疊併走的
DELETE FROM character_equipment
WHERE slot = 'Supply';

DELETE FROM character_inventory
WHERE quantity = 0;
