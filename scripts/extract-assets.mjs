import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const ASSETS = [
  // Official Brand Fonts (Vipnagorgialla)
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/05/Vipnagorgialla-Bd-It.otf",
    dest: "public/fonts/Vipnagorgialla-Bd-It.otf",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/05/Vipnagorgialla-Bd.otf",
    dest: "public/fonts/Vipnagorgialla-Bd.otf",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/05/Vipnagorgialla-Rg.otf",
    dest: "public/fonts/Vipnagorgialla-Rg.otf",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/05/Vipnagorgialla-Rg-It.otf",
    dest: "public/fonts/Vipnagorgialla-Rg-It.otf",
  },

  // Official Brand Logos & Textures
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/BRAY-ELECTRIC-LLC-LOGO.png",
    dest: "public/images/bray-logo.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2024/06/croped.png",
    dest: "public/images/bray-logo-footer.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/orange.png",
    dest: "public/images/texture-orange.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2024/06/green.png",
    dest: "public/images/texture-green.png",
  },

  // Home Page Photography
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/test-pic-scaled.png",
    dest: "public/images/hero-pendant-lighting.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/Licensed-by-the-book.png",
    dest: "public/images/licensed-by-the-book.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/licensed-electrician-client-handshake-scaled.jpg",
    dest: "public/images/client-handshake.jpg",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/residential-electrician-lee-collier-counties.png",
    dest: "public/images/residential-swfl.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/Florida-Statewide-Electrical-Panel-Maintenance.png",
    dest: "public/images/commercial-panel-maintenance.png",
  },

  // Residential Page Photography
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/modern-industrial-pendant-lighting-1.png",
    dest: "public/images/residential-hero.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/licensed-commercial-electrician-bray-electric-1.png",
    dest: "public/images/service-lighting-fans.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/pexels-annaszakaria-10871929-scaled.jpg",
    dest: "public/images/service-panel-upgrade.jpg",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/pexels-abdulkadir-muhammad-sani-2150944758-32713414-scaled.jpg",
    dest: "public/images/service-generator.jpg",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/Eaton-EVcharger-BTS-HFR2-Photo-18-scaled-1.jpeg",
    dest: "public/images/service-ev-charger.jpg",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/pexels-ranjeet-860714737-27928762-scaled.jpg",
    dest: "public/images/service-surge-protection.jpg",
  },

  // Commercial & Contact Photography
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/05/electrical-planning-1-scaled.png",
    dest: "public/images/commercial-hero.png",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/pexels-cristian-rojas-8853512-scaled.jpg",
    dest: "public/images/contact-hero.jpg",
  },
  {
    url: "https://www.brayelectricfl.com/wp-content/uploads/2026/04/Residential-Electrical-Wiring.png",
    dest: "public/images/about-wiring.png",
  },
];

async function downloadAsset({ url, dest }) {
  const fullPath = path.join(ROOT, dest);
  await mkdir(path.dirname(fullPath), { recursive: true });

  if (existsSync(fullPath)) {
    return { dest, status: "cached" };
  }

  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; BrayElectricAssetExtractor/1.0)",
    },
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(fullPath, buffer);
  return { dest, status: "downloaded", bytes: buffer.length };
}

async function main() {
  console.log(`Extracting ${ASSETS.length} assets from brayelectricfl.com...`);
  const results = await Promise.allSettled(ASSETS.map(downloadAsset));
  let ok = 0;
  let failed = 0;

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (r.status === "fulfilled") {
      ok++;
      const kb = r.value.bytes ? ` (${(r.value.bytes / 1024).toFixed(1)} KB)` : "";
      console.log(`  [OK] ${r.value.dest} — ${r.value.status}${kb}`);
    } else {
      failed++;
      console.error(`  [ERR] ${ASSETS[i].dest}: ${r.reason?.message || r.reason}`);
    }
  }

  console.log(`\nDone: ${ok} succeeded, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main();
