-- 目前等待的原因（結算的最後一個間隔或住宿），連同畫出住宿牌需要的資料；只由結算寫入
-- 種類 interval／rest；住宿才有費用、付不起扣經驗、是否因倒下；舊資料為空，當成沒有
ALTER TABLE characters
    ADD COLUMN adventure_wait_kind               VARCHAR(16) NULL,
    ADD COLUMN adventure_wait_seconds            DOUBLE      NULL,
    ADD COLUMN adventure_wait_rest_cost          BIGINT      NULL,
    ADD COLUMN adventure_wait_experience_penalty BOOLEAN     NULL,
    ADD COLUMN adventure_wait_defeated           BOOLEAN     NULL;
