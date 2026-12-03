const kineticLoader = document.querySelector('.kinetic');
const progressText = kineticLoader.querySelector('.progress-text');
const progressBar = document.querySelector('.progress-bar');
const loaderStatus = document.getElementById('loader-status');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const colorPicker = document.getElementById('color-picker');
const speedSlider = document.getElementById('speed-slider');
const speedValueSpan = document.getElementById('speed-value');
const loaderTypeSelect = document.getElementById('loader-type-select');
const animationStyleSelect = document.getElementById('animation-style-select');
const kineticOnlyControls = document.querySelectorAll('.kinetic-only');
const kineticLoaderDisplay = document.querySelector('.kinetic-loader-display');
const circularLoaderDisplay = document.querySelector('.circular-loader-display');
const circularChart = document.querySelector('.circular-chart .circle');
const circularProgressText = document.querySelector('.circular-progress-text');
const activityLog = document.getElementById('activity-log');
const clearLogBtn = document.getElementById('clear-log-btn');

let loadingProgress = 0;
let loadingInterval = null;
const SIMULATION_DURATION = 5000; // Total time for the simulated load in ms
const UPDATE_INTERVAL = 50;     // How often to update the progress in ms

// --- Utility Functions ---
function logActivity(message, type = 'info') {
    const logEntry = document.createElement('p');
    logEntry.classList.add('log-entry', type);
    logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    activityLog.prepend(logEntry); // Add to top
    // Limit log entries
    if (activityLog.children.length > 10) {
        activityLog.lastChild.remove();
    }
}

// --- Local Storage Management ---
function saveSettings() {
    localStorage.setItem('loaderColor', colorPicker.value);
    localStorage.setItem('animationSpeed', speedSlider.value);
    localStorage.setItem('loaderType', loaderTypeSelect.value);
    localStorage.setItem('kineticStyle', animationStyleSelect.value);
    logActivity('Settings saved to local storage.', 'success');
}

function loadSettings() {
    const savedColor = localStorage.getItem('loaderColor');
    const savedSpeed = localStorage.getItem('animationSpeed');
    const savedType = localStorage.getItem('loaderType');
    const savedStyle = localStorage.getItem('kineticStyle');

    if (savedColor) colorPicker.value = savedColor;
    if (savedSpeed) speedSlider.value = savedSpeed;
    if (savedType) loaderTypeSelect.value = savedType;
    if (savedStyle) animationStyleSelect.value = savedStyle;

    updateLoaderVisuals();
    logActivity('Settings loaded from local storage.', 'success');
}

// --- UI Updates ---
function updateLoaderVisuals() {
    // Update color
    document.documentElement.style.setProperty('--loader-color', colorPicker.value);
    document.documentElement.style.setProperty('--progress-bar-fill', colorPicker.value);
    document.documentElement.style.setProperty('--button-bg-color', colorPicker.value);
    document.documentElement.style.setProperty('--button-hover-bg', colorPicker.value + 'aa'); // semi-transparent for hover

    // Update speed
    const speed = speedSlider.value;
    document.documentElement.style.setProperty('--animation-duration', `${speed}s`);
    speedValueSpan.textContent = `${parseFloat(speed).toFixed(1)}x`;

    // Update loader type display
    const selectedType = loaderTypeSelect.value;
    if (selectedType === 'kinetic') {
        kineticLoaderDisplay.classList.remove('loader-hidden');
        kineticLoaderDisplay.classList.add('loader-visible');
        circularLoaderDisplay.classList.remove('loader-visible');
        circularLoaderDisplay.classList.add('loader-hidden');
        kineticOnlyControls.forEach(control => control.style.display = 'flex'); // Show kinetic controls
    } else {
        kineticLoaderDisplay.classList.remove('loader-visible');
        kineticLoaderDisplay.classList.add('loader-hidden');
        circularLoaderDisplay.classList.remove('loader-hidden');
        circularLoaderDisplay.classList.add('loader-visible');
        kineticOnlyControls.forEach(control => control.style.display = 'none'); // Hide kinetic controls
    }

    // Update kinetic animation style
    kineticLoader.classList.remove('pulse', 'flip'); // Remove existing styles
    if (selectedType === 'kinetic' && animationStyleSelect.value !== 'default') {
        kineticLoader.classList.add(animationStyleSelect.value);
    }
}

