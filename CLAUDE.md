# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Static study site for the FBLA **Data Science & AI** objective test. Modeled on the sibling project `../test_prepair`.

## Constraints

- Plain HTML/CSS/JS. No build step, framework or npm. External assets: SheetJS (cdnjs, pinned) and Google Fonts.
- The site must be served over http (`preview.bat` or `python -m http.server 8000`), because it fetches `questions.xlsx`.
- `index.html` links local CSS/JS with `?v=N`. Bump `N` whenever `css/` or `js/` changes.
- Hosted on GitHub Pages from the `main` branch root: https://victor-wind.github.io/data_prepair/. Keep `.nojekyll`. Pushing to `main` updates the live site.
- **Copyright:** the repo is public. The user chose to publish `questions.xlsx` so the site works for everyone. The source PDFs in `documents/` stay gitignored; don't commit them.

## Architecture

- `questions.xlsx` is the single source of truth. Sheets: `Sets`, one sheet per set, `Topics` (`exam_count` = real test's questions per area, total 100), `How to edit`.
- `js/data.js` reads and validates it. Bad rows are skipped with a console warning.
- `js/guide.js` holds study notes by topic key.
- `js/app.js` is the hash router and all views.
- Questions are identified by `uid` = `<set key>-<id>`, used in URLs, progress, exams and history. Renumbering ids breaks saved progress.
- Choices are shuffled on screen by default, because the source keys lean heavily to B (75 of 100 in Test 3). `orderOf(q, salt)` gives the display order. Stored answers are always **original** letters; use `shown()` to get the letter on screen. "All/None of the above" stay last, and "Both A and B" questions are never shuffled. Explanations must not mention option letters.
- localStorage keys are prefixed `fbla:` (`progress`, `salt`, `shuffle`, `exam`, `history`, `theme`).

## Question content

- Answers follow the source PDFs' keys even when doubtful. Doubts go in the `note` column, shown as "Check this one".
- `details` is the longer "Why this is the answer" text. `next_*` columns hold the harder follow-up shown by "Try a harder one" in Practice; it is not counted in progress. Both were written by AI. Never refer to a choice by letter or position, because choices are shuffled.
- Use HTML (`<sub>`, `<sup>`, `<b>`) for math. There is no LaTeX, and `$` is a plain dollar sign.

## Checks

- `node --check js/app.js`
- Serve the folder, then render with headless Edge: `msedge --headless=new --virtual-time-budget=8000 --screenshot=<file> "http://localhost:8000/#/practice"`.
