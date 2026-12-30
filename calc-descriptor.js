'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-copago-farmacia",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "Spain",
    "taxYear": 2026,
    "effectiveFrom": "2026-05-28",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "BOE / Ministerio de Sanidad — Real Decreto Legislativo 1/2015 Art. 102 (modificado por RDL 11/2026 BOE-A-2026-10324 y RDL 12/2026 DF1 BOE-A-2026-11397), RD 1718/2010 Art. 5.1, RD 1348/2003 (BOE-A-2003-20257), RD 1030/2006 Anexo V §3.2, RDL 8/2015 Art. 59, Ley 16/2003 Art. 3 ter, RD 180/2026, Ley 35/2006 Art. 50.3",
    "officialUrl": "https://www.boe.es/buscar/act.php?id=BOE-A-2015-8343",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Madrid",
    "sources": [
      "boe.es — Real Decreto Legislativo 1/2015 Art. 102 (texto consolidado BOE-A-2015-8343, actualizado 2026-05-28); Real Decreto-ley 11/2026 (BOE-A-2026-10324, convalidado BOE-A-2026-11625); Real Decreto-ley 12/2026 DF1 (BOE-A-2026-11397, convalidado BOE-A-2026-13461).",
      "boe.es — Real Decreto 1718/2010 Art. 5.1 (BOE-A-2011-1013, códigos TSI 001–006 y ATEP); Real Decreto 1348/2003 (BOE-A-2003-20257, grupos ATC de aportación reducida); Real Decreto 1030/2006 Anexo V §3.2 (BOE-A-2006-16212).",
      "boe.es — RDL 8/2015 Art. 59 (BOE-A-2015-11724, complementos a mínimos); Ley 16/2003 Art. 3 ter (BOE-A-2003-10715) y RD 180/2026 (asistencia sanitaria pública extranjeros); Ley 35/2006 Art. 50.3 (base liquidable IRPF).",
      "sanidad.gob.es — Ministerio de Sanidad, Área de Farmacia (prestación farmacéutica ambulatoria SNS)."
    ],
    "exclusions": [
      "Excludes pre-2026-05-14 historical schedule (€4.24 cícero cap, no active monthly caps) and the 2026-05-14 to 2026-05-27 interim transition window prior to RDL 12/2026 DF1.",
      "Excludes hospital pharmacy dispensing (servicios de farmacia hospitalaria, 0% under Art. 102.2), non-financed medicines (NOFIN), private prescriptions, Directive 2011/24/EU cross-border prescriptions (DAST), non-pack aportación reducida devices/dietary products, and Autonomous Community regional supplementary subsidies.",
      "Annualized 12× figures represent a fixed-scenario monthly basket projection under the post-2026-05-28 schedule, NOT actual full-year 2026 statutory spending."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt integer euro cents (zero IEEE-754 floats) with half-up cent rounding applied to aggregate standardTotalPvp and aggregate reducedUncappedTotalPvp (individual per-pack pharmacy rounding may differ by ±€0.01 per pack).",
      "Reduced-contribution (cícero / ATC) medicines are split into capped packs (€4.98/pack, exact 10% kink at €49.80; €49.75 rounds to €4.98) and uncapped total PVP (< €49.80) to eliminate cross-band averaging distortion.",
      "ATEP (work accident / occupational disease) prescriptions are entered in a separate 0% field (Art. 102.8.e / 102.9) so same-month regular prescriptions are not zeroed."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "es-sns-copago-farmacia-2026",
      "from": "2026-05-28",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "userCategory",
      "type": "enum",
      "options": [
        "active",
        "pensioner",
        "foreign_art3ter",
        "mutualist"
      ],
      "default": "active",
      "privacy": "private",
      "required": true
    },
    {
      "id": "exemptionReason",
      "type": "enum",
      "options": [
        "none",
        "imv",
        "renta_integracion",
        "pnc",
        "complemento_minimos",
        "parado_sin_subsidio",
        "menor_discapacidad_33",
        "hijo_a_cargo_acogimiento",
        "sindrome_toxico_discapacidad"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    },
    {
      "id": "pensionerDtPreReform",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "irpfFilingStatus",
      "type": "enum",
      "options": [
        "filed",
        "not_obliged"
      ],
      "default": "filed",
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualIncomeEur",
      "type": "money",
      "min": "-100000000",
      "max": "5000000000",
      "default": "24000.00",
      "signed": true,
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "standardTotalPvpEur",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "80.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "reducedCappedPacks",
      "type": "integer",
      "min": "0",
      "max": "200",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "reducedUncappedTotalPvpEur",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "20.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "atepTotalPvpEur",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "activeMid45",
      "kind": "official",
      "values": {
        "userCategory": "active",
        "exemptionReason": "none",
        "pensionerDtPreReform": "0",
        "irpfFilingStatus": "filed",
        "annualIncomeEur": "24000.00",
        "standardTotalPvpEur": "80.00",
        "reducedCappedPacks": "1",
        "reducedUncappedTotalPvpEur": "20.00",
        "atepTotalPvpEur": "0.00"
      }
    },
    {
      "id": "activeLowCap",
      "kind": "official",
      "values": {
        "userCategory": "active",
        "exemptionReason": "none",
        "pensionerDtPreReform": "0",
        "irpfFilingStatus": "filed",
        "annualIncomeEur": "7500.00",
        "standardTotalPvpEur": "40.00",
        "reducedCappedPacks": "0",
        "reducedUncappedTotalPvpEur": "0.00",
        "atepTotalPvpEur": "0.00"
      }
    },
    {
      "id": "pensionerMid1337",
      "kind": "official",
      "values": {
        "userCategory": "pensioner",
        "exemptionReason": "none",
        "pensionerDtPreReform": "0",
        "irpfFilingStatus": "filed",
        "annualIncomeEur": "24000.00",
        "standardTotalPvpEur": "120.00",
        "reducedCappedPacks": "1",
        "reducedUncappedTotalPvpEur": "20.00",
        "atepTotalPvpEur": "0.00"
      }
    },
    {
      "id": "mutualistAtep",
      "kind": "official",
      "values": {
        "userCategory": "mutualist",
        "exemptionReason": "none",
        "pensionerDtPreReform": "0",
        "irpfFilingStatus": "filed",
        "annualIncomeEur": "40000.00",
        "standardTotalPvpEur": "80.00",
        "reducedCappedPacks": "0",
        "reducedUncappedTotalPvpEur": "0.00",
        "atepTotalPvpEur": "40.00"
      }
    }
  ],
  "params": {
    "es2026": {
      "capLowCents": "823",
      "capPensionerMidCents": "1337",
      "capMidCents": "1852",
      "capHighCents": "6175",
      "ciceroMaxPerPackCents": "498",
      "dtThresholdFiledCents": "563500",
      "dtThresholdNoIrpfCents": "1120000",
      "income9kCents": "900000",
      "income18kCents": "1800000",
      "income35kCents": "3500000",
      "income60kCents": "6000000",
      "income100kCents": "10000000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "ten",
      "op": "const",
      "value": {
        "int": "10"
      }
    },
    {
      "id": "twelve",
      "op": "const",
      "value": {
        "int": "12"
      }
    },
    {
      "id": "thirty",
      "op": "const",
      "value": {
        "int": "30"
      }
    },
    {
      "id": "forty",
      "op": "const",
      "value": {
        "int": "40"
      }
    },
    {
      "id": "fortyFive",
      "op": "const",
      "value": {
        "int": "45"
      }
    },
    {
      "id": "fifty",
      "op": "const",
      "value": {
        "int": "50"
      }
    },
    {
      "id": "sixty",
      "op": "const",
      "value": {
        "int": "60"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "isActive",
      "op": "logic.eq",
      "args": [
        "$in.userCategory",
        "active"
      ]
    },
    {
      "id": "isPensioner",
      "op": "logic.eq",
      "args": [
        "$in.userCategory",
        "pensioner"
      ]
    },
    {
      "id": "isForeign",
      "op": "logic.eq",
      "args": [
        "$in.userCategory",
        "foreign_art3ter"
      ]
    },
    {
      "id": "isMutualist",
      "op": "logic.eq",
      "args": [
        "$in.userCategory",
        "mutualist"
      ]
    },
    {
      "id": "isNoExemption",
      "op": "logic.eq",
      "args": [
        "$in.exemptionReason",
        "none"
      ]
    },
    {
      "id": "hasDirectExemption",
      "op": "logic.not",
      "args": [
        "$n.isNoExemption"
      ]
    },
    {
      "id": "isExPnc",
      "op": "logic.eq",
      "args": [
        "$in.exemptionReason",
        "pnc"
      ]
    },
    {
      "id": "isExMinimos",
      "op": "logic.eq",
      "args": [
        "$in.exemptionReason",
        "complemento_minimos"
      ]
    },
    {
      "id": "isExParado",
      "op": "logic.eq",
      "args": [
        "$in.exemptionReason",
        "parado_sin_subsidio"
      ]
    },
    {
      "id": "isDtFlag",
      "op": "logic.eq",
      "args": [
        "$in.pensionerDtPreReform",
        "1"
      ]
    },
    {
      "id": "isNotDtFlag",
      "op": "logic.not",
      "args": [
        "$n.isDtFlag"
      ]
    },
    {
      "id": "isFiled",
      "op": "logic.eq",
      "args": [
        "$in.irpfFilingStatus",
        "filed"
      ]
    },
    {
      "id": "isNotObliged",
      "op": "logic.eq",
      "args": [
        "$in.irpfFilingStatus",
        "not_obliged"
      ]
    },
    {
      "id": "isMutualistOrForeign",
      "op": "logic.or",
      "args": [
        "$n.isMutualist",
        "$n.isForeign"
      ]
    },
    {
      "id": "notMutualistOrForeign",
      "op": "logic.not",
      "args": [
        "$n.isMutualistOrForeign"
      ]
    },
    {
      "id": "guardMutForExBool",
      "op": "logic.or",
      "args": [
        "$n.notMutualistOrForeign",
        "$n.isNoExemption"
      ]
    },
    {
      "id": "guardMutForExNum",
      "op": "logic.if",
      "args": [
        "$n.guardMutForExBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardMutForEx",
      "op": "round.clamp",
      "args": [
        "$n.guardMutForExNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "exemptionReason"
    },
    {
      "id": "isPensionerOnlyEx",
      "op": "logic.or",
      "args": [
        "$n.isExPnc",
        "$n.isExMinimos"
      ]
    },
    {
      "id": "notPensionerOnlyEx",
      "op": "logic.not",
      "args": [
        "$n.isPensionerOnlyEx"
      ]
    },
    {
      "id": "guardPensExBool",
      "op": "logic.or",
      "args": [
        "$n.isPensioner",
        "$n.notPensionerOnlyEx"
      ]
    },
    {
      "id": "guardPensExNum",
      "op": "logic.if",
      "args": [
        "$n.guardPensExBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardPensEx",
      "op": "round.clamp",
      "args": [
        "$n.guardPensExNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "exemptionReason"
    },
    {
      "id": "notParadoEx",
      "op": "logic.not",
      "args": [
        "$n.isExParado"
      ]
    },
    {
      "id": "guardParadoBool",
      "op": "logic.or",
      "args": [
        "$n.isActive",
        "$n.notParadoEx"
      ]
    },
    {
      "id": "guardParadoNum",
      "op": "logic.if",
      "args": [
        "$n.guardParadoBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardParado",
      "op": "round.clamp",
      "args": [
        "$n.guardParadoNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "exemptionReason"
    },
    {
      "id": "guardDtPensBool",
      "op": "logic.or",
      "args": [
        "$n.isPensioner",
        "$n.isNotDtFlag"
      ]
    },
    {
      "id": "guardDtPensNum",
      "op": "logic.if",
      "args": [
        "$n.guardDtPensBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardDtPens",
      "op": "round.clamp",
      "args": [
        "$n.guardDtPensNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "pensionerDtPreReform"
    },
    {
      "id": "guardDtNoExBool",
      "op": "logic.or",
      "args": [
        "$n.isNotDtFlag",
        "$n.isNoExemption"
      ]
    },
    {
      "id": "guardDtNoExNum",
      "op": "logic.if",
      "args": [
        "$n.guardDtNoExBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardDtNoEx",
      "op": "round.clamp",
      "args": [
        "$n.guardDtNoExNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "pensionerDtPreReform"
    },
    {
      "id": "guardA",
      "op": "math.mul",
      "args": [
        "$n.guardMutForEx",
        "$n.guardPensEx"
      ]
    },
    {
      "id": "guardB",
      "op": "math.mul",
      "args": [
        "$n.guardParado",
        "$n.guardDtPens"
      ]
    },
    {
      "id": "guardAB",
      "op": "math.mul",
      "args": [
        "$n.guardA",
        "$n.guardB"
      ]
    },
    {
      "id": "guardAll",
      "op": "math.mul",
      "args": [
        "$n.guardAB",
        "$n.guardDtNoEx"
      ]
    },
    {
      "id": "dtIncomeLtFiled",
      "op": "logic.lt",
      "args": [
        "$in.annualIncomeEur",
        "$p.dtThresholdFiledCents"
      ]
    },
    {
      "id": "dtIncomeLtNoIrpf",
      "op": "logic.lt",
      "args": [
        "$in.annualIncomeEur",
        "$p.dtThresholdNoIrpfCents"
      ]
    },
    {
      "id": "dtFiledOk",
      "op": "logic.and",
      "args": [
        "$n.isFiled",
        "$n.dtIncomeLtFiled"
      ]
    },
    {
      "id": "dtNoIrpfOk",
      "op": "logic.and",
      "args": [
        "$n.isNotObliged",
        "$n.dtIncomeLtNoIrpf"
      ]
    },
    {
      "id": "dtIncomeOk",
      "op": "logic.or",
      "args": [
        "$n.dtFiledOk",
        "$n.dtNoIrpfOk"
      ]
    },
    {
      "id": "dtPensAndFlag",
      "op": "logic.and",
      "args": [
        "$n.isPensioner",
        "$n.isDtFlag"
      ]
    },
    {
      "id": "dtExemptionQualified",
      "op": "logic.and",
      "args": [
        "$n.dtPensAndFlag",
        "$n.dtIncomeOk"
      ]
    },
    {
      "id": "isExempt",
      "op": "logic.or",
      "args": [
        "$n.hasDirectExemption",
        "$n.dtExemptionQualified"
      ]
    },
    {
      "id": "lt9k",
      "op": "logic.lt",
      "args": [
        "$in.annualIncomeEur",
        "$p.income9kCents"
      ]
    },
    {
      "id": "lt18k",
      "op": "logic.lt",
      "args": [
        "$in.annualIncomeEur",
        "$p.income18kCents"
      ]
    },
    {
      "id": "lt35k",
      "op": "logic.lt",
      "args": [
        "$in.annualIncomeEur",
        "$p.income35kCents"
      ]
    },
    {
      "id": "lt60k",
      "op": "logic.lt",
      "args": [
        "$in.annualIncomeEur",
        "$p.income60kCents"
      ]
    },
    {
      "id": "lt100k",
      "op": "logic.lt",
      "args": [
        "$in.annualIncomeEur",
        "$p.income100kCents"
      ]
    },
    {
      "id": "actRate50or60",
      "op": "logic.if",
      "args": [
        "$n.lt100k",
        "$n.fifty",
        "$n.sixty"
      ]
    },
    {
      "id": "actRate45plus",
      "op": "logic.if",
      "args": [
        "$n.lt60k",
        "$n.fortyFive",
        "$n.actRate50or60"
      ]
    },
    {
      "id": "actRateFiled",
      "op": "logic.if",
      "args": [
        "$n.lt18k",
        "$n.forty",
        "$n.actRate45plus"
      ]
    },
    {
      "id": "actRate",
      "op": "logic.if",
      "args": [
        "$n.isNotObliged",
        "$n.forty",
        "$n.actRateFiled"
      ]
    },
    {
      "id": "actHasCapFiled",
      "op": "logic.and",
      "args": [
        "$n.isFiled",
        "$n.lt35k"
      ]
    },
    {
      "id": "actHasCapNoIrpf",
      "op": "logic.and",
      "args": [
        "$n.isNotObliged",
        "$n.lt18k"
      ]
    },
    {
      "id": "actHasCap",
      "op": "logic.or",
      "args": [
        "$n.actHasCapFiled",
        "$n.actHasCapNoIrpf"
      ]
    },
    {
      "id": "actCap18to35",
      "op": "logic.if",
      "args": [
        "$n.actHasCap",
        "$p.capHighCents",
        "$n.zero"
      ]
    },
    {
      "id": "actCap9to18",
      "op": "logic.if",
      "args": [
        "$n.lt18k",
        "$p.capMidCents",
        "$n.actCap18to35"
      ]
    },
    {
      "id": "actCap",
      "op": "logic.if",
      "args": [
        "$n.lt9k",
        "$p.capLowCents",
        "$n.actCap9to18"
      ]
    },
    {
      "id": "pensRateFiled",
      "op": "logic.if",
      "args": [
        "$n.lt100k",
        "$n.ten",
        "$n.sixty"
      ]
    },
    {
      "id": "pensRate",
      "op": "logic.if",
      "args": [
        "$n.isNotObliged",
        "$n.ten",
        "$n.pensRateFiled"
      ]
    },
    {
      "id": "pensCap60plus",
      "op": "logic.if",
      "args": [
        "$n.lt100k",
        "$p.capMidCents",
        "$p.capHighCents"
      ]
    },
    {
      "id": "pensCap18plus",
      "op": "logic.if",
      "args": [
        "$n.lt60k",
        "$p.capPensionerMidCents",
        "$n.pensCap60plus"
      ]
    },
    {
      "id": "pensCapFiled",
      "op": "logic.if",
      "args": [
        "$n.lt18k",
        "$p.capLowCents",
        "$n.pensCap18plus"
      ]
    },
    {
      "id": "pensCap",
      "op": "logic.if",
      "args": [
        "$n.isNotObliged",
        "$p.capLowCents",
        "$n.pensCapFiled"
      ]
    },
    {
      "id": "nonExRateForMut",
      "op": "logic.if",
      "args": [
        "$n.isForeign",
        "$n.forty",
        "$n.thirty"
      ]
    },
    {
      "id": "nonExRatePensForMut",
      "op": "logic.if",
      "args": [
        "$n.isPensioner",
        "$n.pensRate",
        "$n.nonExRateForMut"
      ]
    },
    {
      "id": "nonExRate",
      "op": "logic.if",
      "args": [
        "$n.isActive",
        "$n.actRate",
        "$n.nonExRatePensForMut"
      ]
    },
    {
      "id": "ratePct",
      "op": "logic.if",
      "args": [
        "$n.isExempt",
        "$n.zero",
        "$n.nonExRate"
      ]
    },
    {
      "id": "nonExHasCapPensOrFor",
      "op": "logic.or",
      "args": [
        "$n.isPensioner",
        "$n.isForeign"
      ]
    },
    {
      "id": "nonExHasCapAct",
      "op": "logic.and",
      "args": [
        "$n.isActive",
        "$n.actHasCap"
      ]
    },
    {
      "id": "nonExHasCap",
      "op": "logic.or",
      "args": [
        "$n.nonExHasCapAct",
        "$n.nonExHasCapPensOrFor"
      ]
    },
    {
      "id": "notExempt",
      "op": "logic.not",
      "args": [
        "$n.isExempt"
      ]
    },
    {
      "id": "hasMonthlyCap",
      "op": "logic.and",
      "args": [
        "$n.notExempt",
        "$n.nonExHasCap"
      ]
    },
    {
      "id": "nonExCapForMut",
      "op": "logic.if",
      "args": [
        "$n.isForeign",
        "$p.capLowCents",
        "$n.zero"
      ]
    },
    {
      "id": "nonExCapPensForMut",
      "op": "logic.if",
      "args": [
        "$n.isPensioner",
        "$n.pensCap",
        "$n.nonExCapForMut"
      ]
    },
    {
      "id": "nonExCap",
      "op": "logic.if",
      "args": [
        "$n.isActive",
        "$n.actCap",
        "$n.nonExCapPensForMut"
      ]
    },
    {
      "id": "monthlyCapRaw",
      "op": "logic.if",
      "args": [
        "$n.hasMonthlyCap",
        "$n.nonExCap",
        "$n.zero"
      ]
    },
    {
      "id": "monthlyCapCents",
      "op": "math.add",
      "args": [
        "$n.monthlyCapRaw",
        "$n.zero"
      ]
    },
    {
      "id": "stdCopayRaw",
      "op": "math.mulDivRound",
      "args": [
        "$in.standardTotalPvpEur",
        "$n.ratePct",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "standardCopayCents",
      "op": "logic.if",
      "args": [
        "$n.isExempt",
        "$n.zero",
        "$n.stdCopayRaw"
      ]
    },
    {
      "id": "redCappedRaw",
      "op": "math.mul",
      "args": [
        "$in.reducedCappedPacks",
        "$p.ciceroMaxPerPackCents"
      ]
    },
    {
      "id": "reducedCappedCopayCents",
      "op": "logic.if",
      "args": [
        "$n.isExempt",
        "$n.zero",
        "$n.redCappedRaw"
      ]
    },
    {
      "id": "redUncappedRaw",
      "op": "math.mulDivRound",
      "args": [
        "$in.reducedUncappedTotalPvpEur",
        "$n.ten",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "reducedUncappedCopayCents",
      "op": "logic.if",
      "args": [
        "$n.isExempt",
        "$n.zero",
        "$n.redUncappedRaw"
      ]
    },
    {
      "id": "reducedTotalCopayCents",
      "op": "math.add",
      "args": [
        "$n.reducedCappedCopayCents",
        "$n.reducedUncappedCopayCents"
      ]
    },
    {
      "id": "atepCopayCents",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "uncappedMonthlyCopayCents",
      "op": "math.add",
      "args": [
        "$n.standardCopayCents",
        "$n.reducedTotalCopayCents"
      ]
    },
    {
      "id": "uncappedGteCap",
      "op": "logic.gte",
      "args": [
        "$n.uncappedMonthlyCopayCents",
        "$n.monthlyCapCents"
      ]
    },
    {
      "id": "capReached",
      "op": "logic.and",
      "args": [
        "$n.hasMonthlyCap",
        "$n.uncappedGteCap"
      ]
    },
    {
      "id": "cappedVal",
      "op": "math.min",
      "args": [
        "$n.uncappedMonthlyCopayCents",
        "$n.monthlyCapCents"
      ]
    },
    {
      "id": "netMonthlyRaw",
      "op": "logic.if",
      "args": [
        "$n.hasMonthlyCap",
        "$n.cappedVal",
        "$n.uncappedMonthlyCopayCents"
      ]
    },
    {
      "id": "netMonthlyCopayCents",
      "op": "math.mul",
      "args": [
        "$n.netMonthlyRaw",
        "$n.guardAll"
      ]
    },
    {
      "id": "excessRaw",
      "op": "math.sub",
      "args": [
        "$n.uncappedMonthlyCopayCents",
        "$n.monthlyCapCents"
      ]
    },
    {
      "id": "excessPos",
      "op": "math.max",
      "args": [
        "$n.excessRaw",
        "$n.zero"
      ]
    },
    {
      "id": "monthlyCapSavingsOrRefundCents",
      "op": "logic.if",
      "args": [
        "$n.hasMonthlyCap",
        "$n.excessPos",
        "$n.zero"
      ]
    },
    {
      "id": "remRaw",
      "op": "math.sub",
      "args": [
        "$n.monthlyCapCents",
        "$n.uncappedMonthlyCopayCents"
      ]
    },
    {
      "id": "remPos",
      "op": "math.max",
      "args": [
        "$n.remRaw",
        "$n.zero"
      ]
    },
    {
      "id": "remainingToMonthlyCapCents",
      "op": "logic.if",
      "args": [
        "$n.hasMonthlyCap",
        "$n.remPos",
        "$n.zero"
      ]
    },
    {
      "id": "fixedScenarioAnnualizedNetCents",
      "op": "math.mul",
      "args": [
        "$n.netMonthlyCopayCents",
        "$n.twelve"
      ]
    },
    {
      "id": "fixedScenarioAnnualizedSavingsCents",
      "op": "math.mul",
      "args": [
        "$n.monthlyCapSavingsOrRefundCents",
        "$n.twelve"
      ]
    }
  ],
  "outputs": [
    {
      "id": "netMonthlyCopayCents",
      "ref": "$n.netMonthlyCopayCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "ratePct",
      "ref": "$n.ratePct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "hasMonthlyCap",
      "ref": "$n.hasMonthlyCap",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "monthlyCapCents",
      "ref": "$n.monthlyCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "isExempt",
      "ref": "$n.isExempt",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "dtExemptionQualified",
      "ref": "$n.dtExemptionQualified",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "standardCopayCents",
      "ref": "$n.standardCopayCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "reducedCappedCopayCents",
      "ref": "$n.reducedCappedCopayCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "reducedUncappedCopayCents",
      "ref": "$n.reducedUncappedCopayCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "reducedTotalCopayCents",
      "ref": "$n.reducedTotalCopayCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "atepCopayCents",
      "ref": "$n.atepCopayCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "uncappedMonthlyCopayCents",
      "ref": "$n.uncappedMonthlyCopayCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "monthlyCapSavingsOrRefundCents",
      "ref": "$n.monthlyCapSavingsOrRefundCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "remainingToMonthlyCapCents",
      "ref": "$n.remainingToMonthlyCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "capReached",
      "ref": "$n.capReached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "fixedScenarioAnnualizedNetCents",
      "ref": "$n.fixedScenarioAnnualizedNetCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "fixedScenarioAnnualizedSavingsCents",
      "ref": "$n.fixedScenarioAnnualizedSavingsCents",
      "type": "money",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netMonthlyCopayCents",
          "monthlyCapCents",
          "monthlyCapSavingsOrRefundCents",
          "remainingToMonthlyCapCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "es-01-active-lt9k-cap-exceeded",
      "es-02-b01-active-exact-9k-cap-1852",
      "es-03-active-15k-below-cap-mixed-cicero",
      "es-04-b02-active-exact-18k-45pct-cap-6175",
      "es-05-active-28k-45pct-mixed-cap-exceeded",
      "es-06-b03-active-exact-35k-45pct-uncapped",
      "es-07-active-45k-half-up-cent-rounding",
      "es-08-active-exact-60k-50pct-uncapped",
      "es-09-active-exact-100k-60pct-uncapped",
      "es-10-b04-pensioner-15k-10pct-cap-823",
      "es-11-b05-pensioner-exact-18k-cap-1337",
      "es-12-pensioner-24k-mixed-cicero-cap-1337",
      "es-13-b06-pensioner-exact-60k-cap-1852",
      "es-14-b07-pensioner-exact-100k-60pct-cap-6175",
      "es-15-b08-pensioner-dt-filed-5635-fails",
      "es-16-pensioner-dt-filed-5634-99-exempt",
      "es-17-b09-pensioner-dt-noirpf-11200-fails",
      "es-18-pensioner-dt-noirpf-11199-99-exempt",
      "es-19-exempt-active-imv",
      "es-20-exempt-pensioner-complemento-minimos",
      "es-21-exempt-pensioner-pnc",
      "es-22-exempt-active-parado-sin-subsidio",
      "es-23-exempt-menor-discapacidad-33",
      "es-24-b10-mutualist-standard-plus-atep",
      "es-25-mutualist-mixed-cicero-uncapped",
      "es-26-foreign-art3ter-40pct-cap-823",
      "es-27-b11-uncapped-two-cicero-capped-packs",
      "es-28-b12-uncapped-two-cicero-1255-aggregate",
      "es-29-active-negative-irpf-base-art50",
      "es-30-active-not-obliged-irpf-residual",
      "es-31-window-start-2026-05-28",
      "es-32-window-end-2026-12-31",
      "es-33-r1a-pensioner-not-obliged-24k",
      "es-34-r1a-pensioner-not-obliged-60k",
      "es-35-r1a-pensioner-not-obliged-100k"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
