'use strict';

// Single-source-of-truth adapter delegating all Spain 2026 SNS outpatient pharmacy co-payment
// (RDL 1/2015 Art. 102 as amended by RDL 11/2026 BOE-A-2026-10324 & RDL 12/2026 DF1 BOE-A-2026-11397)
// exact BigInt calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const EsCopagoCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const ES_2026 = DESCRIPTOR.params.es2026;

const LAW_META = Object.freeze({
  region: 'ES',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getMadridTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getMadridTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  const iso = getMadridTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MIN_INCOME_CENTS = -100000000; // -€1,000,000.00 (Ley 35/2006 Art. 50.3 negative IRPF base)
const MAX_INCOME_CENTS = 5000000000; // €50,000,000.00
const MAX_PVP_CENTS = 5000000;       // €50,000.00
const CICERO_MAX_PACK_CENTS = Number(ES_2026.ciceroMaxPerPackCents); // 498 (€4.98)

const VALID_USER_CATEGORIES = Object.freeze(['active', 'pensioner', 'foreign_art3ter', 'mutualist']);
const VALID_EXEMPTION_REASONS = Object.freeze([
  'none',
  'imv',
  'renta_integracion',
  'pnc',
  'complemento_minimos',
  'parado_sin_subsidio',
  'menor_discapacidad_33',
  'hijo_a_cargo_acogimiento',
  'sindrome_toxico_discapacidad'
]);
const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);
const VALID_IRPF_STATUS = Object.freeze(['filed', 'not_obliged']);

const DEFAULT_STATE = Object.freeze({
  userCategory: 'active',
  exemptionReason: 'none',
  pensionerDtPreReform: '0',
  irpfFilingStatus: 'filed',
  annualIncomeCents: 2400000,
  standardTotalPvpCents: 8000,
  reducedCappedPacks: 1,
  reducedUncappedTotalPvpCents: 2000,
  atepTotalPvpCents: 0
});

const SCENARIO_PRESETS = Object.freeze({
  activeMid45: Object.freeze({ ...DEFAULT_STATE }),
  activeLowCap: Object.freeze({
    ...DEFAULT_STATE,
    userCategory: 'active',
    annualIncomeCents: 750000,
    standardTotalPvpCents: 4000,
    reducedCappedPacks: 0,
    reducedUncappedTotalPvpCents: 0
  }),
  pensionerMid1337: Object.freeze({
    ...DEFAULT_STATE,
    userCategory: 'pensioner',
    annualIncomeCents: 2400000,
    standardTotalPvpCents: 12000,
    reducedCappedPacks: 1,
    reducedUncappedTotalPvpCents: 2000
  }),
  mutualistAtep: Object.freeze({
    ...DEFAULT_STATE,
    userCategory: 'mutualist',
    annualIncomeCents: 4000000,
    standardTotalPvpCents: 8000,
    reducedCappedPacks: 0,
    reducedUncappedTotalPvpCents: 0,
    atepTotalPvpCents: 4000
  })
});

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'annualIncomeEur',
  'standardTotalPvpEur',
  'reducedCappedPacks',
  'reducedUncappedTotalPvpEur',
  'atepTotalPvpEur'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const MONEY_FIELDS = Object.freeze([
  { eurKey: 'annualIncomeEur', centsKey: 'annualIncomeCents', min: MIN_INCOME_CENTS, max: MAX_INCOME_CENTS, signed: true },
  { eurKey: 'standardTotalPvpEur', centsKey: 'standardTotalPvpCents', min: 0, max: MAX_PVP_CENTS, signed: false },
  { eurKey: 'reducedUncappedTotalPvpEur', centsKey: 'reducedUncappedTotalPvpCents', min: 0, max: MAX_PVP_CENTS, signed: false },
  { eurKey: 'atepTotalPvpEur', centsKey: 'atepTotalPvpCents', min: 0, max: MAX_PVP_CENTS, signed: false }
]);

const INT_FIELDS = Object.freeze([
  { key: 'reducedCappedPacks', min: 0, max: 200 }
]);

const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  ...MONEY_FIELDS.map(f => f.eurKey),
  'evaluationDate'
]);

