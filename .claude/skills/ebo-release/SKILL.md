---
name: ebo-release
description: Use when cutting an EBO release — the user asks to release, bump the version, tag a version, or run git flow release start / finish for develop and main
---

# 發版

用 git flow：平常在 `develop` 開發，發版時開 `release/<版本>`。版本不加 `v`，例如 `0.2.0`。push 要使用者明確同意。

1. `git flow release start <版本>`
2. 在 release 分支把 `frontend/package.json` 與 `admin/package.json` 的 `version` 改成同一個版本，`./scripts/check.sh` 通過後 commit。
3. `GIT_MERGE_AUTOEDIT=no git flow release finish -m "<版本>" <版本>` — 併進 `main`、打 tag、併回 `develop`。
4. `git push origin develop main <版本>`
