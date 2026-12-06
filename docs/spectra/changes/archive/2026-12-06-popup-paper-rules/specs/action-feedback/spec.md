## ADDED Requirements

### Requirement: Popup papers

On the new-design screens every popup and system note SHALL be drawn on one of two straight-edged papers, chosen by what the popup tells the player:

| Paper | Used for |
| ----- | -------- |
| Certificate paper (single line frame with gold corner flourishes) | Popups that report a success or a gain: 升級成功 and 習得成功, 轉職成功, the 離開期間 summary, and the forge results that succeeded (精鍊成功, 鑲嵌完成, 魔石回收了, 鑽孔成功, 合成結果 with at least one success, 合成完成, 異類合成). |
| Formal paper (double line frame, no flourishes) | Every other popup: action failures, the shared load failure popup, confirmations such as 登出, the forge results that failed (精鍊失敗, 魔石碎了, 鑽孔失敗, 合成失敗 with no success), the title screen's load failure note, and the character creation answer box. |

A popup that reports a failure SHALL NOT use the certificate paper. A new popup SHALL use the certificate paper only when it reports a success or a gain, and the formal paper otherwise. The formal paper SHALL be the default of the shared popup.

Papers that belong to the game world SHALL keep the torn-edge parchment and are not popups under this rule: the mission slips, notes and piles of the mission board (including a completed mission's slip), the honour hall's exchange slip, the inn's room detail, the pet detail, and the mercenary roster note and contract.

Both popup papers SHALL be opaque, straight-edged and drawn as a nine-slice frame over a sheet colour that fills the whole box, so that no seam shows between the slices at any stage scale, including a stage scaled up to 1.1 times. The corner flourishes of the certificate paper SHALL NOT be covered by the popup's title, seal or buttons.

#### Scenario: A successful forge result

- **WHEN** a gem is socketed and the 鑲嵌完成 popup is shown
- **THEN** the popup is on the certificate paper

#### Scenario: A failed forge result

- **WHEN** a refine fails and the 精鍊失敗 popup is shown
- **THEN** the popup is on the formal paper

#### Scenario: Synthesis with mixed results

- **WHEN** a synthesis of 12 attempts ends with 9 successes and 3 failures
- **THEN** the 合成結果 popup is on the certificate paper

#### Scenario: Synthesis with no success

- **WHEN** every attempt of a synthesis fails
- **THEN** the 合成失敗 popup is on the formal paper

#### Scenario: A failure never gets the flourishes

- **WHEN** an action fails or a load fails on any new-design screen
- **THEN** the popup is on the formal paper

#### Scenario: A completed mission keeps its slip

- **WHEN** a mission is completed on the mission board
- **THEN** its slip stays on the torn-edge parchment with the 完 seal
