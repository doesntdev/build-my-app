# First local result for a solo builder

Use this for a **new**, genuinely solo app without an existing process, or a
verified continuation of that choice. Keep delivery mode separate from budget.
Existing policy wins. A missing login or unreachable team tracker is not evidence
of a solo project. Never create a parallel backlog during an outage.

1. **Agree one outcome.** For a shared potluck, one useful question is “If two
   neighbors want the last dessert slot, should the loser see it’s full or join
   a waitlist?” If already answered, proceed. Explain visibility and recovery:
   anyone with the link can see the nickname; losing the cookie loses cancellation.
   Private membership needs actual sign-in, not a secret-looking link.
2. **Record, don’t interview.** With local edit authority, initialize Git on `main`
   in a new project, merge the relevant ignore rules, and write a concise `spec.md`
   (revision, accepted IDs, observable results, privacy, budget, exclusions). Use
   the existing tracker if one is selected. Otherwise make root `work.md` the
   canonical tracker from [this template](../templates/work.md). Before any code
   or spike assign a stable ID, owner, accepted revision, dependencies, scope,
   acceptance, state and next proof. Read it back. Use append-only history and
   Git commits for durability; keep account evidence outside Git. No extra charter
   unless useful. If Git identity is missing, don’t invent one or edit global config.
3. **Prove it.** Commit the initial records within authority. Branch locally from
   current `main` (e.g. `work/W-001`), then adapt only needed starter files. No
   remote repo, hosted issues, cloud credentials or MCP required. Exercise the
   smallest useful action, a failure, access denial and persistence as applicable.
   Show the working local result. If publishing is declined, record the next step
   and stop cloud setup. Preserve the normal local database.
4. **Review and integrate.** Separately inspect the complete diff, migration,
   privacy and checks against the accepted IDs. Record base, exact head, findings,
   fixes and verdict in private release evidence; link a safe reference from work
   history. Do not claim independent approval. Recheck changed heads. Merge only
   within authority and re-run relevant checks on the result. Retire only proven
   merged disposable work. If hosting source is requested, default to private GitHub;
   check push triggers, destination and protections first. Do not make source public
   for [free branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).
5. **Release separately.** Require an isolated rehearsal for risky migrations,
   private data changes or irreversible effects, even when solo. Keep rollback and
   data recovery distinct. Use the [free check](free-launch.md) and [release guide](publishing.md).
   A separate hosted staging environment is not required for a low-risk solo launch.
   Mark local and live results separately; never close a live requirement on local proof.

On resume, re-read the records, actual branch, state and checks. Reuse the same ID.
If a team joins, map each open item once into the approved tracker, verify owner,
acceptance, evidence and links there, then freeze the local ledger as history.
Resolve the new branch/reviewer policy before more implementation.
