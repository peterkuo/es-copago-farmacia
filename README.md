# Copago Farmacéutico SNS 2026 (`es-copago-farmacia`)

Calculadora exacta (BigInt en céntimos de euro) y 100 % offline del **copago farmacéutico ambulatorio del Sistema Nacional de Salud (SNS)** en España tras la reforma del **Real Decreto-ley 11/2026** (`BOE-A-2026-10324`, convalidado `BOE-A-2026-11625`) y el **Real Decreto-ley 12/2026 DF1** (`BOE-A-2026-11397`, convalidado `BOE-A-2026-13461`) sobre el **Artículo 102 del Real Decreto Legislativo 1/2015**.

## Funcionalidades
- **6 tramos para asegurados activos** (`40%` / `45%` / `50%` / `60%`) con los nuevos topes mensuales de `8,23 €`, `18,52 €` y `61,75 €`.
- **4 tramos para pensionistas SS** (`10%` / `60%`) con topes mensuales de `8,23 €`, `13,37 €`, `18,52 €` y `61,75 €`.
- **Medicamentos de aportación reducida (*cícero* / ATC)** al `10%` con tope de **`4,98 €` por envase** (`RD 1348/2003`, `RD 1030/2006 Anexo V §3.2`), divididos en envases con tope y sin tope para evitar errores de promedio.
- **Colectivos especiales y exenciones (`0%`)**: `Art. 102.8` (IMV, PNC, complemento a mínimos `Art. 59`, parado sin subsidio, menor `< 18` con discapacidad `≥ 33%`, hijo a cargo, renta de integración, síndrome tóxico), **exención transitoria `DT única`** (`< 5.635 €` con IRPF / `< 11.200 €` sin IRPF), **extranjeros `Art. 3 ter` / `RD 180/2026`** (`40%`, tope `8,23 €`), **mutualistas MUFACE / ISFAS / MUGEJU** (`30%`, `TSI 006`), y **recetas `ATEP` independientes (`0%`)**.
- **Bilingüe (`es` / `en`)**, exportación CSV con BOM UTF-8, impresión limpia A4 y archivo `offline.html` autónomo con hashes CSP SHA-256.

## Verificación
```bash
node tools/verify.mjs
node tools/smoke.mjs
```
