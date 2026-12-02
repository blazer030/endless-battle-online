-- 銀行拿掉（當初為 PvP 防掉錢而保留，現在不做 PvP）；既有存款直接作廢
ALTER TABLE characters
    DROP COLUMN bank;
