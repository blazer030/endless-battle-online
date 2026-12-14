-- 寵物的能力由物種、等級、親密度現算（PetAbilities），不再存四個能力欄
ALTER TABLE character_pets
    DROP COLUMN attack,
    DROP COLUMN magic,
    DROP COLUMN defense,
    DROP COLUMN spirit;
