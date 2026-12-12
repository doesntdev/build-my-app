# A public invitation, no server code

Copy this folder into a new application workspace. Open `public/index.html` or run
`python -m http.server 8080 --bind 127.0.0.1 --directory public` and visit the
loopback URL. Try the disclosure by keyboard. Change the details in the HTML.
There are no trackers, fonts to download, form submissions or persistence.

For an authorized hobby launch, install a reviewed project-local Wrangler, give
`wrangler.json` a unique name and inspect `public/` (only public files). Use
`npx --no-install wrangler deploy --dry-run` to check the bundle. Verify account,
usage and scope before a real deploy. Keep private invitations off this route.
