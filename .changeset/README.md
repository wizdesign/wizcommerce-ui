# Changesets

Every pull request that changes what a package ships adds a changeset: run `pnpm changeset`, pick
the packages and the bump, and write one or two sentences for the changelog. Commit the file it
creates here.

- **patch**: a fix that changes nothing an app relies on.
- **minor**: anything new, and, while the packages are 0.x, any breaking change.
- **major**: not used until 1.0.

Changes that ship nothing (stories, tests, CI, docs) need no changeset.

On `main`, the Release workflow keeps a "Version packages" pull request open with the bumped
versions and changelogs. Merging it publishes: `@wiz-design/tokens`, `@wiz-design/icons` and
`@wiz-design/ui` to public npm, and `@wizdesign/fonts` privately to GitHub Packages.
