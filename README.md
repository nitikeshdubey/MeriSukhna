# MERI SUKHNA website

- index.html: homepage, trust panel and enquiry choices
- customize.html: Ardaas request form with optional seva and one Paath
- blog/: blog index and articles
- assets/css/: page styles (Poppins only)
- assets/css/lovable-design.css: shared Lovable-style visual system, hero photo stack, timeline and card layouts
- gurudwaras.html / faq.html / reviews.html: searchable location guide, service answers and moderated customer stories
- account.html / ludhiana-developer.html: customer accounts (not linked publicly) and the unlisted staff login at /ludhiana-developer
- assets/js/: homepage interactions, Ardaas form, regional pricing, account history and Supabase integration
- backend/: installed SQL migrations, privacy tests and operational setup notes
- partials/: shared navigation/footer source templates
- tools/sync-navigation.cjs: rebuilds the same navigation/footer across all full pages
- tools/audit-static.py: checks public page links, image alternatives, form labels and JSON-LD
- sitemap.xml: preferred search URLs
- blog-*.html and blog.html at root: compatibility redirects for published links

Edit content in its HTML page and behaviour/styles in the matching asset file. Edit shared navigation/footer in partials, then run `node tools/sync-navigation.cjs` and `python tools/audit-static.py` from this folder. Prices are displayed in the visitor's currency when exchange rates are available; the final quote is confirmed on WhatsApp. See backend/README.md for accounts, private storage and staff setup.
