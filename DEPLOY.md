# Deploying to Netlify

## Read this first: it is not a static site

This app renders on the server and has one server function. That function
(`src/lib/mailchimp.functions.ts`) holds the Mailchimp API key, hashes the email
address and calls the Mailchimp API. **Three things depend on it:**

- the Islamic Will guide request,
- the legacy intention step,
- the team enquiry form.

So a static-only deploy would leave a lead-capture page where nothing can be
captured — and it would fail silently, looking fine while losing every submission.
That rules out one deployment method and is the reason for everything below.

---

## The settings

| Setting | Value |
|---|---|
| **Build command** | `npm run build` |
| **Publish directory** | `dist` |
| **Functions directory** | `.netlify/functions-internal` |
| **Node version** | 22 |

All four are already committed in `netlify.toml`, so Netlify picks them up on its
own. You should not need to type them into the dashboard.

### Environment variables

| Name | Required | Where to set it |
|---|---|---|
| `MAILCHIMP_API_KEY` | **Yes** | Netlify → Site configuration → Environment variables |
| `NITRO_PRESET` | Already set | `netlify.toml`. Do not remove it — see below. |

`MAILCHIMP_API_KEY` is a **secret**. It is read via `process.env` inside a server
function, so it never enters the client bundle. Do not rename it with a `VITE_`
prefix: this project injects `VITE_*` variables into client JavaScript, so a
`VITE_MAILCHIMP_API_KEY` would be published to every visitor and would need
rotating immediately.

The Mailchimp data centre is parsed from the key's own `-usNN` suffix, so there is
no separate region variable.

**If you deploy without the key, the site still works.** The forms fail closed:
the function returns `server_misconfigured`, the page shows its normal error
message, and nothing is lost silently. Set the key and the forms start working with
no redeploy needed.

---

## How to deploy

### Option A — Git, recommended

1. Push this repository to GitHub.
2. Netlify → Add new site → Import an existing project → pick the repo.
3. Leave the build settings alone. `netlify.toml` already has them.
4. Add `MAILCHIMP_API_KEY` under Environment variables.
5. Deploy.

Netlify runs the build, finds the generated function in
`.netlify/functions-internal`, and wires the routing itself. Nothing else to do.

### Option B — Netlify CLI

```bash
npm install
npm run build
npx netlify deploy --prod
```

Run it from the project root so the CLI reads `netlify.toml`. Set the environment
variable in the dashboard first, or pass it with `--context`.

### Option C — drag and drop: do not use this one

Dragging a folder or ZIP into the Netlify UI deploys a **publish directory only**,
with no build step and no framework function detection. For this app that produces
a site where every form is broken, because the SSR function never gets deployed.
`dist/` also contains no HTML at all — every route is server-rendered — so a
drag-and-drop deploy would 404 on the home page.

Use Option A or B.

---

## Why `NITRO_PRESET` matters

The build is driven by Nitro, and in this project its default target is
**Cloudflare Workers** (it is a Lovable-generated project, and that is Lovable's
default). Left alone, `npm run build` emits a Cloudflare worker plus a
`wrangler.json`, and nothing is deployable to Netlify.

`NITRO_PRESET = "netlify"` in `netlify.toml` redirects it. With it set, the build
produces:

- `dist/` — static assets, `_headers`, `robots.txt`
- `.netlify/functions-internal/server/` — the SSR function

Routing needs no `_redirects` entry. The Netlify preset writes its own function
config into `server/server.mjs` declaring `path: "/*"` with `preferStatic: true`,
so static files win and everything else falls through to SSR. **The generated
`_redirects` file being empty is expected and correct** — don't "fix" it.

Inside Lovable this setting is ignored: Lovable forces the Cloudflare target for
its own preview. So `netlify.toml` does not break the Lovable workflow.

---

## What was verified before handover

- `tsc --noEmit` clean, `eslint` clean (0 errors), production build clean.
- **The built SSR function was invoked directly** and returns HTTP 200 with a
  71KB rendered document containing the hero, the intention step, the
  With/Without a Will section and the solicitor express lane.
- An unknown route returns 404 and still renders a document, not a stack trace.
- No `fonts.googleapis.com` or `fonts.gstatic.com` in the output. No Lovable
  `__l5e` CDN pointers. No leaked `AWAITING` placeholders. No API key in the HTML.
