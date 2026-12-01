## What changes

## If it adds or changes a device

- [ ] Every number is from a source in `sources`, or listed in `unverified` with how it was chosen
- [ ] No maker's artwork, design files or traced shapes were used
- [ ] I looked at every finish and the turned view in `previews/`
- [ ] `pnpm gen` was run, and no other device's snapshot changed

## Checks

- [ ] `pnpm check:specs && pnpm lint && pnpm typecheck && pnpm test`
- [ ] `pnpm test:e2e`
