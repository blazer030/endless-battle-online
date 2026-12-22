CREATE TABLE character_area_stars (
    character_id        BIGINT      NOT NULL,
    area_id             VARCHAR(32) NOT NULL,          -- world.json 大區的 id
    unlocked_stars      INT         NOT NULL,          -- 已解放到幾星；沒有列就是 1
    selected_stars      INT         NOT NULL,          -- 目前選幾星；沒有列就是 1
    liberation_progress JSON        NOT NULL,          -- 下一顆星的解放任務各擊殺目標的進度，依目標順序，比目標少的當 0
    PRIMARY KEY (character_id, area_id),
    CONSTRAINT fk_character_area_stars_character FOREIGN KEY (character_id) REFERENCES characters (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
