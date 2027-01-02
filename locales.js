'use strict';

const messages = {
  es: {
    appTitle: 'Copago Farmacéutico SNS',
    regionBadge: 'ES · 2026 RDL 11/2026',
    langToggleLabel: 'EN',
    lawReviewText: 'Aviso: La ventana normativa 2026 (28/05–31/12/2026) finaliza o ha vencido. Verifica posibles actualizaciones en el BOE.',
    storageRecoveryMsg: 'Los datos guardados eran ilegibles o de otra versión. Se muestran valores por defecto.',
    storageRecoverBtn: 'Restablecer memoria',
    storageConflictMsg: 'Otra pestaña modificó la memoria local. Se ha pausado el guardado automático.',
    storageDismissBtn: 'Entendido',
    errorRecovery: 'Error inesperado. Restablece los campos o recarga la página.',
    reset: 'Restablecer',
    tabResult: 'Resultado',
    tabInput: 'Datos',
    tabDetail: 'Desglose',
    heroLabel: 'Copago mensual neto SNS 2026 (Art. 102)',
    statusExempt: 'Exento (0 %)',
    statusCapped: 'Tope mensual alcanzado',
    statusBelowCap: 'Bajo tope mensual',
    statusUncapped: 'Sin tope mensual',
    statusInvalid: 'Revisa los datos',
    barNetLabel: 'Copago neto',
    barUncappedLabel: 'Sin tope',
    barCapLabel: 'Tope mensual',
    barSaveLabel: 'Ahorro tope',
    kpiCapLabel: 'Tope mensual',
    kpiSaveLabel: 'Ahorro / reintegro',
    kpiRemainLabel: 'Margen hasta tope',
    kpiAnnualLabel: 'Proyección 12× fija',
    compareTitle: 'Cálculo legal SNS (RDL 11/2026 y 12/2026)',
    traceLabel: 'Regla activa',
    rowStandardLabel: 'Receta ordinaria (aportación general)',
    rowCiceroCappedLabel: 'Cícero / ATC con tope (4,98 €/env.)',
    rowCiceroUncappedLabel: 'Cícero / ATC sin tope (10 % PVP)',
    rowAtepLabel: 'Recetas ATEP (accidente / enf. prof.)',
    rowUncappedLabel: 'Subtotal mensual antes de tope',
    copySummary: 'Copiar resumen',
    exportCsv: 'Exportar CSV',
    printBtn: 'Imprimir A4',
    shareBtn: 'Compartir',
    shareIncludeLabel: 'Incluir escenario',
    inputsTitle: 'Situación SNS, Renta IRPF y Recetas Mensuales',
    presetActiveMid: 'Activo · 45 %',
    presetActiveLow: 'Activo · 8,23 €',
    presetPensioner: 'Pensionista · 13,37 €',
    presetMutualist: 'MUFACE + ATEP',
    catLabel: 'Colectivo SNS / Mutualidad',
    catActive: 'Asegurado activo',
    catPensioner: 'Pensionista SS',
    catForeign: 'Extranjero Art. 3 ter',
    catMutualist: 'MUFACE / ISFAS / MUGEJU',
    irpfLabel: 'Declaración IRPF',
    irpfFiled: 'Presenta IRPF (base liquidable)',
    irpfNotObliged: 'No obligado a declarar',
    incomeLabel: 'Base liquidable IRPF anual (€)',
    incomeLabelNoIrpf: 'Renta anual estimada sin IRPF (€)',
    ariaSwitchLang: 'Cambiar idioma',
    ariaUndo: 'Deshacer',
    ariaRedo: 'Rehacer',
    ariaShare: 'Compartir enlace',
    ariaHelp: 'Ayuda y ajustes',
    ariaClose: 'Cerrar',
    ariaSections: 'Secciones',
    ariaPresets: 'Escenarios rápidos',
    exemptionLabel: 'Exención Art. 102.8 (0 %)',
    exNone: 'Sin exención',
    exImv: 'Ingreso Mínimo Vital (IMV)',
    exRentaInt: 'Renta de integración social',
    exPnc: 'Pensión no contributiva (PNC)',
    exMinimos: 'Complemento a mínimos (Art. 59)',
    exParado: 'Parado sin subsidio vigente',
    exMenor33: 'Menor < 18 discapacidad ≥ 33 %',
    exHijoCargo: 'Hijo a cargo (acogimiento)',
    exToxico: 'Síndrome tóxico / discapacidad',
    dtLabel: 'Exención transitoria pensionista (DT única)',
    dtNo: 'No aplica',
    dtYes: 'Sí (exento previo al 14/05/2026)',
    rxSectionTitle: 'Recetas mensuales en oficina de farmacia (PVP)',
    stdPvpLabel: 'Medicamentos ordinarios · PVP total (€)',
    ciceroPacksLabel: 'Envases cícero con tope (PVP ≥ 49,80 €)',
    ciceroLowPvpLabel: 'Cícero sin tope (PVP < 49,80 €) · PVP (€)',
    atepPvpLabel: 'Recetas ATEP (0 % independiente) · PVP (€)',
    legalNote: 'Vigencia: desde el 28/05/2026 (RDL 11/2026 y RDL 12/2026 DF1, Art. 102 RDL 1/2015). Excluye periodos anteriores al 28/05/2026, farmacia hospitalaria (0 %), NOFIN, DAST y ayudas autonómicas adicionales. El exceso sobre tope mensual se exime en farmacia o se reintegra al menos semestralmente (Art. 102.7). La proyección 12× es orientativa para cesta fija.',
    undoBtn: 'Deshacer',
    helpTitle: 'Ayuda, Fuentes BOE (ES 2026) y Privacidad',
    sourcesHeading: 'Fuentes jurídicas oficiales 2026',
    sourcesBody: 'Real Decreto Legislativo 1/2015 Art. 102 (BOE-A-2015-8343), modificado por Real Decreto-ley 11/2026 (BOE-A-2026-10324, convalidado BOE-A-2026-11625) y Real Decreto-ley 12/2026 DF1 (BOE-A-2026-11397, convalidado BOE-A-2026-13461); RD 1718/2010 Art. 5.1 (códigos TSI 001–006 y ATEP); RD 1348/2003 (BOE-A-2003-20257) y RD 1030/2006 Anexo V §3.2 (cícero 4,98 €/envase); RDL 8/2015 Art. 59; Ley 16/2003 Art. 3 ter y RD 180/2026; Ley 35/2006 Art. 50.3.',
    assumptionsHeading: 'Criterios de cálculo y límites',
    assumptionsBody: 'Aritmética exacta BigInt en céntimos de euro con redondeo comercial (half-up) sobre subtotales lineales (el redondeo envase a envase en farmacia puede variar ±0,01 €/envase). Los fármacos cícero se separan en envases con tope de 4,98 € y PVP inferior al tope para evitar sesgos. Las recetas ATEP (0 %) se calculan aparte sin anular recetas ordinarias del mismo mes.',
    saveLocalLabel: 'Guardar datos en este dispositivo (desactivado por defecto)',
    saveLocalBtn: 'Guardar localmente',
    clearSavedBtn: 'Borrar datos guardados',
    updates: 'Actualizaciones y modo sin conexión',
    updateBtn: 'Actualizar app',
    browserUpdates: 'La app busca actualizaciones cuando hay conexión.',
    downloadOffline: 'Descargar HTML sin conexión',
    downloadHelp: 'Guarda un archivo HTML único 100 % operativo sin internet.',
    fixedVersion: 'Archivo sin conexión autónomo (versión fija).',
    dtFailedNotice: 'DT única no cumplida: la renta alcanza o supera el límite vigente (5.635 € con IRPF / 11.200 € sin IRPF). Se aplica el tramo ordinario de pensionista.',
    art3terNotice: 'Art. 3 ter / RD 180/2026: requiere reconocimiento de asistencia sanitaria pública sin otra cobertura obligatoria ni tercero obligado al pago.',
    errInvalidInput: 'Introduce importes y cantidades válidos (sin negativos en precios ni envases).',
    errExemptionCategory: 'La exención seleccionada no es compatible con este colectivo (Art. 102.8 y 102.9).',
    errPensionerOnly: 'Esta exención (PNC / complemento a mínimos) solo aplica a pensionistas SS.',
    errActiveOnly: 'La exención de parado sin subsidio solo aplica a asegurados activos.',
    errDtPensionerOnly: 'La exención transitoria DT única solo aplica a pensionistas sin otra exención directa.',
    errOutOfWindow: 'Fecha fuera de la ventana legal activa (28/05/2026–31/12/2026). Resultados retirados.',
    errCorruptStorage: 'Los datos locales guardados están dañados. Pulsa «Restablecer memoria» para continuar.',
    errInvalidHash: 'El enlace compartido contiene parámetros no válidos. Modifica cualquier campo o pulsa Restablecer.',
    toastReset: 'Valores restablecidos',
    toastSavedClear: 'Datos guardados borrados',
    toastClearFailed: 'No se pudo borrar la memoria local. Reintenta.',
    toastQuotaFail: 'No se pudo guardar localmente (memoria llena o bloqueada).',
    toastCryptoUnavailable: 'Guardado local no disponible (Web Crypto desactivado).',
    toastSaveFailed: 'Error al guardar localmente. Guardado automático pausado.',
    copied: 'Resumen copiado',
    csvDownloaded: 'CSV descargado',
    shareCopied: 'Enlace copiado',
    shareFailed: 'No se pudo copiar al portapapeles',
    author: "TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.",
    shareApp: "Compartir esta app"
  },
  en: {
    appTitle: 'Spain SNS Pharmacy Co-Payment',
    regionBadge: 'ES · 2026 RDL 11/2026',
    langToggleLabel: 'ES',
    lawReviewText: 'Notice: The 2026 statutory window (2026-05-28–2026-12-31) is ending or expired. Verify BOE updates for 2027.',
    storageRecoveryMsg: 'Saved data was unreadable or from another version. Defaults are active.',
    storageRecoverBtn: 'Reset storage',
    storageConflictMsg: 'Another tab modified local storage. Auto-save has been paused.',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    reset: 'Reset',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Breakdown',
    heroLabel: '2026 Net Monthly SNS Co-Payment (Art. 102)',
    statusExempt: 'Exempt (0%)',
    statusCapped: 'Monthly cap reached',
    statusBelowCap: 'Below monthly cap',
    statusUncapped: 'No monthly cap',
    statusInvalid: 'Check inputs',
    barNetLabel: 'Net co-pay',
    barUncappedLabel: 'Uncapped',
    barCapLabel: 'Monthly cap',
    barSaveLabel: 'Cap savings',
    kpiCapLabel: 'Monthly cap',
    kpiSaveLabel: 'Cap savings / refund',
    kpiRemainLabel: 'Room to cap',
    kpiAnnualLabel: 'Fixed 12× projection',
    compareTitle: 'Statutory SNS Calculation (RDL 11/2026 & 12/2026)',
    traceLabel: 'Active rule',
    rowStandardLabel: 'Standard prescriptions (general rate)',
    rowCiceroCappedLabel: 'Reduced / ATC capped (€4.98/pack)',
    rowCiceroUncappedLabel: 'Reduced / ATC uncapped (10% PVP)',
    rowAtepLabel: 'ATEP prescriptions (work injury, 0%)',
    rowUncappedLabel: 'Uncapped monthly subtotal',
    copySummary: 'Copy summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    inputsTitle: 'SNS Status, IRPF Income & Monthly Prescriptions',
    presetActiveMid: 'Active · 45%',
    presetActiveLow: 'Active · €8.23 cap',
    presetPensioner: 'Pensioner · €13.37',
    presetMutualist: 'MUFACE + ATEP',
    catLabel: 'SNS Category / Mutualist',
    catActive: 'Active worker',
    catPensioner: 'SS Pensioner',
    catForeign: 'Foreign Art. 3 ter',
    catMutualist: 'MUFACE / ISFAS / MUGEJU',
    irpfLabel: 'IRPF Filing Status',
    irpfFiled: 'Files IRPF (taxable base)',
    irpfNotObliged: 'Not obliged to file',
    incomeLabel: 'Annual IRPF Taxable Base (€)',
    incomeLabelNoIrpf: 'Estimated Annual Income — Non-Filer (€)',
    ariaSwitchLang: 'Switch language',
    ariaUndo: 'Undo',
    ariaRedo: 'Redo',
    ariaShare: 'Share app link',
    ariaHelp: 'Help & settings',
    ariaClose: 'Close',
    ariaSections: 'Sections',
    ariaPresets: 'Quick presets',
    exemptionLabel: 'Art. 102.8 Exemption (0%)',
    exNone: 'No exemption',
    exImv: 'Minimum Vital Income (IMV)',
    exRentaInt: 'Social integration income',
    exPnc: 'Non-contributory pension (PNC)',
    exMinimos: 'Minimum-pension supplement (Art. 59)',
    exParado: 'Unemployed, subsidy exhausted',
    exMenor33: 'Minor < 18, ≥ 33% disability',
    exHijoCargo: 'Dependent child (foster care)',
    exToxico: 'Toxic syndrome / disability',
    dtLabel: 'Grandfathered pensioner (DT única)',
    dtNo: 'Not applicable',
    dtYes: 'Yes (exempt prior to 2026-05-14)',
    rxSectionTitle: 'Monthly Community Pharmacy Prescriptions (PVP)',
    stdPvpLabel: 'Standard prescriptions · total PVP (€)',
    ciceroPacksLabel: 'Capped cícero packs (PVP ≥ €49.80)',
    ciceroLowPvpLabel: 'Uncapped cícero (PVP < €49.80) · PVP (€)',
    atepPvpLabel: 'ATEP prescriptions (separate 0%) · PVP (€)',
    legalNote: 'In-force window: 2026-05-28–2026-12-31 (RDL 11/2026 & RDL 12/2026 DF1, Art. 102 RDL 1/2015). Excludes pre-2026-05-28 periods, hospital pharmacy dispensing (0%), NOFIN, DAST, and regional top-up subsidies. Monthly cap excess is waived at POS or refunded at least semi-annually (Art. 102.7). 12× figure is a fixed-basket projection.',
    undoBtn: 'Undo',
    helpTitle: 'Help, Official BOE Sources (ES 2026) & Privacy',
    sourcesHeading: 'Official 2026 Statutory Sources',
    sourcesBody: 'Real Decreto Legislativo 1/2015 Art. 102 (BOE-A-2015-8343), amended by RDL 11/2026 (BOE-A-2026-10324, convalidated BOE-A-2026-11625) and RDL 12/2026 DF1 (BOE-A-2026-11397, convalidated BOE-A-2026-13461); RD 1718/2010 Art. 5.1 (TSI 001–006 & ATEP); RD 1348/2003 (BOE-A-2003-20257) & RD 1030/2006 Annex V §3.2 (€4.98/pack cícero); RDL 8/2015 Art. 59; Ley 16/2003 Art. 3 ter & RD 180/2026; Ley 35/2006 Art. 50.3.',
    assumptionsHeading: 'Calculation Semantics & Scope',
    assumptionsBody: 'Exact BigInt integer-cent arithmetic with half-up rounding on linear subtotals (per-pack pharmacy rounding may differ by ±€0.01/pack). Reduced-contribution (cícero) medicines are split into €4.98-capped packs and lower-priced uncapped PVP to prevent averaging error. ATEP (0%) prescriptions are tracked separately without zeroing same-month standard prescriptions.',
    saveLocalLabel: 'Save inputs locally on this device (off by default)',
    saveLocalBtn: 'Save locally',
    clearSavedBtn: 'Clear saved data',
    updates: 'Updates & Offline Bundle',
    updateBtn: 'Update app',
    browserUpdates: 'The app checks for updates while online.',
    downloadOffline: 'Download offline HTML',
    downloadHelp: 'Save a single self-contained HTML file that runs 100% offline.',
    fixedVersion: 'Standalone offline bundle (fixed version).',
    dtFailedNotice: 'DT única threshold not met: annual income meets or exceeds the continuing limit (€5,635 IRPF / €11,200 non-filer). Standard pensioner tier applies.',
    art3terNotice: 'Art. 3 ter / RD 180/2026: requires recognized statutory public healthcare entitlement with no other mandatory/exportable coverage or third-party payer.',
    errInvalidInput: 'Enter valid amounts and integer counts (drug prices and pack counts cannot be negative).',
    errExemptionCategory: 'Selected exemption is not compatible with this user category (Art. 102.8 & 102.9).',
    errPensionerOnly: 'This exemption (PNC / minimum-pension supplement) applies only to SS pensioners.',
    errActiveOnly: 'Exhausted-subsidy unemployment exemption applies only to active insured workers.',
    errDtPensionerOnly: 'DT única transitional exemption applies only to pensioners without another direct exemption.',
    errOutOfWindow: 'Evaluation date is outside the active statutory window (2026-05-28–2026-12-31). Outputs retracted.',
    errCorruptStorage: 'Saved local data is corrupted. Click "Reset storage" to continue.',
    errInvalidHash: 'Shared URL contains invalid parameters. Edit any field or click Reset.',
    toastReset: 'Inputs reset',
    toastSavedClear: 'Saved data cleared',
    toastClearFailed: 'Could not clear local storage. Please retry.',
    toastQuotaFail: 'Could not save locally (storage full or blocked).',
    toastCryptoUnavailable: 'Local saving unavailable (Web Crypto disabled).',
    toastSaveFailed: 'Local save failed. Auto-save paused.',
    copied: 'Summary copied',
    csvDownloaded: 'CSV downloaded',
    shareCopied: 'Link copied',
    shareFailed: 'Could not copy to clipboard',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  }
};

function matchLanguage(code) {
  if (!code || typeof code !== 'string') return null;
  const lc = code.toLowerCase();
  if (lc === 'es' || lc.startsWith('es-')) return 'es';
  if (lc === 'en' || lc.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  if (Array.isArray(list)) {
    for (const item of list) {
      const m = matchLanguage(item);
      if (m) return m;
    }
  }
  return 'es';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, detectLanguage, matchLanguage };
}
