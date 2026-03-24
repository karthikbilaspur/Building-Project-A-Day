// script.js

// --- DOM Element References ---
const resultEl = document.getElementById('result');
const lengthEl = document.getElementById('length');
const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const excludeSimilarEl = document.getElementById('exclude-similar');
const generateEl = document.getElementById('generate');
const clipboardEl = document.getElementById('clipboard');
const passwordStrengthTextEl = document.getElementById('password-strength-text');
const passwordStrengthMeterEl = document.getElementById('password-strength-meter');
const lengthErrorEl = document.getElementById('length-error');
const darkModeToggle = document.getElementById('dark-mode-toggle');
const currentYearEl = document.getElementById('current-year');
const settingsCheckboxes = document.querySelectorAll('.settings input[type="checkbox"]'); // All checkboxes in settings

// --- Character Sets ---
const lowerCaseChars = 'abcdefghijklmnopqrstuvwxyz';
const upperCaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const numberChars = '0123456789';
// Expanded symbol set for more variety and strength
const symbolChars = '!@#$%^&*(){}[]=<>/,.`~+-?_`"\'\\|;:' // Added backticks, quotes, colon, semicolon, pipe, backslash

// Characters to exclude when "exclude similar" is checked (visually similar characters)
const similarLowerCase = 'il';
const similarUpperCase = 'IO';
const similarNumber = '01';

const excludedLowerCaseChars = lowerCaseChars.split('').filter(char =>!similarLowerCase.includes(char)).join('');
const excludedUpperCaseChars = upperCaseChars.split('').filter(char =>!similarUpperCase.includes(char)).join('');
const excludedNumberChars = numberChars.split('').filter(char =>!similarNumber.includes(char)).join('');

// --- Helper Functions ---

/**
 * Gets a random character from a given character set string.
 * @param {string} charSet - The string containing characters to choose from.
 * @returns {string} A single random character from the set, or an empty string if set is empty.
 */
function getRandomChar(charSet) {
    if (charSet.length === 0) return '';
    return charSet[Math.floor(Math.random() * charSet.length)];
}

/**
 * Maps character type names to functions that return a random character of that type.
 * Each function considers the 'excludeSimilar' setting.
 */
const randomFunc = {
    lower: (exclude) => getRandomChar(exclude? excludedLowerCaseChars : lowerCaseChars),
    upper: (exclude) => getRandomChar(exclude? excludedUpperCaseChars : upperCaseChars),
    number: (exclude) => getRandomChar(exclude? excludedNumberChars : numberChars),
    // Symbols typically don't have visually similar issues like 'l' vs '1', so no exclusion needed here.
    symbol: () => getRandomChar(symbolChars)
};

/**
 * Updates the password strength display (text and meter).
 * @param {string} password - The generated password.
 */
function updatePasswordStrength(password) {
    const strength = getPasswordStrength(password);
    passwordStrengthTextEl.innerText = `Password Strength: ${strength.charAt(0).toUpperCase() + strength.slice(1)}`;
    passwordStrengthMeterEl.className = `password-strength-meter ${strength}`;
}

/**
 * Generates a password based on selected criteria.
 * @param {boolean} lower - Include lowercase letters.
 * @param {boolean} upper - Include uppercase letters.
 * @param {boolean} number - Include numbers.
 * @param {boolean} symbol - Include symbols.
 * @param {number} length - Desired password length.
 * @param {boolean} excludeSimilar - Exclude visually similar characters.
 * @returns {string} The generated password.
 */
