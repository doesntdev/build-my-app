# Choose an identity boundary

First name what a stranger may see and change. Developer OAuth, provider MCP
login and access to a private source repo do not authenticate the app’s users.
Do not store secrets in public assets or `VITE_*`. Keep secrets out of URLs,
logging, analytics, screenshots, error text and issue descriptions.

| Need | Default recipe | Refuse this shortcut |
| --- | --- | --- |
| Public information | Static Assets only. Put **only public** files in the asset directory. | Worker authentication protecting an asset request that can bypass it |
| Public, low-stakes anonymous contribution | [Potluck example](../examples/worker-d1/README.md): issue a high-entropy browser capability before writes. Store only its hash; use a host-only Secure HttpOnly SameSite cookie over HTTPS, exact Origin checks, input bounds and atomic owner-scoped changes. | A nickname or a client-supplied `mine` flag as authority |
| Operator-only utility | Prefer [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) with a deny-by-default allowlist and an approved login method. Cover every preview, direct origin, asset and API route or disable alternatives. | Hiding the admin link, or trusting a spoofable identity header |
| Returning users or private records | Use a maintained OIDC client compatible with the selected runtime and the user’s provider. Authorization code + PKCE, exact callback, state and nonce. Verify issuer, signature, expiry and audience. Map issuer + subject to an internal user ID. | Roll-your-own passwords, raw ID tokens as cookies, or trusting a submitted user ID |

For Access, verify the [signed assertion](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)
with the team issuer, app audience and rotating keys at the origin where required.
Check onboarding/payment requirements before choosing it. For app sessions, rotate
opaque IDs, expire and revoke server-side, guard state changes against CSRF, and
scope every database operation by authenticated owner/tenant. Require reauthentication
for sensitive changes. Test the actual callback on the deployed origin; do not
assume email recovery without a valid sender, domain and quota.

## Proof before private data

Run the same flow as owner, second user, stranger and expired/revoked session.
Check list, object by ID, write, download, static path, alternate URL and cache.
Verify denial leaves data unchanged. Retest logout and account recovery. For
anonymous ownership disclose lost-cookie behavior and limit spam. A browser
capability is not membership, anonymity from the provider or account recovery.
Only the anonymous example is covered by the bundled browser exercise; verify
other recipes on their own target before calling them integrated.
