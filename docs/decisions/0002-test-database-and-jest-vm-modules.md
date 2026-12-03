# ADR 0001: Test Database Strategy and Jest VM Modules Flag

## Context

Running `npm test` in `server/` failed on all 8 auth tests with:

```text
MongooseServerSelectionError: Missing required sub-document 'driver' in the client metadata document
```

Diagnostics isolated the cause:

1. Plain Node (`node scripts/dbcheck.js`, Node v26.13.0, `mongoose` 9.0.2 / `mongodb` 7.9.1, cached `mongodb-memory-server` 8.2.6 binary) printed `CONNECT OK`. That ruled out a `mongod` 8.2.6 vs `mongodb` 7.x incompatibility and ruled out Node 26 breaking metadata in general.
2. Inside Jest (`jest_meta.test.js`), `new MongoClient(...)` resolved `client.options.metadata` to `{}` because `mongodb/lib/runtime_adapters.js` (`resolveRuntimeAdapters`) loads `os` via dynamic `await import('os')`. Jest runs CJS tests inside a Node `vm` context without `--experimental-vm-modules`, which throws:
   `TypeError [ERR_VM_DYNAMIC_IMPORT_CALLBACK_MISSING_FLAG]: A dynamic import callback was invoked without --experimental-vm-modules`
   `MongoClient.appendMetadata()` (`mongodb/lib/mongo_client.js`) catches and squashes that error via `utils_1.squashError`, falling back to `{}`. `mongod` then rejects the handshake because the required `driver` sub-document is missing.
3. Attempting to pin `mongodb-memory-server` to `7.0.14` stalled at `0mb` during binary download, whereas `8.2.6` was already cached locally.
4. `docker` is not installed on this machine, so a local MongoDB 7 container was not immediately available.

## Options

1. **Run Jest with `--experimental-vm-modules` + `mongodb-memory-server` (cached 8.2.6)**:
   Change `server/package.json` `"test"` script to `node --experimental-vm-modules ./node_modules/jest/bin/jest.js --runInBand` and remove the `7.0.14` binary pin in `server/tests/auth.test.js`.
   - Zero new dependencies, works identically on Windows and Linux/macOS CI, requires no Docker daemon locally.
   - Keeps `mongodb-memory-server` for fast, isolated in-process tests.
2. **Pass `runtimeAdapters: { os: require('os') }` into `mongoose.connect()` in tests**:
   Avoids `--experimental-vm-modules`, but leaks a Jest-specific `mongodb` driver workaround into connection calls in every test file.
3. **Real MongoDB 7 container (Docker locally + GitHub Actions service container)**:
   Closer to production parity, avoids `mongodb-memory-server` binary downloads in CI, but requires Docker installed locally.

## Decision

Adopted Option 1 for Phase 1: run Jest with `node --experimental-vm-modules ./node_modules/jest/bin/jest.js --runInBand` and use the default cached `mongodb-memory-server` binary (`8.2.6`).

[TODO: Dev — fill in your own reasoning on why keeping `mongodb-memory-server` vs switching to a Docker MongoDB 7 container makes sense for your current workflow and when you plan to revisit this (e.g., Phase 2/CI).]

## Tradeoffs

- **Pro**: No extra dependencies (`cross-env` not needed), no Node downgrade, and `npm test` runs in ~4s cleanly on Windows without Docker.
- **Con**: Relies on Node's `--experimental-vm-modules` flag (prints an `ExperimentalWarning` on stderr) and `mongodb-memory-server` binary caching in CI.
- **Con**: `mongodb-memory-server` runs a standalone `mongod` by default (not a replica set), so multi-document transactions won't be tested unless configured as a replSet or moved to a container later.

[TODO: Dev — add any tradeoffs you expect when moving to GitHub Actions CI or Phase 2 (Redis + feed benchmarks).]
