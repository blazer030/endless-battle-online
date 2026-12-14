-- 寵物的能力改由物種、等級、親密度現算：等級在拿到時決定、之後不變
-- intimacy_wins：帶著打贏的冒險戰鬥場數，滿 50 場親密度加 1、歸零
ALTER TABLE character_pets
    ADD COLUMN level INT NOT NULL DEFAULT 1,
    ADD COLUMN intimacy_wins INT NOT NULL DEFAULT 0;