function formatCentsForInput(cents) {
  const n = typeof cents === 'bigint' ? Number(cents) : Number(cents);
  if (!Number.isSafeInteger(n)) return '0.00';
  const neg = n < 0;
  const abs = Math.abs(n);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${neg ? '-' : ''}${whole}.${frac}`;
}

function fmtEurCents(cents, lang = 'es') {
  const bi = typeof cents === 'bigint' ? cents : BigInt(Math.round(Number(cents || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const sep = lang === 'en' ? ',' : '.';
  const dec = lang === 'en' ? '.' : ',';
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const sign = neg ? '−' : '';
  return lang === 'en' ? `${sign}€${grouped}${dec}${frac}` : `${sign}${grouped}${dec}${frac} €`;
}

function fmtEur(cents, lang = 'es') {
  return fmtEurCents(cents, lang);
}

function parseEurCentsStrict(raw, { min = 0, max = MAX_PVP_CENTS, signed = false } = {}) {
  if (typeof raw !== 'string') return { ok: false, cents: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, cents: null, reason: 'empty' };
  const re = signed ? /^-?\d+(?:\.\d{1,2})?$/ : /^\d+(?:\.\d{1,2})?$/;
  if (!re.test(trimmed)) {
    return { ok: false, cents: null, reason: 'invalid-format' };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return { ok: false, cents: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, cents: Number(parsed.value), reason: null };
}

function parseIntStrict(raw, min, max) {
  if (typeof raw !== 'string') return { ok: false, value: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return { ok: false, value: null, reason: 'invalid-integer' };
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num < min || num > max) {
    return { ok: false, value: null, reason: 'out-of-range' };
  }
  return { ok: true, value: num, reason: null };
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

// Dual-layer status/exemption compatibility validation (mirrors descriptor DAG guards)
function validateCrossField(s) {
  if ((s.userCategory === 'mutualist' || s.userCategory === 'foreign_art3ter') && s.exemptionReason !== 'none') {
    return rejectResult('exemption-incompatible-with-category', 'exemptionReason');
  }
  if (s.userCategory !== 'pensioner' && (s.exemptionReason === 'pnc' || s.exemptionReason === 'complemento_minimos')) {
    return rejectResult('pensioner-only-exemption', 'exemptionReason');
  }
  if (s.userCategory !== 'active' && s.exemptionReason === 'parado_sin_subsidio') {
    return rejectResult('active-only-exemption', 'exemptionReason');
  }
  if (s.userCategory !== 'pensioner' && s.pensionerDtPreReform === '1') {
    return rejectResult('dt-grandfathering-pensioner-only', 'pensionerDtPreReform');
  }
  if (s.pensionerDtPreReform === '1' && s.exemptionReason !== 'none') {
    return rejectResult('dt-conflicts-with-direct-exemption', 'pensionerDtPreReform');
  }
  return null;
}

function getTsiBadge(r, s) {
  if (r.isExempt) return 'TSI 001 (0%)';
  if (s.userCategory === 'mutualist') return 'TSI 006 (30%)';
  if (r.ratePct === 10) return 'TSI 002 (10%)';
  if (r.ratePct === 40) return 'TSI 003 (40%)';
  if (r.ratePct === 45) return '45% · Art. 102.5.c';
  if (r.ratePct === 50) return 'TSI 004 (50%)';
  if (r.ratePct === 60) return 'TSI 005 (60%)';
  return `${r.ratePct}%`;
}

function computeEsCopago(rawInput = {}, options = {}) {
  const keyCheck = checkPlainKeysOnly(rawInput, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return rejectResult(keyCheck.reason, keyCheck.errorField);

  if (options && typeof options !== 'object') {
    return rejectResult('invalid-options', null);
  }
  if (Object.prototype.hasOwnProperty.call(rawInput, 'evaluationDate') && options && options.evaluationDate !== undefined) {
    if (rawInput.evaluationDate !== options.evaluationDate) {
      return rejectResult('conflicting-evaluation-date', 'evaluationDate');
    }
  }
  const evalDate = options?.evaluationDate ?? rawInput.evaluationDate ?? getMadridTodayIso();
  if (typeof evalDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(evalDate)) {
    return rejectResult('invalid-evaluation-date', 'evaluationDate');
  }

  const s = { ...DEFAULT_STATE };

  for (const [k, valid] of [
    ['userCategory', VALID_USER_CATEGORIES],
    ['exemptionReason', VALID_EXEMPTION_REASONS],
    ['pensionerDtPreReform', VALID_BOOL_FLAGS],
    ['irpfFilingStatus', VALID_IRPF_STATUS]
  ]) {
    if (Object.prototype.hasOwnProperty.call(rawInput, k)) {
      const v = rawInput[k];
      if (typeof v !== 'string' || !valid.includes(v)) {
        return rejectResult('invalid-enum', k);
      }
      s[k] = v;
    }
  }

  for (const { key, min, max } of INT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(rawInput, key)) {
      const v = rawInput[key];
      if (typeof v === 'number') {
        if (!Number.isSafeInteger(v) || v < min || v > max) {
          return rejectResult('invalid-integer', key);
        }
        s[key] = v;
      } else if (typeof v === 'string') {
        const p = parseIntStrict(v, min, max);
        if (!p.ok) return rejectResult(p.reason, key);
        s[key] = p.value;
      } else {
        return rejectResult('invalid-integer', key);
      }
    }
  }

  for (const { eurKey, centsKey, min, max, signed } of MONEY_FIELDS) {
    const hasEur = Object.prototype.hasOwnProperty.call(rawInput, eurKey);
    const hasCents = Object.prototype.hasOwnProperty.call(rawInput, centsKey);
    if (hasEur && hasCents) {
      return rejectResult('conflicting-eur-and-cents', eurKey);
    }
    if (hasEur) {
      const p = parseEurCentsStrict(rawInput[eurKey], { min, max, signed });
      if (!p.ok) return rejectResult(p.reason, eurKey);
      s[centsKey] = p.cents;
    } else if (hasCents) {
      const v = rawInput[centsKey];
      if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) {
        return rejectResult('invalid-cents', centsKey);
      }
      s[centsKey] = v;
    }
  }

  const crossErr = validateCrossField(s);
  if (crossErr) return crossErr;

  const kitInputs = {
    userCategory: s.userCategory,
    exemptionReason: s.exemptionReason,
    pensionerDtPreReform: s.pensionerDtPreReform,
    irpfFilingStatus: s.irpfFilingStatus,
    annualIncomeEur: formatCentsForInput(s.annualIncomeCents),
    standardTotalPvpEur: formatCentsForInput(s.standardTotalPvpCents),
    reducedCappedPacks: String(s.reducedCappedPacks),
    reducedUncappedTotalPvpEur: formatCentsForInput(s.reducedUncappedTotalPvpCents),
    atepTotalPvpEur: formatCentsForInput(s.atepTotalPvpCents)
  };

  const ev = kitEngine.evaluate(kitInputs, { evaluationDate: evalDate });
  if (!ev || !ev.actionsAllowed || !ev.snapshot || !ev.snapshot.outputs) {
    const reason = ev?.reason || ev?.errors?.[0]?.code || 'evaluation-failed';
    const errField = ev?.errors?.[0]?.field || null;
    return rejectResult(reason, errField);
  }

  const out = ev.snapshot.outputs;
  const toNum = v => (typeof v === 'bigint' ? Number(v) : Number(v));

  const result = {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    evaluationDate: evalDate,
    ruleSetId: ev.snapshot.ruleSetId,
    netMonthlyCopayCents: toNum(out.netMonthlyCopayCents),
    ratePct: toNum(out.ratePct),
    hasMonthlyCap: Boolean(out.hasMonthlyCap),
    monthlyCapCents: toNum(out.monthlyCapCents),
    isExempt: Boolean(out.isExempt),
    dtExemptionQualified: Boolean(out.dtExemptionQualified),
    standardCopayCents: toNum(out.standardCopayCents),
    reducedCappedCopayCents: toNum(out.reducedCappedCopayCents),
    reducedUncappedCopayCents: toNum(out.reducedUncappedCopayCents),
    reducedTotalCopayCents: toNum(out.reducedTotalCopayCents),
    atepCopayCents: toNum(out.atepCopayCents),
    uncappedMonthlyCopayCents: toNum(out.uncappedMonthlyCopayCents),
    monthlyCapSavingsOrRefundCents: toNum(out.monthlyCapSavingsOrRefundCents),
    remainingToMonthlyCapCents: toNum(out.remainingToMonthlyCapCents),
    capReached: Boolean(out.capReached),
    fixedScenarioAnnualizedNetCents: toNum(out.fixedScenarioAnnualizedNetCents),
    fixedScenarioAnnualizedSavingsCents: toNum(out.fixedScenarioAnnualizedSavingsCents)
  };
  result.tsiBadge = getTsiBadge(result, s);
  return result;
}

function evaluateRuntimeWithDrafts(stateObj, draftObj = {}, options = {}) {
  const sCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!sCheck.ok) return rejectResult(sCheck.reason, sCheck.errorField);
  const dCheck = checkPlainKeysOnly(draftObj, RUNTIME_DRAFT_KEY_SET);
  if (!dCheck.ok) return rejectResult(dCheck.reason, dCheck.errorField);

  const merged = { ...stateObj };
  for (const [k, raw] of Object.entries(draftObj)) {
    const mf = MONEY_FIELDS.find(f => f.eurKey === k);
    if (mf) {
      delete merged[mf.centsKey];
      merged[k] = raw;
    } else {
      merged[k] = raw;
    }
  }
  return computeEsCopago(merged, options);
}

function normalizeStateRuntime(raw) {
  const res = computeEsCopago(raw, { evaluationDate: '2026-06-15' });
  if (!res.ok) return { ...DEFAULT_STATE };
  const s = { ...DEFAULT_STATE };
  for (const k of RUNTIME_STATE_ALLOWED_KEYS) {
    if (Object.prototype.hasOwnProperty.call(raw, k)) s[k] = raw[k];
  }
  return s;
}

const HASH_MAP = Object.freeze([
  ['uc', 'userCategory', 'enum'],
  ['ex', 'exemptionReason', 'enum'],
  ['dt', 'pensionerDtPreReform', 'enum'],
  ['ir', 'irpfFilingStatus', 'enum'],
  ['in', 'annualIncomeCents', 'moneySigned'],
  ['st', 'standardTotalPvpCents', 'money'],
  ['rc', 'reducedCappedPacks', 'int'],
  ['ru', 'reducedUncappedTotalPvpCents', 'money'],
  ['at', 'atepTotalPvpCents', 'money']
]);
const HASH_KEY_SET = new Set(HASH_MAP.map(x => x[0]));

function encodeScenarioHash(st) {
  const params = new URLSearchParams();
  for (const [shortKey, stateKey, kind] of HASH_MAP) {
    const v = st[stateKey];
    if (kind === 'money' || kind === 'moneySigned') {
      params.set(shortKey, formatCentsForInput(v));
    } else {
      params.set(shortKey, String(v));
    }
  }
  return '#' + params.toString();
}

function parseScenarioHashStatus(hashStr) {
  if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return { status: 'empty', state: null, reason: null };
  const params = new URLSearchParams(raw);
  const seen = new Set();
  const next = { ...DEFAULT_STATE };
  for (const [k, v] of params.entries()) {
    if (!HASH_KEY_SET.has(k) || seen.has(k)) {
      return { status: 'invalid', state: null, reason: 'invalid-hash-key' };
    }
    seen.add(k);
    const entry = HASH_MAP.find(x => x[0] === k);
    const [, stateKey, kind] = entry;
    if (kind === 'enum') {
      next[stateKey] = v;
    } else if (kind === 'int') {
      const f = INT_FIELDS.find(x => x.key === stateKey);
      const p = parseIntStrict(v, f.min, f.max);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-int' };
      next[stateKey] = p.value;
    } else if (kind === 'money' || kind === 'moneySigned') {
      const f = MONEY_FIELDS.find(x => x.centsKey === stateKey);
      const p = parseEurCentsStrict(v, { min: f.min, max: f.max, signed: f.signed });
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-money' };
      next[stateKey] = p.cents;
    }
  }
  const check = computeEsCopago(next, { evaluationDate: '2026-06-15' });
  if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
  return { status: 'valid', state: next, reason: null };
}

function parseScenarioHash(hashStr) {
  const r = parseScenarioHashStatus(hashStr);
  return r.status === 'valid' ? r.state : null;
}

return Object.freeze({
  LAW_META,
  CICERO_MAX_PACK_CENTS,
  VALID_USER_CATEGORIES,
  VALID_EXEMPTION_REASONS,
  VALID_BOOL_FLAGS,
  VALID_IRPF_STATUS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getMadridTodayIso,
  isLawReviewDue,
  fmtEur,
  fmtEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeEsCopago,
  evaluateRuntimeWithDrafts
});
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EsCopagoCalc;
}
