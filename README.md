# 💩 Sh*ttyCoderAnalyzer

> Because deep down, every developer is a little bit... *sh*tty.*

A brutally honest, humor-fueled, dev personality analyzer that judges you based on how much chaos you bring to your commits.
Think Buzzfeed quiz meets StackOverflow meltdown.

---

> ⚠️ **Disclaimer:**
> 
> This project is made purely for **fun and entertainment purposes** 😜  
> It’s **not meant to hurt anyone’s feelings** 💅 —  
> but if you *still* get offended... **I honestly don’t care.** 🤷‍♂️🔥

---


## Preview

<img width="1920" height="1168" alt="image" src="https://github.com/user-attachments/assets/0ec68506-93ba-4621-b6a6-082202b26246" />
<br><br>

<img width="1920" height="1168" alt="image" src="https://github.com/user-attachments/assets/c8484b0d-405f-41f1-a864-532468850492" />
<br><br>

<img width="1920" height="1168" alt="image" src="https://github.com/user-attachments/assets/9f388ad9-1292-47ac-8110-b3cb219e5288" />


---

## 🚀 What is this?

This is a **web app built with React + Tailwind** that asks you a series of ridiculous, dev-related questions.
You answer truthfully (or not), and it spits out your **developer archetype** — from *Junior PleasantCoder* to *Nuclear Dev*.

It’s funny, raw, slightly offensive (if you opt-in), and completely useless in a productive sense.
But hey, it makes you laugh — and maybe question your life choices.

---

## 🧠 Features

- 🔥 10 dev-themed questions: sarcasm, chaos, caffeine — all included
- 💀 “Raw Mode” — for people who think code reviews are personal attacks
- 🎉 Animated result card with roast messages
- 🧻 Shareable meme generator (coming soon)
- 🧙‍♂️ Simple, client-side only (no backend magic... yet)
- 🪦 0% serious, 100% accurate, 1000% funny

---

## 🧰 Tech Stack

| Area | Tool |
|------|------|
| Frontend | React (Vite) |
| Styling | TailwindCSS |
| Deploy | Cloudflare Workers (static assets) |
| Extras | html2canvas, react-confetti |
| Language | JavaScript (because we love pain) |
| AI | Open AI (Im honest) and Grok |

---

## 🏗️ Local Setup

You can totally run this mess locally.

```bash
git clone https://github.com/KrishnanKamatchi/Sh-ttyCoderAnalyzer.git
cd shittycoderanalyzer
npm install
npm run dev

---

## 🛠️ Development & Deployment

```bash
npm install
npm run dev        # Vite dev server on :8080
npm run lint && npm run typecheck && npm test
npm run preview    # build + serve with wrangler dev (same as production)
npm run deploy     # build + wrangler deploy
```

Production is a Cloudflare Worker with static assets (`wrangler.jsonc`), served at
**https://shittycoder.krishnankamatchi.dev**. Unknown paths fall back to `index.html`
(`not_found_handling: "single-page-application"`) so client-side routes work.
Pushes to `main` deploy automatically through Cloudflare Workers Builds
(build command `npm run build`, deploy command `npx wrangler deploy`).
