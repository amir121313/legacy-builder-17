/**
 * Image optimisation for the official TZT asset pack.
 *
 *   node scripts/optimise-images.mjs
 *
 * Reads the untouched originals from src/assets/source/, writes responsive,
 * modern-format variants into src/assets/optimised/, and generates
 * src/assets/images.ts, which is the only module page code imports.
 *
 * WHY THIS EXISTS
 *
 * The build previously shipped Lovable CDN pointer files (src/assets/*.asset.json
 * resolving to /__l5e/...), which only resolve inside Lovable. Every one of the
 * thirteen referenced images 404d anywhere else, including production builds and
 * local development. Real imports work in both, which is what was asked for.
 *
 * The pack also needs real optimisation rather than a token pass. As delivered it
 * is 4.7MB for sixteen images, and the worst offenders are badly mismatched to how
 * they are used: the logo is a 1315x660 PNG weighing 729KB and renders 50px tall,
 * and several photographs are stored as PNG, which is the wrong container for a
 * photograph and roughly triples its weight.
 *
 * DESIGN DECISIONS
 *
 *   - Output is COMMITTED. sharp is a devDependency used by a developer running
 *     this script, never at deploy time, so no build host needs to compile a
 *     native binary and Lovable only ever sees finished files.
 *   - Originals are kept in src/assets/source/ for provenance and regeneration.
 *     Nothing imports them, and Vite only bundles what is imported, so they cost
 *     nothing in the shipped output.
 *   - NEVER UPSCALE. Several images in the pack are small (225x225, 194x259), and
 *     inventing pixels makes them look worse, not better. A width is skipped when
 *     the source cannot supply it, and the manifest records what actually exists
 *     so srcset never advertises a variant that is a blurry fake.
 *   - AVIF and WebP with an original-format fallback. The fallback is the widest
 *     variant, so a browser without either still gets a correctly sized image
 *     rather than the original.
 *   - Intrinsic dimensions are written into the manifest so every <img> can carry
 *     width and height and reserve its own space. Layout shift on a page this
 *     long is otherwise unavoidable.
 */

import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE_DIR = path.join("src", "assets", "source");
const OUT_DIR = path.join("src", "assets", "optimised");
const MANIFEST = path.join("src", "assets", "images.ts");

/**
 * Widths per role, chosen from how each image is actually laid out rather than a
 * uniform ladder. Serving a 1600px file into a 84px slot is the single biggest
 * waste in the pack as delivered.
 */
/**
 * `useFullResolution` says whether to add the image's own intrinsic width as a
 * top variant when it sits well above the largest ladder step.
 *
 * It matters because much of this pack is mid-sized: a 700px original in a tile
 * that renders around 500px CSS pixels needs every pixel it has for a 2x display,
 * and capping it at 400 would throw away resolution that already exists. It is
 * off for the roles whose render size is known and small, because there a 1315px
 * logo variant would only ever be downloaded and thrown away.
 */
const ROLES = {
  // Full-bleed hero background. Needs to cover a wide viewport.
  hero: { widths: [640, 1024, 1600], quality: 68, useFullResolution: true },
  // Half-width photographic tiles and the gift quad.
  tile: { widths: [400, 800, 1200], quality: 72, useFullResolution: true },
  // Full-width band behind the closing call to action.
  band: { widths: [640, 1280], quality: 66, useFullResolution: false },
  // Rendered at most 150px wide, twice, in nav and footer.
  logo: { widths: [160, 320], quality: 82, useFullResolution: false },
  // Guide cover: 84px in the hero card, a little larger on mobile.
  cover: { widths: [180, 360], quality: 78, useFullResolution: false },
  /*
   * Circular portrait in the contact section, rendered at 180px (150px on mobile).
   *
   * useFullResolution is on so the ladder adapts to whatever source is supplied.
   * The pack ships a 320px copy, which yields 180 and 320: 320 into a 180px slot
   * is 1.78x, just under the 2x a retina screen wants, and imperceptible on a
   * photograph. If a higher resolution copy of the same shot is dropped into
   * src/assets/source/ and `npm run images` is re-run, the 360 and 480 variants
   * generate themselves and srcset picks them up with no code change.
   */
  portrait: { widths: [180, 360, 480], quality: 82, useFullResolution: true },
};

/** Only add the intrinsic width if it is meaningfully bigger than the top step. */
const FULL_RES_THRESHOLD = 1.25;

/**
 * Role per source file. Anything not listed here is still processed as a tile, so
 * adding an image to the pack cannot silently produce nothing.
 */
const ROLE_BY_FILE = {
  "leaving-a-gift-family-legacy.jpg": "hero",
  "zahra-trust-logo.png": "logo",
  "legacy-of-zahra-guide-cover.png": "cover",
  "fatima-circle-320.png": "portrait",
  "tzt-syria-ramadan.png": "band",
};

/** Photographs stored as PNG. Their fallback should be JPEG, not PNG. */
function fallbackFormat(file, role) {
  // The logo needs alpha for the footer's invert filter and for placement on any
  // background, so it stays PNG. Everything else is a photograph.
  if (role === "logo") return "png";
  return "jpeg";
}

function camel(name) {
  return name
    .replace(/\.(png|jpe?g)$/i, "")
    .replace(/[^a-z0-9]+(.)/gi, (_, c) => c.toUpperCase())
    .replace(/^([A-Z])/, (m) => m.toLowerCase());
}

