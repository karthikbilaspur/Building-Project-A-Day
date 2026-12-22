const $ = (id) => document.getElementById(id);
const slider = $('range-slider');

// Restore saved state
const saved = localStorage.getItem('rangeValue');
if (saved !== null) slider.value = saved;
if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark');

function zone(v) {
  if (v <= 25) return 'Cool';
  if (v <= 50) return 'Warm';
  if (v <= 75) return 'Hot';
  return 'Extreme';
}

function update() {
  const v = +slider.value;
  const p = v; // min 0, max 100

  $('fill').style.width = p + '%';
  $('thumb').style.left = p + '%';
  $('label').style.left = p + '%';
  $('label').textContent = v;

  $('stat-value').textContent = v;
  $('stat-percent').textContent = p + '%';
  $('zone').textContent = zone(v);

  slider.setAttribute('aria-valuenow', v);
  localStorage.setItem('rangeValue', v);

  document.querySelectorAll('.presets [data-value]').forEach((b) => {
    b.classList.toggle('active', +b.dataset.value === v);
  });
}

slider.addEventListener('input', update);

document.querySelectorAll('.presets [data-value]').forEach((b) => {
  b.onclick = () => { slider.value = b.dataset.value; update(); };
});

$('minus').onclick = () => { slider.stepDown(); update(); };
$('plus').onclick = () => { slider.stepUp(); update(); };

$('copy-btn').onclick = async () => {
  try {
    await navigator.clipboard.writeText(slider.value);
    $('copy-msg').textContent = 'Copied ' + slider.value;
  } catch {
    $('copy-msg').textContent = 'Copy failed';
  }
};

$('toggle-button').onclick = (e) => {
  const dark = document.body.classList.toggle('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
  e.currentTarget.setAttribute('aria-pressed', dark);
};

$('accordion-toggle').onclick = (e) => {
  const open = $('accordion-content').classList.toggle('hidden') === false;
  e.currentTarget.setAttribute('aria-expanded', open);
};

let fs = 16;
$('font-size-btn').onclick = () => {
  fs = fs >= 20 ? 16 : fs + 2;
  document.body.style.fontSize = fs + 'px';
};

// Share links
const url = encodeURIComponent(location.href);
const text = encodeURIComponent('Custom Range Slider - Day 21 of 100 Days 100 Websites');
$('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
$('share-x').href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
$('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
$('share-whatsapp').href = `https://wa.me/?text=${text}%20${url}`;

$('year').textContent = new Date().getFullYear();

addEventListener('scroll', () => {
  $('back-to-top').classList.toggle('show', scrollY > 300);
});
$('back-to-top').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

update();