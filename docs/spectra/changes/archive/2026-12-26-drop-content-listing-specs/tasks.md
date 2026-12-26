這個變更只動規格與測試註解，沒有行為變動，不寫新測試。

## 1. 搬走的規則仍有測試

- [x] 1.1 規格差異 monster-skills「Skill parts act for a monster caster」的 12 個情境、pets「Pets of a species that is no longer in the content stay listed」的 1 個情境，逐一找出現有對應的測試（都應該是用假資料的測試，不在 `backend/EndlessBattle.Tests/Content`）；把測試註解裡的規格名稱改成新的條文名稱。找不到對應測試的情境列出來回報主 session，不自行補寫

## 2. 註解不再指向被移除的規格

- [x] 2.1 `backend/EndlessBattle.Tests`（`Content` 資料夾以外）與 `frontend/src` 的測試裡，註解提到這 18 份規格名稱的地方：測的是規則就改指規則規格（skill-effects、skill-strikes、monster-skills、job-change、content-assets 等）的條文，只是說明來歷的就拿掉規格名稱。完成後在這兩個範圍 grep 這 18 個名稱沒有結果（`Content` 資料夾除外）；只改註解，不改斷言 [after: 1.1]

## 3. 收尾

- [x] 3.1 `./scripts/check.sh` exit code 0 [after: 2.1]
