'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof EsCopagoCalc !== 'undefined' ? EsCopagoCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('EsCopagoCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  getMadridTodayIso,
  isLawReviewDue,
  VALID_USER_CATEGORIES,
  VALID_EXEMPTION_REASONS,
  VALID_BOOL_FLAGS,
  VALID_IRPF_STATUS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  parseIntStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeEsCopago,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'es-copago-farmacia.storageOptIn';
  const OPTIN_GEN_KEY = 'es-copago-farmacia.storageOptInGen';
  const STORAGE_V2_KEY = 'es-copago-farmacia.state.v2';
  const STORAGE_V1_KEY = 'es-copago-farmacia.state.v1';
  const STORAGE_MIRROR_KEY = 'es-copago-farmacia.state.v2.mirror';
  const LANG_KEY = 'es-copago-farmacia.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barNetVal', 'barUncappedVal', 'barCapVal', 'barSaveVal',
    'capOut', 'capSub',
    'saveOut', 'saveSub',
    'remainOut', 'remainSub',
    'annualOut', 'annualSub',
    'rowStandardOut', 'rowCiceroCappedOut', 'rowCiceroUncappedOut', 'rowAtepOut', 'rowUncappedOut',
    'traceRuleVal'
  ]);

  const stateSchema = CK.createStrictStateSchema({
    userCategory: { type: 'enum', options: [...VALID_USER_CATEGORIES], default: DEFAULT_STATE.userCategory },
    exemptionReason: { type: 'enum', options: [...VALID_EXEMPTION_REASONS], default: DEFAULT_STATE.exemptionReason },
    pensionerDtPreReform: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.pensionerDtPreReform },
    irpfFilingStatus: { type: 'enum', options: [...VALID_IRPF_STATUS], default: DEFAULT_STATE.irpfFilingStatus },
    annualIncomeCents: { type: 'int', min: -100000000, max: 5000000000, default: DEFAULT_STATE.annualIncomeCents, v2String: true },
    standardTotalPvpCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.standardTotalPvpCents, v2String: true },
    reducedCappedPacks: { type: 'int', min: 0, max: 200, default: DEFAULT_STATE.reducedCappedPacks },
    reducedUncappedTotalPvpCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.reducedUncappedTotalPvpCents, v2String: true },
    atepTotalPvpCents: { type: 'int', min: 0, max: 5000000, default: DEFAULT_STATE.atepTotalPvpCents, v2String: true }
  });

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['es'])
    : 'es';
  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.es)) || {};
    return dict[key] ?? key;
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (el('incomeLabelText')) {
      el('incomeLabelText').textContent = state.irpfFilingStatus === 'not_obliged' ? t('incomeLabelNoIrpf') : t('incomeLabel');
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  // Guardrail #3: safeGetStorageItem(key) returning { ok, value }
  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return null;
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Guardrail #4 & Codex R1 P1-02: Fail-fast clearAllAppStorage — delete data keys FIRST, leaving OPTIN_KEY/OPTIN_GEN_KEY intact on error for retry; NEVER deletes .state.v2.lock
  function clearAllAppStorage() {
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    return true;
  }

  // Codex R1 P1-04: Shared state cleanup after verified storage wipe (opt-out, Clear Saved, corrupt recovery)
  function completeStorageCleared({ shouldRender = false, toastKey = null } = {}) {
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    optInGen = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (shouldRender || wasCorrupt) render();
    if (toastKey) showToast(t(toastKey));
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen) return { ok: false, reason: 'no-gen' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        try {
          localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(v2Obj));
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  // Guardrail #6: Subsequent save QuotaExceededError keeps optInGen intact, pauses storageOptIn, shows visible toastSaveFailed
  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && res.reason === 'stale-gen') {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      // Guardrail #7 & Codex R1 P2-01: Capture corruptSeenGen BEFORE JSON.parse(); treat orphan opt-in without OPTIN_GEN_KEY as corrupt!
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!genRes.ok || !genRes.value) {
        storageCorruptError = true;
        corruptSeenGen = null;
        storageOptIn = false;
        optInGen = null;
        updateStorageBanner('corrupt');
      } else {
        const bootGen = genRes.value;
        storageOptIn = true;
        optInGen = bootGen;

        const langRes = safeGetStorageItem(LANG_KEY);
        if (langRes.ok && (langRes.value === 'es' || langRes.value === 'en')) {
          currentLang = langRes.value;
        }

        const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
        if (!rawRes.ok) {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          updateStorageBanner('corrupt');
        } else if (rawRes.value !== null) {
          try {
            const parsed = JSON.parse(rawRes.value);
            if (stateSchema.isValidV2(parsed)) {
              const candidate = { ...stateSchema.v2ToRuntime(parsed) };
              if (computeEsCopago(candidate, { evaluationDate: '2026-06-15' }).ok) {
                state = candidate;
              } else {
                storageCorruptError = true;
                corruptSeenGen = bootGen;
                updateStorageBanner('corrupt');
              }
            } else {
              storageCorruptError = true;
              corruptSeenGen = bootGen;
              updateStorageBanner('corrupt');
            }
          } catch {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            updateStorageBanner('corrupt');
          }
        }
      }
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['activeMid45', 'presetActiveMidBtn'],
    ['activeLowCap', 'presetActiveLowBtn'],
    ['pensionerMid1337', 'presetPensionerBtn'],
    ['mutualistAtep', 'presetMutualistBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('userCategoryIn', state.userCategory);
    setSel('exemptionReasonIn', state.exemptionReason);
    setSel('pensionerDtPreReformIn', state.pensionerDtPreReform);
    setSel('irpfFilingStatusIn', state.irpfFilingStatus);

    const syncMoney = (domId, draftKey, valCents) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(valCents);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };
    const syncInt = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(valInt);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncMoney('annualIncomeIn', 'annualIncomeEur', state.annualIncomeCents);
    syncMoney('standardTotalPvpIn', 'standardTotalPvpEur', state.standardTotalPvpCents);
    syncInt('reducedCappedPacksIn', 'reducedCappedPacks', state.reducedCappedPacks);
    syncMoney('reducedUncappedTotalPvpIn', 'reducedUncappedTotalPvpEur', state.reducedUncappedTotalPvpCents);
    syncMoney('atepTotalPvpIn', 'atepTotalPvpEur', state.atepTotalPvpCents);

    if (el('dtFieldWrap')) {
      el('dtFieldWrap').hidden = state.userCategory !== 'pensioner' && state.pensionerDtPreReform === '0';
    }
    if (el('incomeLabelText')) {
      el('incomeLabelText').textContent = state.irpfFilingStatus === 'not_obliged' ? t('incomeLabelNoIrpf') : t('incomeLabel');
    }

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barNetFill', 'barUncappedFill', 'barCapFill', 'barSaveFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'exemption-incompatible-with-category': return t('errExemptionCategory');
      case 'pensioner-only-exemption': return t('errPensionerOnly');
      case 'active-only-exemption': return t('errActiveOnly');
      case 'dt-grandfathering-pensioner-only':
      case 'dt-conflicts-with-direct-exemption': return t('errDtPensionerOnly');
      case 'out-of-effective-window':
      case 'no-matching-rule-set': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    // Guardrail #9: Always pass live Europe/Madrid evaluationDate into evaluateRuntimeWithDrafts
    const liveDate = getMadridTodayIso(new Date());
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason));
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = c => fmtEurCents(c, currentLang);
    const noCapTxt = currentLang === 'es' ? 'Sin tope' : 'No cap';

    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.netMonthlyCopayCents);
    if (el('heroSubOut')) {
      const capPart = res.isExempt
        ? (currentLang === 'es' ? 'Exento (0 %)' : 'Exempt (0%)')
        : (res.hasMonthlyCap
          ? (currentLang === 'es' ? `Tope ${f(res.monthlyCapCents)}/mes` : `Cap ${f(res.monthlyCapCents)}/mo`)
          : noCapTxt);
      el('heroSubOut').textContent = `${res.tsiBadge} · ${capPart}`;
    }

    const pill = el('statusPill');
    if (pill) {
      if (res.isExempt) {
        pill.textContent = t('statusExempt');
        pill.dataset.status = 'ok';
      } else if (res.capReached) {
        pill.textContent = t('statusCapped');
        pill.dataset.status = 'ok';
      } else if (res.hasMonthlyCap) {
        pill.textContent = t('statusBelowCap');
        pill.dataset.status = 'info';
      } else {
        pill.textContent = t('statusUncapped');
        pill.dataset.status = 'info';
      }
    }

    const maxBar = Math.max(res.uncappedMonthlyCopayCents, res.monthlyCapCents, res.netMonthlyCopayCents, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barNetFill')) el('barNetFill').style.width = pct(res.netMonthlyCopayCents);
    if (el('barUncappedFill')) el('barUncappedFill').style.width = pct(res.uncappedMonthlyCopayCents);
    if (el('barCapFill')) el('barCapFill').style.width = res.hasMonthlyCap ? pct(res.monthlyCapCents) : '0%';
    if (el('barSaveFill')) el('barSaveFill').style.width = pct(res.monthlyCapSavingsOrRefundCents);

    if (el('barNetVal')) el('barNetVal').textContent = f(res.netMonthlyCopayCents);
    if (el('barUncappedVal')) el('barUncappedVal').textContent = f(res.uncappedMonthlyCopayCents);
    if (el('barCapVal')) el('barCapVal').textContent = res.isExempt ? f(0) : (res.hasMonthlyCap ? f(res.monthlyCapCents) : noCapTxt);
    if (el('barSaveVal')) el('barSaveVal').textContent = f(res.monthlyCapSavingsOrRefundCents);

    if (el('capOut')) el('capOut').textContent = res.isExempt ? f(0) : (res.hasMonthlyCap ? f(res.monthlyCapCents) : noCapTxt);
    if (el('capSub')) el('capSub').textContent = res.tsiBadge;

    if (el('saveOut')) el('saveOut').textContent = f(res.monthlyCapSavingsOrRefundCents);
    if (el('saveSub')) el('saveSub').textContent = currentLang === 'es' ? 'Art. 102.7 SNS' : 'Art. 102.7 SNS';

    if (el('remainOut')) el('remainOut').textContent = res.hasMonthlyCap ? f(res.remainingToMonthlyCapCents) : '—';
    if (el('remainSub')) {
      el('remainSub').textContent = currentLang === 'es'
        ? `Antes de tope: ${f(res.uncappedMonthlyCopayCents)}`
        : `Uncapped: ${f(res.uncappedMonthlyCopayCents)}`;
    }

    if (el('annualOut')) el('annualOut').textContent = f(res.fixedScenarioAnnualizedNetCents);
    if (el('annualSub')) {
      el('annualSub').textContent = currentLang === 'es'
        ? `Ahorro 12×: ${f(res.fixedScenarioAnnualizedSavingsCents)}`
        : `12× savings: ${f(res.fixedScenarioAnnualizedSavingsCents)}`;
    }

    if (el('rowStandardOut')) el('rowStandardOut').textContent = f(res.standardCopayCents);
    if (el('rowCiceroCappedOut')) el('rowCiceroCappedOut').textContent = f(res.reducedCappedCopayCents);
    if (el('rowCiceroUncappedOut')) el('rowCiceroUncappedOut').textContent = f(res.reducedUncappedCopayCents);
    if (el('rowAtepOut')) {
      el('rowAtepOut').textContent = state.atepTotalPvpCents > 0
        ? (currentLang === 'es' ? `0,00 € (PVP ${f(state.atepTotalPvpCents)})` : `€0.00 (PVP ${f(state.atepTotalPvpCents)})`)
        : f(0);
    }
    if (el('rowUncappedOut')) el('rowUncappedOut').textContent = f(res.uncappedMonthlyCopayCents);
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (state.userCategory === 'pensioner' && state.pensionerDtPreReform === '1' && !res.dtExemptionQualified) {
        pNotice.textContent = t('dtFailedNotice');
        pNotice.hidden = false;
      } else if (state.userCategory === 'foreign_art3ter') {
        pNotice.textContent = t('art3terNotice');
        pNotice.hidden = false;
      } else {
        pNotice.hidden = true;
      }
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  // Bind selects with safe auto-cleanup on category switch
  const bindSelect = (domId, key, onAfter) => {
    el(domId)?.addEventListener('change', e => {
      clearHashErrorOnUserAction();
      const next = { ...state, [key]: e.target.value };
      if (typeof onAfter === 'function') onAfter(next);
      commitState(next);
    });
  };
  bindSelect('userCategoryIn', 'userCategory', next => {
    if (next.userCategory === 'mutualist' || next.userCategory === 'foreign_art3ter') {
      next.exemptionReason = 'none';
      next.pensionerDtPreReform = '0';
    } else if (next.userCategory === 'active') {
      next.pensionerDtPreReform = '0';
      if (next.exemptionReason === 'pnc' || next.exemptionReason === 'complemento_minimos') {
        next.exemptionReason = 'none';
      }
    } else if (next.userCategory === 'pensioner') {
      if (next.exemptionReason === 'parado_sin_subsidio') {
        next.exemptionReason = 'none';
      }
    }
  });
  bindSelect('exemptionReasonIn', 'exemptionReason', next => {
    if (next.exemptionReason !== 'none') next.pensionerDtPreReform = '0';
  });
  bindSelect('pensionerDtPreReformIn', 'pensionerDtPreReform', next => {
    if (next.pensionerDtPreReform === '1') next.exemptionReason = 'none';
  });
  bindSelect('irpfFilingStatusIn', 'irpfFilingStatus');

  const bindMoney = (domId, draftKey, centsKey, { min = 0, max = 5000000, signed = false } = {}) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(state[centsKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseEurCentsStrict(raw, { min, max, signed });
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [centsKey]: parsed.cents });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };
  bindMoney('annualIncomeIn', 'annualIncomeEur', 'annualIncomeCents', { min: -100000000, max: 5000000000, signed: true });
  bindMoney('standardTotalPvpIn', 'standardTotalPvpEur', 'standardTotalPvpCents', { min: 0, max: 5000000, signed: false });
  bindMoney('reducedUncappedTotalPvpIn', 'reducedUncappedTotalPvpEur', 'reducedUncappedTotalPvpCents', { min: 0, max: 5000000, signed: false });
  bindMoney('atepTotalPvpIn', 'atepTotalPvpEur', 'atepTotalPvpCents', { min: 0, max: 5000000, signed: false });

  const bindInt = (domId, key, min, max) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, key)) {
        inp.value = String(state[key]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseIntStrict(raw, min, max);
      if (parsed.ok) {
        delete drafts[key];
        commitState({ ...state, [key]: parsed.value });
      } else {
        drafts[key] = raw;
        render();
      }
    });
  };
  bindInt('reducedCappedPacksIn', 'reducedCappedPacks', 0, 200);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearHashErrorOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  // Guardrail #6: #resetBtn never overwrites toastSaveFailed with toastReset
  function performReset() {
    clearHashErrorOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) {
      showToast(t('toastReset'), { withUndo: true });
    }
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    state = { ...toastUndoSnapshot.state };
    drafts = { ...toastUndoSnapshot.drafts };
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = { ...prev.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = { ...next.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'es' ? 'en' : 'es';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab || 'result';
      const grid = document.querySelector('.workbench-grid');
      if (grid) grid.dataset.activeTab = tab;
      for (const b of document.querySelectorAll('.tab-btn')) {
        b.classList.toggle('is-active', b === btn);
      }
    });
  }

  // Guardrail #9: Re-evaluate live Europe/Madrid date at the start of EVERY action handler
  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = c => fmtEurCents(c, currentLang);
    const rulePrefix = currentLang === 'es' ? 'Regla' : 'Rule';
    const capTxt = r.isExempt ? f(0) : (r.hasMonthlyCap ? f(r.monthlyCapCents) : (currentLang === 'es' ? 'Sin tope' : 'No cap'));
    return [
      `${t('appTitle')} (2026 · RDL 11/2026 & 12/2026)`,
      `${rulePrefix}: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('heroLabel')}: ${f(r.netMonthlyCopayCents)} (${r.tsiBadge})`,
      `${t('kpiCapLabel')}: ${capTxt}`,
      `${t('rowStandardLabel')}: ${f(r.standardCopayCents)}`,
      `${t('rowCiceroCappedLabel')}: ${f(r.reducedCappedCopayCents)}`,
      `${t('rowCiceroUncappedLabel')}: ${f(r.reducedUncappedCopayCents)}`,
      `${t('kpiSaveLabel')}: ${f(r.monthlyCapSavingsOrRefundCents)}`,
      `${t('kpiAnnualLabel')}: ${f(r.fixedScenarioAnnualizedNetCents)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_EUR', 'RuleSet', 'EvaluationDate'],
      ['Net_Monthly_Copay', formatCentsForInput(r.netMonthlyCopayCents), r.ruleSetId, r.evaluationDate],
      ['Standard_Rate_Pct', String(r.ratePct), r.ruleSetId, r.evaluationDate],
      ['Monthly_Cap', r.hasMonthlyCap ? formatCentsForInput(r.monthlyCapCents) : 'NONE', r.ruleSetId, r.evaluationDate],
      ['Standard_Copay', formatCentsForInput(r.standardCopayCents), r.ruleSetId, r.evaluationDate],
      ['Cicero_Capped_Copay', formatCentsForInput(r.reducedCappedCopayCents), r.ruleSetId, r.evaluationDate],
      ['Cicero_Uncapped_Copay', formatCentsForInput(r.reducedUncappedCopayCents), r.ruleSetId, r.evaluationDate],
      ['ATEP_Copay', formatCentsForInput(r.atepCopayCents), r.ruleSetId, r.evaluationDate],
      ['Uncapped_Monthly_Subtotal', formatCentsForInput(r.uncappedMonthlyCopayCents), r.ruleSetId, r.evaluationDate],
      ['Monthly_Cap_Savings_Or_Refund', formatCentsForInput(r.monthlyCapSavingsOrRefundCents), r.ruleSetId, r.evaluationDate],
      ['Remaining_To_Monthly_Cap', r.hasMonthlyCap ? formatCentsForInput(r.remainingToMonthlyCapCents) : 'NONE', r.ruleSetId, r.evaluationDate],
      ['Fixed_Scenario_12x_Projection', formatCentsForInput(r.fixedScenarioAnnualizedNetCents), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `es-copago-farmacia-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  // Guardrail #4, #5, #9 & Codex R1 P1-02/P1-04/P2-02: Opt-in & opt-out with fail-fast clear, transient read-error retention, corrupt recovery, and Web Crypto check
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!liveGenRes.ok) {
        // P1-02: Transient read failure — retain optInGen for retry, do NOT call handleCrossTabRevoke()!
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastClearFailed'));
        return;
      }
      const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
      if (!canDelete) {
        handleCrossTabRevoke();
        return;
      }
      const removedOk = clearAllAppStorage();
      if (!removedOk) {
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastClearFailed'));
        return;
      }
      // P1-04: Clear storageCorruptError & corruptSeenGen and re-render if previously corrupt!
      completeStorageCleared({ toastKey: 'toastSavedClear' });
      return;
    }

    const fresh = ensureFreshValidResult();
    if (!fresh || Object.keys(drafts).length > 0 || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    // P2-02: Require real Web Crypto UUID (never fall back to all-zero UUID)
    const nextGen = newGenToken();
    if (!nextGen) {
      showToast(t('toastCryptoUnavailable'));
      return;
    }
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(OPTIN_KEY, '1');
      localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
      localStorage.setItem(LANG_KEY, currentLang);
      storageOptIn = true;
      optInGen = nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rollbackOk = false;
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rollbackOk = clearAllAppStorage();
      }
      storageOptIn = false;
      optInGen = rollbackOk ? null : nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  // Guardrail #4, #7 & Codex R1 P1-02: clearSaved() retains optInGen on transient read failure; checks ownership & removeItem()
  el('clearSavedBtn')?.addEventListener('click', () => {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveGenRes.ok) {
      // P1-02: Transient read failure — retain optInGen for retry, do NOT revoke!
      showToast(t('toastClearFailed'));
      return;
    }
    const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
    if (!canDelete) {
      handleCrossTabRevoke();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    completeStorageCleared({ toastKey: 'toastSavedClear' });
  });

  // Codex R1 P1-03: On !liveGenRes.ok, keep storageCorruptError = true, keep corrupt banner & corruptSeenGen, do NOT restore outputs!
  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveGenRes.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const canDelete = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    if (canDelete) {
      const deleted = clearAllAppStorage();
      if (!deleted) {
        showToast(t('toastClearFailed'));
        return;
      }
    }
    completeStorageCleared({ shouldRender: true });
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (storageOptIn && (!liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen)) {
        handleCrossTabRevoke();
      }
    }
  });

  // Guardrail #9: Re-evaluate live Europe/Madrid date on beforeprint, visibilitychange & focus
  window.addEventListener('beforeprint', () => render());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      state = { ...h.state };
    } else {
      activeHashError = null;
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
