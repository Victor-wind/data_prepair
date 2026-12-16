# data_prepair

A website for practicing for the **FBLA Data Science & AI** objective test (2026–27).

**Live site:** https://victor-wind.github.io/data_prepair/ (once GitHub Pages is turned on: Settings → Pages → Deploy from a branch → `main`, `/ (root)`)

- **Practice:** 450 questions with explanations. Each has a detailed solution and a slightly harder follow-up question. Filter by set, knowledge area, or missed questions.
- **Mock exam:** a random 100-question, 50-minute test with the real number of questions per knowledge area, or any single test against the clock.
- **Study guide:** short notes on every objective in FBLA's study guide.
- **My progress:** exam history and scores by knowledge area, saved only in your browser.

## Run it

On Windows, double-click `preview.bat`. Anywhere else, run `python -m http.server 8000` in this folder and open http://localhost:8000. Opening `index.html` directly will not work, because browsers block it from reading the spreadsheet. An internet connection is needed (the spreadsheet reader loads from a CDN).

## Edit the questions

All questions are in `questions.xlsx`. See its **How to edit** sheet.

## Credits

Unofficial study aid. The questions belong to FBLA and FBLA Canada.
