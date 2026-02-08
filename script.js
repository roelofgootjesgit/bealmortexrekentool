/**
 * BEAL MORTEX Rekentool – Standalone calculatietool
 * Systeemlogica, verpakkingen (ceil), Bealcryl per type + extra pigment, validaties.
 */

const MORTEX = {
  MC2N: { bealcrylMlPerKg: 200, pigmentMultiplier: 1, defaultKgPerM2: 2.0, label: 'MC 2N', verpakkingKg: 25 },
  MC1F: { bealcrylMlPerKg: 200, pigmentMultiplier: 1.05, defaultKgPerM2: 1.2, label: 'MC 2-F1', verpakkingKg: 5 },
  MC2F: { bealcrylMlPerKg: 230, pigmentMultiplier: 1.10, defaultKgPerM2: 1.0, label: 'MC 2-F2', verpakkingKg: 5 },
  MC3F: { bealcrylMlPerKg: 320, pigmentMultiplier: 1.15, defaultKgPerM2: 0.7, label: 'MC 2-F3', verpakkingKg: 5 },
  MC4F: { bealcrylMlPerKg: 370, pigmentMultiplier: 1.20, defaultKgPerM2: 0.5, label: 'MC 2-F4', verpakkingKg: 5 },
};
const BEALCRYL_VERPAKKING_L = 5;
const RESIDUR_VERPAKKING_KG = 5;

const form = document.getElementById('calc-form');
const toepassing = document.getElementById('toepassing');
const laag2Block = document.getElementById('laag2-block');
const laag3Label = document.getElementById('laag3-label');
const additiefGeen = document.querySelector('input[name="additief"][value="geen"]');
const additiefRbe3 = document.querySelector('input[name="additief"][value="rbe3"]');
const additiefFbe3 = document.querySelector('input[name="additief"][value="fbe3"]');
const rbe3Field = document.getElementById('rbe3-field');
const fbe3Field = document.getElementById('fbe3-field');
const outResultsBody = document.getElementById('out-results-body');
const validationWarnings = document.getElementById('validation-warnings');
const extraLaagAan = document.getElementById('extra_laag_aan');
const extraLaagBlock = document.getElementById('extra-laag-block');

function isTechnisch() {
  const v = toepassing.value;
  return v === 'decoratief-technisch' || v === 'decoratief-technisch-waterdicht';
}

function getNumber(id, defaultValue = 0) {
  const el = document.getElementById(id);
  if (!el) return defaultValue;
  const v = parseFloat(el.value, 10);
  return Number.isFinite(v) ? v : defaultValue;
}

function getSelectedRadio(name) {
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : null;
}

function toggleSysteem() {
  const technisch = isTechnisch();
  laag2Block.hidden = !technisch;
  laag3Label.textContent = technisch ? 'Laag 3: Afwerklaag' : 'Laag 2: Afwerklaag';
}

function toggleAdditiefFields() {
  const additief = getSelectedRadio('additief');
  rbe3Field.hidden = additief !== 'rbe3';
  fbe3Field.hidden = additief !== 'fbe3';
}

function toggleExtraLaag() {
  if (extraLaagBlock) {
    const aan = extraLaagAan && extraLaagAan.checked;
    extraLaagBlock.hidden = !aan;
    extraLaagBlock.setAttribute('aria-hidden', aan ? 'false' : 'true');
  }
}

function kgVoorLaag(m2, typeKey, overrideKgPerM2) {
  const kgPerM2 = overrideKgPerM2 > 0 ? overrideKgPerM2 : (MORTEX[typeKey]?.defaultKgPerM2 ?? 2);
  return m2 * kgPerM2;
}

function ceilVerpakkingen(totaal, eenheid) {
  if (!eenheid || eenheid <= 0) return 0;
  return Math.ceil(totaal / eenheid);
}

