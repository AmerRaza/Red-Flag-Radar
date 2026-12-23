# Red Flag Radar 🚩
**MIT License** • **100% Open Source** • **Local-First Privacy** • **[Launch Live Demo](https://red-flag-radar.s-amerraza.workers.dev/)**

![Red Flag Radar — Log the facts. See the pattern.](https://raw.githubusercontent.com/AmerRaza/Red-Flag-Radar/main/docs/linkedin-entry-logger.png)

**A private, local-first relationship journaling PWA for tracking behavioral patterns, supporting CPTSD recovery, and reflecting safely—now 100% open source.**

Originally developed as a **closed-source project**, **Red Flag Radar is now open source** under the MIT License so anyone can inspect the code, verify its privacy guarantees, or self-host their own instance.

Red Flag Radar helps you document relationship dynamics objectively as they happen. Log daily interactions, tag recurring behaviors (such as gaslighting, boundary violations, or green flags), and receive calm, practical reflection prompts without your personal data ever leaving your device.

> **Important Note:** While Red Flag Radar is used as a supportive self-reflection and grounding companion by individuals navigating **CPTSD (Complex PTSD)** and relational trauma, **it is not a medical device, clinical treatment, or substitute for professional therapy.** If you are experiencing acute trauma symptoms, distress, or feel unsafe, please reach out to a licensed mental health professional, local emergency services, or the [National Domestic Violence Hotline](https://thehotline.org) (Call `1-800-799-SAFE` or text `START` to `88788`).

---

## 🌱 Who It’s For

Red Flag Radar is designed for anyone seeking clarity, safety, and grounding in their interpersonal relationships:
* **Individuals in CPTSD & Trauma Recovery:** People healing from Complex PTSD or past relational trauma often experience self-doubt, hypervigilance, or second-guessing their instincts. Logging moments objectively as they happen helps reality-test interactions, recognize subtle boundary violations, and track triggers between therapy sessions.
* **Anyone Navigating Confusing Relationship Dynamics:** Useful for identifying recurring red and green flags early on.
* **Privacy-Conscious Journalers:** Built for people who want a secure, verifiable space to record sensitive thoughts without accounts, cloud databases, or third-party tracking.

---

## ✨ Key Features & Privacy Architecture

* **100% Local-First & Private by Default:** All journal entries and tags are stored strictly in your browser (`IndexedDB` / `localStorage`). There are no user accounts, no analytics trackers, and no external cloud databases.
* **Open-Source Transparency:** Previously closed source, the entire codebase is now public on [GitHub](https://github.com/AmerRaza/Red-Flag-Radar) so you can audit how your data is handled locally.
* **Pattern & Tactic Recognition:** Categorize moments with built-in or custom tags—including *gaslighting, moving goalposts, guilt-tripping, silent treatment, love bombing, boundary violations,* and *healthy communication (green flags)*—to visualize recurring trends over time.
* **Calm, Grounded Guidance:** Access structured reflection prompts and practical communication suggestions to process difficult moments clearly.
* **BYOK (Bring Your Own Key) AI + Offline Fallback:** Optional AI-powered reflection runs directly in your browser using your own Gemini API key. If no key is provided, the app seamlessly uses a built-in, offline keyword analysis engine.
* **Installable Progressive Web App (PWA):** Install Red Flag Radar directly to your mobile home screen or desktop for fast, offline-ready access.

---

## 📸 Demo: Core Features in Action

These screenshots use a seeded demo dataset (no real user data) to show how the core workflow fits together.

### 1. Log plain facts, not just feelings

<img src="docs/demo-entry-logger.png" width="560" alt="Entry logger modal with red flag category, plain-facts description, local AI pattern suggestion, Moving Goalposts tag, Denied outcome, drained feeling, and High impact selected." />

Pick **Red flag**, **Green flag**, or **Note**, then write only what was said or done. The optional pattern suggestion runs locally in your browser when no Gemini key is configured, and you can tag the dynamic, outcome, feeling, and impact yourself.

### 2. See patterns, not isolated moments

<img src="docs/demo-pattern-radar.png" width="820" alt="Person overview showing Pattern Radar, Trust Score, and an Emerging Pattern alert for Moving Goalposts appearing 3 times." />

Over time, individual entries shape the **Pattern Radar**. The **Trust Score** weighs recent red and green flags, while pattern alerts call out recurring behaviors—here, *Moving Goalposts* appears 3 times and is flagged as an emerging pattern.

### 3. Turn entries into an objective timeline

<img src="docs/demo-timeline.png" width="320" alt="Mobile timeline showing red and green flag entries with tactic tags, outcomes, impact levels, feelings, and suggested scripts." />

Each entry stays in a searchable timeline with its exact facts, tactic tag, outcome, impact, feeling, and a suggested script for next time.

### 4. Rehearse a calm response

<img src="docs/demo-tactic-library.png" width="760" alt="Tactic Library listing manipulation patterns with the tell and a suggested response for each." />

The **Tactic Library** explains 9 manipulation patterns—what they look like and how to respond—alongside safety escalation signs and boundary-setting guidance.

---

## 🛠️ Tech Stack
* **Frontend:** React, TypeScript, Vite
* **Storage:** Browser-native `IndexedDB` & `localStorage`
* **AI Integration:** Client-side Google Gemini API (`src/utils/aiLocal.ts`) + local rule-based fallback
* **Deployment:** Static bundle compatible with Cloudflare Workers (included `wrangler.jsonc`), Cloudflare Pages, Vercel, Netlify, or GitHub Pages

---

## 🚀 Run Locally

**Prerequisites:** [Node.js](https://nodejs.org/) 18 or newer and npm.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AmerRaza/Red-Flag-Radar.git
   cd Red-Flag-Radar
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

No environment variables or API keys are required to run the app. AI reflection uses a built-in local fallback unless you add your own optional Gemini API key in Settings.

---

## 📦 Production Build

To create an optimized static production bundle:

```bash
npm run build
npm run preview
```
The compiled assets will be generated in the `dist/` directory.

---

## ☁️ Free Static Deployment (Cloudflare Workers & Pages)

Because Red Flag Radar requires no backend server, you can host it for free on Cloudflare.

**Option A — Cloudflare Workers (included config):**

This repo includes `wrangler.jsonc`, which serves the built `dist/` folder as a single-page app.

```bash
npm run build
npx wrangler login
npx wrangler deploy
```

Update `name` and `account_id` in `wrangler.jsonc` to match your own Cloudflare account before deploying.

**Option B — Cloudflare Pages (Git integration):**

1. Fork or push this repository (`AmerRaza/Red-Flag-Radar`) to your GitHub account.
2. Log in to the [Cloudflare Dashboard](https://cloudflare.com) and navigate to **Workers & Pages → Create → Pages → Connect to Git**.
3. Select your `Red-Flag-Radar` repository.
4. Configure the build settings:
   * **Framework preset:** `Vite`
   * **Build command:** `npm run build`
   * **Build output directory:** `dist`
5. Click **Save and Deploy**. Your app will be live at `https://<your-project>.pages.dev` (or your custom domain).

*Note: No server-side environment variables are required. Users enter their own optional Gemini API key directly in the app's settings.*

---

## 🔌 Optional Express Proxy Server

The `server/` directory includes a lightweight Express proxy (`/api/ai-suggest`) if you prefer routing Gemini requests through a server-side `GEMINI_API_KEY`. By default, the frontend bypasses this server and executes AI calls locally in the browser (`src/utils/aiLocal.ts`).

---

## 🔒 Data & Privacy Commitment

* **On-Device Storage:** Your entries never touch a third-party database. Clearing your browser site data will erase your journal unless exported.
* **Optional AI Processing:** AI reflection is strictly opt-in. When triggered with your API key, only the specific entry text is sent directly to the Gemini API.
* **Legal & Policies:** Review our [PRIVACY_POLICY.md](./PRIVACY_POLICY.md), [TERMS_OF_SERVICE.md](./TERMS_OF_SERVICE.md), and [REFUND_POLICY.md](./REFUND_POLICY.md) for full details.

---

## 🤝 Contributing & License

Contributions, bug reports, and feature suggestions are welcome now that the project is open source. Feel free to open an issue or submit a pull request on [GitHub](https://github.com/AmerRaza/Red-Flag-Radar).

Distributed under the [MIT License](./LICENSE).
