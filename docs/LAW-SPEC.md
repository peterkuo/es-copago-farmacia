# LAW-SPEC — `es-copago-farmacia` (`Spain` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `es-copago-farmacia`
- **Primary Model / Region**: `M20` (L1) · `ES` (`timeZone`: `Europe/Madrid`)
- **Active Law Window**: `2026-05-28` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Post-Reform 2026 Statutory Regime*: Models Spain's national outpatient pharmaceutical co-payment (*aportación de los usuarios y sus beneficiarios en la prestación farmacéutica ambulatoria del Sistema Nacional de Salud — SNS*) under **Real Decreto Legislativo 1/2015, Artículo 102**, as comprehensively reformed by **Real Decreto-ley 11/2026, de 12 de mayo** (`BOE-A-2026-10324`, in force `2026-05-14`, convalidated by Congreso de los Diputados `2026-05-28` via `BOE-A-2026-11625`) and technically corrected by **Real Decreto-ley 12/2026, de 26 de mayo, Disposición final primera** (`BOE-A-2026-11397`, in force `2026-05-28`, convalidated `2026-06-18` via `BOE-A-2026-13461`).
  - *Excluded Earlier 2026 Windows*: Both the pre-reform period (`2026-01-01` to `2026-05-13`, with `€4.24` *cícero* cap and no active monthly caps) AND the 14-day interim transition window (`2026-05-14` to `2026-05-27`, prior to `RDL 12/2026 DF1` removing the word *"mensual"* from `Art. 102.6.a`) are **explicitly excluded**.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `es-sns-copago-farmacia-2026` (`v2026.05.28`, in-force `2026-05-28`–`2026-12-31`, `RDL 1/2015 Art. 102`, `RDL 11/2026`, `RDL 12/2026 DF1`, `RD 1718/2010`, `RD 1348/2003`, `RD 1030/2006 Anexo V §3.2`, `RDL 8/2015 Art. 59`, `Ley 16/2003 Art. 3 ter`, `RD 180/2026`, `Ley 35/2006 Art. 50.3`):
    - **Income Basis (`Art. 102.5`, `102.6`, `Ley 35/2006 Art. 50.3`)**: Annual IRPF *base liquidable general y del ahorro* (updated at most annually via AEAT → INSS/Sanidad data exchange under `Art. 102.4` & `Art. 103`). Negative IRPF taxable base (`Ley 35/2006 Art. 50.3`) is legally valid and maps into the lowest income bracket (`< €9,000` active / `< €18,000` pensioner / `< €5,635` DT única). For non-filers (`irpfFilingStatus = 'not_obliged'`, no IRPF *base liquidable* box): active workers fall into `102.5.d` (`40%`, with `€8.23` / `€18.52` cap when `< €9k` / `< €18k`), and non-exempt pensioners ALWAYS fall into the statutory residual **`102.5.e` (`10%`) + `102.6.e` (`€8.23` monthly cap)** regardless of non-IRPF income (since `102.5.a` and `102.6.f/g/h` explicitly require an IRPF *base liquidable* box).
    - **Active Insured Workers & Beneficiaries (`Art. 102.5.a–d`, `102.6.b–d`) — 6-Tier Reform Schedule**:
      - `< €9,000.00`: **`40%`** of PVP, **monthly cap `€8.23`**.
      - `€9,000.00` to `< €18,000.00`: **`40%`** of PVP, **monthly cap `€18.52`**.
      - `€18,000.00` to `< €35,000.00`: **`45%`** of PVP, **monthly cap `€61.75`**.
      - `€35,000.00` to `< €60,000.00`: **`45%`** of PVP, **no monthly cap**.
      - `€60,000.00` to `< €100,000.00`: **`50%`** of PVP, **no monthly cap**.
      - `≥ €100,000.00`: **`60%`** of PVP, **no monthly cap**.
    - **Social Security Pensioners & Beneficiaries (`Art. 102.5.a, e`, `102.6.e–h`) — 4-Tier Reform Schedule** *(when not exempt under `Art. 102.8` / `RDL 11/2026 DT única`)*:
      - `< €18,000.00` (or residual non-f/g/h under `102.6.e`): **`10%`** of PVP, **monthly cap `€8.23`**.
      - `€18,000.00` to `< €60,000.00`: **`10%`** of PVP, **monthly cap `€13.37`**.
      - `€60,000.00` to `< €100,000.00`: **`10%`** of PVP, **monthly cap `€18.52`**.
      - `≥ €100,000.00`: **`60%`** of PVP, **monthly cap `€61.75`**.
    - **Foreign Nationals with Statutory Public Healthcare Entitlement (`Ley 16/2003 Art. 3 ter` + `RD 180/2026`, `Art. 102.5.f`, `102.6.b`)**: Applies strictly to unregistered/non-authorized foreign nationals who hold recognized statutory public-healthcare entitlement (or valid provisional recognition) under `Ley 16/2003 Art. 3 ter` and `RD 180/2026` — excluding persons with other mandatory coverage, exportable coverage, or a third-party payer obligation: **`40%`** of PVP, **monthly cap `€8.23`**.
    - **Civil Service Mutualists (`MUFACE / ISFAS / MUGEJU`, `Art. 102.9`, `TSI 006`)**: **`30%`** of PVP generally, **no general monthly cap**; subject to `Art. 102.6.a)` (`10%`, max **`€4.98`/pack** on *aportación reducida* drugs) and `Art. 102.8.e)` (`0%` on separate `ATEP` prescriptions).
    - **Separate `ATEP` Prescription Channel (`Art. 102.8.e`, `Art. 102.9`)**: Work-accident and occupational-disease (`ATEP`) prescriptions are entered in their own dedicated `atepTotalPvp` field (`0%` co-payment for ALL categories including mutualists) so same-month non-ATEP prescriptions are NEVER erroneously zeroed.
    - **Whole-Month Exempt Categories (`0%`, `Art. 102.8.a–d, f–i` + `RDL 11/2026 DT única`, `TSI 001`) — Strict Status Compatibility**:
      - `8.a` Toxic oil syndrome & statutory disability regimes (`active` / `pensioner`).
      - `8.b` Social integration income (*renta de integración social*, `active` / `pensioner`).
      - `8.c` Non-contributory pensions (*PNC*, **`pensioner` ONLY**).
      - `8.d` Unemployed who exhausted unemployment subsidy *while that unemployment status persists* (**`active` ONLY**).
      - `8.f` *Ingreso Mínimo Vital* (`IMV`, `active` / `pensioner`).
      - `8.g` Minors `< 18` with recognized `≥ 33%` disability (`active` / `pensioner` beneficiary).
      - `8.h` Social Security *hijo o menor a cargo* benefit in permanent foster care / pre-adoption (`active` / `pensioner`).
      - `8.i` Social Security pensioners receiving minimum-pension supplements under `RDL 8/2015 Art. 59` (**`pensioner` ONLY**).
      - **`RDL 11/2026 Disposición transitoria única` (Grandfathered Pensioners, `pensioner` ONLY)**: Requires **BOTH** (i) having met the prior `Art. 102.8.i` exemption thresholds on `2026-05-14` (`pensionerDtPreReform = '1'`) **AND** (ii) continuing to meet the annual income test: **`< €5,635.00`** IRPF taxable base (`irpfFilingStatus = 'filed'`), OR **`< €11,200.00`** annual income if not obliged to file IRPF (`irpfFilingStatus = 'not_obliged'`). Applies equally to their beneficiaries. If the continuing income threshold is reached or exceeded (`≥ €5,635.00` filed / `≥ €11,200.00` non-filer), `DT única` exemption does **NOT** apply (`dtExemptionQualified = false`) and the applicable general pensioner tier applies (`P1–P4` by IRPF base if `filed`, or `102.6.e` residual `10% / €8.23` cap if `not_obliged`).
    - **Reduced-Contribution (*Cícero* / ATC) Drugs (`Art. 102.6.a` per `RDL 12/2026 DF1` + `RD 1348/2003` + `RD 1030/2006 Anexo V §3.2`)**: **`10%`** of PVP capped at **`€4.98` per package** (`498n` cents; exact `10%` mathematical kink at `PVP = €49.80`, noting `€49.75` already half-up rounds to `€4.98` at `10%`) for all non-exempt categories including MUFACE/ISFAS/MUGEJU. Entered in two non-distorting bands (`reducedCappedPacks` for packages hitting the `€4.98` cap + `reducedUncappedTotalPvp` for lower-priced packages below the cap). Scope covers standard ATC reduced-contribution medicines under `RD 1348/2003` / `RD 1030/2006 Anexo V §3.2` (excluding special non-ATC *aportación reducida* medical devices / dietary products not priced as standard packs).
    - **Monthly Cap Mechanism (`Art. 102.6` & `102.7`)**: Distinguishes point-of-sale cap waiver (where regional e-prescription stops charging at the cap) from excess co-payment collected above the cap, which is refundable by the Autonomous Community (*Comunidad Autónoma*) at least semi-annually (*periodicidad máxima semestral*).
    - **Fixed-Scenario Annualized Projection (`× 12`)**: Informational `12 ×` monthly projection for a **fixed recurring monthly basket** under the post-`2026-05-28` regime — explicitly NOT actual full-year 2026 statutory spending (since `2026-01-01..2026-05-27` had prior rules).
    - **TSI Code Alignment (`RD 1718/2010 Art. 5.1`)**: `TSI 001` (`0%`), `TSI 002` (`10%`), `TSI 003` (`40%`), `TSI 004` (`50%`), `TSI 005` (`60%`), `TSI 006` (`30%` mutualists), `ATEP` (`0%`). `RD 1718/2010` has not yet codified a statutory TSI code for `45%`; the calculator displays `45% (Art. 102.5.c)` without inventing an unofficial code.
  - **Scope Exclusions**: Pre-`2026-05-14` regime, `2026-05-14`–`2026-05-27` interim transition window, hospital-dispensed outpatient medicines (`servicios de farmacia hospitalaria`, `0%` under `Art. 102.2`), non-financed drugs (`NOFIN`), private prescriptions, cross-border Directive 2011/24/EU (`DAST`), non-pack *aportación reducida* accessories/dietary products outside `RD 1348/2003` standard packs, and Autonomous Community regional top-up subsidies/waivers beyond the national SNS baseline.
  - **Input Validation**: Refuse calculation on negative/non-numeric drug PVP or pack counts (while permitting legally valid negative IRPF taxable base per `Ley 35/2006 Art. 50.3` within `-€1,000,000.00..€50,000,000.00`), non-integer pack counts, invalid enums, or status/exemption incompatibilities (`mutualist` or `foreign_art3ter` with any whole-month `exemptionReason !== 'none'`; non-`pensioner` with `pnc`, `complemento_minimos`, or `pensionerDtPreReform === '1'`; non-`active` with `parado_sin_subsidio`; `pensionerDtPreReform === '1'` combined with another whole-month `exemptionReason !== 'none'`).