function generatePassword(lower, upper, number, symbol, length, excludeSimilar) {
    let generatedPassword = '';
    const typesArr = []; // Array to hold functions for selected character types

    if (lower) typesArr.push('lower');
    if (upper) typesArr.push('upper');
    if (number) typesArr.push('number');
    if (symbol) typesArr.push('symbol');

    if (typesArr.length === 0) {
        return ''; // Should be caught by UI validation, but good safety net
    }

    // Ensure at least one character of each selected type is present to guarantee inclusion
    // This makes sure if 'symbols' is checked, there will definitely be at least one symbol.
    for (const type of typesArr) {
        const char = randomFunc[type](excludeSimilar);
        if (char) { // Only add if a character was successfully generated (e.g., if excluded set isn't empty)
            generatedPassword += char;
        }
    }

    // Fill the rest of the password length randomly from all selected types
    // This ensures the password reaches the desired length after initial guaranteed inclusions.
    for (let i = generatedPassword.length; i < length; i++) {
        const randomType = typesArr[Math.floor(Math.random() * typesArr.length)];
        const char = randomFunc[randomType](excludeSimilar);
        if (char) {
            generatedPassword += char;
        }
    }

    // Shuffle the generated password using Fisher-Yates (Knuth) algorithm for better randomness
    // This prevents patterns like "all lowercase then all uppercase".
    let charArray = generatedPassword.split('');
    for (let i = charArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [charArray[i], charArray[j]] = [charArray[j], charArray[i]]; // Swap elements
    }
    generatedPassword = charArray.join('');

    // Trim to exact length in case initial guaranteed characters overshot (unlikely with this logic, but safe)
    return generatedPassword.slice(0, length);
}

/**
 * Calculates a score-based password strength.
 * @param {string} password - The password to evaluate.
 * @returns {string} 'weak', 'medium', or 'strong'.
 */
