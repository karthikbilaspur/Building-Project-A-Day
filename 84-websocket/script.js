// ============================================================
// Ultimate Verification — script.js
// Simulated backend: swap the two API functions for real fetch()
// ============================================================

const $ = (id) => document.getElementById(id);

const CONFIG = {
    codeLength: 6,
    expirySeconds: 120,
    maxAttempts: 5,
    // Resend cooldown grows each time: 15s, 30s, 60s, 60s...
    cooldowns: [15, 30, 60],
};

// ---------- State ----------
let serverCode = '';        // in production this NEVER reaches the client
let expiresAt = 0;
let resendAvailableAt = 0;
let attemptsLeft = CONFIG.maxAttempts;
let resendCount = 0;
let verifying = false;
let locked = false;
let destinationIsPhone = false;
let timerId = null;

// ---------- Build digit inputs ----------
const inputs = [];
(function buildInputs() {
    const group = $('code-group');
    for (let i = 0; i < CONFIG.codeLength; i++) {
        if (i === CONFIG.codeLength / 2) {
            const separator = document.createElement('span');
            separator.className = 'code-separator';
            group.appendChild(separator);
        }
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'code-digit-input';
        input.inputMode = 'numeric';
        input.maxLength = 1;
        input.setAttribute('aria-label', `Digit ${i + 1} of ${CONFIG.codeLength}`);
        // First box gets one-time-code so SMS autofill lands here
        input.autocomplete = i === 0 ? 'one-time-code' : 'off';
        group.appendChild(input);
        inputs.push(input);
    }
})();

const enteredCode = () => inputs.map((input) => input.value).join('');

// ============================================================
// Simulated backend
// ============================================================

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function apiGenerateCode() {
    await delay(600 + Math.random() * 500);
    // crypto-grade randomness, leading zeros allowed
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000)
        .padStart(CONFIG.codeLength, '0');
    return { code };
}

async function apiVerifyCode(userCode) {
    await delay(500 + Math.random() * 500);
    return userCode === serverCode;
}

// ============================================================
// Send / resend
// ============================================================

async function sendCode(isResend) {
    setLoading('resend', true);
    hideMessage();
    try {
        const { code } = await apiGenerateCode();
        serverCode = code;
        attemptsLeft = CONFIG.maxAttempts;
        locked = false;
        expiresAt = Date.now() + CONFIG.expirySeconds * 1000;

        const cooldown = CONFIG.cooldowns[Math.min(resendCount, CONFIG.cooldowns.length - 1)];
        resendAvailableAt = Date.now() + cooldown * 1000;
        if (isResend) resendCount++;

        // Show the simulated message
        $('inbox').hidden = false;
        $('inbox-code').textContent =
            `${code.slice(0, 3)} ${code.slice(3)}`;
        $('inbox-time').textContent = 'just now';
        $('inbox').style.animation = 'none';
        void $('inbox').offsetWidth; // restart slide-in
        $('inbox').style.animation = '';

        clearInputs();
        inputs.forEach((input) => { input.disabled = false; });
        renderAttempts();
        showMessage(
            isResend ? 'A new code has been sent. The old code no longer works.'
                : 'A verification code has been sent.',
            'info');
        inputs[0].focus();
    } catch {
        showMessage('Failed to send the code. Please try again.', 'error');
    } finally {
        setLoading('resend', false);
        startTicker();
    }
}

$('resend-btn').addEventListener('click', () => {
    if (Date.now() >= resendAvailableAt) sendCode(true);
});

$('copy-code-btn').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(serverCode);
        $('copy-code-btn').textContent = '✓ Copied!';
        setTimeout(() => { $('copy-code-btn').textContent = '📋 Copy code'; }, 1800);
    } catch {
        showMessage('Copy failed. Type the code manually.', 'error');
    }
});

$('change-destination').addEventListener('click', (event) => {
    event.preventDefault();
    destinationIsPhone = !destinationIsPhone;
    $('destination').textContent = destinationIsPhone
        ? 'your phone ••• ••• 4321' : 'your email';
    event.target.textContent = destinationIsPhone
        ? 'Use email instead' : 'Use phone instead';
    resendAvailableAt = 0; // allow immediate send to the new destination
    sendCode(true);
});

