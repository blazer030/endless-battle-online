-- 寵物改由物種、等級、親密度現算能力：舊模型的寵物（存了倍率擲出的能力）全部刪掉，不換算（規格 pets「Pets from before the ability model are removed」）
DELETE FROM character_pets;