- **Review**: Independently audited against BOE primary statutes + Codex R0 dual-audit (`01a2c7a6-4690-7fe1-afe3-36cc803a90c0`, 0 P0). All 5 P1 and 6 P2 findings resolved.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Boletín Oficial del Estado (`boe.es`) — **Real Decreto Legislativo 1/2015, de 24 de julio**, *texto refundido de la Ley de garantías y uso racional de los medicamentos y productos sanitarios*, **Artículo 102** (consolidated text updated `2026-05-28`, `BOE-A-2015-8343`) | `2026-05-28` – `2026-12-31` | `in-force` | https://www.boe.es/buscar/act.php?id=BOE-A-2015-8343 |
| S2 | Boletín Oficial del Estado (`boe.es`) — **Real Decreto-ley 11/2026, de 12 de mayo**, *por el que se modifica la aportación de los usuarios y sus beneficiarios en la prestación farmacéutica ambulatoria* (Art. único + Disposición transitoria única, `BOE-A-2026-10324`, pub. `2026-05-13`, eff. `2026-05-14`) | `2026-05-14` – `2026-12-31` | `in-force` | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-10324 |
| S3 | Boletín Oficial del Estado (`boe.es`) — **Resolución de 28 de mayo de 2026, del Congreso de los Diputados**, *Acuerdo de convalidación del Real Decreto-ley 11/2026, de 12 de mayo* (`BOE-A-2026-11625`, pub. `2026-05-30`) | `2026-05-28` – `2026-12-31` | `in-force` | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-11625 |
| S4 | Boletín Oficial del Estado (`boe.es`) — **Real Decreto-ley 12/2026, de 26 de mayo**, **Disposición final primera** (amends `Art. 102.6.a` to restore per-dispensation `€4.98` *aportación reducida* cap, `BOE-A-2026-11397`, pub. `2026-05-27`, eff. `2026-05-28`) | `2026-05-28` – `2026-12-31` | `in-force` | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-11397 |
| S5 | Boletín Oficial del Estado (`boe.es`) — **Resolución de 18 de junio de 2026, del Congreso de los Diputados**, *Acuerdo de convalidación del Real Decreto-ley 12/2026, de 26 de mayo* (`BOE-A-2026-13461`, pub. `2026-06-22`) | `2026-06-18` – `2026-12-31` | `in-force` | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-13461 |
| S6 | Boletín Oficial del Estado (`boe.es`) — **Real Decreto 1718/2010, de 17 de diciembre**, *sobre receta médica y órdenes de dispensación* (**Art. 5.1**: `TSI 001`–`TSI 006`, `ATEP`, `NOFIN`, `DAST`, `BOE-A-2011-1013`) | `2011-01-21` – `2026-12-31` | `in-force` | https://www.boe.es/buscar/act.php?id=BOE-A-2011-1013 |
| S7 | Boletín Oficial del Estado (`boe.es`) — **Real Decreto 1348/2003, de 31 de octubre** (*grupos ATC de aportación reducida / cícero*, eff. `2004-01-01`, `BOE-A-2003-20257`) & **Real Decreto 1030/2006, Anexo V §3.2** (*aportación reducida por envase*, `BOE-A-2006-16212`, https://www.boe.es/buscar/act.php?id=BOE-A-2006-16212) | `2004-01-01` – `2026-12-31` | `in-force` | https://www.boe.es/buscar/act.php?id=BOE-A-2003-20257 |
| S8 | Boletín Oficial del Estado (`boe.es`) — **RDL 8/2015, Art. 59** (`BOE-A-2015-11724`, minimum-pension supplements), **Ley 16/2003, Art. 3 ter** (`BOE-A-2003-10715`, https://www.boe.es/buscar/act.php?id=BOE-A-2003-10715), **RD 180/2026** (`Art. 3 ter` entitlement verification, https://www.boe.es/eli/es/rd/2026/03/11/180), & **Ley 35/2006, Art. 50.3** (IRPF taxable base, https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764) | `2026-05-14` – `2026-12-31` | `in-force` | https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724 |
| S9 | Ministerio de Sanidad (`sanidad.gob.es`) — *Área de Farmacia* (SNS outpatient pharmaceutical benefit administration) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.sanidad.gob.es/areas/farmacia/home.htm |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Statutory Co-Payment Rates & Monthly Caps (`2026`, Post-RDL 11/2026 & RDL 12/2026)

| Category | Annual IRPF Taxable Base (`base liquidable general y del ahorro`) | Standard Rate (`% PVP`) | Monthly Cap | Exact `BigInt` Cap Cents | TSI Reference (`RD 1718/2010`) | Statutory Basis |
|---|---|---|---|---|---|---|
| **Whole-Month Exempt (`Art. 102.8` / `DT única`)** | Compatible `Art. 102.8.a–d, f–i` group OR `DT única` grandfathered pensioner (`<€5,635` filed / `<€11,200` non-filer) | **`0%`** | **`€0.00`** *(Exempt)* | `0n` | `TSI 001` | S1, S2, S6, S8 |
| **Active — Tier A1** | `< €9,000.00` (`< 900000n`) | **`40%`** | **`€8.23`** | `823n` | `TSI 003` (40%) | S1 (`102.5.d`, `102.6.b`), S2 |
| **Active — Tier A2** | `€9,000.00` to `< €18,000.00` (`900000n`..`1799999n`) | **`40%`** | **`€18.52`** | `1852n` | `TSI 003` (40%) | S1 (`102.5.d`, `102.6.c`), S2 |
| **Active — Tier A3** | `€18,000.00` to `< €35,000.00` (`1800000n`..`3499999n`) | **`45%`** | **`€61.75`** | `6175n` | *45% (`Art. 102.5.c`, pending RD 1718/2010)* | S1 (`102.5.c`, `102.6.d`), S2 |
| **Active — Tier A4** | `€35,000.00` to `< €60,000.00` (`3500000n`..`5999999n`) | **`45%`** | **None** | `null` | *45% (`Art. 102.5.c`, pending RD 1718/2010)* | S1 (`102.5.c`), S2 |
| **Active — Tier A5** | `€60,000.00` to `< €100,000.00` (`6000000n`..`9999999n`) | **`50%`** | **None** | `null` | `TSI 004` (50%) | S1 (`102.5.b`), S2 |
| **Active — Tier A6** | `≥ €100,000.00` (`≥ 10000000n`) | **`60%`** | **None** | `null` | `TSI 005` (60%) | S1 (`102.5.a`), S2 |
| **Pensioner — Tier P1** | `< €18,000.00` (`< 1800000n`, non-exempt, or `102.6.e` residual) | **`10%`** | **`€8.23`** | `823n` | `TSI 002` (10%) | S1 (`102.5.e`, `102.6.e`), S2 |
| **Pensioner — Tier P2** | `€18,000.00` to `< €60,000.00` (`1800000n`..`5999999n`) | **`10%`** | **`€13.37`** | `1337n` | `TSI 002` (10%) | S1 (`102.5.e`, `102.6.f`), S2 |
| **Pensioner — Tier P3** | `€60,000.00` to `< €100,000.00` (`6000000n`..`9999999n`) | **`10%`** | **`€18.52`** | `1852n` | `TSI 002` (10%) | S1 (`102.5.e`, `102.6.g`), S2 |
| **Pensioner — Tier P4** | `≥ €100,000.00` (`≥ 10000000n`) | **`60%`** | **`€61.75`** | `6175n` | `TSI 005` (60%) | S1 (`102.5.a`, `102.6.h`), S2 |
| **Foreign National (`Art. 3 ter` + `RD 180/2026`)** | Recognized public-healthcare entitlement under `Ley 16/2003 Art. 3 ter` | **`40%`** | **`€8.23`** | `823n` | `TSI 003` (40%) | S1 (`102.5.f`, `102.6.b`), S2, S8 |
| **Mutualist (`MUFACE / ISFAS / MUGEJU`)** | Any income (non-`ATEP` prescriptions) | **`30%`** | **None** | `null` | `TSI 006` (30%) | S1 (`102.9`), S6 |
| **Reduced-Contribution (*Cícero* / ATC) Drug** | Any non-exempt user (incl. MUFACE/ISFAS/MUGEJU) | **`10%` of PVP** | **`€4.98` / pack** *(kink `€49.80`; `€49.75` rounds to `€4.98`)* | `498n / pack` | *Cícero* (`●`) | S1 (`102.6.a`, `102.9`), S4, S7 |
| **`ATEP` Prescription (`Art. 102.8.e`)** | Work accident / occupational disease prescriptions (ALL categories incl. mutualists) | **`0%`** | **`€0.00`** *(per-Rx exempt)* | `0n` | `ATEP` | S1 (`102.8.e`, `102.9`), S6 |

### 3.2 Formula, Calculation Order & Exact BigInt Rational Rounding

All monetary arithmetic uses **exact `BigInt` integer euro cents** (`€1.00 = 100n`; zero IEEE-754 floating-point arithmetic).

1. **Exact Rounding Primitive & Modeling Assumption**:
   - `roundHalfUpCents(num, den) = (num * 2n + den) / (den * 2n)` for `num >= 0n, den > 0n` (half-up to nearest euro cent).
   - *Modeling assumption*: Spanish national statute does not mandate a single nationwide multi-pack rounding order; this model applies half-up cent rounding to the aggregate `standardTotalPvpCents` and aggregate `reducedUncappedTotalPvpCents` (e.g., two `€12.55` cícero packs yield `€2.51` aggregate half-up vs `€2.52` per-pack half-up — `±€0.01` per pack).
2. **Step 1 — Status/Exemption Compatibility Guards (Rejected as Invalid Input)**:
   - `userCategory === 'mutualist'` or `'foreign_art3ter'`: `exemptionReason` MUST be `'none'` and `pensionerDtPreReform` MUST be `'0'`.
   - `userCategory !== 'pensioner'`: `exemptionReason` CANNOT be `'pnc'` or `'complemento_minimos'`, and `pensionerDtPreReform` MUST be `'0'`.
   - `userCategory !== 'active'`: `exemptionReason` CANNOT be `'parado_sin_subsidio'`.
   - `pensionerDtPreReform === '1'` AND `exemptionReason !== 'none'`: rejected (select either a direct `Art. 102.8` exemption OR `DT única` grandfathering, not both).
3. **Step 2 — Resolve Exemption (`isExempt`), `dtExemptionQualified`, Standard Rate (`ratePct`) & Monthly Cap (`monthlyCapCents`)**:
   - `dtExemptionQualified = (userCategory === 'pensioner' && pensionerDtPreReform === '1') && ((irpfFilingStatus === 'filed' && annualIncomeCents < 563500n) || (irpfFilingStatus === 'not_obliged' && annualIncomeCents < 1120000n))`.
   - `isExempt = (exemptionReason !== 'none') || dtExemptionQualified`.
   - If `isExempt`: `ratePct = 0n`, `monthlyCapCents = 0n`.
   - Else if `userCategory === 'active'`:
     - If `irpfFilingStatus === 'not_obliged'`: `annualIncomeCents < 900000n` → `40% / €8.23`; `annualIncomeCents < 1800000n` → `40% / €18.52`; else `40%` (`102.5.d` residual, no cap if income `≥ €18,000` unfiled — in practice non-filers with `< €9k` or `< €18k` enter their annual income).
     - General IRPF schedule: `< 900000n` → `40n / 823n`; `< 1800000n` → `40n / 1852n`; `< 3500000n` → `45n / 6175n`; `< 6000000n` → `45n / null`; `< 10000000n` → `50n / null`; `>= 10000000n` → `60n / null`.
   - Else if `userCategory === 'pensioner'`:
     - If `irpfFilingStatus === 'not_obliged'`: **`10n` / `823n`** (`Art. 102.5.e` & `Art. 102.6.e` residual tier — no IRPF *base liquidable* box).
     - Else (`filed`): `< 1800000n` → `10n / 823n`; `< 6000000n` → `10n / 1337n`; `< 10000000n` → `10n / 1852n`; `>= 10000000n` → `60n / 6175n`.
   - Else if `userCategory === 'foreign_art3ter'`: `ratePct = 40n`, `monthlyCapCents = 823n`.
   - Else (`userCategory === 'mutualist'`): `ratePct = 30n`, `monthlyCapCents = null`.
4. **Step 3 — Compute Co-Payment Components**:
   - `standardCopayCents = isExempt ? 0n : roundHalfUpCents(standardTotalPvpCents * ratePct, 100n)`.
   - `reducedCappedCopayCents = isExempt ? 0n : BigInt(reducedCappedPacks) * 498n`.
   - `reducedUncappedCopayCents = isExempt ? 0n : roundHalfUpCents(reducedUncappedTotalPvpCents * 10n, 100n)`.
   - `reducedTotalCopayCents = reducedCappedCopayCents + reducedUncappedCopayCents`.
   - `atepCopayCents = 0n` (separate `Art. 102.8.e` / `102.9` `ATEP` prescriptions — always `€0.00` user co-payment; does NOT zero out `standardCopayCents` or `reducedTotalCopayCents`!).
5. **Step 4 — Monthly Cap Application & Fixed-Scenario Annualized Projection (`Art. 102.6` & `102.7`)**:
   - `uncappedMonthlyCopayCents = standardCopayCents + reducedTotalCopayCents`.
   - If `isExempt`: `netMonthlyCopayCents = 0n`, `monthlyCapSavingsOrRefundCents = 0n`, `remainingToMonthlyCapCents = 0n`, `capReached = false`.
   - Else if `monthlyCapCents === null`: `netMonthlyCopayCents = uncappedMonthlyCopayCents`, `monthlyCapSavingsOrRefundCents = 0n`, `remainingToMonthlyCapCents = null`, `capReached = false`.
   - Else:
     - `capReached = uncappedMonthlyCopayCents >= monthlyCapCents`.
     - `netMonthlyCopayCents = uncappedMonthlyCopayCents > monthlyCapCents ? monthlyCapCents : uncappedMonthlyCopayCents`.
     - `monthlyCapSavingsOrRefundCents = uncappedMonthlyCopayCents > monthlyCapCents ? uncappedMonthlyCopayCents - monthlyCapCents : 0n`.
     - `remainingToMonthlyCapCents = monthlyCapCents > uncappedMonthlyCopayCents ? monthlyCapCents - uncappedMonthlyCopayCents : 0n`.
   - `fixedScenarioAnnualizedNetCents = netMonthlyCopayCents * 12n` (informational fixed-basket 12-month projection; NOT actual full-year 2026 statutory spending).
   - `fixedScenarioAnnualizedSavingsCents = monthlyCapSavingsOrRefundCents * 12n`.

### 3.3 Eligibility, Exceptions & Exclusions

- **Per-Individual Monthly Cap**: Applies individually per insured holder and per beneficiary (`Art. 102.6–7`), using the titular's IRPF taxable base.
- **Point-of-Sale Waiver vs Semi-Annual Refund (`Art. 102.7`)**: In Autonomous Communities with real-time e-prescription cap tracking, pharmacies stop charging once the monthly cap is reached; any excess actually collected is refunded by the Autonomous Community at least semi-annually (*periodicidad máxima semestral*).
- **Exclusions**: Pre-`2026-05-14` regime, `2026-05-14`–`2026-05-27` transition window, hospital pharmacy dispensing (`Art. 102.2`, `0%`), `NOFIN` non-financed medicines, private prescriptions, `DAST` cross-border prescriptions, non-pack *aportación reducida* devices/dietary products outside `RD 1348/2003`, and regional Autonomous Community top-up subsidies.

---

## 4. Independent Ground-Truth Spot Checks（12 筆依法獨立推導算例，涵蓋 B01–B12）

> Independently derived from Section 2–3 primary BOE statutory text (`BOE-A-2015-8343`, `BOE-A-2026-10324`, `BOE-A-2026-11397`) — NOT government-published examples:

1. **Case 1 (Active `< €9,000` — `40%` + `€8.23` Cap Exceeded)**: `userCategory = active`, `annualIncome = €7,500.00`, `standardTotalPvp = €40.00` → Rate = **`40%`**, Monthly Cap = **`€8.23`**, Uncapped = `€16.00`, `netMonthlyCopay = €8.23`, `monthlyCapSavingsOrRefund = €7.77`, `capReached = true`.
2. **Case 2 (Active `€9,000` Boundary [B01] & `€15,000` Below Cap)**: At `annualIncome = €9,000.00`, `standardTotalPvp = €100.00` → Rate = **`40%`**, Monthly Cap = **`€18.52`**, Uncapped = `€40.00`, `netMonthlyCopay = €18.52`, `monthlyCapSavingsOrRefund = €21.48`; at `annualIncome = €15,000.00`, `standardTotalPvp = €30.00`, `reducedCappedPacks = 1` (`€4.98`), `reducedUncappedTotalPvp = €12.50` (`€1.25`) → Uncapped = `€18.23`, `netMonthlyCopay = €18.23`, `remainingToMonthlyCap = €0.29`.
3. **Case 3 (Active `€18,000` Boundary [B02] — `45%` + `€61.75` Cap Exceeded)**: `userCategory = active`, `annualIncome = €18,000.00`, `standardTotalPvp = €200.00` → Rate = **`45%`** (`Art. 102.5.c`), Monthly Cap = **`€61.75`** (`Art. 102.6.d`), Uncapped = `€90.00`, `netMonthlyCopay = €61.75`, `monthlyCapSavingsOrRefund = €28.25`.
4. **Case 4 (Active `€35,000` Boundary [B03] & Half-Up Aggregate Rounding [B12])**: At `annualIncome = €35,000.00`, `standardTotalPvp = €200.00` → Rate = **`45%`**, Monthly Cap = **`null`**, `netMonthlyCopay = €90.00`; with `standardTotalPvp = €0.00`, `reducedUncappedTotalPvp = €25.10` (two `€12.55` cícero packs, B12) → Model aggregate half-up = `roundHalfUp(€25.10 × 10%)` = **`€2.51`** (vs per-pack half-up `2 × €1.26 = €2.52`); with `reducedCappedPacks = 2` (two `€100` cícero packs, B11) → **`€9.96`**.
5. **Case 5 (Active `€60,000` → `50%` & `€100,000` → `60%`, No Cap)**: At `annualIncome = €60,000.00`, `standardTotalPvp = €100.00` → Rate = **`50%`**, `netMonthlyCopay = €50.00`; at `annualIncome = €100,000.00`, `standardTotalPvp = €100.00`, `reducedCappedPacks = 1` → Rate = **`60%`**, `netMonthlyCopay = €64.98`.
6. **Case 6 (Non-Exempt Low-Income Pensioner `€15,000` [B04] — `10%` + `€8.23` Cap)**: `userCategory = pensioner`, `exemptionReason = none`, `annualIncome = €15,000.00`, `standardTotalPvp = €100.00` → Rate = **`10%`** (`Art. 102.5.e`), Monthly Cap = **`€8.23`** (`Art. 102.6.e`), Uncapped = `€10.00`, `netMonthlyCopay = €8.23`, `monthlyCapSavingsOrRefund = €1.77`.
7. **Case 7 (Pensioner `€18,000` Boundary [B05] — `10%` + `€13.37` Cap)**: `userCategory = pensioner`, `annualIncome = €18,000.00`, `standardTotalPvp = €200.00` → Rate = **`10%`**, Monthly Cap = **`€13.37`** (`Art. 102.6.f`), Uncapped = `€20.00`, `netMonthlyCopay = €13.37`, `monthlyCapSavingsOrRefund = €6.63`.
8. **Case 8 (Pensioner `€60,000` [B06] → `€18.52` Cap & `€100,000` [B07] → `60%`, `€61.75` Cap)**: At `annualIncome = €60,000.00`, `standardTotalPvp = €200.00` → Rate = **`10%`**, Monthly Cap = **`€18.52`**, Uncapped = `€20.00`, `netMonthlyCopay = €18.52`, `monthlyCapSavingsOrRefund = €1.48`; at `annualIncome = €100,000.00`, `standardTotalPvp = €200.00` → Rate = **`60%`**, Monthly Cap = **`€61.75`**, Uncapped = `€120.00`, `netMonthlyCopay = €61.75`, `monthlyCapSavingsOrRefund = €58.25`.
9. **Case 9 (Direct `Art. 102.8` Exemptions — `IMV` & `Art. 59` Minimum-Pension Supplement)**: Active with `exemptionReason = imv` (`Art. 102.8.f`) OR Pensioner with `exemptionReason = complemento_minimos` (`Art. 102.8.i`), `standardTotalPvp = €180.00`, `reducedCappedPacks = 3` → Rate = **`0%`** (`TSI 001`), `netMonthlyCopay = €0.00`.
10. **Case 10 (`RDL 11/2026 DT única` Grandfathered Pensioner Pass vs Fail Boundaries [B08 & B09])**: `userCategory = pensioner`, `pensionerDtPreReform = '1'`, `standardTotalPvp = €100.00`: at `irpfFilingStatus = 'filed'`, `annualIncome = €5,634.99` → `dtExemptionQualified = true`, `netMonthlyCopay = €0.00`; at `annualIncome = €5,635.00` (**B08**) → `dtExemptionQualified = false` (fails `< €5,635`), falls to Tier P1 (`10%`, cap `€8.23`) → `netMonthlyCopay = €8.23`; at `irpfFilingStatus = 'not_obliged'`, `annualIncome = €11,199.99` → `dtExemptionQualified = true`, `netMonthlyCopay = €0.00`; at `annualIncome = €11,200.00` (**B09**) → `dtExemptionQualified = false` (fails `< €11,200`), falls to Tier P1 → `netMonthlyCopay = €8.23`.
11. **Case 11 (Mutualist Mixed Standard + Separate `ATEP` Prescription [B10])**: `userCategory = mutualist`, `exemptionReason = none`, `standardTotalPvp = €80.00`, `atepTotalPvp = €40.00` → Standard = `30% × €80.00 = €24.00`, `ATEP` = `€0.00` (`Art. 102.8.e` / `102.9`), `netMonthlyCopay = €24.00` (non-ATEP prescription is NOT zeroed!).
12. **Case 12 (Art. 3 ter Foreign National w/ Recognized Entitlement — `40%` + `€8.23` Cap)**: `userCategory = foreign_art3ter`, `exemptionReason = none`, `standardTotalPvp = €50.00` → Rate = **`40%`** (`Art. 102.5.f`), Monthly Cap = **`€8.23`** (`Art. 102.6.b`), Uncapped = `€20.00`, `netMonthlyCopay = €8.23`, `monthlyCapSavingsOrRefund = €11.77`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex R0 dual-audit (`01a2c7a6-4690-7fe1-afe3-36cc803a90c0`, 0 P0 / 5 P1 / 6 P2) fixes: corrected `RD 1348/2003` BOE ID to `BOE-A-2003-20257` (eff. `2004-01-01`) + added `RD 1030/2006 Anexo V §3.2`; tightened `RDL 11/2026 DT única` dual pre-reform + continuing `<€5,635`/`<€11,200` test (`B08`/`B09`); separated `atepTotalPvp` (`0%` `Art. 102.8.e`) from whole-month exemptions (`B10`); added strict status/exemption compatibility guards; added `RD 180/2026` `Art. 3 ter` entitlement criteria; excluded `2026-05-14..2026-05-27` transition window; allowed negative IRPF taxable base (`Ley 35/2006 Art. 50.3`); labeled `×12` fixed-scenario projection & aggregate half-up assumption (`B12`); added `B01–B12` | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8, S9 | Updated `docs/LAW-SPEC.md`, marked `R0-VERIFIED`; cleared for `calculator-kit` v1.1.0 build |
| `2026-12-30` | Codex R1 P1-01 alignment: unified `not_obliged` (non-filer) pensioner residual tier (`Art. 102.5.e` `10%` + `Art. 102.6.e` `€8.23` cap regardless of non-IRPF income) across `docs/LAW-SPEC.md`, `descriptor.json`, and Oracles (`R1-A`: `€24k`/`€60k`/`€100k`), and clarified `DT única` fallback to applicable general pensioner tier | `implementation-bug` | S1 (`Art. 102.5.e`, `102.6.e`), S2 | Aligned `docs/LAW-SPEC.md`, `descriptor.json` == `calc-descriptor.js`, and added 3 `R1-A` Oracles |
