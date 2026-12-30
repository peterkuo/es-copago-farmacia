# AGENTS — `es-copago-farmacia`

- **Jurisdiction / Model**: Spain (`ES`, `Europe/Madrid`) · `M20` (`calculator-kit` v1.1.0).
- **Authoritative Law Spec**: Always read [docs/LAW-SPEC.md](docs/LAW-SPEC.md) (`R0-VERIFIED`, active window `2026-05-28`–`2026-12-31`, `reviewDue: 2026-12-31`) before modifying any statutory parameter, formula, or Oracle.
- **Single Source of Truth**: `tools/calculator-kit/descriptor.json` == `calc-descriptor.js`; `calc.js` delegates all BigInt cent arithmetic to `calc-kit.js` + `calc-descriptor.js` with dual-layer validation.
- **Verification**: Run `node tools/verify.mjs`, `node tools/smoke.mjs`, and `node ..\webapp-kit\tools\verify-calc-app.mjs es-copago-farmacia --smoke --require-law-spec`.
