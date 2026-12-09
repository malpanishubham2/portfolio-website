# portfolio-website

Personal portfolio for Shubham Malpani at https://shubhammalpani.com. One self-contained `index.html`, no build step, no dependencies, hosted on Vercel (deploys from `main`).

## Hard rules

- **No invented facts.** Every claim on the page, in the JSON-LD, and in `llms.txt` must come from Shubham or from `../memory.md` (the job-search source of truth). If a fact is not there, ask.
- **Keep these in sync** whenever a role, title, metric or link changes: the timeline in `index.html`, the JSON-LD `Person` block in `<head>`, `llms.txt`, and `sitemap.xml` `<lastmod>`.
- **Security headers live in `vercel.json`.** The CSP allows same-origin only. Adding any external script, font, image, iframe or API call means updating the CSP in the same change, or it will silently break in production.
- **No `innerHTML` with anything a visitor can influence** (URL, hash, input). Use `textContent`. Escape anything that goes into a selector with `CSS.escape`.
- Text on light backgrounds uses `--gold-ink` / `--teal-ink`, not `--gold-deep` / `--teal-mid` (those fail WCAG AA as text). Small text must reach 4.5:1.

## Before opening a PR

1. Serve locally: `python3 -m http.server 8000`, open http://localhost:8000/.
2. Run Lighthouse (mobile). Accessibility, Best Practices, SEO and Agentic Browsing should all be 100 on the deployed site (Best Practices reads 96 locally only because the Vercel analytics scripts don't exist off Vercel).
3. Check the browser console for CSP violations.
4. Commit messages follow `type: description` (feat, fix, docs, chore).

## Layout

- `index.html` — all markup, CSS (`<style>`) and JS (`<script>`)
- `assets/` — portrait, self-hosted fonts
- `resume.pdf` — linked from the hero and contact
- `vercel.json` — security headers only (no rewrites, no caching rules)
- `robots.txt`, `sitemap.xml`, `llms.txt` — crawler and AI-assistant discovery
