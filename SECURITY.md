# Security

This is a static personal website with no backend, no forms that submit data, no accounts and no cookies of its own.

## Reporting a problem

If you find a security issue, please email the address linked on https://shubhammalpani.com rather than opening a public issue. I'll reply within a week.

## What's in place

- Content-Security-Policy and other security headers, set in `vercel.json`: same-origin scripts, styles, fonts and connections only; no plugins, no form submissions, and the site cannot be framed by other sites.
- No third-party scripts other than Vercel's own analytics, served from the same origin.
- No visitor input is ever written into the page as HTML.
