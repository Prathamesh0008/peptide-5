# AGENTS.md — Nila Assay (`04-indigo-peptides`)

- Standalone Next.js `16.5.3` / React `19.3.1` / TypeScript `5.9.3` / Tailwind `4.3.5` / GSAP `3.15.1` app on port `3004`.
- Cookies: `nila_assay_session`; localStorage: `nila_assay_v1_*`; database: `./data/nila-assay.sqlite`.
- Keep `/tools/pack-calculator` strictly scoped to pack-cost / volume-tier comparison — never add dosing, dilution or treatment advice.
- Keep all sample PDFs watermarked and all checkout/tier math driven by `src/lib/money.ts`.
- Verify with `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, and `npm.cmd run build`.