function updateProgressDisplay(value) {
    // Update kinetic loader
    if (loaderTypeSelect.value === 'kinetic') {
        kineticLoader.setAttribute('aria-valuenow', value);
        progressText.textContent = `${value}%`;
    }
    // Update circular loader
    else if (loaderTypeSelect.value === 'circular') {
        circularChart.setAttribute('stroke-dasharray', `${value}, 100`);
        circularProgressText.textContent = `${value}%`;
    }

    // Update linear progress bar
    progressBar.style.width = `${value}%`;

    // Announce significant progress updates for screen readers
    if (value % 25 === 0 && value !== 0 && value !== 100) {
        loaderStatus.textContent = `Progress: ${value}%`;
        logActivity(`Progress: ${value}%`, 'progress');
    }
}

// --- Error Handling ---
function handleError(event) {
    // Check if the error is from the window object and not a handled error from within our code
    if (event.target === window && event.error && event.error.message) {
        logActivity(`An unhandled script error occurred: ${event.error.message}`, 'error');
        loaderStatus.textContent = 'An error occurred. Check log for details.';
        loaderStatus.classList.add('error');
        clearInterval(loadingInterval);
        loadingInterval = null;
        kineticLoader.classList.remove('active');
        circularLoaderDisplay.classList.remove('active');
        progressBar.style.width = '0%';
        startBtn.disabled = false;
        resetBtn.disabled = false;
        loaderStatus.setAttribute('aria-live', 'assertive');
        event.preventDefault(); // Prevent default browser error handling
    }
}

window.addEventListener('error', handleError);

// --- Loading Simulation ---
function startLoadingSimulation() {
    if (loadingInterval) {
        logActivity('Loading already in progress.', 'warning');
        return; // Prevent multiple intervals
    }

    loadingProgress = 0;
    updateProgressDisplay(loadingProgress);
    loaderStatus.textContent = 'Loading...';
    loaderStatus.classList.remove('loaded', 'error');
    kineticLoader.classList.add('active'); // Start kinetic animation
    circularLoaderDisplay.classList.add('active'); // Start circular animation (if visible)
    startBtn.disabled = true;
    resetBtn.disabled = false;
    logActivity('Loading started.', 'info');

    const increment = (100 / SIMULATION_DURATION) * UPDATE_INTERVAL;

    loadingInterval = setInterval(() => {
        loadingProgress += increment;

        if (loadingProgress >= 100) {
            loadingProgress = 100;
            clearInterval(loadingInterval);
            loadingInterval = null;
            loaderStatus.textContent = 'Loaded!';
            loaderStatus.classList.add('loaded');
            kineticLoader.classList.remove('active'); // Stop kinetic animation
            circularLoaderDisplay.classList.remove('active'); // Stop circular animation
            startBtn.disabled = false;
            loaderStatus.setAttribute('aria-live', 'polite');
            logActivity('Loading finished.', 'success');
        }
        updateProgressDisplay(Math.round(loadingProgress));
    }, UPDATE_INTERVAL);
}

// --- Reset Function ---
function resetLoader() {
    clearInterval(loadingInterval);
    loadingInterval = null;
    loadingProgress = 0;
    updateProgressDisplay(0);
    loaderStatus.textContent = 'Ready to load.';
    loaderStatus.classList.remove('loaded', 'error');
    kineticLoader.classList.remove('active'); // Ensure animation is stopped
    circularLoaderDisplay.classList.remove('active'); // Ensure animation is stopped
    startBtn.disabled = false;
    resetBtn.disabled = true;
    loaderStatus.setAttribute('aria-live', 'polite');
    logActivity('Loader reset.', 'info');
}

// --- Event Listeners for Controls ---
startBtn.addEventListener('click', startLoadingSimulation);
resetBtn.addEventListener('click', resetLoader);

colorPicker.addEventListener('input', () => {
    updateLoaderVisuals();
    saveSettings();
});

speedSlider.addEventListener('input', () => {
    updateLoaderVisuals();
    saveSettings();
});

loaderTypeSelect.addEventListener('change', () => {
    updateLoaderVisuals();
    saveSettings();
});

animationStyleSelect.addEventListener('change', () => {
    updateLoaderVisuals();
    saveSettings();
});

clearLogBtn.addEventListener('click', () => {
    activityLog.innerHTML = '';
    logActivity('Activity log cleared.', 'info');
});

// --- Initial State on Load ---
document.addEventListener('DOMContentLoaded', () => {
    loadSettings(); // Load saved settings first
    resetLoader();  // Then reset the loader to its initial state based on loaded settings
});