# AGENTS.md — Líp

A web app for voice training for singers. This file sums up what was agreed during brainstorming, so an agent knows what it is building and why.

## Name

- **Líp**: from the Czech sentence _"Umíš to i líp"_ ("You can do it even better"), which the author's singing teacher used to say. The story belongs on the landing page.
- The repository name is not final yet. Options: `lip-vocal-trainer`, `lip-voice`, `umis-to-i-lip`.

## Context

- The author (Stefan) is a singer and is building this solo. He is also the first user and tester.
- The main problem the app solves: a singer has no one to play reference tones **in their own range** while also telling them whether they are singing **in tune**.
- Target audience: beginners and advanced singers. We start with the author and a few singers he knows, though. Singing teachers come later.
- Competitors: Singing Carrots, Yousician. What sets Líp apart: a custom-built warm-up, guided by voice, that knows the singer's range.

## Platform and stack

- **Web only**, mainly on laptops. No native app.
- **React + Vite**.
- **Pitchy**: pitch detection (don't reinvent it).
- **Tone.js**: playing tones and scales, transposing by a semitone.
- **Lucide** (`lucide-react`): icons. Import each from its own file, under an `…Icon` name: `import SettingsIcon from 'lucide-react/icons/settings'` (oxlint rejects imports from `lucide-react` itself); they take the text colour and are hidden from screen readers by default.
- **TypeScript** (strict), adopted gradually: only `WarmUp` and two tests (`language`, `runner`) are still JavaScript. Write new files in TypeScript. Import without the extension (`./notes`), except for assets such as `.css`.
- **No WebAssembly needed for pitch detection.** Detecting the pitch of a single voice (~30 times per second, a few thousand samples) is light work for a modern laptop.
- Run pitch detection on the **main thread** first: read the microphone through an `AnalyserNode` about 30 times per second and pass the samples to Pitchy. Move it to an **AudioWorklet** only if the screen actually stutters (measure first).
- Consider **WebAssembly** only for voice timbre analysis (a trained model). Measure first, and rewrite only if it is actually slow.

## Development

- `npm install`, then `npm run dev` (Vite dev server; the microphone works on `localhost`).
- `npm test` (Vitest), `npm run typecheck` (tsc; checks only, Vite compiles), `npm run lint` (oxlint), `npm run format` (oxfmt; `npm run format:check` in CI), `npm run build`.
- CI (`.github/workflows/ci.yml`) runs lint, format, type checks, tests and the build on every pull request. A push to `main` also deploys to GitHub Pages: https://stefanbartos.github.io/umis-to-i-lip/.
- `src/pitch/`: note math (`notes.ts`), detection of one frame of samples with Pitchy (`detect.ts`), and the React hook that reads the microphone (`usePitch.ts`).
- `src/range/`: range measurement. A note counts only once it is held for 300 ms (`rangeTracker.ts`); the range is saved in `localStorage` as MIDI note numbers (`storage.ts`).
- `src/intonation/`: intonation training. Difficulty levels with note count and tolerance in cents (`levels.ts`), picking notes inside the range, away from its edges (`pickNotes.ts`), splitting what is sung into notes and scoring them (`noteCollector.ts`: a note ends when the singer stops or changes pitch and counts if it lasted at least 600 ms; it can be held as long as the singer likes, and its pitch is the average over the whole note except the first 150 ms). Listening has no time limit: the singer takes as long as they need (and can replay the notes), presses Done, and the last notes they sang are scored.
- `src/intonation/DronePractice.tsx`: Easy only, optional ("Keep the note playing while I sing"): the note sounds until stopped while a scrolling graph shows how far the voice is from it. Needs headphones, since the microphone listens while the note plays.
- `src/audio/player.ts`: plays reference notes with Tone.js.
- `src/warmup/`: the warm-up. Exercise library (`exercises.ts`: lip roll 1-2-3-4-5-4-3-2-1, humming 1-2-3-2-1), the roots each exercise is played on (`plan.ts`: semitone steps, 2 semitones away from both edges of the range), the routine saved in `localStorage` (`routine.ts`), spoken guidance in the app's language with the browser's speech synthesis (`speech.ts`), and the runner that announces, plays, pauses and skips (`runner.ts`, tested with fake sound). Each exercise in a routine has its own direction: up, down, or up and down.
- `src/i18n/`: the app's language: English, Slovak or Czech. It follows the browser's preferred languages (English if none match) until the singer picks one in Settings, which is saved in `localStorage` (`language.ts`). All text shown or spoken lives in `en.tsx`, `sk.tsx` and `cs.tsx`, never in components; all need the same keys (type-checked and tested).
- `src/settings/theme.ts`: the colour theme (same as the device by default, light or dark), picked in Settings and saved in `localStorage`. It sets `<meta name="color-scheme">`, which `index.css` maps to `color-scheme`; a small script in `index.html` applies it before the first paint. Write colours as `light-dark()` variables in `src/index.css`, not with `prefers-color-scheme`, which ignores the choice.
- `src/components/`: parts shared by screens. For every button use `Button` and pick its `variant` (`primary` by default), not a bare `<button>`. To pick one of a few options, use `ChoiceCard` (cards with text) or `SegmentedControl` (a row of icons), not a bare `<input type="radio">`.
- Styles are plain CSS, no framework. `src/index.css` holds the variables (colours, spacing, text sizes, corner radius), the one focus outline, and the classes shared by all screens (`screen`, `actions`, `list`, `card`, `icon`, `hint`, `detail`, `error`). Each feature's own CSS file holds only what is specific to it; reuse the shared classes and variables first.
- Tests of saved data use `src/testing/memoryStorage.ts` in place of `localStorage`.
- Test pitch detection with generated signals (sine waves at known frequencies), not a real microphone.
- Work in a git worktree, never in the main checkout.

## Modules

1. **Range measurement (config)**: the first step after launch. The app listens and finds the lowest and highest note the singer can reach. Everything else depends on it: where the warm-up starts, how high it climbs, which notes the intonation training uses.
2. **Warm-up**: the user builds a routine from exercises (e.g. lip roll, humming). The app tells the singer by voice what comes next, plays the accompaniment, and moves the exercise up (and down) by a semitone within the singer's range. The warm-up **does not judge intonation**: its purpose is to warm up the voice, not to train pitch. Staying in tune is the singer's own business here. The warm-up **does not use the microphone**.
3. **Intonation training**: the app plays a note or a sequence of notes, the singer repeats it, and the app shows how far off or how close they were. The user picks the difficulty (number of notes, etc.) to match their level.
4. **Songs**: lyrics and chords to play along with. (See licensing below.)

**Core and priority:** the warm-up and intonation training, both built around the singer's range. The warm-up plays an accompaniment in that range; intonation training is where the singer sees whether they are in tune. Songs and the rest come later.

## Implementation order (MVP)

1. Microphone → pitch detection → on screen, the note name and a needle (sharp / flat / in tune).
2. Range measurement (the same thing + remember min/max).
3. Intonation (the same thing + play a reference note first).
4. Warm-up with semitone steps and voice guidance (the most work).
5. Songs.
6. Bonus: voice timbre recognition.

## UI: the warm-up screen

- At the top, the current exercise in large type (e.g. "Lip roll: ascending").
- In the middle: progress through the routine, e.g. which exercise is running now and how many are left. No intonation feedback (see Modules).
- At the bottom, a few large buttons: Start, Pause, Next exercise.
- Minimal controls: a singer doesn't want to dig through menus mid-song.

## UI: intonation feedback

- A line for the voice running left to right, with soft bands for the target notes behind it. Inside a band = green, outside = orange.

## Audio: technical notes

- In `getUserMedia`, **turn off** browser processing: `echoCancellation: false`, `noiseSuppression: false`, `autoGainControl: false`. Otherwise the signal gets distorted (especially the timbre).
- Bluetooth headphones add latency that ruins intonation exercises. Recommend wired headphones or speakers.
- A built-in laptop microphone is fine for basic tuning.
- With browser processing off, the microphone also hears what the speakers play. In intonation training, **play the reference first, then listen**; don't listen while the reference is playing, or the detector may lock onto it instead of the voice.
- In tune means within a tolerance set by the difficulty level: ±25 cents (Easy, 1 note) down to ±10 cents (Expert, 4 notes). See `src/intonation/levels.ts`.

## Later bonus: voice timbre

- Goal: tell apart, for example, throaty singing from a well-placed (resonant) voice.
- Indicators: the singer's formant (~3 kHz) in a well-placed voice; a more pressed, harsher sound in throaty singing.
- Doing this reliably needs a model trained on labeled recordings, a quality input (XLR through an audio interface, or a good USB microphone), and browser processing turned off.
- **Not for the first version.**

## Licensing (songs)

- Chord progressions on their own are not a problem.
- **Lyrics of well-known songs are copyrighted.** Publishing them requires a license (in Slovakia through SOZA, or services such as LyricFind).
- Safe options: folk songs, original songs, or songs the user adds only for themselves.
- This is not legal advice. Verify before launch.

## Ideas for later

- A teacher builds a warm-up and sends it to students via a link.
