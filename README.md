# にゃんこ道場 · Ciel JLPT Dojo

Rapid-fire, Anki-style JLPT **N5 / N4** practice with Shuna-chan (the Siamese) and Benimaru-kun (the brown floof), the royal pixel cats.
React + TypeScript + Vite, static. Lives at https://ciel-dojo.vindasu.com (`npm run deploy`, hosted on Cloudflare). Pushing to `main` also publishes the older GitHub Pages address.

## What's inside

Sections mirror the real test (structure in effect since Dec 2020, unchanged for **Dec 6, 2026**):

| Real paper | N4 time | App section | 問題 types |
|---|---|---|---|
| 言語知識（文字・語彙） | 25 min | **文字・語彙 Vocabulary** | 漢字読み · 表記 · 文脈規定 · 言い換え類義 · 用法 |
| 言語知識（文法）・読解 | 55 min | **文法 Grammar** + **読解 Reading** | 文法形式 · 文の組み立て★ · 文章の文法 · 短文 · 中文 · 情報検索 |
| 聴解 | 35 min | **聴解 Listening** (Japanese TTS) | 課題理解 · ポイント理解 · 発話表現 · 即時応答 |

Plus **漢字** drills/flashcards (kanji meaning & 音/訓) and a **模擬試験 mock exam** that uses the official item counts and time limits, with a scaled-score estimate against the pass marks (N4: 90/180, ≥38 LK+Reading, ≥19 Listening).

- ~1,300 questions; kanji-reading distractors use the real traps (long vowels, small っ, ゛, ゃ/や)
- Leitner spaced repetition, wrong answers come back a few cards later, keys 1–4 / Enter / P
- Performance: daily activity, per-section and per-問題 accuracy, mastery, weakest items, mock history
- Accounts: username + password, PBKDF2 (310k) verifier, progress AES-GCM encrypted per user, login throttling, strict CSP in the production build. Data stays in the browser; use **Stats → Download encrypted backup** to move devices.

## Cloud sync (optional, end-to-end encrypted)

The live app syncs through `https://api.vindasu.com/ciel-dojo`
(self-hosted). It works the same way with a free Supabase project,
as described below. The browser encrypts
everything before upload; the server stores only ciphertext and a hash of a
password-derived access token.

1. Create a Supabase project, open **SQL Editor**, paste `supabase/schema.sql`, run it.
2. Copy the **Project URL** and the **publishable / anon key** (Project Settings → API Keys).
3. In this GitHub repo: **Settings → Secrets and variables → Actions → Variables**, add
   `SYNC_URL` and `SYNC_KEY`, then re-run the deploy workflow.

Without these variables the app works exactly the same, saving on the device only.

## Run locally

```
npm install
npm run dev
```

## Deploy (GitHub Pages)

1. Create a GitHub repo (e.g. `ciel-jlpt`) and push `main`.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push.
   The site appears at `https://<user>.github.io/<repo>/`.

## Sources

- Test sections & times: https://www.jlpt.jp/e/guideline/testsections.html
- Scoring & pass marks: https://www.jlpt.jp/e/about/points.html
- Official sample questions (N4): https://www.jlpt.jp/e/samples/sample09.html
- Question format follows the official samples; all questions are original.

## Credits

Stroke-order diagrams (`public/strokes.json`) are derived from [KanjiVG](https://kanjivg.tagaini.net/) © Ulrich Apel, licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
