# にゃんこ道場 · Ciel JLPT Dojo

Rapid-fire, Anki-style JLPT **N5, N4 and N3** practice with Shuna-chan (the Siamese) and Benimaru-kun (the brown floof), the royal pixel cats.
React + TypeScript + Vite, static. Lives at https://ciel-dojo.vindasu.com (`npm run deploy`, hosted on Cloudflare). Pushing to `main` also publishes the older GitHub Pages address.

## What's inside

Sections mirror the real test. The countdown is set to **July 4, 2027**, the expected date of the next N3 (see `src/data/format.ts`).

| Real paper | N5 / N4 / N3 time | App section | 問題 types |
|---|---|---|---|
| 言語知識（文字・語彙） | 20 / 25 / 30 min | **文字・語彙 Vocabulary** | 漢字読み · 表記 · 文脈規定 · 言い換え類義 · 用法 |
| 言語知識（文法）・読解 | 40 / 55 / 70 min | **文法 Grammar** + **読解 Reading** | 文法形式 · 文の組み立て★ · 文章の文法 · 短文 · 中文 · 長文 (N3) · 情報検索 |
| 聴解 | 30 / 35 / 40 min | **聴解 Listening** (Japanese TTS) | 課題理解 · ポイント理解 · 概要理解 (N3) · 発話表現 · 即時応答 |

Plus **漢字** drills, flashcards and typed review, a kana dojo, speed reading, a word list with pitch accents, and a **模擬試験 mock exam** that uses the official item counts and time limits, with a scaled-score estimate against the pass marks.

- About 4,200 questions; kanji-reading distractors use the real traps (long vowels, small っ, ゛, ゃ/や)
- Leitner spaced repetition, wrong answers come back a few cards later, keys 1–4 / Enter / P
- Performance: daily activity, per-section and per-問題 accuracy, mastery, weakest items, mock history
- Works offline after the first visit
- Accounts: username + password, PBKDF2 (310k) verifier, progress AES-GCM encrypted per user, login throttling, strict CSP in the production build. **Stats** has change password, forgotten-password help and encrypted backups.

## Cloud sync (optional, encrypted in the browser)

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

`npm test` checks the questions, the progress rules, and accounts and sync. `npm run lint` and `npm run build` cover the rest.

## Where things are

```
src/
  App.tsx           who is signed in, saving and syncing
  Dojo.tsx          everything behind the login (loads as its own file)
  screens/          one file per page
  components/       pieces the pages share: cats, word lookup, explanations, the scene
  data/
    questions/      the written questions, by section and level
    words/          vocabulary, kanji and pitch accents
    format.ts       exam date, papers, times and pass marks
  lib/
    questions/      puts the question bank and mock papers together
    japanese/       dictionary, counters, romaji, pitch
    progress.ts     spaced repetition, and merging two devices
    auth.ts, password.ts, spareKey.ts, cloud.ts, sync.ts   accounts and sync
  sw.js             offline copy (the build fills in the file list)
tests/              npm test
scripts/deploy.mjs  npm run deploy
supabase/           database setup for cloud sync
public/             icons and stroke-order data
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

Pitch accents are from [Kanjium](https://github.com/mifunetoshiro/kanjium) by mifunetoshiro, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Part of the N3 word list follows Jonathan Waller's list at [tanos.co.uk](https://www.tanos.co.uk/jlpt/), by way of [open-anki-jlpt-decks](https://github.com/jamsinclair/open-anki-jlpt-decks) (MIT).
