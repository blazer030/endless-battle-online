-- 一次性轉換：132 種舊的分級魔石換成 9 種 × 5 級的新魔石（同一項能力、加成不低於原本的最低一級，超過 LV5 的換成 LV5），
-- 13 種沒有來源的特殊魔石收回。對照表照當時的 items.json 算出，只用於這次轉換；之後調整魔石不回頭改這支 migration

-- 背包裡的特殊魔石刪掉
DELETE FROM character_inventory
WHERE item_id IN (
    'item-2265', 'item-2266', 'item-2267', 'item-2268', 'item-2269', 'item-2270', 'item-2271', 'item-3366',
    'item-3367', 'item-3368', 'item-3369', 'item-3370', 'item-3371'
);

-- 孔位裡的特殊魔石清掉；一件裝備最多 4 個孔，從後面往前清，前面的位置才不會跟著移動
UPDATE character_inventory
SET sockets = JSON_REMOVE(sockets, '$[3]')
WHERE sockets ->> '$[3].stoneId' IN (
    'item-2265', 'item-2266', 'item-2267', 'item-2268', 'item-2269', 'item-2270', 'item-2271', 'item-3366',
    'item-3367', 'item-3368', 'item-3369', 'item-3370', 'item-3371'
);

UPDATE character_inventory
SET sockets = JSON_REMOVE(sockets, '$[2]')
WHERE sockets ->> '$[2].stoneId' IN (
    'item-2265', 'item-2266', 'item-2267', 'item-2268', 'item-2269', 'item-2270', 'item-2271', 'item-3366',
    'item-3367', 'item-3368', 'item-3369', 'item-3370', 'item-3371'
);

UPDATE character_inventory
SET sockets = JSON_REMOVE(sockets, '$[1]')
WHERE sockets ->> '$[1].stoneId' IN (
    'item-2265', 'item-2266', 'item-2267', 'item-2268', 'item-2269', 'item-2270', 'item-2271', 'item-3366',
    'item-3367', 'item-3368', 'item-3369', 'item-3370', 'item-3371'
);

UPDATE character_inventory
SET sockets = JSON_REMOVE(sockets, '$[0]')
WHERE sockets ->> '$[0].stoneId' IN (
    'item-2265', 'item-2266', 'item-2267', 'item-2268', 'item-2269', 'item-2270', 'item-2271', 'item-3366',
    'item-3367', 'item-3368', 'item-3369', 'item-3370', 'item-3371'
);

-- 一顆都不剩時存 NULL，跟程式寫入的一樣
UPDATE character_inventory
SET sockets = NULL
WHERE JSON_LENGTH(sockets) = 0;