function calculate() {
  const m2 = getNumber('m2', 0);
  if (m2 <= 0) {
    if (outResultsBody) outResultsBody.innerHTML = '';
    if (validationWarnings) { validationWarnings.hidden = true; validationWarnings.innerHTML = ''; }
    return;
  }

  const laag1Kg = kgVoorLaag(m2, 'MC2N', getNumber('laag1_kg_m2', 0));
  const laag3Type = document.getElementById('laag3_type').value;
  const dataF = MORTEX[laag3Type];
  if (!dataF) return;

  const laag3Kg = kgVoorLaag(m2, laag3Type, 0);

  const hasExtraLaag = extraLaagAan && extraLaagAan.checked && extraLaagBlock && !extraLaagBlock.hidden;
  const extraLaagType = hasExtraLaag ? document.getElementById('extra_laag_type').value : null;
  const extraLaagKg = hasExtraLaag && extraLaagType ? kgVoorLaag(m2, extraLaagType, 0) : 0;

  let kgPoederTotaal, bealcrylLTotaal, pigmentTotaalGram;
  let poederBreakdown = [];
  const pigmentMlPerKg = getNumber('pigment_ml_per_kg', 0);
  const pigmentGramPerKg = getNumber('pigment_gram_per_kg', 0);

  if (isTechnisch()) {
    const laag2Kg = kgVoorLaag(m2, 'MC2N', getNumber('laag2_kg_m2', 0));
    let mc2nKg = laag1Kg + laag2Kg;
    let laag3TypeKg = laag3Kg;
    if (extraLaagType === 'MC2N') { mc2nKg += extraLaagKg; } else if (extraLaagType && extraLaagType === laag3Type) { laag3TypeKg += extraLaagKg; }

    kgPoederTotaal = mc2nKg + laag3TypeKg + (extraLaagKg > 0 && extraLaagType !== 'MC2N' && extraLaagType !== laag3Type ? extraLaagKg : 0);
    poederBreakdown = [{ label: MORTEX.MC2N.label, kg: mc2nKg, typeKey: 'MC2N' }, { label: MORTEX[laag3Type].label, kg: laag3TypeKg, typeKey: laag3Type }];
    if (extraLaagType && extraLaagType !== 'MC2N' && extraLaagType !== laag3Type) poederBreakdown.push({ label: MORTEX[extraLaagType].label, kg: extraLaagKg, typeKey: extraLaagType });

    const bealcrylMC2N = mc2nKg * (MORTEX.MC2N.bealcrylMlPerKg / 1000);
    const bealcrylL3 = laag3TypeKg * (dataF.bealcrylMlPerKg / 1000);
    const bealcrylExtra = extraLaagType && extraLaagType !== 'MC2N' && extraLaagType !== laag3Type ? extraLaagKg * (MORTEX[extraLaagType].bealcrylMlPerKg / 1000) : 0;
    const extraBealcrylPigment = kgPoederTotaal * (pigmentMlPerKg / 1000);
    bealcrylLTotaal = bealcrylMC2N + bealcrylL3 + bealcrylExtra + extraBealcrylPigment;
    pigmentTotaalGram = laag3TypeKg * pigmentGramPerKg * dataF.pigmentMultiplier + (extraLaagType && MORTEX[extraLaagType] && extraLaagType !== 'MC2N' ? extraLaagKg * pigmentGramPerKg * MORTEX[extraLaagType].pigmentMultiplier : 0);
  } else {
    let mc2nKg = laag1Kg;
    let laag3TypeKg = laag3Kg;
    if (extraLaagType === 'MC2N') mc2nKg += extraLaagKg; else if (extraLaagType === laag3Type) laag3TypeKg += extraLaagKg;
    kgPoederTotaal = mc2nKg + laag3TypeKg + (extraLaagKg > 0 && extraLaagType && extraLaagType !== 'MC2N' && extraLaagType !== laag3Type ? extraLaagKg : 0);
    poederBreakdown = [{ label: MORTEX.MC2N.label, kg: mc2nKg, typeKey: 'MC2N' }, { label: MORTEX[laag3Type].label, kg: laag3TypeKg, typeKey: laag3Type }];
    if (extraLaagType && extraLaagType !== 'MC2N' && extraLaagType !== laag3Type) poederBreakdown.push({ label: MORTEX[extraLaagType].label, kg: extraLaagKg, typeKey: extraLaagType });

    const bealcrylMC2N = mc2nKg * (MORTEX.MC2N.bealcrylMlPerKg / 1000);
    const bealcrylL3 = laag3TypeKg * (dataF.bealcrylMlPerKg / 1000);
    const bealcrylExtra = extraLaagType && extraLaagType !== 'MC2N' && extraLaagType !== laag3Type ? extraLaagKg * (MORTEX[extraLaagType].bealcrylMlPerKg / 1000) : 0;
    const extraBealcrylPigment = kgPoederTotaal * (pigmentMlPerKg / 1000);
    bealcrylLTotaal = bealcrylMC2N + bealcrylL3 + bealcrylExtra + extraBealcrylPigment;
    pigmentTotaalGram = laag3TypeKg * pigmentGramPerKg * dataF.pigmentMultiplier + (extraLaagType && MORTEX[extraLaagType] && extraLaagType !== 'MC2N' ? extraLaagKg * pigmentGramPerKg * MORTEX[extraLaagType].pigmentMultiplier : 0);
  }

  const residurGm2 = getNumber('residur_g_m2', 200);
  const residurTotaalKg = (m2 * residurGm2) / 1000;

  const additief = getSelectedRadio('additief');
  let additiefMl = null;
  if (additief === 'rbe3') additiefMl = (kgPoederTotaal / 25) * getNumber('rbe3_ml_per_25kg', 100);
  else if (additief === 'fbe3') additiefMl = (kgPoederTotaal / 25) * getNumber('fbe3_ml_per_25kg', 100);

  const bealcrylVerp = ceilVerpakkingen(bealcrylLTotaal, BEALCRYL_VERPAKKING_L);
  const residurVerp = ceilVerpakkingen(residurTotaalKg, RESIDUR_VERPAKKING_KG);

  const warnings = [];
  const laag1PerM2 = getNumber('laag1_kg_m2', 0) > 0 ? getNumber('laag1_kg_m2', 0) : MORTEX.MC2N.defaultKgPerM2;
  const laag2PerM2 = isTechnisch() ? (getNumber('laag2_kg_m2', 0) > 0 ? getNumber('laag2_kg_m2', 0) : MORTEX.MC2N.defaultKgPerM2) : 0;
  const laag3PerM2 = MORTEX[laag3Type]?.defaultKgPerM2 ?? 1;
  const extraPerM2 = hasExtraLaag && extraLaagType ? (MORTEX[extraLaagType]?.defaultKgPerM2 ?? 0) : 0;
  const totaalKgPerM2 = laag1PerM2 + laag2PerM2 + laag3PerM2 + extraPerM2;
  if (totaalKgPerM2 > 8) warnings.push('Let op: totaal laagdikte komt overeen met meer dan ca. 4 mm (≈ ' + formatNumber(totaalKgPerM2, 1) + ' kg/m²). Controleer of dit klopt.');
  if (pigmentGramPerKg > 100) warnings.push('Waarschuwing: pigment meer dan 100 g/kg. Controleer recept.');

  if (validationWarnings) {
    if (warnings.length) {
      validationWarnings.hidden = false;
      validationWarnings.innerHTML = '<p class="validation-title">Waarschuwingen</p><ul class="validation-list">' + warnings.map((w) => '<li>' + w + '</li>').join('') + '</ul>';
    } else {
      validationWarnings.hidden = true;
      validationWarnings.innerHTML = '';
    }
  }

  const rows = [];
  poederBreakdown.forEach((p) => {
    const verpEenheid = MORTEX[p.typeKey]?.verpakkingKg ?? 5;
    const n = ceilVerpakkingen(p.kg, verpEenheid);
    const verpText = n > 0 ? `${n} × ${verpEenheid} kg` : '—';
    rows.push({ name: p.label, total: `${formatNumber(p.kg, 2)} kg`, verpakkingen: verpText });
  });
  rows.push({ name: 'Bealcryl 2', total: `${formatNumber(bealcrylLTotaal, 2)} L`, verpakkingen: bealcrylVerp > 0 ? `${bealcrylVerp} × ${BEALCRYL_VERPAKKING_L} L` : '—' });
  rows.push({ name: 'RESIDUR', total: `${formatNumber(residurTotaalKg, 2)} kg`, verpakkingen: residurVerp > 0 ? `${residurVerp} × ${RESIDUR_VERPAKKING_KG} kg` : '—' });
  rows.push({ name: 'Pigment', total: `${formatNumber(pigmentTotaalGram, 0)} g`, verpakkingen: '—' });
  if (additiefMl != null) {
    const label = additief === 'rbe3' ? 'RBE3' : 'FBE3';
    rows.push({ name: label, total: `${formatNumber(additiefMl, 0)} ml`, verpakkingen: '—' });
  }

  if (outResultsBody) {
    outResultsBody.innerHTML = rows.map((r) => `<tr><td>${r.name}</td><td>${r.total}</td><td>${r.verpakkingen}</td></tr>`).join('');
  }
}

function formatNumber(num, decimals) {
  if (!Number.isFinite(num)) return '—';
  return num.toLocaleString('nl-NL', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

toepassing.addEventListener('change', () => { toggleSysteem(); calculate(); });
if (extraLaagAan) {
  extraLaagAan.addEventListener('change', () => { toggleExtraLaag(); calculate(); });
}
[additiefGeen, additiefRbe3, additiefFbe3].forEach((el) => {
  el.addEventListener('change', () => { toggleAdditiefFields(); calculate(); });
});
form.querySelectorAll('input, select').forEach((el) => {
  el.addEventListener('input', calculate);
  el.addEventListener('change', calculate);
});

toggleSysteem();
toggleAdditiefFields();
toggleExtraLaag();
calculate();
