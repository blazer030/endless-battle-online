## 1. 站位

- [ ] 1.1 規格 `adventure-screen`「Large and hovering monsters keep clear of the edge and the name plate」：`src/game` 的怪物站位一律 304，格中心＝站位＋動作位移，不再因右伸左移；撲擊、受擊、跳開時影子留在站位；膠著一律退 12。照規格三張表改寫既有測試（先紅後綠），移除用不到的右緣限制。
- [ ] 1.2 [after: 1.1] 確認超出舞台右緣的圖被冒險頁裁掉、沒有畫到舞台外（`StageFrame` 外的背景上看不到怪物）；樣式不寫測試，做法回報主 session。

## 2. 撲擊接觸點

- [ ] 2.1 [after: 1.1] 規格 `adventure-screen`「Monster poses」：接觸點＝170 與 84＋0.5×撲擊格左伸取大者，位移＝接觸點−站位；照規格表的五列寫測試。界線 84 放成具名常數。

## 3. 驗收

- [ ] 3.1 [after: 1.2, 2.1] `./scripts/check.sh` exit code 0，回報主 session。
- [ ] 3.2 [after: 3.1] 主 session 實機確認：星晶獸王撲擊不再蓋住主角、冰甲巨熊或吞河巨鯰站得比以前遠且右邊被裁在舞台內、膠著時會後退。
