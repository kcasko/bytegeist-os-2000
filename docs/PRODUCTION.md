# Production edition (casko.dev)

Since 2026-11-28, ByteGeist OS 2000 is the homepage of https://casko.dev. This
document records how it is built and deployed, how the competition submission is
preserved, and how the migration was verified.

## Architecture

```
github.com/kcasko/bytegeist-os-2000 (main)        git.casko.dev/keith/keith-portfolio (master)
  React + TypeScript + Vite source                   recruiter.html, homelab.html, projects/, docs/*.html,
  public/awards (certificate), og-image.png          assets/ (résumé, credentials), robots.txt, sitemap.xml,
                \                                    deploy/nginx, .woodpecker.yml, bytegeist.lock (pinned SHA)
                 \                                          |
                  `---- Woodpecker (ci.casko.dev) fetches the pinned SHA, npm ci, npm run check,
                        assembles dist/ + static pages, backs up the webroot, deploys
                                                            |
            Nginx Proxy Manager (TLS, http->https, www->apex) -> keith-portfolio nginx:alpine :8091
```

- One source of truth per file. The ByteGeist source lives only in this repository.
  The deployment repository pins a commit; it never vendors the code.
- Vite writes hashed bundles to `dist/app/` (`build.assetsDir`) so they never mix
  with the static site's `/assets/` directory, and nginx can cache `/app/` as
  immutable.
- External links in the app use absolute `https://casko.dev/...` URLs (résumé,
  recruiter view), so they also work from local dev and preview builds. Award
  files ship with the app under `/awards/`.

Rejected alternatives:

- **Copy `dist/` into the deployment repo**: no reproducible build, and the source
  would drift from what is live.
- **Vendor or subtree the source into keith-portfolio**: two copies of the code.
- **A second pipeline writing the same webroot**: two writers, no single place
  that decides what is live, and harder rollback.
- **Keep Amplify for production**: the self-hosted stack already serves casko.dev
  with backups and CI/CD, and adds no hosting cost.

## Updating production

1. Change this repository on a branch. Run `npm run check` and the browser suite
   against a production preview:
   ```powershell
   npm run build
   npm run preview -- --host 127.0.0.1 --port 4180
   $env:BYTEGEIST_TEST_URL='http://127.0.0.1:4180'; npm run test:e2e
   ```
2. Merge to `main`.
3. In `keith-portfolio`, set `bytegeist.lock` to the new full commit SHA and push
   to `master`. Woodpecker builds and deploys that exact commit.

Rollback: revert the `bytegeist.lock` change (or restore a backup); see
`deploy/README.md` in `keith-portfolio`.

## Competition preservation

| Item | State |
|---|---|
| Amplify app `d17okimdsll7tw` (us-east-1) | Unchanged. No repository connection, auto-build off, last deployment 2026-10-29. Never modified by this migration. |
| https://main.d17okimdsll7tw.amplifyapp.com/ | Still serves the competition build. |
| Release `v1.0.0-hackathon` | Immutable GitHub release at `4ce0aba687f0e47be2c1be4ebc80b9e2df4d9bc8`, certificate asset sha256 `f51d80f9...4a1a`. |
| Branches | `archive/aws-student-builder-2026-submission` (`4ce0aba`) and `archive/aws-student-builder-2026-deployed` (`a7c04e1`) untouched. |
| Certificate copy | `public/awards/aws-student-builder-2026-winner-certificate.pdf` is byte-identical to the release asset. |

## AWS resources

| Resource | Decision |
|---|---|
| Amplify `d17okimdsll7tw` bytegeist-os-2000 (us-east-1) | Retained: competition edition. |
| Amplify `d2kf0c9e1fogq3` Cloud Study Tracker (us-west-2) | Retained, including the `tracker.casko.dev` domain association. |
| Amplify `d36t76vct5chrc` casko-dev-production (us-east-1) | Redundant trial for an Amplify-hosted casko.dev that was never pointed at by DNS. Removed after the self-hosted production site was verified (see verification log). |

No Porkbun DNS records were changed.

## Award verification (2026-11-28)

The official results are on the challenge's Winners tab:
https://builder.aws.com/build/hackathons/3bff5627-ef21-3bfc-acfc-fce21d39a4f6/aws-student-builder-challenge-build-your-tech-superpower?tab=winners

It lists ByteGeist OS 2000 (@kcasko) as a winner. The rules say "Five winners will be
selected", every award slot (1 to 5) carries the identical prize, and the page shows no
ranking. ByteGeist appears in slot 5. The site therefore says "one of five winners from
1,522 participants" and never "5th place". The certificate says "Hackathon Winner" and is
unchanged.

## casko.dev DNS validation records (2026-11-28)

| Record | Used by | Keep? |
|---|---|---|
| `_fde5328f2ff10f7d9a0f8dc0a0121732.casko.dev` | Amplify-managed certificate of ByteGeist Support Lab (`dgew3vrz26q4r`, us-east-1, `supportlab.casko.dev`) | Yes, required for renewal |
| `_9bba1f0fb9fc977e593bd90a0103db55.casko.dev` | Amplify-managed certificate of Cloud Study Tracker (`d2kf0c9e1fogq3`, us-west-2, `tracker.casko.dev`) | Yes, required for renewal |