// ============================================================
// Countdown ticker (expiry + cooldown in one loop)
// ============================================================

function startTicker() {
    clearInterval(timerId);
    tick();
    timerId = setInterval(tick, 250);
}

function tick() {
    const now = Date.now();
    const expiryLeft = Math.max(0, Math.ceil((expiresAt - now) / 1000));
    const cooldownLeft = Math.max(0, Math.ceil((resendAvailableAt - now) / 1000));

    const minutes = Math.floor(expiryLeft / 60);
    const seconds = expiryLeft % 60;
    $('timer-value').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const fraction = expiryLeft / CONFIG.expirySeconds;
    const bar = $('expiry-bar');
    bar.style.width = `${fraction * 100}%`;
    bar.classList.toggle('warning', fraction <= 0.5 && fraction > 0.2);
    bar.classList.toggle('danger', fraction <= 0.2);

    if (expiryLeft <= 0 && serverCode && !locked) {
        serverCode = ''; // invalidate
        $('countdown-timer').classList.add('expired');
        $('countdown-timer').innerHTML = '⏰ Code expired. Request a new one.';
        inputs.forEach((input) => { input.disabled = true; });
        showMessage('Your code expired. Resend a new code to continue.', 'error');
    }

    $('resend-btn').disabled = cooldownLeft > 0;
    $('resend-cooldown').hidden = cooldownLeft === 0;
    if (cooldownLeft > 0) {
        $('resend-cooldown').textContent =
            `You can resend in ${cooldownLeft}s`;
        $('resend-text').textContent = `Resend Code (${cooldownLeft}s)`;
    } else {
        $('resend-text').textContent = 'Resend Code';
    }
    updateVerifyButton();
}

// ============================================================
// Input handling
// ============================================================

function clearInputs() {
    inputs.forEach((input) => {
        input.value = '';
        input.classList.remove('filled', 'input-error');
    });
}

function fillFrom(startIndex, text) {
    const digits = text.replace(/\D/g, '').slice(0, CONFIG.codeLength - startIndex);
    digits.split('').forEach((digit, offset) => {
        inputs[startIndex + offset].value = digit;
    });
    const nextIndex = Math.min(startIndex + digits.length, CONFIG.codeLength - 1);
    inputs[nextIndex].focus();
    inputs[nextIndex].select();
    syncInputStyles();
    maybeAutoSubmit();
}

function syncInputStyles() {
    inputs.forEach((input) => {
        input.classList.toggle('filled', input.value !== '');
        input.classList.remove('input-error');
    });
    updateVerifyButton();
}

function updateVerifyButton() {
    $('verify-btn').disabled =
        verifying || locked || !serverCode ||
        enteredCode().length !== CONFIG.codeLength;
}

inputs.forEach((input, index) => {
    input.addEventListener('input', () => {
        const digits = input.value.replace(/\D/g, '');
        if (digits.length > 1) {
            // Autofill / fast typing delivered several digits at once
            input.value = '';
            fillFrom(index, digits);
            return;
        }
        input.value = digits;
        hideMessage();
        syncInputStyles();
        if (digits && index < CONFIG.codeLength - 1) inputs[index + 1].focus();
        maybeAutoSubmit();
    });

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Backspace' && !input.value && index > 0) {
            event.preventDefault();
            inputs[index - 1].value = '';
            inputs[index - 1].focus();
            syncInputStyles();
        } else if (event.key === 'ArrowLeft' && index > 0) {
            event.preventDefault();
            inputs[index - 1].focus();
        } else if (event.key === 'ArrowRight' && index < CONFIG.codeLength - 1) {
            event.preventDefault();
            inputs[index + 1].focus();
        } else if (event.key === 'Delete') {
            input.value = '';
            syncInputStyles();
        }
    });

    // Paste anywhere fills from that box onward
    input.addEventListener('paste', (event) => {
        event.preventDefault();
        const text = (event.clipboardData || window.clipboardData).getData('text');
        fillFrom(index, text);
    });

    input.addEventListener('focus', () => input.select());
});

