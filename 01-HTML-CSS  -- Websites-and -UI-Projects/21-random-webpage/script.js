(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    }
  };

  let toastTimer;

  function toast(message) {
    const element = $('toast');
    element.textContent = message;
    element.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      element.classList.remove('show');
    }, 2400);
  }

  async function copyText(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      toast(message);
    } catch {
      prompt('Copy this:', text);
    }
  }

  function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;

    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) =>
      l -
      a *
        Math.max(
          -1,
          Math.min(k(n) - 3, Math.min(9 - k(n), 1))
        );
    const toHex = (x) =>
      Math.round(x * 255)
        .toString(16)
        .padStart(2, '0');

    return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`
      .toUpperCase();
  }

  function readableText(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    return (r * 299 + g * 587 + b * 114) / 1000 > 140
      ? '#222222'
      : '#ffffff';
  }

  let palette = [];
  let locked = [false, false, false, false, false];
  let gradientMode = false;
  const history = [];

  function generatePalette() {
    const baseHue = Math.floor(Math.random() * 360);
    const offsets = [0, 40, 90, 180, 220];

    palette = offsets.map((offset, index) => {
      if (locked[index] && palette[index]) {
        return palette[index];
      }

      const hue =
        (baseHue +
          offset +
          Math.floor(Math.random() * 30)) %
        360;
      const saturation =
        55 + Math.floor(Math.random() * 35);
      const lightness =
        38 + Math.floor(Math.random() * 28);

      return hslToHex(hue, saturation, lightness);
    });

    renderPalette();
    applyTheme();
    addToHistory();
  }

  function renderPalette() {
    const container = $('palette');
    container.replaceChildren();

    palette.forEach((hex, index) => {
      const swatch = document.createElement('div');
      swatch.className =
        `swatch${locked[index] ? ' locked' : ''}`;
      swatch.style.background = hex;
      swatch.style.color = readableText(hex);

      const lockButton = document.createElement('button');
      lockButton.type = 'button';
      lockButton.className = 'lock';
      lockButton.textContent = locked[index] ? '🔒' : '🔓';
      lockButton.setAttribute(
        'aria-label',
        `${locked[index] ? 'Unlock' : 'Lock'} color ${hex}`
      );
      lockButton.setAttribute(
        'aria-pressed',
        String(locked[index])
      );
      lockButton.addEventListener('click', () => {
        locked[index] = !locked[index];
        renderPalette();
      });

      const hexButton = document.createElement('button');
      hexButton.type = 'button';
      hexButton.className = 'hex';
      hexButton.textContent = hex;
      hexButton.title = 'Click to copy';
      hexButton.setAttribute(
        'aria-label',
        `Copy color ${hex}`
      );
      hexButton.addEventListener('click', () => {
        copyText(hex, `📋 Copied ${hex}`);
      });

      swatch.append(lockButton, hexButton);
      container.append(swatch);
    });

    $('current-hex').textContent = palette.join('  ·  ');
  }

  function applyTheme() {
    document.documentElement.style.setProperty(
      '--accent',
      palette[0]
    );

    document.body.style.background = gradientMode
      ? `linear-gradient(135deg, ${palette[0]}, ${palette[3]})`
      : '';
  }

  function addToHistory() {
    history.unshift([...palette]);
    if (history.length > 8) history.pop();

    const container = $('history');
    container.replaceChildren();

    history.forEach((colors) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'history-item';
      item.title = colors.join(', ');
      item.setAttribute(
        'aria-label',
        `Restore palette ${colors.join(', ')}`
      );

      colors.forEach((color) => {
        const span = document.createElement('span');
        span.style.background = color;
        item.append(span);
      });

      item.addEventListener('click', () => {
        palette = [...colors];
        locked = [false, false, false, false, false];
        renderPalette();
        applyTheme();
        toast('🎨 Palette restored');
      });

      container.append(item);
    });
  }

  $('change-color-btn').addEventListener(
    'click',
    generatePalette
  );

  $('gradient-btn').addEventListener('click', () => {
    gradientMode = !gradientMode;
    $('gradient-btn').textContent = gradientMode
      ? '🌈 Gradient: ON'
      : '🌈 Gradient Mode';
    $('gradient-btn').setAttribute(
      'aria-pressed',
      String(gradientMode)
    );
    applyTheme();
  });

  $('copy-palette-btn').addEventListener('click', () => {
    copyText(palette.join(', '), '📋 Palette copied!');
  });

  document.addEventListener('keydown', (event) => {
    if (event.code !== 'Space') return;
    if (
      /INPUT|TEXTAREA|BUTTON|SELECT/.test(event.target.tagName)
    ) {
      return;
    }

    event.preventDefault();
    generatePalette();
  });

  $('new-image-btn').addEventListener('click', () => {
    $('random-image').src =
      `https://picsum.photos/600/340?random=${Date.now()}`;
  });

  const menuToggle = $('menu-toggle');
  const navLinks = $('nav-links');

  menuToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  document
    .querySelectorAll('#nav-links a')
    .forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('visible');

        document
          .querySelectorAll('#nav-links a')
          .forEach((link) => {
            link.classList.toggle(
              'active',
              link.getAttribute('href') ===
                `#${entry.target.id}`
            );
          });
      });
    },
    { rootMargin: '-30% 0px -55% 0px' }
  );

  document
    .querySelectorAll('main section')
    .forEach((section) => observer.observe(section));

  function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('dark-mode-toggle').textContent = dark ? '🌙' : '💡';
  }

  const savedTheme = store.get('darkMode');

  setTheme(
    savedTheme === 'true' ||
      (savedTheme === null &&
        window.matchMedia('(prefers-color-scheme: dark)')
          .matches)
  );

  $('dark-mode-toggle').addEventListener('click', () => {
    const dark =
      !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setTheme(dark);
  });

  $('contact-form').addEventListener('submit', (event) => {
    event.preventDefault();

    const name = $('name').value.trim();
    const email = $('email').value.trim();
    const message = $('message').value.trim();
    const status = $('form-status');

    const fail = (text) => {
      status.textContent = `⚠ ${text}`;
      status.style.color = '#dc3545';
    };

    if (!name || !message) {
      fail('Please fill in your name and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fail('Please enter a valid email address.');
      return;
    }

    status.textContent = '';
    toast(`✅ Thanks ${name}! Message sent.`);
    event.target.reset();
  });

  generatePalette();
})();