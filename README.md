# Joy Financial Advisory — IMG & Kaiser International Landing Page

Production-ready static landing page for Joy's financial education, Kaiser International long-term healthcare, and wealth-building advisory practice.

## Production Features
- **Zero-Dependency Static Architecture:** Semantic HTML5, modern CSS (with native scroll-driven animations and progressive JS fallbacks), and ES module JavaScript.
- **Security Hardened (`vercel.json`):** Strict Content-Security-Policy, HSTS preload, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and 1-year immutable asset caching.
- **SEO & Social Metadata:** Open Graph, Twitter Card, JSON-LD `FinancialService` schema, SVG favicon, `site.webmanifest`, `robots.txt`, `sitemap.xml`, and branded `404.html`.
- **Interactive Experience:** 3-plane hero depth parallax, cinema-aperture photo reveals, scroll-scrubbed roadmap progress rail, desktop chapter rail, interactive monthly savings estimator, tabbed pillar showcase, accessible native `<details>` FAQ accordion, and consultation booking modal.

## Before Going Live — Quick Customization Checklist
1. Open `script.js` and update `SITE_CONFIG` at the top with Joy's real:
   - `advisorEmail` (e.g., `joy@yourdomain.com`)
   - `formEndpoint` (optional Formspree or Web3Forms URL; when left empty, forms gracefully open a pre-filled `mailto:` draft so no lead is lost)
2. Search `index.html` for `[Placeholder` to replace Joy's bio, client testimonials, phone/Viber number, and social profile URLs.
3. Update the canonical URL in `index.html` and `sitemap.xml` if you connect a custom domain on Vercel.

## Local Preview
Open `index.html` directly or serve locally:
```bash
npx serve .
```
