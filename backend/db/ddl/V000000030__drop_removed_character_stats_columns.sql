-- 能力值收成四項：拿掉生命、體質、信仰的裸點
ALTER TABLE characters
    DROP COLUMN base_life,
    DROP COLUMN base_vit,
    DROP COLUMN base_be;
