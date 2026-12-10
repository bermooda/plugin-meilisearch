# Agent guide — @bermooda/plugin-meilisearch

## Releases and commit messages

Publishing is automated by
[release-please](https://github.com/googleapis/release-please) on every push to
`main` (see `.github/workflows/publish.yml` and `release-please-config.json`).
**Commit subjects and PR titles must use
[Conventional Commits](https://www.conventionalcommits.org/)** so the correct
semver bump (or no release) is chosen.

### Format

```
<type>(optional-scope): <short description>

[optional body]

[optional footer(s)]
```

- Imperative mood, lowercase description, no trailing period
- Keep the subject ≤ ~72 characters
- Breaking changes: append `!` after the type/scope (`feat!: …`) and/or add a
  `BREAKING CHANGE:` footer

### Types and release impact

These match `release-please-config.json` `changelog-sections`. Prefer the most
accurate type for the change.

| Type       | When to use                                      | Release |
| ---------- | ------------------------------------------------ | ------- |
| `feat`     | New user-facing capability                       | minor   |
| `fix`      | Bug fix                                          | patch   |
| `perf`     | Performance improvement                          | patch   |
| `revert`   | Revert a previous commit                         | patch   |
| `docs`     | Docs only                                        | none    |
| `style`    | Formatting / lint noise (no behavior change)     | none    |
| `chore`    | Maintenance, deps, tooling that is not a release | none    |
| `refactor` | Internal restructure, no behavior change         | none    |
| `test`     | Tests only                                       | none    |
| `build`    | Build system / packaging                         | none    |
| `ci`       | CI / GitHub Actions / release workflow           | none    |

### How the release flow works

1. Merge a Conventional Commit PR to `main`.
2. release-please opens or updates a **release PR** (version bump + `CHANGELOG.md`).
3. Merge that release PR. release-please tags `vX.Y.Z`, creates a GitHub Release,
   and the publish job runs `npm publish` via OIDC.

### PR / squash-merge titles

If the PR is squash-merged, **the squash commit subject is what release-please
sees**. Titles must also be Conventional Commits (`feat: …`, `fix: …`, etc.).

### Do not version manually

- Do **not** run `npm version`, edit `"version"` in `package.json` for releases,
  or push `v*` tags by hand.
- Do **not** put release notes or version bumps in feature commits;
  release-please owns that (release PR titled like
  `chore(main): release 1.2.3`).

### npm trusted publishing

Configure this GitHub repo as a trusted publisher on npm for `@bermooda/plugin-meilisearch`
(OIDC). No `NPM_TOKEN` secret is used.

### Tests

`npm test` runs the tests on Node's test runner (`node --test`). bermooda no
longer runs tests inside installed plugins, so they run here, outside a shop:
`test/register.js` maps the shop's `#/…` imports to the stand-ins in
`test/app/` (for example `#/core/search/index.server` →
`test/app/core/search/index.server.js`). Add a stand-in there when the plugin
imports another core module.
