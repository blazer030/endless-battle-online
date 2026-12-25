-- 沒有用途的 113 項材料從內容刪除，玩家持有的直接刪掉、不補償；材料不能裝備，character_equipment 不會指向它們
DELETE FROM character_inventory
WHERE item_id IN (
    'item-369', 'item-401', 'item-405', 'item-407', 'item-413', 'item-415', 'item-418', 'item-419',
    'item-420', 'item-422', 'item-423', 'item-424', 'item-426', 'item-427', 'item-428', 'item-429',
    'item-430', 'item-431', 'item-434', 'item-435', 'item-436', 'item-440', 'item-442', 'item-443',
    'item-444', 'item-445', 'item-447', 'item-450', 'item-452', 'item-463', 'item-464', 'item-465',
    'item-466', 'item-467', 'item-468', 'item-469', 'item-470', 'item-471', 'item-472', 'item-473',
    'item-474', 'item-475', 'item-477', 'item-479', 'item-480', 'item-485', 'item-492', 'item-495',
    'item-496', 'item-498', 'item-503', 'item-504', 'item-505', 'item-509', 'item-510', 'item-514',
    'item-518', 'item-519', 'item-520', 'item-521', 'item-522', 'item-529', 'item-530', 'item-531',
    'item-535', 'item-545', 'item-563', 'item-566', 'item-1281', 'item-1283', 'item-1290', 'item-1294',
    'item-1302', 'item-1334', 'item-1836', 'item-1842', 'item-1843', 'item-1844', 'item-1845', 'item-1846',
    'item-1847', 'item-1848', 'item-1849', 'item-1855', 'item-1859', 'item-1860', 'item-2223', 'item-2225',
    'item-2226', 'item-2228', 'item-2231', 'item-2264', 'item-3258', 'item-3259', 'item-3260', 'item-3261',
    'item-3262', 'item-3263', 'item-3264', 'item-3265', 'item-3267', 'item-3293', 'item-3294', 'item-3295',
    'item-3296', 'item-3297', 'item-3298', 'item-3299', 'item-3300', 'item-3301', 'item-3303', 'item-3304',
    'item-3306'
);
