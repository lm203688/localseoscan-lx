# LocalSeoScan — Microsoft Store Metadata (EN)

> All user-visible store copy is English. Product name: **LocalSeoScan**. Publisher: **LxStudio**.

## Identity

| Field | Value |
|---|---|
| Product name | LocalSeoScan — Local SEO on-page audit from pasted HTML |
| Publisher | LxStudio |
| Category | Productivity |
| Age rating | Everyone (E) — no adult content, no data collection beyond local processing |
| Primary language | English (United States) |
| Price tier | Free with optional one-time Pro upgrade ($20 one-time) via Paddle (out-of-band) |

## PWABuilder inputs

| Field | Value |
|---|---|
| App URL | https://lm203688.github.io/localseoscan-lx/ |
| Web manifest URL | https://lm203688.github.io/localseoscan-lx/manifest.webmanifest |
| Package name | com.lxstudio.localseoscan |
| Publisher display name | LxStudio |
| Support URL | https://lm203688.github.io/localseoscan-lx/ |

## Short description (40 chars, limit 100)

> Local SEO on-page audit from pasted HTML

## Long description

Paste a target page URL and its HTML, run on-page checks in your browser (title, meta description, headings, image alt, canonical, structured data), get AI improvement priorities with your own key, and export a client-ready audit report. No servers, no accounts, no telemetry.

**Everything is stored on your device.** No servers, no accounts, no telemetry. AI features use your own key (Google Gemini); requests go directly from your app to that provider — we are not in the middle.

**Free** — no account, no sign-up:
- 3 audits per month
- up to 20 AI generations per month

**Pro (one-time, via Paddle)**: Everything in Free, no monthly limits ($20 once).

**FAQ**

- **Does it crawl my site?** No. v1 audits the HTML you paste, in your browser. It does not run a crawler or fetch pages for you.
- **Where is my audit stored?** On your device in IndexedDB. Nothing is uploaded to us; AI sends only the current audit summary from your browser to your provider.
- **Does it use AI?** Optionally — improvement priorities with your own Gemini key. Requests go directly from your browser to Google; we are not in the middle.
- **What does Pro cost?** $20 one-time, no subscription.

## Keywords (8)

local seo, seo audit, on-page, meta description, title tag, schema, structured data, smb

## Screenshots (1920×1080, English captions — CAPTURE ON A REAL DEVICE BEFORE SUBMITTING)

| File | Caption |
|---|---|
| `screenshots/01-shot1.png` | Paste a target page URL and its HTML — checks run in your browser, no crawler |
| `screenshots/02-shot2.png` | On-page checks: title, meta description, headings, image alt text, canonical, structured data |
| `screenshots/03-shot3.png` | AI improvement priorities from your own key (per fix: what, why, effort) |
| `screenshots/04-shot4.png` | Client-ready audit report (Markdown export) |
| `screenshots/05-shot5.png` | Local audit history (IndexedDB) |

## Icons

- 44×44 (store), 50×50, 120×120, 192×192, 512×512 (repo `icons/`, all generated at assembly).
- Design: product icon glyph, no text.

## Legal / privacy URLs (live)

- Privacy policy: https://lm203688.github.io/localseoscan-lx/pages/privacy.html
- Terms of service: https://lm203688.github.io/localseoscan-lx/pages/terms.html
- Refund policy: https://lm203688.github.io/localseoscan-lx/pages/refund.html

## Release notes

v1.0.0 initial release.

## Open item — out-of-band Paddle (O3)

The Pro upgrade is purchased through **Paddle** (out-of-band checkout), not Microsoft IAP. This path is validated live on PicPress Pro and TextLoom (both MSIX + out-of-band Paddle). If certification flags in-app payments, submit the free-tier store build and keep the PWA (with Paddle Pro) as the full version.
