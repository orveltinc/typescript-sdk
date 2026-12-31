# Release the Business SDK

Build and publish `@orvelt/business` from this standalone repository root, never the storefront monorepo root. Use the version in `package.json`; publish only reviewed `main` commits. Version preparation and tags do not mean npm publication has succeeded.

The first publication uses the npm organization owner's local login and the archive verified by CI. Afterward, configure the npm trusted publisher for `orveltinc/typescript-sdk`, workflow `business-sdk.yml`, environment `npm`. Future publications use the manual **Business SDK** workflow on `main`, which verifies and publishes the same archive without rebuilding it in the publishing job. No npm token is stored in GitHub.

Verify registry installation before announcing a release. Create the matching `v<version>` GitHub release only after npm publication succeeds; tags run checks but do not publish automatically.

## Generator dependency audit

Reviewed December 31, 2026, for 0.1.12; review again before the next SDK release.

`@hey-api/openapi-ts@0.99.0` depends on `@hey-api/json-schema-ref-parser@1.4.4`, which pins `js-yaml@4.2.0`. Bun audit reports GHSA-52cp-r559-cp3m, GHSA-5p4m-2wfm-xmqj, GHSA-2883-xcg3-v3hh, and GHSA-2xrw-5p2q-h55j (YAML parsing denial of service). Its `@hey-api/shared` also brings in `cross-spawn@7.0.6` (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, and GHSA-w3gc-668g-rf8f, command injection on Windows only) and `semver@7.8.4` (GHSA-rfgr-cjwv-66j6, denial of service in range parsing). Generate on Linux or macOS, not Windows.

This tooling is a development dependency, not a runtime dependency of the npm SDK. Release generation reads the reviewed, committed `openapi.json` with internal references, not customer-supplied YAML. Keep generation restricted to trusted specifications. Updating the generator or overriding its pinned parser is deferred from the initial as-is release; re-evaluate that choice if generation accepts untrusted input. This does not claim the development dependency has no vulnerability.
