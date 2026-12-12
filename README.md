# Build My App

**Turn an idea into a working web app with your coding agent and free-tier infrastructure.**

> Use build-my-app to help me build and launch my idea for free.

Start locally. Launch on Cloudflare if the app fits. Add services only when you
need them. If a feature could create a bill, see the trade-off and a free alternative
before it is enabled. Your code, accounts and deployment stay yours.

## What happens first?

Ask for a potluck signup. Instead of sending you to five login pages, the agent
asks what happens when two people claim the last dessert. It builds the agreed
flow locally and checks that only one wins. It explains who can see nicknames and
what happens if you lose the browser cookie. You decide whether to publish.

| What you need | Where the skill starts |
| --- | --- |
| A public page | [Static invitation](examples/static-site/README.md), HTML/CSS and Workers Static Assets |
| Shared data | [Runnable signup board](examples/worker-d1/README.md), TypeScript, React/Vite, one Worker, local Wrangler and D1 |
| A new solo project | [Local Git and work records](references/solo-delivery.md), no hosted tracker or staging account needed |
| An existing app or team | Preserve the working stack and real controls. [Governed delivery](references/sdlc.md) keeps tracked issues, reviewed PRs and promotions. |
| A handoff | [Launch summary](templates/launch-summary.md) with verified result, first limit, update, recovery and shutdown instructions |

**Free means $0/month hosting and no billable overages by default.** A hard stop
can still interrupt the app. An allowance with metered overages is not a hard stop.
Trials, a purchased domain, third-party APIs and your coding agent are not promised
free. No-card is a separate requirement. See [free launch](references/free-launch.md)
for pricing sources, quota calculations and what blocks a launch.

## Install