async function main() {
  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });

  const files = (await readdir(SOURCE_DIR)).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();

  if (files.length === 0) {
    throw new Error(`No source images found in ${SOURCE_DIR}`);
  }

  const entries = [];
  let sourceBytes = 0;
  let outputBytes = 0;

  for (const file of files) {
    const role = ROLE_BY_FILE[file] ?? "tile";
    const { widths, quality, useFullResolution } = ROLES[role];
    const input = path.join(SOURCE_DIR, file);
    const image = sharp(input);
    const meta = await image.metadata();
    const base = file.replace(/\.(png|jpe?g)$/i, "");
    const fb = fallbackFormat(file, role);

    sourceBytes += (await stat(input)).size;

    // Never upscale. Cap the ladder at the intrinsic width; if nothing survives,
    // the image is smaller than the smallest step, so serve it at its own size.
    const usable = widths.filter((w) => w <= meta.width);
    if (usable.length === 0) usable.push(meta.width);

    // Top up with the intrinsic width where real resolution is going spare.
    const top = Math.max(...usable);
    if (useFullResolution && meta.width > top * FULL_RES_THRESHOLD) {
      usable.push(meta.width);
    }

    const variants = [];
    for (const w of usable) {
      const h = Math.round((meta.height / meta.width) * w);
      const resized = () => sharp(input).resize({ width: w, withoutEnlargement: true });

      const avifName = `${base}-${w}.avif`;
      const webpName = `${base}-${w}.webp`;
      const fbName = `${base}-${w}.${fb === "jpeg" ? "jpg" : "png"}`;

      const [avif, webp, fallback] = await Promise.all([
        resized()
          .avif({ quality: Math.max(30, quality - 18), effort: 4 })
          .toFile(path.join(OUT_DIR, avifName)),
        resized().webp({ quality }).toFile(path.join(OUT_DIR, webpName)),
        fb === "jpeg"
          ? resized().jpeg({ quality, mozjpeg: true }).toFile(path.join(OUT_DIR, fbName))
          : resized()
              .png({ compressionLevel: 9, palette: true })
              .toFile(path.join(OUT_DIR, fbName)),
      ]);

      outputBytes += avif.size + webp.size + fallback.size;
      variants.push({ w, h, avifName, webpName, fbName });
    }

    entries.push({
      key: camel(file),
      file,
      role,
      intrinsicWidth: meta.width,
      intrinsicHeight: meta.height,
      variants,
    });

    const saved = variants.reduce((n, v) => n + v.w, 0);
    console.log(
      `${file.padEnd(34)} ${role.padEnd(9)} ${meta.width}x${meta.height} -> ${usable.join(", ")} (${saved ? "ok" : "?"})`,
    );
  }

  // ---- generate the manifest ----------------------------------------------

  const importLines = [];
  const objectLines = [];

  for (const e of entries) {
    const varsFor = (kind) =>
      e.variants
        .map((v) => {
          const name = kind === "avif" ? v.avifName : kind === "webp" ? v.webpName : v.fbName;
          const ident = `${e.key}_${kind}_${v.w}`;
          importLines.push(`import ${ident} from "./optimised/${name}";`);
          return `      { src: ${ident}, w: ${v.w} },`;
        })
        .join("\n");

    objectLines.push(`  ${e.key}: {
    alt: ALT.${e.key},
    width: ${e.intrinsicWidth},
    height: ${e.intrinsicHeight},
    avif: [
${varsFor("avif")}
    ],
    webp: [
${varsFor("webp")}
    ],
    fallback: [
${varsFor("fb")}
    ],
  },`);
  }

  const altStub = entries.map((e) => `  ${e.key}: ALT_TEXT.${e.key},`).join("\n");

  const out = `/**
 * GENERATED FILE. Do not edit by hand.
 *
 * Produced by scripts/optimise-images.mjs from the originals in
 * src/assets/source/. To change anything here, change the script or the source
 * images and run:
 *
 *   npm run images
 *
 * Alt text is the one thing that is NOT generated: it lives in
 * src/assets/alt-text.ts, because describing a photograph is editorial work and a
 * generator would only ever produce filenames. See that file.
 */

import { ALT_TEXT } from "./alt-text";

${[...new Set(importLines)].join("\n")}

export type ImageVariant = { src: string; w: number };

export type ImageAsset = {
  /** Editorial alt text. Empty string means decorative, and that is deliberate. */
  alt: string;
  /** Intrinsic dimensions, for reserving space and preventing layout shift. */
  width: number;
  height: number;
  avif: ImageVariant[];
  webp: ImageVariant[];
  fallback: ImageVariant[];
};

const ALT = {
${altStub}
} as const;

export const IMAGES = {
${objectLines.join("\n")}
} satisfies Record<string, ImageAsset>;

export type ImageKey = keyof typeof IMAGES;
`;

  await writeFile(MANIFEST, out, "utf8");

  // Format the generated file with the project's own prettier config, so a
  // regenerated manifest is never the thing that fails lint. Single-element
  // srcset arrays in particular are emitted multi-line here and collapsed by
  // prettier, and hand-fixing generated output would be undone on every run.
  try {
    const { format, resolveConfig } = await import("prettier");
    const config = (await resolveConfig(MANIFEST)) ?? {};
    const pretty = await format(out, { ...config, filepath: MANIFEST });
    await writeFile(MANIFEST, pretty, "utf8");
  } catch (err) {
    console.warn(`Could not format ${MANIFEST}: ${err.message}. Run prettier manually.`);
  }

  const pct = (1 - outputBytes / sourceBytes) * 100;
  console.log(
    `\n${entries.length} images | source ${(sourceBytes / 1024 / 1024).toFixed(2)}MB` +
      ` -> all variants ${(outputBytes / 1024 / 1024).toFixed(2)}MB` +
      ` (${pct.toFixed(0)}% smaller across every format and width combined)`,
  );
  console.log(`Manifest written to ${MANIFEST}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
