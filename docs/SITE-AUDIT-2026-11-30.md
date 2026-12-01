# Meri Sukhna site audit — 30 November 2026

## Scope and evidence

- Reviewed the static HTML/CSS/JavaScript repository, the Ardaas form, homepage and mobile layouts, the attached 37-keyword research sheet, and the public server's `/backend/README.md`, `robots.txt` and sitemap index responses.
- `node tools/check-publication.cjs` passes its 16 article source checks. `python tools/audit-static.py` checks 22 public pages and reports zero missing local links, fragments, image alternatives, explicit form labels, duplicate IDs, malformed JSON-LD, or unsafe new-tab links.
- Browser previews at desktop and 375px mobile width showed no horizontal overflow or broken images. The Ardaas form's known Sukhmani Sahib estimate and upper-end at-home Sehaj Paath estimate were checked in INR in the preceding implementation pass.
- The live server returned HTTP 403 for `/backend/README.md`; the public robots and sitemap index files loaded. PR #4 merged to `main` and Hostinger deployed it. The homepage script cache fix deployed as commit `f12979ee` and the live WhatsApp link was checked.
- Hostinger's post-deployment speed test scored **76 mobile** (LCP 6.6 s, FCP 1.8 s, TBT 0 ms, CLS 0) and **98 desktop** (LCP 1.1 s, FCP 0.5 s, TBT 0 ms, CLS 0.019) on the homepage, measured 30 November 2026. These lab results are not field Core Web Vitals or a complete SEO/accessibility Lighthouse audit.

## Decisions about the suggested tools

| Tool | Decision | Reason |
| --- | --- | --- |
| shadcn/ui, Magic UI, Aceternity UI, KokonutUI | Do not install | Their React/Tailwind component patterns would require a framework, build pipeline and dependencies for a static site. Retain the existing design system and improve the actual form. |
| Knip, dependency-cruiser | Do not run yet | This repository has no `package.json`, import graph or installed application dependencies. A custom static page check fits its HTML script/link graph. |
| ESLint | Consider when JavaScript modules grow | `node --check` checks current script syntax. Add a linter with a pinned development dependency and narrowly scoped configuration if the codebase expands. |
| Lighthouse / Unlighthouse | Next measured pass | No Lighthouse package was installed in this environment. Hostinger's homepage speed test supplies the performance measurements above, but a Lighthouse JSON report for SEO/accessibility and individual pages is still needed. |
| axe-core / Pa11y | Run in a browser-enabled CI later | Static checks found no missing image alternatives or form labels, but cannot establish color contrast, keyboard behavior or screen-reader correctness. |
| npm audit / pip-audit | Not applicable | There is no npm lockfile or Python dependency manifest for the public site. |
| Helmet | Not applicable | Helmet configures Node/Express responses; this site uses static hosting and `.htaccess` headers. |
| OWASP ZAP | Passive review only | Do not run a broad active scan against the production booking site without a controlled scope and maintenance window. |
| Gitleaks | Not installed | A narrow scan of tracked files found no private-key block, GitHub token or Supabase secret-key pattern. That is not equivalent to a full history scan. |

## Priorities

1. **Improve the measured mobile LCP.** The homepage 6.6 s mobile LCP is the clearest performance issue. Capture Lighthouse JSON for `/`, `/customize` and `/faq`, identify the LCP element and network waterfall, then optimize its image delivery or critical rendering path and rerun the same pages. The 1920x1440 hero image is 922 KB on disk; verify which `srcset` candidate is fetched on real devices before changing it.
2. **Make pricing obvious on mobile.** The currency and CAD 79.99 coordination summary was below the entire form. It is now ordered before the inputs at narrow widths so the visitor can set currency first.
3. **Target Ardaas search intent without thin country pages.** The homepage title and description now focus on online Ardaas. The sheet's “Book Ardaas Online”, “Online Ardaas in Punjab” and Canada/USA/UK variants should resolve to one thorough Ardaas service experience, with country details where genuinely different. Use the booking page for conversion and link to it from helpful guides.
4. **Build content in clusters.** A Paath guide can answer Akhand, Sukhmani and Sehaj process/price questions, while separate educational articles answer Ardaas versus Paath, Deg, Langar and Rumala Sahib. Update the existing Gurudwara history pages only with verified local facts and links to the Ardaas flow. Avoid generating near-identical location or country pages.
5. **Improve verifiable trust information.** The trust graphic should be supported by permission or evidence of actual arrangements. Add real business identity, contact process, editorial ownership, documented price update dates and clear refund/payment terms when available. Do not invent Gurudwara endorsements, reviews or `Review` schema.
6. **Maintain static security boundaries.** The Apache configuration blocks `/backend/` and provides `nosniff`, frame denial, a referrer policy and HSTS. Confirm the production host continues serving these headers after every deployment. Keep account authorization in Supabase policies and do not treat browser-side validation or CSP as authorization.

## Measurement limits

No Lighthouse JSON, axe-core, Pa11y, ZAP active scan, npm audit, pip-audit, Knip or dependency-cruiser result is claimed here. Core Web Vitals field data and Google ranking/indexing require Google Search Console or CrUX. The Hostinger speed results are one lab measurement and can vary between runs.