-- 孔位裡的舊魔石換成新的，孔的位置不變；rolled 不動，固定魔石的加成照內容算、不讀這一份
WITH stone_map (old_id, new_id) AS (
    VALUES
        ROW('item-568', 'item-3416'), ROW('item-569', 'item-3416'), ROW('item-570', 'item-3417'), ROW('item-572', 'item-3417'),
        ROW('item-573', 'item-3421'), ROW('item-574', 'item-3421'), ROW('item-575', 'item-3422'), ROW('item-576', 'item-3422'),
        ROW('item-577', 'item-3406'), ROW('item-578', 'item-3406'), ROW('item-579', 'item-3407'), ROW('item-580', 'item-3407'),
        ROW('item-581', 'item-3396'), ROW('item-582', 'item-3396'), ROW('item-583', 'item-3396'), ROW('item-584', 'item-3397'),
        ROW('item-585', 'item-3401'), ROW('item-586', 'item-3401'), ROW('item-587', 'item-3401'), ROW('item-588', 'item-3402'),
        ROW('item-589', 'item-3436'), ROW('item-590', 'item-3436'), ROW('item-591', 'item-3436'), ROW('item-592', 'item-3437'),
        ROW('item-593', 'item-3411'), ROW('item-594', 'item-3411'), ROW('item-595', 'item-3411'), ROW('item-596', 'item-3412'),
        ROW('item-597', 'item-3431'), ROW('item-598', 'item-3431'), ROW('item-599', 'item-3431'), ROW('item-600', 'item-3432'),
        ROW('item-601', 'item-3426'), ROW('item-602', 'item-3426'), ROW('item-603', 'item-3426'), ROW('item-604', 'item-3427'),
        ROW('item-605', 'item-3426'), ROW('item-606', 'item-3426'), ROW('item-607', 'item-3427'), ROW('item-608', 'item-3427'),
        ROW('item-609', 'item-3431'), ROW('item-610', 'item-3431'), ROW('item-611', 'item-3432'), ROW('item-612', 'item-3432'),
        ROW('item-613', 'item-3396'), ROW('item-614', 'item-3397'), ROW('item-615', 'item-3398'), ROW('item-616', 'item-3399'),
        ROW('item-617', 'item-3401'), ROW('item-618', 'item-3402'), ROW('item-619', 'item-3403'), ROW('item-620', 'item-3404'),
        ROW('item-621', 'item-3407'), ROW('item-622', 'item-3408'), ROW('item-623', 'item-3409'), ROW('item-624', 'item-3409'),
        ROW('item-625', 'item-3437'), ROW('item-626', 'item-3437'), ROW('item-627', 'item-3438'), ROW('item-628', 'item-3439'),
        ROW('item-629', 'item-3411'), ROW('item-630', 'item-3412'), ROW('item-631', 'item-3413'), ROW('item-632', 'item-3414'),
        ROW('item-633', 'item-3431'), ROW('item-634', 'item-3432'), ROW('item-635', 'item-3433'), ROW('item-636', 'item-3433'),
        ROW('item-637', 'item-3426'), ROW('item-638', 'item-3427'), ROW('item-639', 'item-3428'), ROW('item-640', 'item-3428'),
        ROW('item-641', 'item-3417'), ROW('item-642', 'item-3418'), ROW('item-643', 'item-3418'), ROW('item-644', 'item-3419'),
        ROW('item-645', 'item-3422'), ROW('item-646', 'item-3423'), ROW('item-647', 'item-3423'), ROW('item-648', 'item-3424'),
        ROW('item-649', 'item-3427'), ROW('item-650', 'item-3428'), ROW('item-651', 'item-3428'), ROW('item-652', 'item-3429'),
        ROW('item-653', 'item-3432'), ROW('item-654', 'item-3433'), ROW('item-655', 'item-3433'), ROW('item-656', 'item-3434'),
        ROW('item-1195', 'item-3398'), ROW('item-1196', 'item-3399'), ROW('item-1197', 'item-3400'), ROW('item-1198', 'item-3400'),
        ROW('item-1207', 'item-3403'), ROW('item-1208', 'item-3404'), ROW('item-1209', 'item-3405'), ROW('item-1210', 'item-3405'),
        ROW('item-1211', 'item-3408'), ROW('item-1212', 'item-3410'), ROW('item-1213', 'item-3410'), ROW('item-1214', 'item-3410'),
        ROW('item-1215', 'item-3438'), ROW('item-1216', 'item-3439'), ROW('item-1217', 'item-3440'), ROW('item-1218', 'item-3440'),
        ROW('item-1219', 'item-3413'), ROW('item-1220', 'item-3414'), ROW('item-1221', 'item-3415'), ROW('item-1222', 'item-3415'),
        ROW('item-1223', 'item-3432'), ROW('item-1224', 'item-3433'), ROW('item-1225', 'item-3434'), ROW('item-1226', 'item-3435'),
        ROW('item-1227', 'item-3427'), ROW('item-1228', 'item-3428'), ROW('item-1229', 'item-3429'), ROW('item-1230', 'item-3430'),
        ROW('item-1231', 'item-3418'), ROW('item-1232', 'item-3419'), ROW('item-1233', 'item-3420'), ROW('item-1234', 'item-3420'),
        ROW('item-1235', 'item-3423'), ROW('item-1236', 'item-3424'), ROW('item-1237', 'item-3425'), ROW('item-1238', 'item-3425'),
        ROW('item-1239', 'item-3428'), ROW('item-1240', 'item-3429'), ROW('item-1241', 'item-3430'), ROW('item-1242', 'item-3430'),
        ROW('item-1243', 'item-3433'), ROW('item-1244', 'item-3434'), ROW('item-1245', 'item-3435'), ROW('item-1246', 'item-3435')
)
UPDATE character_inventory
LEFT JOIN stone_map AS stone_1 ON stone_1.old_id = character_inventory.sockets ->> '$[0].stoneId'
LEFT JOIN stone_map AS stone_2 ON stone_2.old_id = character_inventory.sockets ->> '$[1].stoneId'
LEFT JOIN stone_map AS stone_3 ON stone_3.old_id = character_inventory.sockets ->> '$[2].stoneId'
LEFT JOIN stone_map AS stone_4 ON stone_4.old_id = character_inventory.sockets ->> '$[3].stoneId'
SET character_inventory.sockets = JSON_REPLACE(
    character_inventory.sockets,
    '$[0].stoneId', COALESCE(stone_1.new_id, character_inventory.sockets ->> '$[0].stoneId'),
    '$[1].stoneId', COALESCE(stone_2.new_id, character_inventory.sockets ->> '$[1].stoneId'),
    '$[2].stoneId', COALESCE(stone_3.new_id, character_inventory.sockets ->> '$[2].stoneId'),
    '$[3].stoneId', COALESCE(stone_4.new_id, character_inventory.sockets ->> '$[3].stoneId'))
