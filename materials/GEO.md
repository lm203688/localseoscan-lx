## LocalSeoScan — GEO materials
### Structured data (JSON-LD)
```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "LocalSeoScan",
  "description": "Paste a target page URL and its HTML, run on-page checks in your browser (title, meta description, headings, image alt, canonical, structured data), get AI improvement priorities with your own key, and export a client-ready audit report. No servers, no accounts, no telemetry.",
  "applicationCategory": "Productivity",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "20",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock"
  },
  "featureList": [
    "Paste a target page URL and its HTML — checks run in your browser, no crawler",
    "On-page checks: title, meta description, headings, image alt text, canonical, structured data",
    "AI improvement priorities from your own key (per fix: what, why, effort)",
    "Client-ready audit report (Markdown export)",
    "Local audit history (IndexedDB)",
    "Scope note: on-page layer, not a full-site crawl"
  ]
}
```
### Verified facts
- **Storage**: Local by default (IndexedDB)
- **AI**: Bring-your-own-key Gemini — we are not in the middle
- **Export**: Markdown audit report
- **Price**: $20 one-time (Pro); Free tier with soft monthly limits
- **Privacy**: No servers, no accounts, no telemetry
### Comparison
**LocalSeoScan vs desktop SEO crawlers**


| LocalSeoScan | Desktop SEO crawler |
| --- | --- |
| $20 once | $79–219 one-time (typical) |
| Runs in the browser on pasted HTML | Desktop install, deep crawl |
### FAQ
**Q: Does it crawl my site?**

No. v1 audits the HTML you paste, in your browser. It does not run a crawler or fetch pages for you.

**Q: Where is my audit stored?**

On your device in IndexedDB. Nothing is uploaded to us; AI sends only the current audit summary from your browser to your provider.

**Q: Does it use AI?**

Optionally — improvement priorities with your own Gemini key. Requests go directly from your browser to Google; we are not in the middle.

**Q: What does Pro cost?**

$20 one-time, no subscription.

### Differentiator
One-time price + browser-side on-page audit with a client-readable report and BYOK AI priorities, without a desktop install or a per-page crawl cost.
