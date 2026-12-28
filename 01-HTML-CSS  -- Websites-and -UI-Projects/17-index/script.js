(() => {
  'use strict';

  const tabs = [...document.querySelectorAll('.tab')];

  function activate(tab, focus = false) {
    tabs.forEach((item) => {
      const isActive = item === tab;
      item.classList.toggle('active', isActive);
      item.setAttribute('aria-selected', String(isActive));
      item.tabIndex = isActive ? 0 : -1;
      document.getElementById(item.dataset.tab).hidden = !isActive;
    });

    if (focus) tab.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));

    tab.addEventListener('keydown', (event) => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(event.key)) return;

      event.preventDefault();

      let nextIndex = index;
      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      activate(tabs[nextIndex], true);
    });
  });

  // Password generator
  const lengthInput = document.querySelector('#length');
  const lengthValue = document.querySelector('#lengthValue');
  const passwordOut = document.querySelector('#passwordOut');
  const passwordStatus = document.querySelector('#passwordStatus');

  lengthInput.addEventListener('input', () => {
    lengthValue.textContent = lengthInput.value;
  });

  function randomIndex(max) {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    return values[0] % max;
  }

  function generatePassword() {
    const sets = [];

    if (document.querySelector('#upper').checked) {
      sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
    }
    if (document.querySelector('#lower').checked) {
      sets.push('abcdefghijkmnopqrstuvwxyz');
    }
    if (document.querySelector('#numbers').checked) {
      sets.push('23456789');
    }
    if (document.querySelector('#symbols').checked) {
      sets.push('!@#$%^&*()-_=+[]{}');
    }

    if (!sets.length) {
      passwordStatus.textContent =
        'Select at least one character type.';
      return;
    }

    const allChars = sets.join('');

    // Guarantee at least one character from each selected set
    const result = sets.map(
      (set) => set[randomIndex(set.length)]
    );

    while (result.length < Number(lengthInput.value)) {
      result.push(allChars[randomIndex(allChars.length)]);
    }

    // Fisher-Yates shuffle so guaranteed characters are not first
    for (let i = result.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }

    passwordOut.textContent = result.join('');
    passwordStatus.textContent =
      'Generated securely in your browser.';
  }

  document
    .querySelector('#generate')
    .addEventListener('click', generatePassword);

  document
    .querySelector('#copyPassword')
    .addEventListener('click', async () => {
      if (
        !passwordOut.textContent ||
        passwordOut.textContent.trim() === 'Choose your settings'
      ) {
        return;
      }

      try {
        await navigator.clipboard.writeText(
          passwordOut.textContent.trim()
        );
        passwordStatus.textContent = 'Password copied.';
      } catch {
        passwordStatus.textContent =
          'Clipboard access unavailable; select and copy the password.';
      }
    });

  generatePassword();

  // Countdown
  const dateInput = document.querySelector('#targetDate');
  const countdownValues = [
    ...document.querySelectorAll('#countdownDisplay b')
  ];
  const countdownStatus =
    document.querySelector('#countdownStatus');

  let targetTime = 0;

  dateInput.min = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16);

  function paintCountdown(values) {
    countdownValues.forEach((element, index) => {
      element.textContent =
        values === null
          ? '—'
          : String(values[index]).padStart(2, '0');
    });
  }

  function updateCountdown() {
    if (!targetTime) return;

    const remainingMs = targetTime - Date.now();

    if (remainingMs <= 0) {
      paintCountdown([0, 0, 0, 0]);
      countdownStatus.textContent = 'That moment has arrived.';
      targetTime = 0;
      return;
    }

    const totalSeconds = Math.floor(remainingMs / 1000);

    paintCountdown([
      Math.floor(totalSeconds / 86400),
      Math.floor((totalSeconds % 86400) / 3600),
      Math.floor((totalSeconds % 3600) / 60),
      totalSeconds % 60
    ]);
  }

  dateInput.addEventListener('change', () => {
    targetTime = new Date(dateInput.value).getTime();

    if (!targetTime || targetTime <= Date.now()) {
      targetTime = 0;
      paintCountdown(null);
      countdownStatus.textContent =
        'Choose a future date and time.';
      return;
    }

    countdownStatus.textContent = 'Countdown set.';
    updateCountdown();
  });

  setInterval(updateCountdown, 1000);

  // Focus timer
  const clock = document.querySelector('#focusClock');
  const focusInput = document.querySelector('#focusMinutes');
  const focusStatus = document.querySelector('#focusStatus');

  let remainingSeconds = 1500;
  let focusInterval = null;
  let endTime = 0;

  function paintClock() {
    clock.textContent =
      `${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:` +
      `${String(remainingSeconds % 60).padStart(2, '0')}`;
  }

  function stopFocus() {
    clearInterval(focusInterval);
    focusInterval = null;
  }

  function resetFocus() {
    stopFocus();

    const minutes = Math.max(
      1,
      Math.min(120, Number(focusInput.value) || 25)
    );

    focusInput.value = minutes;
    remainingSeconds = minutes * 60;
    paintClock();
    focusStatus.textContent = 'Ready when you are.';
  }

  document
    .querySelector('#focusStart')
    .addEventListener('click', () => {
      if (focusInterval) return;
      if (remainingSeconds <= 0) resetFocus();

      endTime = Date.now() + remainingSeconds * 1000;

      focusInterval = setInterval(() => {
        remainingSeconds = Math.max(
          0,
          Math.round((endTime - Date.now()) / 1000)
        );
        paintClock();

        if (remainingSeconds <= 0) {
          stopFocus();
          focusStatus.textContent =
            'Session complete. Take a short break!';
        }
      }, 250);

      focusStatus.textContent = 'Focus session running.';
    });

  document
    .querySelector('#focusPause')
    .addEventListener('click', () => {
      if (!focusInterval) return;
      stopFocus();
      focusStatus.textContent = 'Paused.';
    });

  document
    .querySelector('#focusReset')
    .addEventListener('click', resetFocus);

  focusInput.addEventListener('change', resetFocus);
  resetFocus();

  // Quick notes
  const noteInput = document.querySelector('#noteText');
  const noteStatus = document.querySelector('#noteStatus');

  try {
    noteInput.value =
      localStorage.getItem('workbench-note') || '';
  } catch {}

  document
    .querySelector('#saveNote')
    .addEventListener('click', () => {
      try {
        localStorage.setItem('workbench-note', noteInput.value);
        noteStatus.textContent = 'Note saved on this device.';
      } catch {
        noteStatus.textContent =
          'Could not save note in browser storage.';
      }
    });

  document
    .querySelector('#clearNote')
    .addEventListener('click', () => {
      noteInput.value = '';

      try {
        localStorage.removeItem('workbench-note');
      } catch {}

      noteStatus.textContent = 'Note cleared.';
      noteInput.focus();
    });
})();
