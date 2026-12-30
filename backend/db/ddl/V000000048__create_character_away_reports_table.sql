-- 結算了、還沒交付給玩家的離開期間報告，每個角色最多一份；交付後刪掉那一列
CREATE TABLE character_away_reports (
    character_id BIGINT      NOT NULL,
    started_at   DATETIME(6) NOT NULL,          -- 第一段結算前的結算點，離開秒數從這裡算
    level_before INT         NOT NULL,          -- 第一段結算前的等級
    gains        JSON        NOT NULL,          -- 累計的收穫：摘要、道具、任務、升級、傭兵戰報
    PRIMARY KEY (character_id),
    CONSTRAINT fk_character_away_reports_character FOREIGN KEY (character_id) REFERENCES characters (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
