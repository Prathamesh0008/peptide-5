# Nila Assay — Standalone Batch Documentation & Pricing Storefront (Port 3004)

Independent Next.js App Router storefront styled as a warm-paper, indigo-ink and pale-lilac analytical ledger with batch lookup disclosures, watermarked sample PDF downloads and pack-price tier comparison.

## Commands (Windows PowerShell)

```powershell
npm.cmd ci
npm.cmd run setup
npm.cmd run create-admin
npm.cmd run dev        # http://127.0.0.1:3004
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd start      # http://127.0.0.1:3004
```

## Editing Guide

- Brand, nav, notice gate (default `false`), volume tiers (`1 / 3 -5% / 5 -10% / 10 -20%`): `src/config/site.ts`
- Warm paper / indigo / lilac theme tokens: `src/app/globals.css`, fonts (`Cormorant Garamond`, `Work Sans`, `JetBrains Mono`) in `src/app/layout.tsx`
- Batch lookup disclosure: `src/features/documents/BatchLookupSection.tsx`
- Pack-price comparison calculator (no dosing/preparation guidance): `src/features/tools/PackPriceComparison.tsx`
- Seed batches & variants: `src/server/seed-data.ts`; live edits in `/admin` (`data/nila-assay.sqlite`)
