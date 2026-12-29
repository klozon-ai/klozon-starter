# Starter archive contract

This suite packages @klozon-ai/starter from the current npm file list. It verifies the base and blank variants, rejects invalid fixture archive metadata, checks compatibility with the resolver and performs an HTTP download against a loopback server. No checkout of industry packages is needed. The synthetic catalog exists only for resolver tests. The production industry registry and its tests live in klozon-templates.

Run `npm --prefix registry test` and `npm --prefix registry run verify:http`. Use `node scripts/verify-release.mjs 1.3.3` to verify the npm tarball before release.
