// --- Global Utility Functions (Cached for efficiency) ---
const DOM = {
    get: (id) => document.getElementById(id),
    query: (selector) => document.querySelector(selector),
    queryAll: (selector) => document.querySelectorAll(selector),
};

// --- Helper for playing sounds safely ---
const playSound = (audioElement) => {
    if (audioElement && typeof audioElement.play === 'function') {
        audioElement.currentTime = 0; // Rewind to start
        audioElement.play().catch(e => console.warn("Audio playback failed:", e));
    }
};

// --- 1. Mobile Tab Navigation (Enhanced) ---
const tabNavigation = (() => {
    const tabButtonsContainer = DOM.query('.tab-buttons');
    const tabIndicator = DOM.query('.tab-indicator');
    let tabButtons; // Will be set on DOMContentLoaded

    const updateTabIndicator = (button) => {
        if (tabIndicator && button) {
            tabIndicator.style.width = `${button.offsetWidth}px`;
            tabIndicator.style.left = `${button.offsetLeft}px`;
        }
    };

    const openTab = (targetButton, tabName) => {
        // Hide all tab content
        DOM.queryAll(".tab-content-item").forEach(item => {
            item.style.display = "none";
            item.classList.remove("active");
            item.setAttribute('aria-hidden', 'true');
            item.setAttribute('tabindex', '-1');
        });

        // Deactivate all tab buttons
        tabButtons.forEach(button => {
            button.classList.remove("active");
            button.setAttribute('aria-selected', 'false');
        });

        // Activate the selected tab content
        const targetTabContent = DOM.get(tabName);
        if (targetTabContent) {
            targetTabContent.style.display = "block";
            targetTabContent.classList.add("active");
            targetTabContent.setAttribute('aria-hidden', 'false');
            targetTabContent.setAttribute('tabindex', '0');
        }

        // Activate the clicked button
        if (targetButton) {
            targetButton.classList.add("active");
            targetButton.setAttribute('aria-selected', 'true');
            updateTabIndicator(targetButton);
            // Optionally, scroll into view if many tabs
            targetButton.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    };

    const init = () => {
        tabButtons = DOM.queryAll('.tab-button'); // Cache here
        if (tabButtons.length > 0) {
            tabButtons.forEach(button => {
                button.addEventListener('click', (event) => {
                    const tabId = event.currentTarget.getAttribute('aria-controls');
                    openTab(event.currentTarget, tabId);
                });
            });
            // Open first tab by default
            openTab(tabButtons[0], tabButtons[0].getAttribute('aria-controls'));
        }
    };

    return { init, openTab }; // Expose openTab if needed externally, otherwise just init
})();

// --- 2. Password Generator (Enhanced) ---
const passwordGenerator = (() => {
    const passwordLengthInput = DOM.get("password-length");
    const includeUppercaseCheckbox = DOM.get("include-uppercase");
    const includeLowercaseCheckbox = DOM.get("include-lowercase");
    const includeNumbersCheckbox = DOM.get("include-numbers");
    const includeSymbolsCheckbox = DOM.get("include-symbols");
    const excludeAmbiguousCheckbox = DOM.get("exclude-ambiguous");
    const passwordDisplay = DOM.get("password-display");
    const strengthBar = DOM.query('.strength-bar');
    const generateBtn = DOM.get("generate-password-btn"); // Assuming you have this button
    const copyBtn = DOM.get("copy-password-btn"); // Assuming you have this button

    const defaultChars = {
        upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        lower: "abcdefghijklmnopqrstuvwxyz",
        numbers: "0123456789",
        symbols: "!@#$%^&*()_+=-[]{}/?.<>,~"
    };

    const ambiguousCharsMap = {
        lower: /[il]/g,
        upper: /[IO]/g,
        numbers: /[01]/g,
        symbols: //g // Expanded to include similar looking number/letter chars
    };

    const getCharacterPools = (excludeAmbiguous) => {
        let pools = {};
        for (const type in defaultChars) {
            pools[type] = defaultChars[type];
            if (excludeAmbiguous && ambiguousCharsMap[type]) {
                pools[type] = pools[type].replace(ambiguousCharsMap[type], '');
            }
        }
        return pools;
    };

    const getStrengthCriteriaCount = () => {
        let count = 0;
        if (includeUppercaseCheckbox?.checked) count++;
        if (includeLowercaseCheckbox?.checked) count++;
        if (includeNumbersCheckbox?.checked) count++;
        if (includeSymbolsCheckbox?.checked) count++;
        return count;
    };

    const updatePasswordStrength = (length, criteriaCount) => {
        if (!strengthBar) return;

        let strength = 0; // 0-100 scale
        let color = 'red';

        // Base strength on length
        if (length >= 8) strength += 20;
        if (length >= 12) strength += 20;
        if (length >= 16) strength += 20;
        if (length >= 20) strength += 10;

        // Add strength based on character types used
        strength += criteriaCount * 15;

        strength = Math.min(strength, 100); // Cap at 100

        if (strength >= 80) color = 'var(--success-color)';
        else if (strength >= 40) color = 'var(--warning-color)';
        else color = 'var(--danger-color)';

        strengthBar.style.width = `${strength}%`;
        strengthBar.style.backgroundColor = color;
        strengthBar.setAttribute('aria-valuenow', strength);
        strengthBar.setAttribute('aria-valuetext', `${strength}% strong`);
    };

    const generatePassword = () => {
        if (!passwordLengthInput ||!passwordDisplay) return;

        const length = parseInt(passwordLengthInput.value);
        if (isNaN(length) || length < 4) {
            passwordDisplay.textContent = "Length must be a number >= 4!";
            updatePasswordStrength(0, 0);
            return;
        }

        const charPools = getCharacterPools(excludeAmbiguousCheckbox?.checked);
        let characterPool = "";
        let ensuredChars = []; // Characters to ensure presence for each selected type

        if (includeUppercaseCheckbox?.checked && charPools.upper.length > 0) {
            characterPool += charPools.upper;
            ensuredChars.push(charPools.upper[Math.floor(Math.random() * charPools.upper.length)]);
        }
        if (includeLowercaseCheckbox?.checked && charPools.lower.length > 0) {
            characterPool += charPools.lower;
            ensuredChars.push(charPools.lower[Math.floor(Math.random() * charPools.lower.length)]);
        }
        if (includeNumbersCheckbox?.checked && charPools.numbers.length > 0) {
            characterPool += charPools.numbers;
            ensuredChars.push(charPools.numbers[Math.floor(Math.random() * charPools.numbers.length)]);
        }
        if (includeSymbolsCheckbox?.checked && charPools.symbols.length > 0) {
            characterPool += charPools.symbols;
            ensuredChars.push(charPools.symbols[Math.floor(Math.random() * charPools.symbols.length)]);
        }

        if (characterPool.length === 0) {
            passwordDisplay.textContent = "Select at least one character type!";
            updatePasswordStrength(0, 0);
            return;
        }

        if (ensuredChars.length > length) {
            passwordDisplay.textContent = "Length too short for selected criteria!";
            updatePasswordStrength(0, 0);
            return;
        }

        let passwordArray = ensuredChars;

        // Fill remaining length from the combined character pool
        for (let i = passwordArray.length; i < length; i++) {
            passwordArray.push(characterPool[Math.floor(Math.random() * characterPool.length)]);
        }

        // Shuffle the array to randomize the position of the ensured characters
        for (let i = passwordArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
        }

        passwordDisplay.textContent = passwordArray.join('');
        updatePasswordStrength(length, getStrengthCriteriaCount());
    };

    const copyPassword = () => {
        if (!passwordDisplay ||!passwordDisplay.textContent ||
            passwordDisplay.textContent === "Your generated password" ||
            passwordDisplay.textContent.includes("Select at least one") ||
            passwordDisplay.textContent.includes("Length must be") ||
            passwordDisplay.textContent.includes("Length too short")) {
            alert("No valid password to copy!");
            return;
        }
        navigator.clipboard.writeText(passwordDisplay.textContent)
           .then(() => alert("Password copied to clipboard!"))
           .catch(err => {
                console.error('Failed to copy password: ', err);
                alert("Failed to copy password. Please copy manually.");
            });
    };

    const init = () => {
        generateBtn?.addEventListener('click', generatePassword);
        copyBtn?.addEventListener('click', copyPassword);

        // Re-generate or update strength when inputs change
        passwordLengthInput?.addEventListener('input', generatePassword);
        [includeUppercaseCheckbox, includeLowercaseCheckbox, includeNumbersCheckbox, includeSymbolsCheckbox, excludeAmbiguousCheckbox].forEach(cb => {
            cb?.addEventListener('change', generatePassword);
        });

        generatePassword(); // Initial password generation on load
    };

    return { init };
})();

// --- 3. News Feed (Enhanced) ---
const newsFeed = (() => {
    const allNewsItems = [
        { title: "Breaking News: AI Advances Continue!", content: "Researchers announce new breakthroughs in generative models, promising exciting future applications...", image: 'https://picsum.photos/id/10/100/100' },
        { title: "Local Events: Summer Festival Announced", content: "The annual summer festival will feature music, food, and family fun, starting next month...", image: 'https://picsum.photos/id/20/100/100' },
        { title: "Tech Spotlight: The Future of Quantum Computing", content: "Experts debate the timeline for widespread quantum computing, highlighting key challenges and opportunities.", image: 'https://picsum.photos/id/30/100/100' },
        { title: "Health Update: New Diet Trends Analyzed", content: "Nutritionists weigh in on the latest dietary fads, offering advice on sustainable eating habits.", image: 'https://picsum.photos/id/40/100/100' },
        { title: "Sports Round-up: Championship Season Heats Up", content: "Exciting match-ups and unexpected upsets dominate the headlines as the playoffs approach.", image: 'https://picsum.photos/id/50/100/100' },
        { title: "Science Discovery: Ancient Artifacts Uncovered", content: "Archaeologists in Egypt unearth a trove of previously unknown relics, shedding light on ancient civilizations.", image: 'https://picsum.photos/id/60/100/100' },
        { title: "Travel Guide: Exploring Hidden Gems in Southeast Asia", content: "Discover lesser-known destinations and local culinary delights in this comprehensive travel guide.", image: 'https://picsum.photos/id/70/100/100' },
        { title: "Art & Culture: Renaissance Masterpiece Restoration", content: "A detailed look into the painstaking process of restoring a centuries-old painting to its former glory.", image: 'https://picsum.photos/id/80/100/100' },
        { title: "Gaming News: Next-Gen Consoles Unveiled", content: "The highly anticipated new gaming consoles promise stunning graphics and immersive gameplay.", image: 'https://picsum.photos/id/90/100/100' },
        { title: "Food Trends: Rise of Plant-Based Cuisine", content: "Chefs are innovating with plant-based ingredients, creating delicious and sustainable dishes.", image: 'https://picsum.photos/id/100/100/100' }
    ];
    let currentPage = 1;
    const newsPerPage = 2;

    const newsContainer = DOM.get('news-container');
    const newsPagination = DOM.get('news-pagination');

    const displayNewsItems = (page) => {
        if (!newsContainer ||!newsPagination) return;

        newsContainer.innerHTML = '';
        const startIndex = (page - 1) * newsPerPage;
        const endIndex = startIndex + newsPerPage;
        const paginatedItems = allNewsItems.slice(startIndex, endIndex);

        if (paginatedItems.length === 0) {
            newsContainer.innerHTML = '<p class="text-medium">No news items to display.</p>';
            return;
        }

        paginatedItems.forEach(news => {
            const newsItemDiv = document.createElement('div');
            newsItemDiv.className = 'news-item';
            newsItemDiv.setAttribute('role', 'article');
            newsItemDiv.innerHTML = `
                <img src="${news.image}" alt="${news.title}" loading="lazy" onerror="this.onerror=null; this.src='https://via.placeholder.com/100?text=No+Image';">
                <div class="news-content">
                    <h3 class="news-title">${news.title}</h3>
                    <p class="news-description">${news.content}</p>
                </div>
            `;
            newsContainer.appendChild(newsItemDiv);
        });
        renderPaginationButtons();
    };

    const renderPaginationButtons = () => {
        if (!newsPagination) return;

        newsPagination.innerHTML = '';
        const totalPages = Math.ceil(allNewsItems.length / newsPerPage);
        if (totalPages <= 1) return; // No pagination needed for 1 or fewer pages

        const createButton = (text, pageNum, isDisabled, isCurrent) => {
            const button = document.createElement('button');
            button.textContent = text;
            button.classList.add('page-button');
            if (isCurrent) {
                button.classList.add('active');
                button.setAttribute('aria-current', 'page');
            }
            if (isDisabled) button.disabled = true;
            button.addEventListener('click', () => {
                currentPage = pageNum;
                displayNewsItems(currentPage);
            });
            return button;
        };

        // Prev button
        newsPagination.appendChild(createButton('Prev', currentPage - 1, currentPage === 1, false));

        // Page number buttons
        for (let i = 1; i <= totalPages; i++) {
            newsPagination.appendChild(createButton(i.toString(), i, false, i === currentPage));
        }

        // Next button
        newsPagination.appendChild(createButton('Next', currentPage + 1, currentPage === totalPages, false));
    };

    const init = () => {
        displayNewsItems(currentPage);
    };

    return { init };
})();

// --- 4. Background Slider (Enhanced) ---
const backgroundSlider = (() => {
    const backgroundImages = [
        'https://picsum.photos/id/1015/1200/800',
        'https://picsum.photos/id/1016/1200/800',
        'https://picsum.photos/id/1018/1200/800',
        'https://picsum.photos/id/1020/1200/800',
        'https://picsum.photos/id/1023/1200/800',
        'https://picsum.photos/id/1024/1200/800'
    ];
    let currentImageIndex = 0;
    const backgroundSliderSection = DOM.get('background-slider');
    const prevBtn = DOM.get('prev-slide-btn');
    const nextBtn = DOM.get('next-slide-btn');
    const autoplayButton = DOM.get('autoplay-btn');

    let autoplayInterval = null;
    let isAutoplaying = true;
    const AUTOPLAY_DELAY_MS = 5000;

    const changeBackground = (direction) => {
        if (!backgroundSliderSection) return;
        currentImageIndex = (currentImageIndex + direction + backgroundImages.length) % backgroundImages.length;
        backgroundSliderSection.style.backgroundImage = `url('${backgroundImages[currentImageIndex]}')`;
        backgroundSliderSection.setAttribute('aria-label', `Background image ${currentImageIndex + 1} of ${backgroundImages.length}`);
    };

    const startAutoplay = () => {
        if (autoplayInterval) clearInterval(autoplayInterval);
        autoplayInterval = setInterval(() => changeBackground(1), AUTOPLAY_DELAY_MS);
        isAutoplaying = true;
        if (autoplayButton) {
            autoplayButton.textContent = 'Pause Autoplay';
            autoplayButton.setAttribute('aria-label', 'Pause Autoplay');
            autoplayButton.setAttribute('aria-checked', 'true');
        }
    };

    const stopAutoplay = () => {
        clearInterval(autoplayInterval);
        autoplayInterval = null;
        isAutoplaying = false;
        if (autoplayButton) {
            autoplayButton.textContent = 'Start Autoplay';
            autoplayButton.setAttribute('aria-label', 'Start Autoplay');
            autoplayButton.setAttribute('aria-checked', 'false');
        }
    };

    const toggleAutoPlay = () => {
        if (isAutoplaying) {
            stopAutoplay();
        } else {
            startAutoplay();
        }
    };

    const init = () => {
        prevBtn?.addEventListener('click', () => { changeBackground(-1); stopAutoplay(); }); // Stop autoplay on manual change
        nextBtn?.addEventListener('click', () => { changeBackground(1); stopAutoplay(); }); // Stop autoplay on manual change
        autoplayButton?.addEventListener('click', toggleAutoPlay);
        changeBackground(0); // Set initial background
        startAutoplay(); // Start autoplay by default
    };

    return { init };
})();

// --- 5. Auto Text Effect (Enhanced) ---
const autoTextEffect = (() => {
    const defaultPhrases = [
        "Hello, World!",
        "Welcome to the feature showcase!",
        "This is an auto-typing effect.",
        "Hope you enjoy it!",
        "It's responsive and interactive."
    ];
    let currentPhrases = [...defaultPhrases];
    let phraseIndex = 0;
    let charIndex = 0; // Renamed charIndexAutoText for local scope clarity
    let currentTypingSpeed = 70;
    let typingTimeout = null;
    const typingSound = new Audio('https://www.soundjay.com/buttons/beep-07.wav'); // Consider preloading if UX critical
    typingSound.volume = 0.1; // Lower volume

    const autoTextDisplay = DOM.get("auto-text-display");
    const userTextInput = DOM.get('user-text-input');
    const speedValueSpan = DOM.get('speed-value');
    const typingSpeedInput = DOM.get('typing-speed');
    const resetTextBtn = DOM.get('reset-text-btn'); // Assuming you have a reset button

    const setTypingSpeed = (speed) => {
        currentTypingSpeed = parseInt(speed);
        if (speedValueSpan) speedValueSpan.textContent = speed;
        resetAutoText();
    };

    const resetAutoText = () => {
        clearTimeout(typingTimeout);
        const userInput = userTextInput?.value.trim();
        currentPhrases = userInput? [userInput] : [...defaultPhrases];
        phraseIndex = 0;
        charIndex = 0;
        if (autoTextDisplay) autoTextDisplay.textContent = "";
        typeText();
    };

    const typeText = () => {
        if (!autoTextDisplay || currentPhrases.length === 0) return;

        const currentPhrase = currentPhrases[phraseIndex];
        if (!currentPhrase) {
             console.warn("AutoTextEffect: No phrase found at current index.");
             return;
        }

        if (charIndex < currentPhrase.length) {
            autoTextDisplay.textContent += currentPhrase.charAt(charIndex);
            // playSound(typingSound); // Uncomment to enable typing sound
            charIndex++;
            typingTimeout = setTimeout(typeText, currentTypingSpeed);
        } else {
            setTimeout(() => {
                // Only erase if there's more than one phrase or if it's default phrases
                if (currentPhrases.length > 1 ||!userTextInput?.value.trim()) {
                    eraseText();
                } else {
                    // If only one phrase from user input, just stop after typing
                    clearTimeout(typingTimeout);
                }
            }, 1500); // Wait 1.5 seconds after typing
        }
    };

    const eraseText = () => {
        if (!autoTextDisplay || currentPhrases.length === 0) return;

        const currentPhrase = currentPhrases[phraseIndex];
        if (!currentPhrase) {
             console.warn("AutoTextEffect: No phrase found at current index during erase.");
             return;
        }

        if (charIndex > 0) {
            autoTextDisplay.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typingTimeout = setTimeout(eraseText, currentTypingSpeed / 2); // Faster erasing
        } else {
            phraseIndex = (phraseIndex + 1) % currentPhrases.length;
            setTimeout(() => {
                typeText();
            }, 500); // Wait 0.5 seconds after erasing
        }
    };

    const init = () => {
        if (typingSpeedInput) {
            typingSpeedInput.addEventListener('input', (event) => setTypingSpeed(event.target.value));
            speedValueSpan.textContent = typingSpeedInput.value; // Set initial value
        }
        userTextInput?.addEventListener('input', resetAutoText);
        resetTextBtn?.addEventListener('click', resetAutoText);
        typeText(); // Start typing effect
    };

    return { init };
})();

// --- 6. Countdown (Enhanced) ---
const countdownTimer = (() => {
    let countdownIntervalId = null;
    let targetCountdownDate = null;
    let currentCountdownLabel = '';
    const countdownEndedSound = new Audio('https://www.soundjay.com/misc/sounds/fail-trombone-01.mp3'); // Consider preloading
    countdownEndedSound.volume = 0.2;

    const countdownDateInput = DOM.get('countdown-target-date');
    const countdownTimeInput = DOM.get('countdown-target-time');
    const countdownLabelInput = DOM.get('countdown-label');
    const countdownMessageDiv = DOM.get('countdown-message');
    const countdownDisplayDiv = DOM.get('countdown-display');
    const setCountdownBtn = DOM.get('set-countdown-btn');
    const stopCountdownBtn = DOM.get('stop-countdown-btn');
    const requestNotificationBtn = DOM.get('request-notification-btn');

    const setCountdown = () => {
        clearInterval(countdownIntervalId); // Clear any existing interval
        if (!countdownMessageDiv ||!countdownDisplayDiv) return;

        const dateValue = countdownDateInput?.value;
        const timeValue = countdownTimeInput?.value;
        currentCountdownLabel = countdownLabelInput?.value.trim() || 'Countdown';

        if (!dateValue ||!timeValue) {
            countdownMessageDiv.textContent = "Please select both a date and a time.";
            countdownMessageDiv.style.color = 'var(--warning-color)';
            countdownDisplayDiv.textContent = '--d --h --m --s';
            return;
        }

        // Use Date.parse for more robust parsing, then new Date()
        const combinedDateTimeString = `${dateValue}T${timeValue}:00`; // YYYY-MM-DDTHH:MM:SS format
        targetCountdownDate = new Date(combinedDateTimeString).getTime();

        if (isNaN(targetCountdownDate)) {
            countdownMessageDiv.textContent = "Invalid date or time format. Please check your input.";
            countdownMessageDiv.style.color = 'var(--danger-color)';
            countdownDisplayDiv.textContent = '--d --h --m --s';
            return;
        }

        // Check if the target date is in the past
        if (targetCountdownDate < new Date().getTime()) {
            countdownMessageDiv.textContent = "The selected date and time is in the past.";
            countdownMessageDiv.style.color = 'var(--danger-color)';
            countdownDisplayDiv.textContent = 'EXPIRED';
            playSound(countdownEndedSound);
            return;
        }

        countdownMessageDiv.textContent = `${currentCountdownLabel} started!`;
        countdownMessageDiv.style.color = 'var(--success-color)';
        updateCountdownDisplay(); // Initial call to prevent delay

        countdownIntervalId = setInterval(updateCountdownDisplay, 1000);
    };

    const updateCountdownDisplay = () => {
        if (!countdownDisplayDiv ||!countdownMessageDiv) return;

        const now = new Date().getTime();
        const distance = targetCountdownDate - now;

        if (distance < 0) {
            clearInterval(countdownIntervalId);
            countdownDisplayDiv.textContent = "EXPIRED";
            countdownMessageDiv.textContent = `${currentCountdownLabel} has ended!`;
            countdownMessageDiv.style.color = 'var(--danger-color)';
            playSound(countdownEndedSound);
            showNotification(`${currentCountdownLabel} Ended!`, "Your countdown has reached zero.");
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        countdownDisplayDiv.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s `;
    };

    const stopCountdown = () => {
        clearInterval(countdownIntervalId);
        if (countdownMessageDiv) countdownMessageDiv.textContent = `${currentCountdownLabel} stopped.`;
        if (countdownMessageDiv) countdownMessageDiv.style.color = 'var(--text-medium)';
    };

    // Request Notification Permission
    const requestNotificationPermission = () => {
        if ("Notification" in window) {
            Notification.requestPermission().then(permission => {
                if (permission === "granted") {
                    alert("Notification permission granted!");
                } else if (permission === "denied") {
                    alert("Notification permission denied. You won't receive desktop alerts.");
                } else {
                    alert("Notification permission request dismissed.");
                }
            }).catch(error => {
                console.error("Error requesting notification permission:", error);
                alert("An error occurred while requesting notification permission.");
            });
        } else {
            alert("This browser does not support desktop notifications.");
        }
    };

    // Show Desktop Notification
    const showNotification = (title, body) => {
        if (Notification.permission === "granted") {
            new Notification(title, { body: body, icon: 'https://picsum.photos/id/237/200/200' }); // Added icon
        }
    };

    const init = () => {
        // Set default date/time for 3 days from now
        const today = new Date();
        today.setDate(today.getDate() + 3);
        const defaultDate = today.toISOString().slice(0, 10); // YYYY-MM-DD
        const defaultTime = "12:00"; // Midday
        if (countdownDateInput) countdownDateInput.value = defaultDate;
        if (countdownTimeInput) countdownTimeInput.value = defaultTime;
        
        setCountdownBtn?.addEventListener('click', setCountdown);
        stopCountdownBtn?.addEventListener('click', stopCountdown);
        requestNotificationBtn?.addEventListener('click', requestNotificationPermission);
    };

    return { init };
})();

// --- 7. Drag and Drop (Enhanced) ---
const dragAndDrop = (() => {
    let draggedElement = null; // Store the currently dragged element
    const draggableItemsOrigin = DOM.get('draggable-items-origin');
    const resetBtn = DOM.get('reset-drag-drop-btn');
    let dropzones = []; // Cache dropzones

    const allowDrop = (event) => {
        event.preventDefault();
        const dropzone = event.target.closest('.dropzone');
        if (dropzone) {
            dropzone.classList.add('hovered');
        }
    };

    const leaveDrop = (event) => {
        const dropzone = event.target.closest('.dropzone');
        if (dropzone) {
            dropzone.classList.remove('hovered');
        }
    };

    const dragStart = (event) => {
        draggedElement = event.target;
        if (draggedElement && draggedElement.classList.contains('draggable')) { // Ensure it's a draggable item
            event.dataTransfer.setData("text/plain", draggedElement.id);
            draggedElement.classList.add('is-dragging');
            draggedElement.setAttribute('aria-grabbed', 'true');
            event.dataTransfer.effectAllowed = "move";
        } else {
            event.preventDefault(); // Cancel drag if not a draggable element
        }
    };

    const dropElement = (event) => {
        event.preventDefault();
        const targetDropzone = event.target.closest('.dropzone');
        
        // Remove hovered state from all dropzones
        dropzones.forEach(dz => dz.classList.remove('hovered'));

        if (targetDropzone && draggedElement) {
            const data = event.dataTransfer.getData("text/plain");
            const currentDraggable = DOM.get(data); // Should be same as draggedElement

            if (currentDraggable) {
                // Visually move the element
                currentDraggable.parentNode?.removeChild(currentDraggable);
                targetDropzone.appendChild(currentDraggable);
                
                // Reset styles and accessibility attributes
                currentDraggable.classList.remove('is-dragging');
                currentDraggable.style.position = '';
                currentDraggable.style.left = '';
                currentDraggable.style.top = '';
                // Make it non-draggable ONLY if it's intended to be permanently placed
                // If elements can be dragged between dropzones, remove this line:
                // currentDraggable.draggable = false;
                // currentDraggable.style.cursor = 'default';

                currentDraggable.setAttribute('aria-grabbed', 'false');
                currentDraggable.setAttribute('aria-dropped', 'true');
                draggedElement = null; // Clear dragged element after successful drop
            }
        } else {
            // If dropped outside a valid dropzone, return to origin
            returnToOrigin();
        }
    };

    const returnToOrigin = () => {
        if (draggedElement && draggableItemsOrigin) {
            draggedElement.classList.remove('is-dragging');
            draggedElement.setAttribute('aria-grabbed', 'false');
            draggedElement.setAttribute('aria-dropped', 'false');
            
            // Restore to its original container and make it draggable again
            if (draggedElement.parentNode!== draggableItemsOrigin) {
                 draggableItemsOrigin.appendChild(draggedElement);
            }
            draggedElement.draggable = true;
            draggedElement.style.cursor = 'grab';
            draggedElement = null; // Clear
        }
    };

    const resetDragAndDrop = () => {
        if (!draggableItemsOrigin) return;

        // Clear existing elements from dropzones and move them back to origin
        DOM.queryAll('.draggable').forEach(draggable => {
            if (draggable) {
                // Reset styles and attributes
                draggable.classList.remove('is-dragging');
                draggable.style.position = '';
                draggable.style.left = '';
                draggable.style.top = '';
                draggable.draggable = true;
                draggable.style.cursor = 'grab';
                draggable.setAttribute('aria-grabbed', 'false');
                draggable.setAttribute('aria-dropped', 'false');
                draggable.textContent = draggable.id.replace('draggable', 'Item '); // Reset content if changed

                // Move back to origin if not already there
                if (draggable.parentNode!== draggableItemsOrigin) {
                    draggableItemsOrigin.appendChild(draggable);
                }
            }
        });

        // Clear any hovered state on dropzones
        dropzones.forEach(dz => dz.classList.remove('hovered'));
        draggedElement = null; // Clear any leftover dragged reference
    };

    const init = () => {
        // Cache all dropzones and draggables once
        dropzones = Array.from(DOM.queryAll('.dropzone')); // Convert NodeList to Array
        DOM.queryAll('.draggable').forEach(draggable => {
            draggable.addEventListener('dragstart', dragStart);
        });
        
        dropzones.forEach(dropzone => {
            dropzone.addEventListener('dragover', allowDrop);
            dropzone.addEventListener('dragleave', leaveDrop);
            dropzone.addEventListener('drop', dropElement);
        });

        // Global dragend listener to handle elements dropped outside any valid dropzone
        document.addEventListener('dragend', (event) => {
            // Check if draggedElement still exists, meaning it wasn't successfully dropped
            if (draggedElement) {
                returnToOrigin();
            }
        });
        
        resetBtn?.addEventListener('click', resetDragAndDrop);
    };

    return { init };
})();

// --- 8. Expanding Cards (Enhanced) ---
const expandingCards = (() => {
    let cards = []; // Cache all cards

    const expandCard = (clickedCard) => {
        if (!clickedCard ||!cards.length) return;

        // Check if the clicked card is already active
        const isActive = clickedCard.classList.contains('active');

        // Collapse all cards first
        cards.forEach(card => {
            card.classList.remove('active');
            card.setAttribute('aria-expanded', 'false');
            const closeBtn = card.querySelector('.close-card-btn');
            if (closeBtn) {
                closeBtn.style.opacity = '0';
                closeBtn.style.pointerEvents = 'none'; // Make it unclickable when hidden
                closeBtn.setAttribute('tabindex', '-1'); // Remove from tab order
            }
        });

        // If the clicked card was not active, expand it
        if (!isActive) {
            clickedCard.classList.add('active');
            clickedCard.setAttribute('aria-expanded', 'true');
            const closeBtn = clickedCard.querySelector('.close-card-btn');
            if (closeBtn) {
                closeBtn.style.opacity = '1';
                closeBtn.style.pointerEvents = 'auto'; // Make it clickable
                closeBtn.setAttribute('tabindex', '0'); // Add to tab order
            }
        }
    };

    const init = () => {
        cards = DOM.queryAll('.card'); // Cache cards
        cards.forEach(card => {
            card.addEventListener('click', () => expandCard(card));
            // Also handle click on close button
            card.querySelector('.close-card-btn')?.addEventListener('click', (event) => {
                event.stopPropagation(); // Prevent card from re-expanding immediately
                expandCard(card); // Will collapse this specific card
            });
        });
    };

    return { init };
})();

// --- 9. Form (Enhanced) ---
const demoFormHandler = (() => {
    const demoForm = DOM.get('demo-form');
    const formMessageDiv = DOM.get('form-message');
    const formValidationSummaryDiv = DOM.get('form-validation-summary');
    const clearFormBtn = DOM.get('clear-form-btn');
    let formFields = []; // Cache form fields

    const validateField = (field) => {
        if (!field) return true;

        const errorSpan = DOM.get(`${field.id}-error`);
        let isValid = true;
        let errorMessage = '';

        if (field.hasAttribute('required') && field.value.trim() === '') {
            isValid = false;
            errorMessage = 'This field is required.';
        } else {
            switch (field.id) {
                case 'name':
                    if (field.value.length > 0 && field.value.trim().length < 2) {
                        isValid = false;
                        errorMessage = 'Name must be at least 2 characters.';
                    }
                    break;
                case 'email':
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (field.value.length > 0 &&!emailRegex.test(field.value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid email address.';
                    }
                    break;
                case 'message':
                    if (field.value.length > 0 && field.value.trim().length < 10) {
                        isValid = false;
                        errorMessage = 'Message must be at least 10 characters.';
                    }
                    break;
                case 'terms':
                    if (field instanceof HTMLInputElement &&!field.checked) {
                        isValid = false;
                        errorMessage = 'You must agree to the terms.';
                    }
                    break;
            }
        }

        if (errorSpan) {
            errorSpan.textContent = errorMessage;
            errorSpan.style.display = isValid? 'none' : 'block';
            errorSpan.setAttribute('role', 'alert');
        }
        field.setAttribute('aria-invalid',!isValid);
        field.setAttribute('aria-describedby', isValid? '' : `${field.id}-error`);
        return isValid;
    };

    const validateForm = (event) => {
        event.preventDefault();
        
        if (!formMessageDiv ||!formValidationSummaryDiv) return;

        let formErrors = [];
        let allFieldsValid = true;

        formFields.forEach(field => {
            const isValid = validateField(field);
            if (!isValid) {
                allFieldsValid = false;
                const errorSpan = DOM.get(`${field.id}-error`);
                if (errorSpan && errorSpan.textContent) {
                    formErrors.push(errorSpan.textContent);
                }
            }
        });

        if (allFieldsValid) {
            formMessageDiv.style.color = 'var(--success-color)';
            formMessageDiv.textContent = 'Form submitted successfully! (Data would be sent to server)';
            formMessageDiv.setAttribute('role', 'status');
            formValidationSummaryDiv.textContent = '';
            formValidationSummaryDiv.style.display = 'none';
            setTimeout(clearForm, 2000); // Clear after a delay
        } else {
            formMessageDiv.style.color = 'var(--danger-color)';
            formMessageDiv.textContent = 'Please correct the errors in the form.';
            formMessageDiv.setAttribute('role', 'alert');
            formValidationSummaryDiv.innerHTML = `<strong>Please fix the following:</strong><br>${formErrors.map(err => `&bull; ${err}`).join('<br>')}`;
            formValidationSummaryDiv.style.display = 'block';
            formValidationSummaryDiv.setAttribute('role', 'alert');

            // Focus on the first invalid field for better UX
            const firstInvalidField = formFields.find(field =>!validateField(field));
            if (firstInvalidField) {
                firstInvalidField.focus();
            }
        }
    };

    const clearForm = () => {
        if (demoForm) demoForm.reset();
        if (formMessageDiv) {
            formMessageDiv.textContent = '';
            formMessageDiv.removeAttribute('role');
        }
        if (formValidationSummaryDiv) {
            formValidationSummaryDiv.textContent = '';
            formValidationSummaryDiv.style.display = 'none';
            formValidationSummaryDiv.removeAttribute('role');
        }
        formFields.forEach(field => {
            field.setAttribute('aria-invalid', 'false');
            field.setAttribute('aria-describedby', '');
            const errorSpan = DOM.get(`${field.id}-error`);
            if (errorSpan) errorSpan.textContent = '';
        });
    };

    const init = () => {
        formFields = Array.from(DOM.queryAll('#demo-form input, #demo-form textarea')); // Cache fields
        
        demoForm?.addEventListener('submit', validateForm);
        
        formFields.forEach(field => {
            // Validate on blur for better real-time feedback without being too aggressive
            field.addEventListener('blur', () => validateField(field));
            // For checkboxes, change is more appropriate
            if (field.type === 'checkbox') {
                field.addEventListener('change', () => validateField(field));
            } else {
                field.addEventListener('input', () => validateField(field));
            }
        });
        clearFormBtn?.addEventListener('click', clearForm);
    };

    return { init };
})();

// --- 10. Pomodoro Timer (Enhanced) ---
const pomodoroTimer = (() => {
    let pomodoroInterval = null;
    let isRunning = false;
    let currentMode = 'work'; // 'work', 'short-break', 'long-break'
    let workCyclesCompleted = 0;
    const totalWorkCycles = 4; // Number of work cycles before a long break

    const timerDisplay = DOM.get('timer-display');
    const progressBar = DOM.get('pomodoro-progress-bar');
    const pomodoroStatus = DOM.get('pomodoro-status');

    const workDurationInput = DOM.get('work-duration');
    const shortBreakDurationInput = DOM.get('short-break-duration');
    const longBreakDurationInput = DOM.get('long-break-duration');

    const startBtn = DOM.get('start-pomodoro-btn');
    const stopBtn = DOM.get('stop-pomodoro-btn');
    const resetBtn = DOM.get('reset-pomodoro-btn');
    const skipBtn = DOM.get('skip-pomodoro-btn');

    let remainingTime = 0; // in seconds
    let totalTimeForCurrentMode = 0; // in seconds

    const startSound = new Audio('https://www.soundjay.com/misc/sounds/bell-ringing-01.mp3'); // Consider preloading
    const endSound = new Audio('https://www.soundjay.com/misc/sounds/cheering-01.mp3'); // Consider preloading
    startSound.volume = 0.2;
    endSound.volume = 0.3;

    const getDurationInSeconds = (mode) => {
        const workDur = parseInt(workDurationInput?.value || '0');
        const shortBreakDur = parseInt(shortBreakDurationInput?.value || '0');
        const longBreakDur = parseInt(longBreakDurationInput?.value || '0');

        switch (mode) {
            case 'work': return (workDur > 0? workDur : 25) * 60;
            case 'short-break': return (shortBreakDur > 0? shortBreakDur : 5) * 60;
            case 'long-break': return (longBreakDur > 0? longBreakDur : 15) * 60;
            default: return 0;
        }
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const updatePomodoroDisplay = () => {
        if (!timerDisplay ||!progressBar) return;

        timerDisplay.textContent = formatTime(remainingTime);
        const progress = (totalTimeForCurrentMode > 0)? ((totalTimeForCurrentMode - remainingTime) / totalTimeForCurrentMode) * 100 : 0;
        progressBar.style.transform = `translateX(-${100 - progress}%)`;
        
        if (currentMode === 'work') {
            progressBar.style.backgroundColor = 'var(--success-color)';
        } else {
            progressBar.style.backgroundColor = 'var(--warning-color)';
        }
        progressBar.parentNode?.setAttribute('aria-valuenow', Math.round(progress));
        timerDisplay.setAttribute('aria-label', `Remaining time: ${formatTime(remainingTime)}`);
    };

    const startPomodoro = () => {
        if (isRunning) return;
        isRunning = true;
        playSound(startSound);

        if (remainingTime <= 0 || totalTimeForCurrentMode <= 0) { // If timer is at 0 or uninitialized
            totalTimeForCurrentMode = getDurationInSeconds(currentMode);
            remainingTime = totalTimeForCurrentMode;
        }
        
        updatePomodoroStatus();
        updatePomodoroDisplay();

        pomodoroInterval = setInterval(() => {
            if (remainingTime <= 0) {
                clearInterval(pomodoroInterval);
                isRunning = false;
                if (timerDisplay) timerDisplay.textContent = "00:00";
                if (progressBar) progressBar.style.transform = `translateX(0%)`; // Fill bar when done
                playSound(endSound);
                showNotification("Pomodoro Timer", `${currentMode === 'work'? 'Work' : 'Break'} time is over!`);
                
                // Logic to switch modes
                if (currentMode === 'work') {
                    workCyclesCompleted++;
                    if (workCyclesCompleted % totalWorkCycles === 0) {
                        currentMode = 'long-break';
                    } else {
                        currentMode = 'short-break';
                    }
                } else { // break mode (short or long)
                    currentMode = 'work';
                }
                
                // Reset for the next phase and auto-start it if desired
                totalTimeForCurrentMode = getDurationInSeconds(currentMode);
                remainingTime = totalTimeForCurrentMode;
                updatePomodoroDisplay(); // Show next phase time
                updatePomodoroStatus(); // Update status message
                startPomodoro(); // Auto-start next phase
            } else {
                remainingTime--;
                updatePomodoroDisplay();
            }
        }, 1000);
    };

    const stopPomodoro = () => {
        clearInterval(pomodoroInterval);
        isRunning = false;
        if (pomodoroStatus) pomodoroStatus.textContent = `Paused ${currentMode === 'work'? 'Work' : 'Break'} cycle.`;
    };

    const resetPomodoro = () => {
        stopPomodoro();
        currentMode = 'work';
        workCyclesCompleted = 0;
        totalTimeForCurrentMode = getDurationInSeconds('work');
        remainingTime = totalTimeForCurrentMode;
        updatePomodoroDisplay();
        updatePomodoroStatus();
    };

    const skipPomodoro = () => {
        stopPomodoro();
        playSound(endSound); // Play end sound as if phase finished
        showNotification("Pomodoro Timer", `Skipping ${currentMode === 'work'? 'Work' : 'Break'}.`);

        if (currentMode === 'work') {
            workCyclesCompleted++;
            if (workCyclesCompleted % totalWorkCycles === 0) {
                currentMode = 'long-break';
            } else {
                currentMode = 'short-break';
            }
        } else { // If currently in break mode
            currentMode = 'work';
        }
        totalTimeForCurrentMode = getDurationInSeconds(currentMode);
        remainingTime = totalTimeForCurrentMode;
        updatePomodoroDisplay();
        updatePomodoroStatus();
        startPomodoro(); // Auto-start the next phase
    };

    const updatePomodoroStatus = () => {
        if (!pomodoroStatus) return;
        let statusText = '';
        if (currentMode === 'work') {
            statusText = `Focus! Work Cycle ${workCyclesCompleted + 1}/${totalWorkCycles}`;
        } else if (currentMode === 'short-break') {
            statusText = `Short Break! (Work Cycles Completed: ${workCyclesCompleted})`;
        } else if (currentMode === 'long-break') {
            statusText = `Long Break! (Work Cycles Completed: ${workCyclesCompleted})`;
        }
        pomodoroStatus.textContent = statusText;
        pomodoroStatus.setAttribute('aria-live', 'polite'); // Announce status changes
    };

    const init = () => {
        startBtn?.addEventListener('click', startPomodoro);
        stopBtn?.addEventListener('click', stopPomodoro);
        resetBtn?.addEventListener('click', resetPomodoro);
        skipBtn?.addEventListener('click', skipPomodoro);

        // Re-initialize pomodoro settings if duration inputs change
        [workDurationInput, shortBreakDurationInput, longBreakDurationInput].forEach(input => {
            input?.addEventListener('change', resetPomodoro);
        });
        
        resetPomodoro(); // Initialize Pomodoro with work duration and status on load
    };

    return { init };
})();

// --- Initial setup on page load ---
document.addEventListener('DOMContentLoaded', () => {
    // Set current year in footer
    const currentYearSpan = DOM.get('current-year');
    if (currentYearSpan) currentYearSpan.textContent = new Date().getFullYear().toString();

    // Initialize all modules
    tabNavigation.init();
    passwordGenerator.init();
    newsFeed.init();
    backgroundSlider.init();
    autoTextEffect.init();
    countdownTimer.init();
    dragAndDrop.init();
    expandingCards.init();
    demoFormHandler.init();
    pomodoroTimer.init(); // This now calls resetPomodoro() which handles initial display
});