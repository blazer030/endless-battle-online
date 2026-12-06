## Why

2026-12-05～06 使用者陸續決定了「哪種彈窗用哪種紙」（成功類用證書紙、其他用正式紙、世界裡的單據維持撕邊羊皮紙），程式與設計稿都已照做，但規則只在設計稿與對話裡，規格沒有。之後新增彈窗時沒有依據，使用者 2026-12-06 要求寫進規格。

## What Changes

- 在 `action-feedback` 新增一條規則，描述現況：彈窗分三種紙與各自的適用對象，以及避免紙邊切線的做法。
- 不改程式；只對照現有程式確認符合。

## Non-Goals (optional)

- 不改任何畫面；任務板「完成」的委託單維持撕邊羊皮紙（使用者 2026-12-06 決定不換）。
- 不規定各彈窗的版面與尺寸（在各畫面的規格與設計稿）。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `action-feedback`: 新增彈窗用紙的規則。

## Impact

- Affected specs: `action-feedback`
- Affected code:
  - Modified: 無（只對照 `frontend/src/ui/feedback/Paper.css`、`frontend/src/ui/feedback/Popup.css`、`frontend/src/ui/forge/ForgeResultDialog.tsx`、`frontend/src/ui/title/TitleScreen.tsx`、`frontend/src/ui/create/CreateScreen.tsx` 等現況）
  - New: 無
  - Removed: 無
