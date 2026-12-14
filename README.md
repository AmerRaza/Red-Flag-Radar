# Red Flag Radar

A private, local-first journaling PWA for noticing patterns in relationships. Log moments as they happen, tag red/green flags, spot recurring tactics, and get calm, practical guidance — without creating an account.

## Why it's different

- **Private by default:** entries are stored locally in your browser (IndexedDB/localStorage). No account, no cloud database.
- **Free & self-hostable:** static Vite + React app you can deploy on Cloudflare Pages, GitHub Pages, or Netlify.
- **Pattern-focused:** tag entries with tactics like gaslighting, moving goalposts, guilt-tripping, silent treatment, boundary violations, and more.
- **Helpful, not just a log:** guided reflection prompts and calm response suggestions for tough moments.
- **Works without a backend:** AI suggestions use your own Gemini API key (entered in-app) with a local keyword fallback when no key is set.
- **PWA:** installable, with offline-friendly caching.

> This is a personal reflection tool, not a diagnosis or legal/medical advice. If you feel unsafe, contact local emergency services or the [National Domestic Violence Hotline](https://www.thehotline.org/).

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173/.

## Build

```bash
npm run build
npm run preview
```

Build output goes to `dist/`.

## Deploy (Cloudflare Pages, free)

1. Push this repo to GitHub.
2. In Cloudflare Dashboard go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the `red-flag-radar` repo.
4. Build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Deploy. Your app will be available at `https://red-flag-radar.pages.dev` (or the name you choose).

No environment variables are required for the default setup (AI key is entered by the user in the app).

## Optional server (not required)

`server/` contains a small Express proxy for Gemini (`/api/ai-suggest`) using a server-side `GEMINI_API_KEY`. The frontend currently uses the in-browser AI path (`src/utils/aiLocal.ts`) and works without this server.

## Privacy

- Your journal data stays on your device/browser.
- No account required.
- If you use AI suggestions, your entry text is sent to Gemini using the API key you provide.

See [PRIVACY_POLICY.md](./PRIVACY_POLICY.md), [TERMS_OF_SERVICE.md](./TERMS_OF_SERVICE.md), and [REFUND_POLICY.md](./REFUND_POLICY.md).

## License

[MIT](./LICENSE)