- All 22 asset references are root-relative `/assets/...`. The only absolute URLs
  are outbound links (GOV.UK, the Charity Commission register, the Law Society,
  the SRA, zahratrust.com, the app stores and social).
- Dev-only code is stripped: the banned-copy scanner and the placeholder warnings
  are behind `import.meta.env.DEV` and appear in **zero** production files.

### One bug this work uncovered

The client was sending five submission actions while the server-side validator
accepted three. **`legacy_intention_*` and `guide_request_post` were both rejected**,
which means the intention step — the highest-value action on the page — would have
failed on submit in production with a generic error. The action list is now a single
exported object that the validator derives from, so client and server cannot drift
apart again. The postal path also collected an address and threw it away; it now
sends it.

---

## The questionnaire's form registration

`/questionnaire` submits to **Netlify Forms**, and Netlify discovers a form by
parsing static HTML at deploy time. This site is server-rendered, so there is no
static page containing the form. `public/__forms.html` exists purely to declare
it, and the client POSTs to that path.

That file is **generated** from `FIELD_NAMES` in
`src/legacy-questionnaire/lib/fields.ts`:

```bash
npm run gen:forms
```

`npm run check:forms` runs as part of `npm run build` and fails the build if the
committed file has drifted, or if any step writes a field that `FIELD_NAMES` does
not declare. Both guards exist because **Netlify silently discards undeclared
fields and still returns 200**: the submission looks successful and arrives
missing answers, with nothing in any log. Add a field in `fields.ts` and nowhere
else, then regenerate.

Before this was in place, `api.ts` had been POSTing to a `/__forms.html` that did
not exist, so no questionnaire submission could ever have been captured.

## After the first deploy

1. **Set `MAILCHIMP_API_KEY`** and submit the guide form once. Confirm the contact
   appears in the Mailchimp audience with tags `LEGACY-PROGRAM`,
   `LEGACY-GUIDE-DOWNLOAD`, `REGION-UK` and a `SOURCE-*` tag.
2. **Submit the intention form** and confirm a `LEGACY-INTENTION-*` tag. This is
   the action worth the most and the one that was broken, so test it explicitly.
3. **Complete the questionnaire once, end to end.** Two things must both happen,
   and they are independent:
   - the submission appears under **Site → Forms → `legacy-of-zahra`** with every
     field populated, including `applicantPhone` and `termsAccepted`;
   - the contact is tagged **`LEGACY-WILL-FORM-COMPLETE`** in Mailchimp, which is
     the trigger Beacon uses to create the call task for Fatima.
   If the tag is missing but the form entry is present, the answers are safe and
   the follow-up has to be picked up by hand from the Forms inbox. The browser
   console logs a warning saying exactly that.
4. **Point the form notification** at TZT's real destination. Netlify → Forms →
   Notifications. Until this is done, `notifyInbox` on the payload is only a
   label; nobody is emailed when a questionnaire arrives.
5. **Indexing.** `public/robots.txt` allows crawling and disallows
   `/questionnaire` and `/__forms.html`. The questionnaire route also sets a
   `noindex` meta tag and `netlify.toml` sets `X-Robots-Tag` on both paths. All
   three are deliberate: `robots.txt` only asks politely and a meta tag needs the
   page rendered. **Keep all three until final sign-off.** If the whole site has
   to go live before legal sign-off, follow the instructions in `robots.txt`.
6. **Analytics.** The page emits events to `window.dataLayer` and a
   `tzt:analytics` DOM event but no tag manager is installed. If you add GTM,
   its origin must be added to `script-src` and `connect-src` in the
   `Content-Security-Policy` in `netlify.toml`, or it will be blocked.
7. **Headers.** `netlify.toml` sets HSTS, `X-Frame-Options: DENY` and a CSP. If
   anyone needs to embed this page in an iframe, both of those have to be relaxed.

## Things that are configuration, not deployment

Approval flags live in `src/config/flags.ts` and the named contact in
`src/config/contact.ts`. They are deliberately code rather than environment
variables, because each one gates content awaiting sign-off and flipping one
should be a reviewed commit, not a dashboard toggle. `docs/HANDOVER.md` lists what
unblocks each one — including the **17 August contact swap**.
