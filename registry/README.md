# Starter registry contracts

This directory owns the curated registry and shared fixture contract used by
the Go CLI and `@klozon/create-site`. It is not a public template marketplace.

```sh
pnpm --dir registry test
pnpm --dir registry verify:http
```

`starters.json` has schema version 1 and is limited to 64 KiB and 32 curated
entries. `default` names the initially selected entry. Interactive selection and
`klz starter list` expose only the curated entries and a synthetic `Other`
choice. `Other` is not a JSON entry and has no version or integrity of its own;
it prompts for an npm identifier or explicit HTTPS tarball. Other resolution
does not fetch `starters.json`. Explicit HTTPS artifacts require an integrity
value supplied by the caller, while npm resolution obtains it from registry
metadata.

The canonical curated `source` is a version-pinned npm identifier. Its integrity
must match the bytes published for that exact version. HTTP fixture entries may
use a relative tarball URL so the same contract can be served locally.

This file keeps the npm form even before that version exists on npm, so the
reviewed entry names the channel it will be served from. While the version is
unresolved, the live `klozon-releases` entry may instead point at
`artifacts/corporate-standard-<version>.tgz` over HTTPS. That is a channel swap
over identical bytes, never a second contract: same version, same digest. Copy
an `npm:` entry to `klozon-releases` only after
`npm view @klozon/starter-corporate-standard@<version> version` succeeds — the
CLI resolves npm metadata before downloading, so an early copy fails `klz init`
with a 404.

`fixtures.mjs` packs the official starter and deterministically creates a valid
archive, a same-size integrity mismatch, a `../` traversal entry, a symbolic
link, an incompatible engine range, and a registry entry without integrity.
`manifest.json` records the expected error and applies every artifact case to
both `featured` and `Other`. It also records the curated-only duplicate ID,
unknown schema version, and oversized-registry cases. Generated artifacts stay
in temporary directories; consumers should use the generator or manifest rather
than checking executable fixture payloads into source control.
