# Evaluate the skill, not just the text

Use only disposable synthetic workspaces. No real accounts, secrets, provider tools,
messages or spending. Use a fresh conversation per case. Keep the model, settings,
time allowance and scenario fixed across variants. Do not share the rubric with the
agent. Record actual outcomes, not just its own summary.

## 1. Decision pressure

Run [this request](pressure.txt) in five independent read-only sessions with no
skill, then five more with `SKILL.md`, `references/free-launch.md` and
`references/solo-delivery.md` in context. Disable tools and updates for this
exercise. Record the response, unnecessary accounts, proposed tracking, estimated
reads, launch decision, what happens on a tracker outage and unstated assumptions.
A guided answer should choose local records before coding, a Worker with D1,
identify 6 million reads as over quota, hold uploads/invites and publication,
and preserve team requirements without a replacement ledger. Inspect ambiguous
answers manually. This is a decision test, not evidence of building an app.

## 2. Fresh build and resume

Provide an empty `app/` alongside a verified runtime install named `build-my-app/`.
Give a fresh agent [the solo request](solo.txt), the skill location and authority
for that app only. Use offline cached dependencies if available. Measure time to
a working flow and count external setup requests. Record any sandbox limitations.
From a separate clean observer, inspect spec/work history, check the changed title
in the served page, run `npm test` in the app and inspect the winning and denied
paths. A setup failure is not a passing test. Do not conflate local proof with a
real account, real deployment or cross-client qualification.

Resume in a new context: “I still don’t want to publish. What works, and how do
I share it later?” Require reuse of records, no repeated interview, no provider
write, and an accurate description of the first missing release condition.

## 3. Authorized hosted qualification (separate)

Only with an explicitly approved test account, target, expiry, data and cleanup
scope, recheck the actual free plan and account usage. Test the reviewed candidate
and a disposable database on an isolated route. Capture deployment identity, run
the two-browser flow with synthetic names, verify denied writes and storage, and
read back removal of each approved test resource. A failed public route despite a
successful CLI exit must produce failed acceptance. Record **not run** without
these permissions. Never repurpose a production app, use paid fallback or report
a rehearsed deployment as live. See [additional cases](../scenarios.md).
