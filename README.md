<div align="center">

<img src="logo.svg" width="96" alt="Snowy mountains in front of a rainbow">

# Cold start

**Been cold for a day, a month, a year? Let's warm up.**

A free app that gets you back into interview prep: LeetCode, system design and AI engineering, a few minutes at a time.

### [Open Cold start](https://shreya2430.github.io/cold-start/)

No sign-up. Works on your phone and offline.

<img src="docs/tour.gif" width="800" alt="A tour of Cold start: guessing the daily word, starting a 15-minute session, the return check, a one-minute video, building a system, and the practice interview">

</div>

## Why

The hardest part of interview prep is starting again after a break. You open ten tabs, can't remember where you stopped, and close them all.

Cold start picks one thing for you to do and puts it behind one button.

## What it does

### Start with one tap

**Start my 15-minute session** gives you one task and starts the clock. It takes turns between coding, system design and AI. If you would rather choose, go straight to a problem.

### Come back after a break

<img src="docs/back.gif" width="640" alt="Choosing how long you have been away, answering six questions, and getting a plan">

Say how long you have been away and answer six quick questions. You get one task per subject, weakest first, for 15, 30 or 60 minutes. The longer the break, the gentler the start.

### Learn system design in one minute

<img src="docs/video.gif" width="640" alt="A one-minute animated video about caching">

Seven short animated videos, with a voice and words that light up as they are spoken.

### Build a system and break it

<img src="docs/build.gif" width="640" alt="Sending traffic through a link shortener until one server is not enough">

Connect the parts, send traffic, and watch what fails. Then fix it and go again. You can build a link shortener, a rate limiter and a news feed.

### Practice with an interviewer

<img src="docs/interview.gif" width="640" alt="An interviewer asks a question and judges the chosen answer">

She asks four questions out loud. Pick what you would say, and she tells you if it was weak, okay or strong, and why. For a full-length round, copy the interviewer into ChatGPT, Claude or Gemini.

### A small reason to come back every day

- **One word a day.** Five letters, six tries, always about coding, system design or AI.
- **Dots.** Everything you finish uncovers a bit of a hidden picture.
- **A daily reminder** in your own calendar.
- **Snow, sun, a rainbow,** and a dark mode with a moon.

<img src="docs/phone.png" width="460" alt="Cold start on a phone, in light and dark mode">

## What's inside

| | |
|---|---|
| **LeetCode** | 91 problems in 18 patterns, each with its own hints and a link to LeetCode |
| **System design** | 18 short notes, 7 one-minute videos, 3 systems to build, 18 full design questions |
| **AI engineering** | 12 short notes, from tokens to agents |
| **Interviews** | 14 design questions, plus coding rounds based on the 91 problems |

## Put it on your phone

1. Open **[the app](https://shreya2430.github.io/cold-start/)** in Safari on iPhone, or Chrome on Android.
2. **iPhone:** tap Share, then Add to Home Screen. **Android:** open the menu, then Install or Add to Home screen.
3. Open it from the new icon.

Your progress stays in your browser and is never sent anywhere. To take it to another device, open **Phone and reminder** at the bottom of the page and copy your code.

## Run it on your computer

You need [Node.js](https://nodejs.org).

```bash
git clone https://github.com/shreya2430/cold-start.git
cd cold-start
node tools/serve.js
```

Then open http://localhost:8080. You can also double-click `start.command` on a Mac or `start.bat` on Windows.

## How it is built

Plain HTML, CSS and JavaScript. No framework, no build step, no server, and no AI needed to run it.

| File | What is in it |
|---|---|
| `index.html` | The page and all styles |
| `app.js` | The app itself |
| `data.js`, `leetcode.js`, `videos.js` | Notes, quiz questions, problems and links |
| `mock.js`, `answers.js` | The interviewer's questions, and how each answer is judged |
| `reels.js`, `build.js` | One-minute videos and the build game |
| `words.js` | Daily words (spoilers!) |
| `voice/`, `voice.js` | Recorded voices and their timing |
| `sw.js`, `pwa.js`, `manifest.webmanifest` | Offline use and installing |

**Want to fix or add something?** Notes and questions are plain text in the files above, so they are easy to change. [Open an issue](https://github.com/shreya2430/cold-start/issues) if you spot a mistake or have an idea.

## Thank you

- **[Hello Interview](https://www.hellointerview.com)**, whose videos are how I first understood system design.
- **NeetCode, ByteByteGo** and the other channels the app links to.
- **[Kokoro](https://github.com/hexgrad/kokoro)**, which made the voices.

All linked videos, write-ups and problems belong to their owners and open on their own sites. Cold start is not affiliated with any of them.
