# Can this feature launch for $0?

Default: **$0/month for hosting, no billable overages**. Keep this independent
of team/solo mode. No credit card, no new accounts and no purchased domain are
separate constraints. Never include an assumed free coding agent, model API,
domain renewal or third-party service in the promise. Preserve a user-approved
existing budget without expanding it. Never move data or downgrade privacy to fit.

## Decide before provisioning, then recheck before release

For each feature record provider, account/plan scope, one-time and recurring
fees, official source and UTC date, unit, reset, usage by other apps/staging,
trial expiry, burst/abuse/retention estimate and what actually stops. Include
background work, retries, indexes and email/AI. For a new account, public terms
support a **provisional** design only. Verify the actual plan and remaining quota
when connecting. Recheck changed inputs, even within one day.

| Decision | Action |
| --- | --- |
| `hard_stop_fit` · recurring free, provider-enforced stop or nonbillable usage, capacity remains | Explain what can become unavailable. Continue only with separate target and release permission. |
| `charges_possible` · expected $0 at modeled volume, metered beyond | Hold in strict mode. Offer the free alternative or ask for a specific budget change and enforce limits. |
| `blocked` · cannot fit, no margin, trial-only, conflicting prerequisites or unknown | Name the blocker, prove a smaller design or continue independent local work. Never silently remove features. |

Use the most restrictive result. Report **expected cost, first limit, cutoff,
prerequisites, fallback** in plain language. “Doctor passed”, “the trial covers
it”, “we already built it” and “there’s an alert” are not financial controls.

## What changes the design

Public documentation snapshot checked 2026-12-12. Verify current terms, account
and effective routes; do not treat these figures as live entitlements.

- [Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/):
  direct file requests are free and unlimited. Check file count, size and build
  limits. SSR and Worker-first matches invoke code. Keep private files off the public path.
- [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/):
  100,000 dynamic requests per account per day and 10 ms CPU per invocation.
  [Daily limits](https://developers.cloudflare.com/workers/platform/limits/) reset
  at midnight UTC. Handle rejected requests without blind retry or fake success.
- [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/): 5 million rows
  read and 100,000 written daily; [500 MB per database and 5 GB total](https://developers.cloudflare.com/d1/platform/limits/).
  Daily exhaustion can stop queries. Storage exhaustion blocks growth until space
  is freed. Check backup retention, number of databases and query limits too.
- [workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
  is suitable for a noncritical hobby link. Recommend an owned domain or route for
  production. A live URL is not a business availability guarantee.
- [R2 checkout](https://developers.cloudflare.com/r2/get-started/) enables a subscription.
  [Storage and operations](https://developers.cloudflare.com/r2/pricing/) can incur
  overages; a [Workers limit](https://developers.cloudflare.com/billing/manage/spend-management/)
  does not cover R2. Bundle fixed public images or agree to defer private uploads.
- [Neon](https://neon.com/pricing): check compute hours, storage, transfer and
  recovery separately. Keep the Worker if only Postgres is needed.
- [Railway](https://docs.railway.com/pricing/free-trial): distinguish the recurring
  allowance from trial grants. Free services sleep and can stop at exhaustion;
  use request-driven work when possible, not a promised always-on process.
- [Resend](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain):
  a test sender is not delivery to the club. Verify sender domain control and
  current daily/monthly limits. Offer copyable invites or capture-only mail locally.
- [Access](https://developers.cloudflare.com/cloudflare-one/setup/) Free onboarding
  asks for payment details. A no-card user needs a different verified access path.

## Offline helper contract

Copy [usage.json](../templates/usage.json) to the app’s ignored `.build-my-app/`.
The sample intentionally **fails**: 2,000 calls × 3,000 scanned rows = 6 million
reads/day despite using only 2% of Worker requests. An index reducing each scan to
10 rows would mean 20,000 reads/day. Measure actual D1 `meta.rows_read` and
`meta.rows_written` on representative data; neither figure is a benchmark.

- Set `account` to a non-secret label, `checked` to today’s UTC `YYYY-MM-DD` and
  `verified_free` true only for a verified recurring Workers Free account whose
  limits and enforcement match the snapshot. If terms differ, stop and recalculate
  from primary sources rather than forcing a green result. `no_card` and
  `card_required` are explicit booleans across the whole proposed stack.
- `extras` is an array of cost classifications, one per additional service, backed
  by separate calculations: `hard_stop`, `metered`, `trial`, `paid` or `unknown`.
  Empty only if none. An unbounded cost, over-capacity feature or unclear operation
  goes in `unknown`, not `hard_stop`. The helper does not price optional services.
- For `static` omit all numeric fields. For `worker` include only `calls_day`,
  `other_calls_day` and worst `peak_cpu_us` (microseconds, not wall time).
  For `worker-d1` include every field in the template. Use nonnegative whole units,
  rounding up. Model a peak day, not average users. Include other workloads in
  `other_*`, not twice. `database_mb` is projected total size including indexes;
  `other_storage_mb` covers the rest of the account. Repeat for growth and bursts.
  The helper models one database, not all possible limits. Check remaining meters
  manually. A non-Cloudflare stack needs equivalent evidence, not a fake profile.

From the clean **app root**, substitute the loaded skill path for `<skill>`:

```text
python -B <skill>/scripts/estimate.py .build-my-app/usage.json
python -B <skill>/scripts/preflight.py .build-my-app/usage.json .build-my-app/preflight.json --account club --target supper
```

Copy [preflight.json](../templates/preflight.json) into that same ignored folder.
Record UTC date, exact full Git HEAD, same profile, delivery mode and non-secret
account/target labels from a real readback. Pass the independently intended labels
on the CLI. Set each flag true only with linked proof in the release record:
review of this revision; local flow including denial; account access; effective
routes, bindings and asset inventory; recovery; bounded release scope; complete
cost inventory. D1 also needs migration proof and team mode needs staging proof.
Explicitly document nonapplicable items. No secrets, placeholder labels or guesses.

Exit 0 means model fits or `evidence_complete`, 1 is hold, 2 is invalid input.
Both are read-only. Preflight checks local Git and declared evidence, not the
truth of assertions, ignored files, live identity, or authorization. Inspect the
actual deploy artifact separately. Never weaken a guard to clear a template.
