const $ = (id) => document.getElementById(id);

const LANGUAGES = [
  ['en', 'English'], ['hi', 'Hindi'], ['es', 'Spanish'], ['fr', 'French'],
  ['de', 'German'], ['it', 'Italian'], ['pt', 'Portuguese'], ['ru', 'Russian'],
  ['ja', 'Japanese'], ['ko', 'Korean'], ['zh-CN', 'Chinese (Simplified)'],
  ['ar', 'Arabic'], ['bn', 'Bengali'], ['ta', 'Tamil'], ['te', 'Telugu'],
  ['mr', 'Marathi'], ['kn', 'Kannada'], ['ml', 'Malayalam'], ['gu', 'Gujarati'],
  ['pa', 'Punjabi'], ['ur', 'Urdu'], ['nl', 'Dutch'], ['tr', 'Turkish'],
];

const MAX_CHARS = 500; // MyMemory free limit per request
let lastTranslation = '';

function fillLanguages(select, selected) {
  select.innerHTML = LANGUAGES
    .map(([code, name]) => `<option value="${code}">${name}</option>`)
    .join('');
  select.value = selected;
}

fillLanguages($('from'), 'en');
fillLanguages($('to'), 'hi');

function setStatus(message = '', type = '') {
  $('status').textContent = message;
  $('status').className = type;
}

function updateCount() {
  $('count').textContent = `${$('input').value.length} / ${MAX_CHARS}`;
}

$('input').addEventListener('input', updateCount);
updateCount();

$('swap').addEventListener('click', () => {
  [$('from').value, $('to').value] = [$('to').value, $('from').value];
  // Swap the text too, not just the languages
  if (lastTranslation) {
    $('input').value = lastTranslation;
    $('output').value = '';
    lastTranslation = '';
    $('copy').disabled = true;
    updateCount();
  }
  setStatus('');
});

$('clear').addEventListener('click', () => {
  $('input').value = '';
  $('output').value = '';
  lastTranslation = '';
  $('copy').disabled = true;
  updateCount();
  setStatus('');
  $('input').focus();
});

async function translate() {
  const text = $('input').value.trim();
  const from = $('from').value;
  const to = $('to').value;

  if (!text) {
    setStatus('Type something first.', 'error');
    $('input').focus();
    return;
  }

  if (from === to) {
    $('output').value = text;
    lastTranslation = text;
    $('copy').disabled = false;
    setStatus('Same language selected.', 'error');
    return;
  }

  $('translate').disabled = true;
  $('translate').textContent = 'Translating...';
  $('output').value = '';
  setStatus('');

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const translated = data?.responseData?.translatedText || '';

    // MyMemory returns quota / error text inside translatedText
    if (data.responseStatus !== 200 && data.responseStatus !== '200') {
      throw new Error(data.responseDetails || 'Translation failed.');
    }
    if (/QUERY LENGTH LIMIT|MYMEMORY WARNING|INVALID/i.test(translated)) {
      throw new Error('Daily free limit reached or text too long. Try again later.');
    }

    $('output').value = translated;
    lastTranslation = translated;
    $('copy').disabled = !translated;
    setStatus('Done', 'ok');
  } catch (err) {
    lastTranslation = '';
    $('copy').disabled = true;
    setStatus(err.message === 'Failed to fetch' ? 'Network error. Check your connection.' : err.message, 'error');
  } finally {
    $('translate').disabled = false;
    $('translate').textContent = 'Translate';
  }
}

$('translate').addEventListener('click', translate);

$('input').addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') translate();
});

$('copy').addEventListener('click', async () => {
  if (!lastTranslation) return;
  try {
    await navigator.clipboard.writeText(lastTranslation);
  } catch {
    $('output').select();
    document.execCommand('copy'); // fallback for non-secure contexts
  }
  $('copy').textContent = 'Copied ✓';
  setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
});

function speak(text, lang) {
  if (!text.trim()) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  speechSynthesis.speak(utterance);
}

$('speak-input').addEventListener('click', () => speak($('input').value, $('from').value));
$('speak-output').addEventListener('click', () => speak(lastTranslation, $('to').value));