This is an [Agent Skill](https://agentskills.io/specification), not a hosted service
or a one-command app generator. Bring an agent with file and shell access. No
broker or additional model subscription is bundled. The Python helpers use only
the standard library (3.11+). The examples have their own prerequisites.

1. Download `build-my-app-0.3.2.zip` and its checksum from the
   [stable release](https://github.com/doesntdev/build-my-app/releases/tag/v0.3.2).
   Compare SHA-256, inspect the contents and extract. Keep the folder named
   `build-my-app`. A checksum is not a substitute for trusting the source.
2. From that folder, verify the package and preview installation. Replace the
   destination below with your agent’s supported path, outside the source folder.
3. Review the resolved path before using `--apply`. The installer verifies copied
   bytes, is repeatable and refuses to overwrite a different installation.

```sh
python -B scripts/verify.py
python -B scripts/stack.py install --destination ../my-app/.agents/skills/build-my-app
python -B scripts/stack.py install --destination ../my-app/.agents/skills/build-my-app --apply
```

The default runtime includes examples, templates, scripts, references and notices,
not the project’s `.github`, test suite or historical audit. Contributors can
clone `https://github.com/doesntdev/build-my-app` and select `v0.3.2` for the
corresponding full source. `main` may contain unreleased changes. To upgrade,
back up customizations and compare a separate installation; never overlay blindly.

Choose the destination for **your** client:

| Client | Typical project installation |
| --- | --- |
| Codex | `<app>/.agents/skills/build-my-app` |
| Claude Code | `<app>/.claude/skills/build-my-app` |
| Cursor | `<app>/.cursor/skills/build-my-app` |
| Hermes | Active profile's `skills/build-my-app`; use its supported skill installer/approval flow where available |
| Other | Its documented skills directory; or ask it to read `SKILL.md` and follow relative references |

On systems where the command is named `python3`, substitute that for `python`.
For user-level installation, use the client's documented user skill directory.
Confirm the active profile and target path rather than assuming a global home.
Reload skills/start a new agent session and verify the skill appears. Copying a
folder does not register MCPs or grant access to any service.

## Try it without connecting a cloud account

Open `examples/static-site/public/index.html`, or copy `examples/worker-d1/` into
a separate empty app folder, including `.gitignore`. From that copy, with a
supported Node LTS and npm:

```sh
npm ci --ignore-scripts
npm run dev
```

Open the loopback link in two browser profiles, choose nicknames and both try
“Bring” for apple pie. See the [example guide](examples/worker-d1/README.md) for
the repeatable Chrome check and deployment boundaries. Local-first development
does not provide application-level offline sync.

## When you’re ready to ship

The agent reuses decisions from [ideation](references/ideation.md) and `spec.md`.
It checks actual usage and targets, asks before publication, and verifies the
user flow on the real URL. A merge, successful upload or green dashboard alone
is not a launch. On the default stack a `workers.dev` link can fit a noncritical
hobby project. For business-critical use, review domain, support and availability.

Run `python -B scripts/estimate.py templates/usage.json` to see an intentional
**hold** (exit 1): D1 runs out before Worker requests do. The [guide](references/free-launch.md)
shows how to replace assumptions with project evidence and run `preflight.py`.
Both operate offline, never log in and cannot authorize a deployment. See the
[stack guide](references/stack-selection.md) for optional R2, Neon, Railway,
Resend, containers and AI. Setup and resume are scoped; no need to re-interview.

## Helpers

```text
python -B scripts/stack.py check-updates
python scripts/stack.py doctor --stage local
python scripts/stack.py doctor --stage publish
python scripts/stack.py doctor --stage local --profile container
python scripts/stack.py mcp-config --client codex
python scripts/stack.py mcp-config --client claude-code --providers github cloudflare
python scripts/stack.py mcp-config --client cursor --providers railway --railway-transport stdio
python scripts/stack.py mcp-config --client hermes --providers neon
```

`check-updates` compares the loaded skill's version with its latest stable
GitHub release. It does not use the application's Git remote or modify files.
Newer versions trigger a brief notice; offline/invalid checks remain unverified
without blocking work. Applying an update still requires approval and preservation
of customizations. See [update behavior](references/updates.md), including why
older installed versions first need a deliberate manual upgrade.

`doctor` defaults to Cloudflare Git/Node prerequisites. Global Wrangler is optional:
the agent separately verifies the project's installed Wrangler, supported runtime
and local bindings. `--profile container` requires Podman and checks its readiness.
Neither profile certifies cloud auth or app health; optional CLIs are not mandatory
when an approved MCP path exists. `mcp-config` defaults to **Cloudflare only**;
select other providers explicitly. It prints a **fragment**, never edits live
configuration or reads secrets. Selected Railway defaults to remote OAuth; use stdio to reuse
an authenticated Railway CLI. Authenticate through your actual agent after
reviewing and merging the selected entries. See [client setup](references/mcp-clients.md).

## Boundaries

- Cloud services, model inference, domains, storage and email can cost money. Your agent must
  inspect current pricing and get your budget approval before provisioning.
- Local development needs initial runtime/package/image downloads; it does not
  need production credentials or cloud services for core tests.
- Neon MCP is for development/testing only. Production changes use reviewed
  migrations and release credentials, never an agent's ad hoc SQL tool.
- A source repository stays private unless you explicitly choose public. A public
  deployment is also a separate approval from pushing source.
- Framework support is procedural, not a tested matrix of every web framework.
  Client config tests are not proof of live OAuth in every client/OS combination.
- No automatic update application, background service or subscription
  is bundled. The startup check reads only bounded public version metadata.

## Source and verification

[Source](https://github.com/doesntdev/build-my-app) · [Release history](https://github.com/doesntdev/build-my-app/releases)
· [Validation and limitations](https://github.com/doesntdev/build-my-app/blob/v0.3.2/VALIDATION.md)
· [Contributing](https://github.com/doesntdev/build-my-app/blob/v0.3.2/CONTRIBUTING.md)

The skill has no private runtime dependency. Live OAuth and deployment depend on
your own client, account and authorization. [MIT](LICENSE) · [Attribution](NOTICE.md)
· [Security](SECURITY.md). Provider names identify integrations, not endorsements.