function getPasswordStrength(password) {
    let score = 0;

    // --- Length ---
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    if (password.length >= 20) score += 1; // Extra point for very long passwords

    // --- Character Types ---
    // Check if each type is present and award score.
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    // Use a more robust regex for symbols to match the expanded symbolChars
    const hasSymbol = /[!@#$%^&*(){}[\]=<>/\,.`~+\-?_`"'\\|;:]/.test(password);

    if (hasLower) score += 1;
    if (hasUpper) score += 1;
    if (hasNumber) score += 1;
    if (hasSymbol) score += 1;

    // --- Balance/Mix of character types ---
    let typeCount = 0;
    if (hasLower) typeCount++;
    if (hasUpper) typeCount++;
    if (hasNumber) typeCount++;
    if (hasSymbol) typeCount++;
    if (typeCount >= 3) score += 1; // Bonus for a good mix of 3+ types
    if (typeCount === 4) score += 1; // Extra bonus for all 4 types

    // --- Penalties for patterns ---
    // 1. Repetitive characters (e.g., 'aaa')
    if (/(.)\1{2,}/.test(password)) score -= 2; // Penalize 3 or more consecutive identical characters

    // 2. Sequential characters (e.g., 'abc', '123')
    // Simple check for common sequences
    const sequentialRegex = /(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789|987|876|765|654|543|432|321|210)/i;
    if (sequentialRegex.test(password)) score -= 2;

    // --- Entropy-based adjustment (more accurate strength metric) ---
    // Calculate the size of the effective character set used in the password.
    let effectiveCharsetSize = 0;
    if (hasLower) effectiveCharsetSize += lowerCaseChars.length;
    if (hasUpper) effectiveCharsetSize += upperCaseChars.length;
    if (hasNumber) effectiveCharsetSize += numberChars.length;
    if (hasSymbol) effectiveCharsetSize += symbolChars.length;

    // Avoid division by zero or log(0) if no types selected (though UI should prevent this)
    if (effectiveCharsetSize > 0 && password.length > 0) {
        // Shannon entropy formula: H = L * log2(N)
        const entropy = password.length * Math.log2(effectiveCharsetSize);

        if (entropy > 60) score += 1; // NIST recommends ~60-80 bits for good passwords
        if (entropy > 80) score += 1;
        if (entropy > 100) score += 1; // Excellent entropy
    }

    // --- Map score to strength categories ---
    if (score < 4) { // Adjusted thresholds based on new scoring
        return 'weak';
    } else if (score < 8) {
        return 'medium';
    } else {
        return 'strong';
    }
}

// --- Event Listeners ---

// Listen for clicks on the clipboard button
clipboardEl.addEventListener('click', () => {
    const password = resultEl.innerText;
    if (!password) {
        // No password to copy, shake the button slightly for feedback
        clipboardEl.classList.add('no-password-feedback');
        setTimeout(() => clipboardEl.classList.remove('no-password-feedback'), 700); // Remove after animation
        return;
    }
    // Use modern navigator.clipboard API for better UX
    navigator.clipboard.writeText(password)
      .then(() => {
            clipboardEl.classList.add('copied-feedback'); // Add class for animation/tooltip
            setTimeout(() => clipboardEl.classList.remove('copied-feedback'), 1500); // Remove after animation
        })
      .catch(err => {
            console.error('Failed to copy text: ', err);
            // Fallback for older browsers or permission issues
            alert('Failed to copy password. Please copy manually.');
        });
});

// Listen for clicks on the generate button
generateEl.addEventListener('click', () => {
    const length = parseInt(lengthEl.value, 10); // Use parseInt for explicit conversion to integer
    const minLength = parseInt(lengthEl.min, 10);
    const maxLength = parseInt(lengthEl.max, 10);

    // Input validation for length
    if (isNaN(length) || length < minLength || length > maxLength) {
        lengthErrorEl.innerText = `Password length must be between ${minLength} and ${maxLength} characters`;
        resultEl.innerText = '';
        updatePasswordStrength(''); // Reset strength display
        return;
    } else {
        lengthErrorEl.innerText = ''; // Clear error message
    }

    // Get selected character types and exclusion setting
    const hasLower = lowercaseEl.checked;
    const hasUpper = uppercaseEl.checked;
    const hasNumber = numbersEl.checked;
    const hasSymbol = symbolsEl.checked;
    const excludeSimilar = excludeSimilarEl.checked;

    // Ensure at least one character type is selected
    if (!hasLower &&!hasUpper &&!hasNumber &&!hasSymbol) {
        lengthErrorEl.innerText = 'Please select at least one character type.';
        resultEl.innerText = '';
        updatePasswordStrength(''); // Reset strength display
        return;
    }

    const password = generatePassword(hasLower, hasUpper, hasNumber, hasSymbol, length, excludeSimilar);
    resultEl.innerText = password;
    updatePasswordStrength(password);
});

// Real-time password length feedback (e.g., for screen readers or visual users)
lengthEl.addEventListener('input', () => {
    const length = parseInt(lengthEl.value, 10);
    const minLength = parseInt(lengthEl.min, 10);
    const maxLength = parseInt(lengthEl.max, 10);

    if (isNaN(length) || length < minLength || length > maxLength) {
        lengthErrorEl.innerText = `Password length must be between ${minLength} and ${maxLength} characters`;
        // Optionally generate a new password or clear
    } else {
        lengthErrorEl.innerText = '';
        // If the password is currently valid, regenerate on length change for immediate feedback
        if (resultEl.innerText) {
             generateEl.click();
        }
    }
});

// Add change listener to all checkboxes to regenerate password on setting change
settingsCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', () => {
        // Only regenerate if a password has already been generated
        if (resultEl.innerText) {
            generateEl.click();
        }
    });
});

// --- Dark Mode Functionality ---

// Event listener for the dark mode toggle switch
darkModeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark-mode');
    document.body.classList.toggle('light-mode'); // Ensure one is always active
    // Store user preference in localStorage for persistence
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
    } else {
        localStorage.setItem('theme', 'light');
    }
    // Dispatch a custom event for other components to react to theme change if needed
    document.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: localStorage.getItem('theme') } }));
});

/**
 * Initializes the theme based on user's saved preference or system preference.
 */
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (savedTheme === null && prefersDark)) {
        document.body.classList.add('dark-mode');
        darkModeToggle.checked = true;
    } else {
        document.body.classList.add('light-mode');
        darkModeToggle.checked = false;
    }
}

// --- Footer Year Initialization ---

/**
 * Sets the current year in the footer's copyright notice.
 */
function setFooterYear() {
    currentYearEl.textContent = new Date().getFullYear();
}

// --- Initial Setup on DOM Content Loaded ---

document.addEventListener('DOMContentLoaded', () => {
    initTheme(); // Initialize the theme (dark/light mode)
    setFooterYear(); // Set the current year in the footer
    generateEl.click(); // Generate an initial password when the page loads, so it's not empty
});