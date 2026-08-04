/**
 * Generates public/__forms.html from FIELD_NAMES in the questionnaire.
 *
 * Why this file has to exist at all
 * --------------------------------
 * Netlify Forms works by parsing the deployed site's static HTML at deploy time
 * and registering any <form netlify> it finds. This site is server-rendered, so
 * there is no static page containing the questionnaire markup for Netlify to
 * read. The documented pattern for SSR sites is a standalone static HTML file
 * whose only job is to declare the form's shape, with the client POSTing to
 * that file's path.
 *
 * src/legacy-questionnaire/lib/api.ts has been POSTing to /__forms.html since
 * the questionnaire was copied into this repo, but the file was never created,
 * so no form was ever registered and no submission could ever have been
 * captured. It went unnoticed because the /questionnaire route is gated behind
 * an approval flag and redirects away.
 *
 * Why generated rather than hand-written
 * -------------------------------------
 * Netlify silently discards fields that the static form did not declare. The
 * submission still returns 200; it just arrives missing answers. That failure
 * is invisible in testing and permanent in the data, which is the worst
 * combination for a form capturing someone's family details once. Generating
 * the file from the same array the submit handler uses removes the class of bug
 * instead of documenting it.
 *
 * Run `npm run gen:forms` after adding a field. `npm run check:forms` runs in
 * the build and fails if the committed file is stale.
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const FIELDS_TS = resolve(root, "src/legacy-questionnaire/lib/fields.ts");
const QUESTIONNAIRE_DIR = resolve(root, "src/legacy-questionnaire");
const OUT = resolve(root, "public/__forms.html");

/**
 * Every field name the form actually writes, found by scanning for
 * react-hook-form calls across the questionnaire.
 *
 * This is the check that matters. Keeping the generated HTML in step with
 * FIELD_NAMES is mechanical; the real failure is a step that registers a field
 * nobody added to FIELD_NAMES, because then the supporter answers a question,
 * the POST carries it, Netlify drops it for being undeclared, and the answer is
 * gone with a 200 response and nothing in any log. That is exactly what had
 * happened to `termsAccepted`, a required tick on two screens whose acceptance
 * was never recorded anywhere.
 */
function fieldsWrittenByForm(dir) {
  const used = new Set();
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, entry.name);
      if (entry.isDirectory()) {
        walk(p);
      } else if (/\.tsx?$/.test(entry.name)) {
        const s = readFileSync(p, "utf8");
        for (const m of s.matchAll(
          /form\.(?:register|setValue|watch|getValues)\(\s*"([A-Za-z][A-Za-z0-9_]*)"/g,
        )) {
          used.add(m[1]);
        }
      }
    }
  };
  walk(dir);
  return used;
}

/**
 * Pull the string literals out of `export const FIELD_NAMES = [ ... ] as const;`.
 *
 * Deliberately strict: comments inside the array are stripped first so a field
 * name mentioned in prose cannot be mistaken for a real entry, and anything
 * that does not look like the expected shape throws rather than emitting a
 * partial form.
 */
export function parseFieldNames(source) {
  const start = source.indexOf("FIELD_NAMES = [");
  if (start === -1) throw new Error("Could not find `FIELD_NAMES = [` in fields.ts");
  const open = source.indexOf("[", start);
  const close = source.indexOf("] as const", open);
  if (close === -1) throw new Error("Could not find `] as const` closing FIELD_NAMES");

  const body = source
    .slice(open + 1, close)
    // Strip /* block */ and // line comments before reading literals, so a
    // field name quoted in an explanatory comment is not captured as a field.
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "");

  const names = [...body.matchAll(/"([A-Za-z][A-Za-z0-9_-]*)"/g)].map((m) => m[1]);
  if (names.length < 20) {
    throw new Error(`Parsed only ${names.length} field names, which looks wrong. Aborting.`);
  }
  const dupes = names.filter((n, i) => names.indexOf(n) !== i);
  if (dupes.length) throw new Error(`Duplicate field names: ${[...new Set(dupes)].join(", ")}`);
  return names;
}

export function parseFormName(source) {
  const m = source.match(/NETLIFY_FORM_NAME\s*=\s*"([^"]+)"/);
  if (!m) throw new Error("Could not find NETLIFY_FORM_NAME in fields.ts");
  return m[1];
}

export function renderFormsHtml(formName, fields) {
  const inputs = fields.map((f) => `      <input type="text" name="${f}" />`).join("\n");
  return `<!doctype html>
<!--
  GENERATED FILE. Do not edit by hand.
  Run \`npm run gen:forms\` after changing FIELD_NAMES in
  src/legacy-questionnaire/lib/fields.ts.

  This page exists only so Netlify can register the questionnaire's form and its
  fields at deploy time. It is never shown to anyone: the questionnaire is a
  server-rendered React route, and it POSTs to this file's path. Netlify drops
  any submitted field that is not declared below, so every name here must match
  FIELD_NAMES exactly.
-->
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Form handler</title>
    <meta name="robots" content="noindex, nofollow" />
  </head>
  <body>
    <form name="${formName}" data-netlify="true" hidden>
${inputs}
    </form>
  </body>
</html>
`;
}

function main() {
  const source = readFileSync(FIELDS_TS, "utf8");
  const fields = parseFieldNames(source);
  const formName = parseFormName(source);
  const html = renderFormsHtml(formName, fields);

  // Always, in both modes: a field the form writes but has not declared is a
  // silently discarded answer, so it fails the build rather than warning.
  const declared = new Set(fields);
  const undeclared = [...fieldsWrittenByForm(QUESTIONNAIRE_DIR)]
    .filter((f) => !declared.has(f))
    .sort();
  if (undeclared.length) {
    console.error(
      "These fields are written by the questionnaire but missing from FIELD_NAMES.\n" +
        "Netlify discards undeclared fields with a 200 response, so the answers would\n" +
        "be lost with nothing in any log. Add them to fields.ts:\n  " +
        undeclared.join("\n  "),
    );
    process.exit(1);
  }

  const check = process.argv.includes("--check");
  if (check) {
    let existing = null;
    try {
      existing = readFileSync(OUT, "utf8");
    } catch {
      console.error(
        "public/__forms.html is missing. Netlify would register no form and every " +
          "questionnaire submission would be lost. Run `npm run gen:forms`.",
      );
      process.exit(1);
    }
    if (existing !== html) {
      console.error(
        "public/__forms.html is out of date with FIELD_NAMES. Netlify silently drops " +
          "undeclared fields, so submissions would arrive incomplete. Run `npm run gen:forms`.",
      );
      process.exit(1);
    }
    console.log(`public/__forms.html is in sync (${fields.length} fields).`);
    return;
  }

  writeFileSync(OUT, html, "utf8");
  console.log(`Wrote public/__forms.html with ${fields.length} fields for form "${formName}".`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main();
}