WHERE character_inventory.sockets IS NOT NULL;

-- 背包裡的舊魔石換成新的，數量不變
WITH stone_map (old_id, new_id) AS (
    VALUES
        ROW('item-568', 'item-3416'), ROW('item-569', 'item-3416'), ROW('item-570', 'item-3417'), ROW('item-572', 'item-3417'),
        ROW('item-573', 'item-3421'), ROW('item-574', 'item-3421'), ROW('item-575', 'item-3422'), ROW('item-576', 'item-3422'),
        ROW('item-577', 'item-3406'), ROW('item-578', 'item-3406'), ROW('item-579', 'item-3407'), ROW('item-580', 'item-3407'),
        ROW('item-581', 'item-3396'), ROW('item-582', 'item-3396'), ROW('item-583', 'item-3396'), ROW('item-584', 'item-3397'),
        ROW('item-585', 'item-3401'), ROW('item-586', 'item-3401'), ROW('item-587', 'item-3401'), ROW('item-588', 'item-3402'),
        ROW('item-589', 'item-3436'), ROW('item-590', 'item-3436'), ROW('item-591', 'item-3436'), ROW('item-592', 'item-3437'),
        ROW('item-593', 'item-3411'), ROW('item-594', 'item-3411'), ROW('item-595', 'item-3411'), ROW('item-596', 'item-3412'),
        ROW('item-597', 'item-3431'), ROW('item-598', 'item-3431'), ROW('item-599', 'item-3431'), ROW('item-600', 'item-3432'),
        ROW('item-601', 'item-3426'), ROW('item-602', 'item-3426'), ROW('item-603', 'item-3426'), ROW('item-604', 'item-3427'),
        ROW('item-605', 'item-3426'), ROW('item-606', 'item-3426'), ROW('item-607', 'item-3427'), ROW('item-608', 'item-3427'),
        ROW('item-609', 'item-3431'), ROW('item-610', 'item-3431'), ROW('item-611', 'item-3432'), ROW('item-612', 'item-3432'),
        ROW('item-613', 'item-3396'), ROW('item-614', 'item-3397'), ROW('item-615', 'item-3398'), ROW('item-616', 'item-3399'),
        ROW('item-617', 'item-3401'), ROW('item-618', 'item-3402'), ROW('item-619', 'item-3403'), ROW('item-620', 'item-3404'),
        ROW('item-621', 'item-3407'), ROW('item-622', 'item-3408'), ROW('item-623', 'item-3409'), ROW('item-624', 'item-3409'),
        ROW('item-625', 'item-3437'), ROW('item-626', 'item-3437'), ROW('item-627', 'item-3438'), ROW('item-628', 'item-3439'),
        ROW('item-629', 'item-3411'), ROW('item-630', 'item-3412'), ROW('item-631', 'item-3413'), ROW('item-632', 'item-3414'),
        ROW('item-633', 'item-3431'), ROW('item-634', 'item-3432'), ROW('item-635', 'item-3433'), ROW('item-636', 'item-3433'),
        ROW('item-637', 'item-3426'), ROW('item-638', 'item-3427'), ROW('item-639', 'item-3428'), ROW('item-640', 'item-3428'),
        ROW('item-641', 'item-3417'), ROW('item-642', 'item-3418'), ROW('item-643', 'item-3418'), ROW('item-644', 'item-3419'),
        ROW('item-645', 'item-3422'), ROW('item-646', 'item-3423'), ROW('item-647', 'item-3423'), ROW('item-648', 'item-3424'),
        ROW('item-649', 'item-3427'), ROW('item-650', 'item-3428'), ROW('item-651', 'item-3428'), ROW('item-652', 'item-3429'),
        ROW('item-653', 'item-3432'), ROW('item-654', 'item-3433'), ROW('item-655', 'item-3433'), ROW('item-656', 'item-3434'),
        ROW('item-1195', 'item-3398'), ROW('item-1196', 'item-3399'), ROW('item-1197', 'item-3400'), ROW('item-1198', 'item-3400'),
        ROW('item-1207', 'item-3403'), ROW('item-1208', 'item-3404'), ROW('item-1209', 'item-3405'), ROW('item-1210', 'item-3405'),
        ROW('item-1211', 'item-3408'), ROW('item-1212', 'item-3410'), ROW('item-1213', 'item-3410'), ROW('item-1214', 'item-3410'),
        ROW('item-1215', 'item-3438'), ROW('item-1216', 'item-3439'), ROW('item-1217', 'item-3440'), ROW('item-1218', 'item-3440'),
        ROW('item-1219', 'item-3413'), ROW('item-1220', 'item-3414'), ROW('item-1221', 'item-3415'), ROW('item-1222', 'item-3415'),
        ROW('item-1223', 'item-3432'), ROW('item-1224', 'item-3433'), ROW('item-1225', 'item-3434'), ROW('item-1226', 'item-3435'),
        ROW('item-1227', 'item-3427'), ROW('item-1228', 'item-3428'), ROW('item-1229', 'item-3429'), ROW('item-1230', 'item-3430'),
        ROW('item-1231', 'item-3418'), ROW('item-1232', 'item-3419'), ROW('item-1233', 'item-3420'), ROW('item-1234', 'item-3420'),
        ROW('item-1235', 'item-3423'), ROW('item-1236', 'item-3424'), ROW('item-1237', 'item-3425'), ROW('item-1238', 'item-3425'),
        ROW('item-1239', 'item-3428'), ROW('item-1240', 'item-3429'), ROW('item-1241', 'item-3430'), ROW('item-1242', 'item-3430'),
        ROW('item-1243', 'item-3433'), ROW('item-1244', 'item-3434'), ROW('item-1245', 'item-3435'), ROW('item-1246', 'item-3435')
)
UPDATE character_inventory
JOIN stone_map ON stone_map.old_id = character_inventory.item_id
SET character_inventory.item_id = stone_map.new_id;

