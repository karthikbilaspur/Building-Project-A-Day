const $ = (id) => document.getElementById(id);

const SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  num: '0123456789',
  sym: '!@#$%^&*()_+-=[]{};:,.<>?',
};
const AMBIGUOUS = //g;

function secureIndex(max) {
  if (window.crypto && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let value;
    do {
      crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % max;
  }
  return Math.floor(Math.random() * max); // fallback only
}

const pick = (chars) => chars[secureIndex(chars.length)];

function selectedSets() {
  const excludeAmbiguous = $('ambiguous')?.checked;
  return Object.keys(SETS)
    .filter((key) => $(key)?.checked)
    .map((key) => (excludeAmbiguous ? SETS[key].replace(AMBIGUOUS, '') : SETS[key]))
    .filter(Boolean);
}

function generate() {
  const sets = selectedSets();
  const length = Number($('len').value);

  if (sets.length === 0) {
    $('result').value = '';
    if ($('error')) $('error').textContent = 'Select at least one character type.';
    updateStrength(0, 0);
    return;
  }
  if ($('error')) $('error').textContent = '';

  const pool = sets.join('');
  const chars = sets.map((set) => pick(set));
  while (chars.length < length) chars.push(pick(pool));

  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  $('result').value = chars.join('');
  updateStrength(length, pool.length);
}

function updateStrength(length, poolSize) {
  const bits = poolSize ? Math.round(length * Math.log2(poolSize)) : 0;
  let label, pct, color;
  if (bits === 0)       { label = '';                    pct = 0;   color = 'transparent'; }
  else if (bits < 40)   { label = `Weak · ${bits} bits`;        pct = 25;  color = '#f87171'; }
  else if (bits < 65)   { label = `Medium · ${bits} bits`;      pct = 50;  color = '#facc15'; }
  else if (bits < 100)  { label = `Strong · ${bits} bits`;      pct = 75;  color = '#4ade80'; }
  else                  { label = `Very Strong · ${bits} bits`; pct = 100; color = '#22c55e'; }

  if ($('strength')) $('strength').textContent = label ? `Strength: ${label}` : '';
  if ($('strength-fill')) {
    $('strength-fill').style.width = `${pct}%`;
    $('strength-fill').style.background = color;
  }
}

$('len').addEventListener('input', () => {
  $('lenVal').textContent = $('len').value;
  generate();
});

['upper', 'lower', 'num', 'sym', 'ambiguous'].forEach((id) =>
  $(id)?.addEventListener('change', generate)
);

$('gen').addEventListener('click', generate);

$('copy').addEventListener('click', async () => {
  if (!$('result').value) return;
  try {
    await navigator.clipboard.writeText($('result').value);
  } catch {
    $('result').select();
    document.execCommand('copy');
  }
  $('copy').textContent = 'Copied ✓';
  setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
});

generate();