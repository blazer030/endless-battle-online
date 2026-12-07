## MODIFIED Requirements

### Requirement: Result popup

Every forge action that returns SHALL open a result popup in the shared popup frame. Its title SHALL be ink for a success and red for a failure, and the item picture SHALL carry a stamp: "成" for a success, a grey "碎" when a refine stone, a magic stone or a hole driller broke, and a grey "敗" when every synthesis attempt failed. The content SHALL be:

| Action | Title | Content |
| --- | --- | --- |
| Refine success | 精鍊成功 | item, "+N → +N+1"; 擲出 (the stats rolled this time, green), 加成合計, 用掉 (the refine stone) |
| Refine failure | 精鍊失敗 | item, "+N" and "維持"; 碎了 (the refine stone), or 碎了 安全精鍊石 and 還在 (the refine stone) when the safe stone was used |
| Socket | 鑲嵌完成 | item, the row of holes with the new stone glowing; 鑲上 (stone), 效果 (green) |
| Remove, recovered | 魔石回收了 | stone; 回收 "回到背包", 用掉 分離魔石LV1 |
| Remove, lost | 魔石碎了 | stone; 碎了 (stone), 用掉 分離魔石LV1 |
| Drill success | 鑽孔成功 | item, "孔 N → 孔 N+1"; 用掉 劣質打孔石 |
| Drill failure | 鑽孔失敗 | item, "孔 N" and "維持"; 碎了 劣質打孔石 |
| Synthesis | 合成結果, or 合成失敗 when every attempt failed | result; one dot per attempt (green for a success, at most 20 drawn), "成功 S　失敗 F", the results gained "×count", 用掉 each material × total, 花費 (money) |
| Same-kind merge | 合成完成 | the stone gained "×pairs"; 用掉 (source stone × 2×pairs), 效果 (green) |
| Cross merge | 異類合成 | each stone gained "×count" as reported by the API; 用掉 both source stones × pairs |

The rolled stats of a refine SHALL be the difference between the item's refine bonus before and after the action.

#### Scenario: Refine success shows the rolled stats

- **WHEN** a +1 sword with refine bonus attack +3 is refined and its bonus becomes attack +3 and spirit +7
- **THEN** the popup shows "精鍊成功", "+1 → +2", 擲出 "精神 +7", 加成合計 "物理攻擊 +3、精神 +7" and the stamp "成"

#### Scenario: Synthesis with no success

- **WHEN** a synthesis of 3 attempts returns 0 successes
- **THEN** the popup title is "合成失敗" in red with three grey dots, "成功 0　失敗 3", 花費 "0" and the stamp "敗"
