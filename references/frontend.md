# Build the first usable screen

Start with the person’s next action, not an architecture diagram or a generic
landing page. Preserve existing components, language and navigation. For a new
public invitation use semantic HTML/CSS. For a shared interactive view use Vite,
React and TypeScript with a same-origin `/api/*`; keep routing, forms and state
local until a real requirement calls for more. Serve the built assets, not the
dev server, in the release rehearsal. Only ship public assets to `dist/`.

- Write one clear heading, a meaningful empty state and a labeled primary action.
  Prefer native inputs and buttons; declare label, hint, error and focus order.
  Give repeated buttons distinct accessible names such as “Bring apple pie”.
- Show useful content at 320px and larger, with long names and zoom. Aim for
  44px controls, visible focus, keyboard completion, reduced motion, readable
  contrast and a non-color indication of status. Check the accessibility tree.
- Render user text as text, not HTML. Include loading, empty, validation,
  conflict, denied, offline and success paths. A failed read is not an empty list.
  Announce status without stealing focus. Keep unsent input on failure.
- Bound requests, prevent accidental duplicate submissions, enforce invariants
  on the server and re-read after writes. On an ambiguous timeout reconcile first;
  don’t blindly replay. Use manual refresh or appropriate events, not idle polling.
- Measure the built page and API. Keep static traffic off the Worker where safe;
  never skip access checks to cut usage. Exclude private responses from shared caches.

Verify with a real browser, keyboard, narrow and wide viewports and isolated users.
Check console/network, storage after reload and failure recovery. Compare the actual
interaction to the agreed requirement; screenshots or a passing build alone aren’t proof.