function maybeAutoSubmit() {
    if (enteredCode().length === CONFIG.codeLength && serverCode && !verifying) {
        setTimeout(() => $('verification-form').requestSubmit(), 150);
    }
}

// ============================================================
// Verify
// ============================================================

function renderAttempts() {
    $('attempts').innerHTML =
        Array.from({ length: CONFIG.maxAttempts }, (_, i) =>
            `<span class="attempt-dot${i < CONFIG.maxAttempts - attemptsLeft ? ' used' : ''}"></span>`
        ).join('') +
        `<span>${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left</span>`;
}

$('verification-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (verifying || locked) return;

    if (!serverCode) {
        showMessage('This code has expired. Resend a new code.', 'error');
        return;
    }
    if (enteredCode().length !== CONFIG.codeLength) {
        showMessage(`Please enter all ${CONFIG.codeLength} digits.`, 'error');
        return;
    }

    verifying = true;
    setLoading('verify', true);
    hideMessage();

    const success = await apiVerifyCode(enteredCode());
    verifying = false;
    setLoading('verify', false);

    if (success) {
        serverCode = '';
        clearInterval(timerId);
        showSuccess();
        return;
    }

    attemptsLeft--;
    renderAttempts();
    inputs.forEach((input) => input.classList.add('input-error'));
    const group = $('code-group');
    group.classList.remove('shake');
    void group.offsetWidth;
    group.classList.add('shake');
    if (navigator.vibrate) navigator.vibrate(120);

    if (attemptsLeft <= 0) {
        locked = true;
        serverCode = '';
        inputs.forEach((input) => { input.disabled = true; });
        resendAvailableAt = 0; // let them request a fresh code now
        showMessage('Too many incorrect attempts. This code is locked. Resend a new code.', 'error');
    } else {
        showMessage(
            `Incorrect code. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining.`,
            'error');
        clearInputs();
        inputs[0].focus();
    }
    updateVerifyButton();
});

function showSuccess() {
    $('verification-form').hidden = true;
    $('inbox').hidden = true;
    document.querySelector('.resend-section').hidden = true;
    document.querySelector('.additional-options').hidden = true;
    document.querySelector('.instruction-text').hidden = true;
    $('shield-icon').textContent = '✅';
    $('success-state').hidden = false;
    hideMessage();
    $('success-detail').textContent =
        `Verified via ${destinationIsPhone ? 'phone' : 'email'} just now. Redirecting to your dashboard…`;
}

$('restart-btn').addEventListener('click', () => {
    $('success-state').hidden = true;
    $('verification-form').hidden = false;
    document.querySelector('.resend-section').hidden = false;
    document.querySelector('.additional-options').hidden = false;
    document.querySelector('.instruction-text').hidden = false;
    $('shield-icon').textContent = '🛡️';
    $('countdown-timer').classList.remove('expired');
    $('countdown-timer').innerHTML =
        'Code expires in <span id="timer-value">02:00</span>';
    resendCount = 0;
    resendAvailableAt = 0;
    sendCode(false);
});

// ============================================================
// UI helpers + init
// ============================================================

function setLoading(which, loading) {
    if (which === 'verify') {
        $('verify-spinner').hidden = !loading;
        $('verify-text').textContent = loading ? 'Verifying…' : 'Verify Account';
    } else {
        $('resend-spinner').hidden = !loading;
        if (loading) $('resend-btn').disabled = true;
    }
    updateVerifyButton();
}

let messageTimer = null;
function showMessage(text, type) {
    const message = $('message');
    message.textContent = text;
    message.className = `message ${type}`;
    message.hidden = false;
    clearTimeout(messageTimer);
    if (type === 'info') {
        messageTimer = setTimeout(hideMessage, 4500);
    }
}
function hideMessage() {
    $('message').hidden = true;
}

renderAttempts();
sendCode(false); // actually sends: no disabled-button guard blocking it
$('current-year').textContent = new Date().getFullYear();