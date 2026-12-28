(() => {
  'use strict';

  // Front-end DEMO: accounts persist in localStorage with
  // salted SHA-256 password hashes. Real auth needs a server.
  // crypto.subtle requires HTTPS or localhost.

  const $ = (id) => document.getElementById(id);
  const delay = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const store = {
    get(key, fallback = null) {
      try {
        const value = localStorage.getItem(key);
        return value === null
          ? fallback
          : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  };

  async function hashPassword(password, salt) {
    const data = new TextEncoder().encode(
      `${salt}:${password}`
    );
    const digest = await crypto.subtle.digest(
      'SHA-256',
      data
    );

    return [...new Uint8Array(digest)]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  function makeSalt() {
    return [
      ...crypto.getRandomValues(new Uint8Array(16))
    ]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  const getUsers = () => store.get('authUsers', {});
  const saveUsers = (users) => store.set('authUsers', users);

  async function seedDemoUser() {
    const users = getUsers();
    if (users['demo@karthik.dev']) return;

    const salt = makeSalt();
    users['demo@karthik.dev'] = {
      username: 'Karthik',
      salt,
      passwordHash: await hashPassword('Demo@1234', salt),
      twofaEnabled: true,
      createdAt: Date.now(),
      loginCount: 0
    };
    saveUsers(users);
  }

  let pending2FA = null;
  let twofaTimer = null;
  const loginAttempts = {};

  const passwordChecks = {
    length: (pw) => pw.length >= 8,
    upper: (pw) => /[A-Z]/.test(pw),
    lower: (pw) => /[a-z]/.test(pw),
    number: (pw) => /[0-9]/.test(pw),
    special: (pw) => /[^A-Za-z0-9]/.test(pw)
  };

  const rules = {
    email: (value) =>
      !value
        ? 'Email is required.'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? 'Invalid email format.'
          : null,

    username: (value) =>
      !value
        ? 'Username is required.'
        : value.length < 3
          ? 'At least 3 characters.'
          : !/^[a-zA-Z0-9_.]+$/.test(value)
            ? 'Letters, numbers, _ and . only.'
            : null,

    strongPassword: (value) =>
      !value
        ? 'Password is required.'
        : !Object.values(passwordChecks).every((check) =>
              check(value)
            )
          ? 'Password does not meet all requirements below.'
          : null,

    anyPassword: (value) =>
      !value ? 'Password is required.' : null,

    twofaCode: (value) =>
      !value
        ? 'Code is required.'
        : !/^\d{6}$/.test(value)
          ? 'Code must be 6 digits.'
          : null
  };

  function validate(input, errorElement, ruleName) {
    // Passwords are not trimmed: spaces can be intentional.
    const value =
      input.type === 'password'
        ? input.value
        : input.value.trim();

    const error = rules[ruleName](value);
    errorElement.textContent = error || '';
    input.classList.toggle('invalid', Boolean(error));
    input.setAttribute(
      'aria-invalid',
      String(Boolean(error))
    );
    return !error;
  }

  function clearError(input, errorElement) {
    errorElement.textContent = '';
    input.classList.remove('invalid');
    input.removeAttribute('aria-invalid');
  }

  const segments = document.querySelectorAll(
    '.strength-bar-segment'
  );

  function updateStrength(password) {
    const passed = Object.values(passwordChecks).filter(
      (check) => check(password)
    ).length;

    const strength =
      password.length === 0
        ? 0
        : Math.min(Math.ceil((passed / 5) * 4), 4);

    const colors = [
      '',
      'var(--strength-weak)',
      'var(--strength-medium)',
      'var(--strength-strong)',
      'var(--strength-very-strong)'
    ];
    const labels = [
      '',
      'Weak',
      'Medium',
      'Strong',
      'Very Strong'
    ];

    segments.forEach((segment, index) => {
      segment.style.background =
        index < strength
          ? colors[strength]
          : 'var(--border)';
    });

    const text = $('password-strength-text');
    text.textContent = labels[strength];
    text.style.color = colors[strength];

    document
      .querySelectorAll('#password-rules li')
      .forEach((item) => {
        item.classList.toggle(
          'ok',
          passwordChecks[item.dataset.rule](password)
        );
      });
  }

  function setLoading(button, loading) {
    button.disabled = loading;
    button
      .querySelector('.btn-text')
      .classList.toggle('hidden', loading);
    button
      .querySelector('.spinner')
      .classList.toggle('hidden', !loading);
  }

  let messageTimer;

  function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `auth-message ${type} active`;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => {
      element.classList.remove('active');
    }, 5000);
  }

  const FORMS = [
    'login-form',
    'register-form',
    'forgot-form',
    'twofa-form'
  ];

  function showForm(formId, title) {
    FORMS.forEach((id) => {
      $(id).classList.toggle('active', id === formId);
    });

    document
      .querySelector('.auth-header')
      .style.display =
      formId === 'twofa-form' || formId === 'forgot-form'
        ? 'none'
        : 'flex';

    document
      .querySelectorAll('.auth-tab')
      .forEach((tab) => {
        const active =
          `${tab.dataset.action}-form` === formId;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });

    document.title = `${title} - Secure Auth Portal`;
  }

  function showDashboard(email) {
    const user = getUsers()[email];
    if (!user) return;

    $('auth-card').classList.add('hidden');
    $('dashboard-card').classList.remove('hidden');
    $('dashboard-username').textContent = user.username;
    $('dashboard-email').textContent = email;
    $('dashboard-avatar').textContent =
      user.username.charAt(0).toUpperCase();
    $('stat-member-since').textContent = new Date(
      user.createdAt
    ).toLocaleDateString(undefined, {
      month: 'short',
      year: 'numeric'
    });
    $('stat-logins').textContent = user.loginCount;
    $('stat-2fa').textContent = user.twofaEnabled
      ? 'On'
      : 'Off';
    $('dashboard-2fa-toggle').checked = user.twofaEnabled;
    $('dashboard-2fa-toggle').dataset.email = email;

    document.title =
      `Welcome, ${user.username} - Secure Auth Portal`;
  }

  function completeLogin(email, rememberMe) {
    const users = getUsers();
    users[email].loginCount++;
    saveUsers(users);
    delete loginAttempts[email];

    const session = {
      email,
      expiresAt:
        Date.now() +
        (rememberMe ? 7 : 1) * 24 * 60 * 60 * 1000
    };

    if (rememberMe) {
      store.set('authSession', session);
    } else {
      try {
        sessionStorage.setItem(
          'authSession',
          JSON.stringify(session)
        );
      } catch {}
    }

    showDashboard(email);
  }

  $('login-form').addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();

      const email = $('login-email')
        .value.trim()
        .toLowerCase();
      const password = $('login-password').value;

      const valid = [
        validate(
          $('login-email'),
          $('login-email-error'),
          'email'
        ),
        validate(
          $('login-password'),
          $('login-password-error'),
          'anyPassword'
        )
      ].every(Boolean);

      if (!valid) return;

      const attempts = loginAttempts[email] || {
        count: 0,
        lockedUntil: 0
      };

      if (Date.now() < attempts.lockedUntil) {
        const seconds = Math.ceil(
          (attempts.lockedUntil - Date.now()) / 1000
        );
        showMessage(
          $('login-message'),
          `🔒 Too many attempts. Try again in ${seconds}s.`,
          'error'
        );
        return;
      }

      setLoading($('login-submit-btn'), true);
      await delay(700);

      const user = getUsers()[email];
      const correct =
        user &&
        (await hashPassword(password, user.salt)) ===
          user.passwordHash;

      setLoading($('login-submit-btn'), false);

      if (!correct) {
        attempts.count++;

        if (attempts.count >= 5) {
          attempts.lockedUntil = Date.now() + 30000;
          attempts.count = 0;
          showMessage(
            $('login-message'),
            '🔒 Locked for 30 seconds after 5 failed attempts.',
            'error'
          );
        } else {
          showMessage(
            $('login-message'),
            `Invalid email or password. (${5 - attempts.count} attempts left)`,
            'error'
          );
        }

        loginAttempts[email] = attempts;
        return;
      }

      $('login-password').value = '';

      if (user.twofaEnabled) {
        start2FA(email, $('remember-me').checked);
      } else {
        completeLogin(email, $('remember-me').checked);
      }
    }
  );

  $('fill-demo').addEventListener('click', () => {
    $('login-email').value = 'demo@karthik.dev';
    $('login-password').value = 'Demo@1234';
  });

  $('register-form').addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();

      const username = $('register-username').value.trim();
      const email = $('register-email')
        .value.trim()
        .toLowerCase();
      const password = $('register-password').value;

      let valid = [
        validate(
          $('register-username'),
          $('register-username-error'),
          'username'
        ),
        validate(
          $('register-email'),
          $('register-email-error'),
          'email'
        ),
        validate(
          $('register-password'),
          $('register-password-error'),
          'strongPassword'
        )
      ].every(Boolean);

      if (
        $('register-confirm-password').value !== password
      ) {
        $('register-confirm-password-error').textContent =
          'Passwords do not match.';
        $('register-confirm-password').classList.add(
          'invalid'
        );
        valid = false;
      } else {
        clearError(
          $('register-confirm-password'),
          $('register-confirm-password-error')
        );
      }

      if (!valid) return;

      setLoading($('register-submit-btn'), true);
      await delay(700);

      const users = getUsers();

      if (users[email]) {
        setLoading($('register-submit-btn'), false);
        $('register-email-error').textContent =
          'This email is already registered.';
        $('register-email').classList.add('invalid');
        return;
      }

      if (
        Object.values(users).some(
          (user) =>
            user.username.toLowerCase() ===
            username.toLowerCase()
        )
      ) {
        setLoading($('register-submit-btn'), false);
        $('register-username-error').textContent =
          'This username is taken.';
        $('register-username').classList.add('invalid');
        return;
      }

      const salt = makeSalt();
      users[email] = {
        username,
        salt,
        passwordHash: await hashPassword(password, salt),
        twofaEnabled: $('register-2fa').checked,
        createdAt: Date.now(),
        loginCount: 0
      };

      saveUsers(users);
      setLoading($('register-submit-btn'), false);
      event.target.reset();
      updateStrength('');
      completeLogin(email, false);
    }
  );

  $('forgot-password').addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      $('forgot-email').value = $('login-email').value;
      showForm('forgot-form', 'Reset Password');
    }
  );

  $('back-to-login').addEventListener('click', (event) => {
    event.preventDefault();
    showForm('login-form', 'Login');
  });

  $('forgot-form').addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();

      const email = $('forgot-email')
        .value.trim()
        .toLowerCase();
      const newPassword = $('forgot-password-input').value;

      const valid = [
        validate(
          $('forgot-email'),
          $('forgot-email-error'),
          'email'
        ),
        validate(
          $('forgot-password-input'),
          $('forgot-password-error'),
          'strongPassword'
        )
      ].every(Boolean);

      if (!valid) return;

      setLoading($('forgot-submit-btn'), true);
      await delay(700);
      setLoading($('forgot-submit-btn'), false);

      const users = getUsers();

      if (users[email]) {
        users[email].salt = makeSalt();
        users[email].passwordHash = await hashPassword(
          newPassword,
          users[email].salt
        );
        saveUsers(users);
      }

      event.target.reset();
      showForm('login-form', 'Login');
      showMessage(
        $('login-message'),
        'If that account exists, its password has been reset. Please log in.',
        'success'
      );
    }
  );

  function start2FA(email, rememberMe) {
    pending2FA = {
      email,
      rememberMe,
      code: String(
        Math.floor(100000 + Math.random() * 900000)
      ),
      expiresAt: Date.now() + 2 * 60 * 1000,
      attempts: 3
    };

    $('demo-code').innerHTML =
      `📩 Demo mode — your code is <strong>${pending2FA.code}</strong>`;
    $('twofa-code').value = '';
    showForm('twofa-form', '2FA Required');
    $('twofa-code').focus();

    clearInterval(twofaTimer);
    twofaTimer = setInterval(() => {
      if (!pending2FA) {
        clearInterval(twofaTimer);
        return;
      }

      const remaining = Math.max(
        pending2FA.expiresAt - Date.now(),
        0
      );
      const minutes = Math.floor(remaining / 60000);
      const seconds = String(
        Math.floor((remaining % 60000) / 1000)
      ).padStart(2, '0');

      $('twofa-countdown').textContent =
        `${minutes}:${seconds}`;

      if (remaining === 0) clearInterval(twofaTimer);
    }, 500);
  }

  $('twofa-form').addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();

      if (!pending2FA) {
        showForm('login-form', 'Login');
        return;
      }

      if (
        !validate(
          $('twofa-code'),
          $('twofa-code-error'),
          'twofaCode'
        )
      ) {
        return;
      }

      setLoading($('twofa-submit-btn'), true);
      await delay(600);
      setLoading($('twofa-submit-btn'), false);

      if (Date.now() > pending2FA.expiresAt) {
        showMessage(
          $('twofa-message'),
          '⏰ Code expired. Resend a new one.',
          'error'
        );
        return;
      }

      if (
        $('twofa-code').value.trim() !== pending2FA.code
      ) {
        pending2FA.attempts--;

        if (pending2FA.attempts <= 0) {
          clearInterval(twofaTimer);
          pending2FA = null;
          showForm('login-form', 'Login');
          showMessage(
            $('login-message'),
            '🚫 Too many wrong codes. Please log in again.',
            'error'
          );
        } else {
          showMessage(
            $('twofa-message'),
            `Invalid code. ${pending2FA.attempts} attempts left.`,
            'error'
          );
        }

        return;
      }

      clearInterval(twofaTimer);
      const { email, rememberMe } = pending2FA;
      pending2FA = null;
      completeLogin(email, rememberMe);
    }
  );

  let resendCooldown = null;

  $('resend-twofa-code').addEventListener('click', () => {
    if (!pending2FA) return;

    const button = $('resend-twofa-code');
    start2FA(pending2FA.email, pending2FA.rememberMe);
    showMessage(
      $('twofa-message'),
      '📩 New code sent!',
      'success'
    );

    let seconds = 30;
    button.disabled = true;
    button.textContent = `Resend Code (${seconds}s)`;

    clearInterval(resendCooldown);
    resendCooldown = setInterval(() => {
      seconds--;

      if (seconds <= 0) {
        clearInterval(resendCooldown);
        button.disabled = false;
        button.textContent = 'Resend Code';
      } else {
        button.textContent =
          `Resend Code (${seconds}s)`;
      }
    }, 1000);
  });

  $('dashboard-2fa-toggle').addEventListener(
    'change',
    (event) => {
      const email = event.target.dataset.email;
      const users = getUsers();
      if (!users[email]) return;

      users[email].twofaEnabled = event.target.checked;
      saveUsers(users);
      $('stat-2fa').textContent = event.target.checked
        ? 'On'
        : 'Off';
    }
  );

  $('logout-btn').addEventListener('click', () => {
    store.remove('authSession');

    try {
      sessionStorage.removeItem('authSession');
    } catch {}

    $('dashboard-card').classList.add('hidden');
    $('auth-card').classList.remove('hidden');
    showForm('login-form', 'Login');
    showMessage(
      $('login-message'),
      'You have been logged out.',
      'success'
    );
  });

  document
    .querySelectorAll('.auth-tab')
    .forEach((tab) => {
      tab.addEventListener('click', () => {
        showForm(
          `${tab.dataset.action}-form`,
          tab.dataset.action === 'login'
            ? 'Login'
            : 'Register'
        );
      });
    });

  document
    .querySelectorAll('.password-toggle')
    .forEach((toggle) => {
      toggle.addEventListener('click', () => {
        const input = $(toggle.dataset.target);
        const showing = input.type === 'password';

        input.type = showing ? 'text' : 'password';
        toggle.innerHTML =
          `<i class="far fa-eye${showing ? '-slash' : ''}" aria-hidden="true"></i>`;
        toggle.setAttribute(
          'aria-label',
          showing ? 'Hide password' : 'Show password'
        );
        input.focus();
      });
    });

  $('register-password').addEventListener(
    'input',
    (event) => {
      clearError(
        event.target,
        $('register-password-error')
      );
      updateStrength(event.target.value);
    }
  );

  [
    ['login-email', 'login-email-error'],
    ['login-password', 'login-password-error'],
    ['register-username', 'register-username-error'],
    ['register-email', 'register-email-error'],
    [
      'register-confirm-password',
      'register-confirm-password-error'
    ],
    ['forgot-email', 'forgot-email-error'],
    ['forgot-password-input', 'forgot-password-error'],
    ['twofa-code', 'twofa-code-error']
  ].forEach(([inputId, errorId]) => {
    $(inputId).addEventListener('input', () => {
      clearError($(inputId), $(errorId));
    });
  });

  $('twofa-code').addEventListener('input', (event) => {
    event.target.value =
      event.target.value.replace(/\D/g, '');
  });

  function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('theme-toggle').textContent = dark ? '☀' : '🌙';
  }

  const savedTheme = store.get('darkMode');

  setTheme(
    savedTheme === true ||
      (savedTheme === null &&
        window.matchMedia('(prefers-color-scheme: dark)')
          .matches)
  );

  $('theme-toggle').addEventListener('click', () => {
    const dark =
      !document.body.classList.contains('dark-mode');
    store.set('darkMode', dark);
    setTheme(dark);
  });

  (async () => {
    await seedDemoUser();
    updateStrength('');

    let session = store.get('authSession');

    if (!session) {
      try {
        session = JSON.parse(
          sessionStorage.getItem('authSession')
        );
      } catch {}
    }

    if (
      session &&
      session.expiresAt > Date.now() &&
      getUsers()[session.email]
    ) {
      showDashboard(session.email);
    } else {
      store.remove('authSession');
      showForm('login-form', 'Login');
    }
  })();
})();