There are no customer-managed ACM certificates in any region, and no CloudFront
distribution uses a casko.dev alias. The deleted `casko-dev-production` app showed the same
`_fde5...` record only because Amplify reuses one validation CNAME per domain per region.

## Known limitations

- Screen-reader behavior is covered by automated axe checks and semantic tests,
  not by a manual NVDA/VoiceOver session.
- The deploy copies files over the existing webroot, so old hashed bundles under
  `/app/` accumulate. They are small and harmless; clean them manually if needed.
- The Woodpecker build depends on GitHub being reachable to fetch the pinned
  commit. If GitHub is down, deployments wait; the live site is unaffected.
- The browser suite runs locally and in GitHub Actions, not in Woodpecker, to
  keep the production build image small.

## Verification log (2026-11-28)

Baseline before any change (competition commit `4ce0aba`, local):
unit 37/37 passed; browser 163 passed, 2 skipped.

Production commit `9801305`:

| Check | Where | Result |
|---|---|---|
| `npm run check` (oxlint, tsc, vitest, build) | local Windows | pass, 41/41 unit tests |
| Browser suite, Chromium/Firefox/WebKit | local production preview | 176 passed, 4 skipped |
| Browser suite + `npm run check` | GitHub Actions (Linux) run 46116192750 | 41/41 unit; 176 passed, 4 skipped |
| Woodpecker build step, run verbatim in `node:22-bookworm` | production host | pass; 97 files assembled, no collisions |
| Browser suite against the assembled package + production nginx config | localhost-only staging container via SSH tunnel | Chromium and Firefox pass; WebKit fails only because the CSP's `upgrade-insecure-requests` rewrites requests to https on a plain-http tunnel (confirmed by request logs) |
| Browser suite against **https://casko.dev** (live, real CSP) | after deploy | 176 passed, 4 skipped, all three browsers |
| `npm audit` | local | 0 vulnerabilities |

Skips: 3 Firefox tests (no Playwright mobile emulation) and 1 WebKit keyboard
test (WebKit leaves links out of the Tab order by default, like Safari).

Deployment: keith-portfolio `8e21a87` failed in the build step without touching
production (Woodpecker substituted `${#REF}` before the shell ran). Fixed in
`32458b2` (`$${#REF}`), which deployed successfully. Webroot and nginx backups
for `32458b2` were verified with SHA-256.

Live checks after deploy: `/`, `/recruiter.html`, the résumé, the certificate,
all three project pages, `/homelab.html`, both homelab docs, credentials images,
`/og-image.png`, `/robots.txt` and `/sitemap.xml` return 200; `www.` and
`http://` return 301 to `https://casko.dev/`; HSTS, CSP, X-Frame-Options and
Referrer-Policy present. tracker, supportlab, git, ci, bytegeist, bytespace and
wiki subdomains respond; Proton Mail MX/SPF records unchanged.

Rollback rehearsal: a webroot backup was restored with the runbook commands into
a scratch directory, compared with `diff -r` (identical), and served by a
throwaway container with the production nginx config (200s).

## Release 2 verification (2026-11-28): AWS projects, hackathon record, housekeeping

Pinned ByteGeist commit `dd61d2d`; keith-portfolio `39dd326`, then `12935b8` (Markdown publishing narrowed, identical site output).

| Check | Result |
|---|---|
| `npm run check` local | 44/44 unit tests, build OK |
| Browser suite, local production preview | 176 passed, 4 skipped |
| GitHub Actions run 46122229209 (Linux) | success: 176 passed, 4 skipped |
| Woodpecker build step rehearsed verbatim on the host | 44/44, 113 files assembled |
| Prune rehearsed on a copy of production | removed `README.md`, `index.old.html`, two old bundles; copy then matched the build exactly |
| Link crawl, staging and production | 13 pages, 44 internal, 33 external, 110 anchors OK; LinkedIn returns 999 to bots |
| axe (WCAG 2.1 AA), 10 static pages at 1366 and 390 px | 0 violations after two fixes |
| Browser suite against **https://casko.dev** | 176 passed, 4 skipped |
| Certificate renewal | daily `casko-cert-renew.timer` succeeds; `certbot renew --dry-run` succeeded; cert valid to 2026-12-31 |

Project facts were re-verified in fresh clones and read-only AWS calls: Storm Signal 101/101,
Chain of Custody 381 (422 claimed with DynamoDB Local, not run), AccessPath 98/98, FreshTrack
offline checks 65+5+32, Support Lab Buddy 23/23, Evil Genius 9/9 Python and 126/127 Node
(one stale narration-contract test fails in that repository).

Not done: no physical-device testing and no real screen-reader session (accessibility tree
and axe only). Excluded: Benefits Navigator (live stack, no source or write-up found).
