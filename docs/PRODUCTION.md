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

## Known limitations

- Screen-reader behavior is covered by automated axe checks and semantic tests,
  not by a manual NVDA/VoiceOver session.
- The deploy copies files over the existing webroot, so old hashed bundles under
  `/app/` accumulate. They are small and harmless; clean them manually if needed.
- The Woodpecker build depends on GitHub being reachable to fetch the pinned
  commit. If GitHub is down, deployments wait; the live site is unaffected.
- The browser suite runs locally and in GitHub Actions, not in Woodpecker, to
  keep the production build image small.

## Verification log

Filled in during the 2026-11-28 migration; see the bottom of this file.
