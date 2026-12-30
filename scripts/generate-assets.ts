import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const BRAND_DIR = path.join(ROOT, "public", "brand");
const IMG_DIR = path.join(ROOT, "public", "images");
fs.mkdirSync(BRAND_DIR, { recursive: true });
fs.mkdirSync(IMG_DIR, { recursive: true });

fs.writeFileSync(
  path.join(BRAND_DIR, "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" fill="#1E1B4B"/><rect x="8" y="8" width="48" height="48" fill="none" stroke="#C4B5FD" stroke-width="1.5"/><text x="32" y="43" text-anchor="middle" fill="#FAF7F2" font-family="Georgia, serif" font-size="32">N</text></svg>`,
  "utf8"
);
fs.writeFileSync(
  path.join(BRAND_DIR, "nila-mark.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 36" width="180" height="36"><rect x="2" y="4" width="28" height="28" fill="#1E1B4B"/><text x="16" y="24" text-anchor="middle" fill="#FAF7F2" font-family="Georgia, serif" font-size="18">N</text><text x="40" y="24" fill="#1E1B4B" font-family="Georgia, serif" font-size="18" letter-spacing="0.16em">NILA ASSAY</text></svg>`,
  "utf8"
);

function buildSpecimenSvg(opts: { code: string; sym: string; label: string; tint?: string; isKit?: boolean }): string {
  const tint = opts.tint ?? "#EEEAFD";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
    <rect width="800" height="800" fill="#FAF7F2"/>
    <rect x="34" y="34" width="732" height="732" fill="${tint}" fill-opacity="0.45" stroke="#1E1B4B" stroke-width="1.5"/>
    <rect x="46" y="46" width="708" height="708" fill="none" stroke="#1E1B4B" stroke-opacity="0.28" stroke-width="1"/>
    <!-- Periodic-style specimen badge -->
    <rect x="74" y="74" width="78" height="78" fill="#1E1B4B"/>
    <text x="113" y="124" text-anchor="middle" fill="#FAF7F2" font-family="Georgia, serif" font-size="34">${opts.sym}</text>
    <text x="726" y="106" text-anchor="end" fill="#1E1B4B" font-family="monospace" font-size="14" letter-spacing="2">SPECIMEN · ${opts.code}</text>
    <text x="726" y="132" text-anchor="end" fill="#5B5494" font-family="monospace" font-size="12">WATERMARKED DEMO ART</text>
    <line x1="74" y1="176" x2="726" y2="176" stroke="#1E1B4B" stroke-opacity="0.25" stroke-width="1"/>
    ${
      opts.isKit
        ? `<g>
             <rect x="210" y="256" width="380" height="270" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="2.5"/>
             <rect x="210" y="256" width="380" height="58" fill="#1E1B4B"/>
             <text x="236" y="292" fill="#EEEAFD" font-family="Georgia, serif" font-size="22" letter-spacing="4">NILA ASSAY</text>
             <text x="236" y="378" fill="#1E1B4B" font-family="Georgia, serif" font-size="52">${opts.code}</text>
             <text x="236" y="416" fill="#4C467A" font-family="system-ui, sans-serif" font-size="20">${opts.label}</text>
             <line x1="236" y1="448" x2="564" y2="448" stroke="#D5CEE3" stroke-width="1.5"/>
             <text x="236" y="484" fill="#5B5494" font-family="monospace" font-size="13">ANALYTICAL PACK MOCKUP · INR DEMO</text>
           </g>`
        : `<g>
             <ellipse cx="400" cy="566" rx="110" ry="15" fill="#1E1B4B" opacity="0.12"/>
             <rect x="342" y="218" width="116" height="34" fill="#1E1B4B"/>
             <rect x="334" y="252" width="132" height="24" fill="#DDD6FE" stroke="#1E1B4B" stroke-width="1.5"/>
             <path d="M346 276 H454 V302 C454 322 490 332 490 356 V538 C490 554 476 566 456 566 H344 C324 566 310 554 310 538 V356 C310 332 346 322 346 302 Z" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="2.5"/>
             <rect x="310" y="366" width="180" height="148" fill="#FAF7F2" stroke="#1E1B4B" stroke-width="1.2"/>
             <rect x="310" y="366" width="180" height="10" fill="#1E1B4B"/>
             <text x="400" y="408" text-anchor="middle" fill="#5B5494" font-family="monospace" font-size="11" letter-spacing="2.4">NILA ASSAY</text>
             <text x="400" y="454" text-anchor="middle" fill="#1E1B4B" font-family="Georgia, serif" font-size="36">${opts.code}</text>
             <text x="400" y="482" text-anchor="middle" fill="#4C467A" font-family="system-ui, sans-serif" font-size="13">${opts.label}</text>
           </g>`
    }
    <line x1="74" y1="628" x2="726" y2="628" stroke="#1E1B4B" stroke-opacity="0.25" stroke-width="1"/>
    <text x="74" y="672" fill="#1E1B4B" font-family="Georgia, serif" font-size="28">${opts.code} · ${opts.label}</text>
    <text x="74" y="704" fill="#5B5494" font-family="monospace" font-size="12" letter-spacing="1.8">ORIGINAL BROADSHEET ILLUSTRATION · FICTIONAL DATA</text>
  </svg>`;
}

const items = [
  { file: "nila-specimen.webp", code: "NLA-26", sym: "Nl", label: "Batch Reference Specimen", isKit: true },
  { file: "prod-nl-101.webp", code: "NL-101", sym: "St", label: "Standard Reference" },
  { file: "prod-nl-102.webp", code: "NL-102", sym: "Ct", label: "Control Fragment", tint: "#E6E2F8" },
  { file: "prod-nl-103.webp", code: "NL-103", sym: "Cy", label: "Cyclic Standard" },
  { file: "prod-nl-104.webp", code: "NL-104", sym: "Lm", label: "Linear Marker", tint: "#F0ECFB" },
  { file: "prod-nl-201.webp", code: "NL-201", sym: "As", label: "Assay Standard" },
  { file: "prod-nl-202.webp", code: "NL-202", sym: "Gr", label: "Gradient Ref" },
  { file: "prod-nl-203.webp", code: "NL-203", sym: "Ar", label: "Archived Lot (OOS)", tint: "#F5ECE2" },
  { file: "prod-nl-204.webp", code: "NL-204", sym: "Pd", label: "Pending Batch Doc", tint: "#ECEAF2" },
  { file: "prod-nl-301.webp", code: "NL-301", sym: "K3", label: "Tri-Pack Kit", isKit: true },
  { file: "prod-nl-302.webp", code: "NL-302", sym: "K4", label: "Quartet Kit", isKit: true },
  { file: "prod-nl-303.webp", code: "NL-303", sym: "Tr", label: "Ledger Tray", isKit: true },
  { file: "prod-nl-401.webp", code: "NL-401", sym: "Cs", label: "Archive Case", isKit: true },
  { file: "prod-nl-402.webp", code: "NL-402", sym: "Lg", label: "Lot Label Set", isKit: true },
  { file: "prod-nl-403.webp", code: "NL-403", sym: "Sl", label: "Transit Sleeve", isKit: true },
];

async function main() {
  for (const it of items) {
    await sharp(Buffer.from(buildSpecimenSvg(it))).resize(800, 800).webp({ quality: 88 }).toFile(path.join(IMG_DIR, it.file));
  }
  console.log(`Generated ${items.length} Nila Assay specimen WebP illustrations.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
