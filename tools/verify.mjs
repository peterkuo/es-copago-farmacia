import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getMadridTodayIso,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  parseIntStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeEsCopago
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, static traceRuleVal = —, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="es"[^>]*\bdata-region="ES"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes for strict CSP');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual es + en dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'es']);
  const esKeys = Object.keys(messages.es).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, esKeys);
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of esKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
  }
  assert.equal(matchLanguage('es-ES'), 'es');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['fr-FR']), 'es');
});

test('All 32 independent-hand-calculation Oracles (incl. B01-B12) match BOTH computeEsCopago AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 30, 'Must have 30+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeEsCopago(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeEsCopago failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer status/exemption contradiction rejection & effective-window enforcement in BOTH calc.js AND native descriptor engine', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'active selecting complemento_minimos', patch: { userCategory: 'active', exemptionReason: 'complemento_minimos' }, errField: 'exemptionReason' },
    { name: 'active selecting pnc', patch: { userCategory: 'active', exemptionReason: 'pnc' }, errField: 'exemptionReason' },
    { name: 'pensioner selecting parado_sin_subsidio', patch: { userCategory: 'pensioner', exemptionReason: 'parado_sin_subsidio' }, errField: 'exemptionReason' },
    { name: 'mutualist selecting imv', patch: { userCategory: 'mutualist', exemptionReason: 'imv' }, errField: 'exemptionReason' },
    { name: 'foreign_art3ter selecting imv', patch: { userCategory: 'foreign_art3ter', exemptionReason: 'imv' }, errField: 'exemptionReason' },
    { name: 'active selecting DT grandfathering', patch: { userCategory: 'active', pensionerDtPreReform: '1' }, errField: 'pensionerDtPreReform' },
    { name: 'pensioner selecting DT grandfathering + direct exemption', patch: { userCategory: 'pensioner', pensionerDtPreReform: '1', exemptionReason: 'imv' }, errField: 'pensionerDtPreReform' }
  ];

  for (const c of contradictions) {
    const r = computeEsCopago(c.patch, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-06-15' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  // Excluded 2026-05-27 transition window and 2027-01-01 retract immediately
  assert.equal(computeEsCopago({}, { evaluationDate: '2026-05-13' }).ok, false);
  assert.equal(computeEsCopago({}, { evaluationDate: '2026-05-27' }).ok, false);
  assert.equal(computeEsCopago({}, { evaluationDate: '2027-01-01' }).ok, false);

  // Unknown key, Symbol key, non-enumerable key rejected
  assert.equal(computeEsCopago({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeEsCopago({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'reducedCappedPacks', { value: 1, enumerable: false });
  assert.equal(computeEsCopago(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash round-trip, invalid hash rejection, formatters & directory names', () => {
  const hash = encodeScenarioHash(DEFAULT_STATE);
  const parsed = parseScenarioHash(hash);
  assert.deepEqual(parsed, DEFAULT_STATE);
  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#uc=active&ex=complemento_minimos').status, 'invalid');

  assert.equal(fmtEurCents(4298, 'es'), '42,98 €');
  assert.equal(fmtEurCents(4298, 'en'), '€42.98');
  assert.equal(formatCentsForInput(-250000), '-2500.00');
  assert.equal(parseEurCentsStrict('-2500.00', { min: -100000000, max: 5000000000, signed: true }).cents, -250000);
  assert.equal(parseEurCentsStrict('-1.00', { min: 0, max: 5000000, signed: false }).ok, false);
  assert.equal(parseIntStrict('200', 0, 200).value, 200);
  assert.equal(parseIntStrict('201', 0, 200).ok, false);

  assert.equal(typeof getMadridTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-06-15T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-01T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { reducedCappedPacks: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('v1.1.0 storage guardrails: rollback double-fail retry, opt-out removeItem fail, cross-year saveLocalBtn & beforeprint, corrupt Clear Saved render', () => {
  function bootApp({ initialStorage = {}, nowIso = '2026-12-30T12:00:00Z', failGetOnKey = null, failSetOnKey = null, failRemove = false, disableCrypto = false } = {}) {
    const store = new Map(Object.entries(initialStorage));
    let currentNow = new Date(nowIso);
    let throwGetKey = failGetOnKey;
    let throwSetKey = failSetOnKey;
    let throwRemove = failRemove;
    const winListeners = new Map();

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        click() {
          for (const fn of listeners.get('click') || []) fn({ target: n });
        }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) {
        super(...(args.length ? args : [currentNow.getTime()]));
      }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && k === throwGetKey) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemove) throw new Error('StorageBlocked');
        store.delete(k);
      }
    };

    const ctx = {
      Date: FakeDate,
      Intl,
      URLSearchParams,
      Math,
      JSON,
      BigInt,
      Object,
      Array,
      Number,
      String,
      Boolean,
      Map,
      Set,
      Error,
      TypeError,
      setTimeout: () => 1,
      clearTimeout: () => {},
      crypto: disableCrypto ? undefined : { randomUUID: () => '11111111-2222-4333-8444-555555555555' },
      navigator: { languages: ['es-ES'], language: 'es-ES' },
      location: { hash: '', origin: 'https://example.test', pathname: '/es-copago-farmacia/', search: '' },
      history: { state: null, replaceState: () => {} },
      localStorage,
      document: {
        documentElement: { lang: 'es' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: {
        addEventListener: (ev, fn) => {
          if (!winListeners.has(ev)) winListeners.set(ev, []);
          winListeners.get(ev).push(fn);
        },
        print: () => {}
      }
    };
    ctx.globalThis = ctx;

    for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
      runInNewContext(read(file), ctx, { filename: file });
    }

    return {
      store,
      el: id => makeEl(id),
      fireWindow: ev => { for (const fn of winListeners.get(ev) || []) fn({}); },
      setNow: iso => { currentNow = new Date(iso); },
      setThrowGetKey: k => { throwGetKey = k; },
      setThrowSetKey: k => { throwSetKey = k; },
      setThrowRemove: v => { throwRemove = v; }
    };
  }

  // 1. Initial opt-in QuotaExceededError on 4th key + rollback removeItem() fail -> retains optInGen -> Clear Saved deletes all 3 keys
  {
    const h = bootApp({ failSetOnKey: 'es-copago-farmacia.language', failRemove: true });
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 3);
    assert.equal(h.el('toastText').textContent, messages.es.toastQuotaFail);
    h.setThrowRemove(false);
    h.el('clearSavedBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('toastText').textContent, messages.es.toastSavedClear);
  }

  // 2. Opt-out removeItem() fail -> toastClearFailed + retains ownership -> retry Clear Saved succeeds
  {
    const h = bootApp();
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4);
    h.setThrowRemove(true);
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4);
    assert.equal(h.el('toastText').textContent, messages.es.toastClearFailed);
    h.setThrowRemove(false);
    h.el('clearSavedBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('toastText').textContent, messages.es.toastSavedClear);
  }

  // 3. Cross-year 2027-01-01 Europe/Madrid -> saveLocalBtn writes 0 keys & beforeprint retracts outputs
  {
    const h = bootApp({ nowIso: '2026-12-31T22:59:59Z' }); // 2026-12-31 23:59:59 CET
    assert.equal(h.el('heroTotalOut').textContent, '42,98 €');
    h.setNow('2026-12-31T23:00:05Z'); // 2027-01-01 00:00:05 CET
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('heroTotalOut').textContent, '—');
  }
  {
    const h = bootApp({ nowIso: '2026-12-31T22:59:59Z' });
    assert.equal(h.el('heroTotalOut').textContent, '42,98 €');
    h.setNow('2026-12-31T23:00:05Z');
    h.fireWindow('beforeprint');
    assert.equal(h.el('heroTotalOut').textContent, '—');
  }

  // 4. Corrupt storage boot -> Clear Saved recovers and re-renders live outputs
  {
    const h = bootApp({
      initialStorage: {
        'es-copago-farmacia.storageOptIn': '1',
        'es-copago-farmacia.storageOptInGen': 'gen-corrupt-1',
        'es-copago-farmacia.state.v2': '{bad-json'
      }
    });
    assert.equal(h.el('heroTotalOut').textContent, '—');
    h.el('clearSavedBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('heroTotalOut').textContent, '42,98 €');
  }

  // 5. Codex R1-A: Non-filer (not_obliged) pensioner at €24k, €60k, €100k -> Art. 102.5.e / 102.6.e residual (10%, €8.23 cap)
  for (const inc of ['24000.00', '60000.00', '100000.00']) {
    const r = computeEsCopago({
      userCategory: 'pensioner',
      irpfFilingStatus: 'not_obliged',
      annualIncomeEur: inc,
      standardTotalPvpEur: '200.00',
      reducedCappedPacks: '0',
      reducedUncappedTotalPvpEur: '0.00'
    }, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, true);
    assert.equal(r.ratePct, 10, `not_obliged pensioner ${inc} ratePct must be 10`);
    assert.equal(r.monthlyCapCents, 823, `not_obliged pensioner ${inc} cap must be 823`);
    assert.equal(r.netMonthlyCopayCents, 823);
  }

  // 6. Codex R1-B: Clear Saved with transient getItem(OPTIN_GEN_KEY) error -> retains optInGen -> retry succeeds!
  {
    const h = bootApp();
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4);
    h.setThrowGetKey('es-copago-farmacia.storageOptInGen');
    h.el('clearSavedBtn').click();
    assert.equal(h.store.size, 4);
    assert.equal(h.el('toastText').textContent, messages.es.toastClearFailed);
    h.setThrowGetKey(null);
    h.el('clearSavedBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('toastText').textContent, messages.es.toastSavedClear);
  }

  // 7. Codex R1-C: Opt-out with transient getItem(OPTIN_GEN_KEY) error -> retains optInGen -> retry Clear Saved succeeds!
  {
    const h = bootApp();
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4);
    h.setThrowGetKey('es-copago-farmacia.storageOptInGen');
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4);
    assert.equal(h.el('toastText').textContent, messages.es.toastClearFailed);
    h.setThrowGetKey(null);
    h.el('clearSavedBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('toastText').textContent, messages.es.toastSavedClear);
  }

  // 8. Codex R1-D: Corrupt recovery with transient getItem(OPTIN_GEN_KEY) error -> stays retracted -> retry recovers!
  {
    const h = bootApp({
      initialStorage: {
        'es-copago-farmacia.storageOptIn': '1',
        'es-copago-farmacia.storageOptInGen': 'gen-corrupt-d',
        'es-copago-farmacia.state.v2': '{bad-json'
      }
    });
    assert.equal(h.el('heroTotalOut').textContent, '—');
    h.setThrowGetKey('es-copago-farmacia.storageOptInGen');
    h.el('recoverStorageBtn').click();
    assert.equal(h.el('heroTotalOut').textContent, '—', 'Must stay retracted when getItem fails during recovery');
    assert.equal(h.store.size, 3);
    assert.equal(h.el('toastText').textContent, messages.es.toastClearFailed);
    h.setThrowGetKey(null);
    h.el('recoverStorageBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('heroTotalOut').textContent, '42,98 €');
  }

  // 9. Codex R1-E: Corrupt JSON direct opt-out via saveLocalBtn -> wipes storage AND restores live calculation!
  {
    const h = bootApp({
      initialStorage: {
        'es-copago-farmacia.storageOptIn': '1',
        'es-copago-farmacia.storageOptInGen': 'gen-corrupt-e',
        'es-copago-farmacia.state.v2': '{bad-json'
      }
    });
    assert.equal(h.el('heroTotalOut').textContent, '—');
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('heroTotalOut').textContent, '42,98 €', 'Direct opt-out from corrupt state must restore live outputs');
  }

  // 10. Codex R1-F: Orphan storageOptIn=1 without OPTIN_GEN_KEY on boot -> treated as corrupt (not active saved state!)
  {
    const h = bootApp({
      initialStorage: {
        'es-copago-farmacia.storageOptIn': '1'
      }
    });
    assert.equal(h.el('heroTotalOut').textContent, '—');
    assert.equal(h.el('storageBanner').hidden, false);
    assert.equal(h.el('saveLocalBtn').getAttribute('aria-pressed'), 'false');
  }

  // 11. Codex P2-02: Missing Web Crypto -> opt-in refused with 0 writes & toastCryptoUnavailable
  {
    const h = bootApp({ disableCrypto: true });
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('toastText').textContent, messages.es.toastCryptoUnavailable);
  }
});
