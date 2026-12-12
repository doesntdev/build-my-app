# The Long Table · one shared potluck board

A React/Vite UI, TypeScript Worker and six D1 slots. No account, mail,
uploads, hosted database, environment secrets or OAuth needed for local use.
Copy this directory **including `.gitignore`** to a new, empty app workspace.
Do not install dependencies inside the skill. Use a supported Node LTS (22.19+
or 24+) and npm. From the copy:

```sh
npm ci --ignore-scripts
npm run dev
```

Open the printed loopback address. Use two separate browser profiles. Enter a
nickname in each, then claim the last apple pie from both. Only one wins. Refresh,
restart the command on the same host and port, and cancel in the winning profile.
Stop with Ctrl+C. `dev` builds the UI, applies only pending **local** migrations
and starts local Wrangler; restart it after UI changes. Keep `.wrangler/state/`
private and intact for persistence. The migration includes a synthetic menu.

## Reproduce the check

`npm test` generates binding types, type-checks, builds and runs `smoke.mjs` with
installed Chrome (or `CHROME_PATH` pointing to a compatible Chromium executable).
It uses an isolated loopback port and temporary local D1 state, verifies two browser
contexts, a losing race, denial, input bounds, persistence after a Wrangler restart
and cancellation, then removes its own state. It does not install a browser or
contact a production database. `npm run build` alone does not test the app.

## Adapt before publishing

- Anyone who can reach the URL sees nicknames and can claim available items.
  A random HttpOnly cookie grants same-browser cancellation, not identity. Only its
  digest is stored. No lost-cookie recovery. Clearing cookies or changing origins
  loses control; the browser cookie expires 30 days after issuance, not per claim.
  A new event needs its own database or an approved reset and retention policy.
- A conditional versioned update enforces capacity and limits successful claims
  per slot per minute. There is no per-person limit, moderation or protection from
  read/failed-request floods. Before public exposure, set and test suitable ingress
  controls, retention, owner recovery and quota handling. Do not collect sensitive data.
- Pick unique names, a reviewed compatibility date and the actual target account.
  The all-zero database ID is a local placeholder. After explicit scope and cost
  approval, create or select a dedicated D1, verify its ID and set the binding in
  the **app copy**. Never set a remote dev binding. Rehearse migrations separately.
  `npm run build` then `npx --no-install wrangler deploy --dry-run` checks packaging.
  Apply reviewed migrations to the correct remote DB only with separate authority;
  verify the ledger, then publish the qualified Worker and assets. Repeat the flow
  with controlled data on the verified URL. Do not point `smoke.mjs` at live users.
- To recover, stop writes, preserve an export and verify the previous Worker still
  supports the current schema. Restore compatible code or forward-fix. Reverting
  a Worker does not revert D1. For retirement, remove approved routes/previews and
  verify absence; database deletion is a separate, explicitly authorized decision.