-- 換完後同一種魔石有好幾格的併起來：先放的格子先疊滿 99，剩下的都留在最後一格，總數不變
UPDATE character_inventory
JOIN (
    SELECT id,
           SUM(quantity) OVER (PARTITION BY character_id, item_id) AS total,
           ROW_NUMBER() OVER (PARTITION BY character_id, item_id ORDER BY id) AS position,
           COUNT(*) OVER (PARTITION BY character_id, item_id) AS stacks
    FROM character_inventory
    WHERE item_id IN (
        'item-3396', 'item-3397', 'item-3398', 'item-3399', 'item-3400', 'item-3401', 'item-3402', 'item-3403',
        'item-3404', 'item-3405', 'item-3406', 'item-3407', 'item-3408', 'item-3409', 'item-3410', 'item-3411',
        'item-3412', 'item-3413', 'item-3414', 'item-3415', 'item-3416', 'item-3417', 'item-3418', 'item-3419',
        'item-3420', 'item-3421', 'item-3422', 'item-3423', 'item-3424', 'item-3425', 'item-3426', 'item-3427',
        'item-3428', 'item-3429', 'item-3430', 'item-3431', 'item-3432', 'item-3433', 'item-3434', 'item-3435',
        'item-3436', 'item-3437', 'item-3438', 'item-3439', 'item-3440'
    )
) AS stacked ON stacked.id = character_inventory.id
SET character_inventory.quantity = GREATEST(0, IF(
    stacked.position = stacked.stacks,
    stacked.total - 99 * (stacked.position - 1),
    LEAST(99, stacked.total - 99 * (stacked.position - 1))))
WHERE stacked.stacks > 1;

DELETE FROM character_inventory
WHERE quantity = 0
  AND item_id IN (
    'item-3396', 'item-3397', 'item-3398', 'item-3399', 'item-3400', 'item-3401', 'item-3402', 'item-3403',
    'item-3404', 'item-3405', 'item-3406', 'item-3407', 'item-3408', 'item-3409', 'item-3410', 'item-3411',
    'item-3412', 'item-3413', 'item-3414', 'item-3415', 'item-3416', 'item-3417', 'item-3418', 'item-3419',
    'item-3420', 'item-3421', 'item-3422', 'item-3423', 'item-3424', 'item-3425', 'item-3426', 'item-3427',
    'item-3428', 'item-3429', 'item-3430', 'item-3431', 'item-3432', 'item-3433', 'item-3434', 'item-3435',
    'item-3436', 'item-3437', 'item-3438', 'item-3439', 'item-3440'
);
