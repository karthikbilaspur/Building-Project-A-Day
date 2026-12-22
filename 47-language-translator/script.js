document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const inputText = document.getElementById('inputText');
    const targetLanguageSelect = document.getElementById('targetLanguage');
    const outputText = document.getElementById('outputText');
    const detectedLangSpan = document.getElementById('detectedLang');
    const voiceInputBtn = document.getElementById('voiceInputBtn');
    const voiceOutputBtn = document.getElementById('voiceOutputBtn');
    const swapLanguagesBtn = document.getElementById('swapLanguagesBtn');
    const loader = document.getElementById('loader');
    const copyOutputBtn = document.getElementById('copyOutputBtn');
    const clearInputBtn = document.getElementById('clearInputBtn');
    const charCountSpan = document.getElementById('charCount');
    const wordCountSpan = document.getElementById('wordCount');
    const historyListDiv = document.getElementById('historyList');
    const addToHistoryBtn = document.getElementById('addToHistoryBtn');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    const noHistoryMsg = historyListDiv.querySelector('.no-history-msg');

    // --- Configuration & State ---
    const DEBOUNCE_DELAY = 500; // ms
    let debounceTimer;
    let currentDetectedSourceLangCode = 'en'; // Stores the code of the last detected source language
    let isRecognizing = false; // For Speech Recognition
    let isSpeaking = false; // For Speech Synthesis

    // Mock language list for dropdowns. In a real app, this would come from the API.
    const MOCK_LANGUAGES = [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'hi', name: 'Hindi' },
        { code: 'ja', name: 'Japanese' },
        { code: 'zh', name: 'Chinese' },
        { code: 'ar', name: 'Arabic' },
        { code: 'ru', name: 'Russian' },
        { code: 'pt', name: 'Portuguese' },
        { code: 'it', name: 'Italian' }
    ];

    // --- API Placeholder (for a real translation API) ---
    // In a real application, you'd replace this with actual API calls to a service like:
    // Google Cloud Translation, DeepL, Microsoft Translator, AWS Translate.
    // You'd need an API key and an endpoint.
    async function callTranslationAPI(text, targetLangCode) {
        // --- MOCK API LOGIC (REPLACE WITH REAL API) ---
        console.log(`MOCK: Translating "${text}" to "${targetLangCode}"`);
        await new Promise(resolve => setTimeout(resolve, DEBOUNCE_DELAY + 200)); // Simulate API network delay

        // Mock language detection (simplified)
        let detectedCode = 'en';
        const lowerText = text.toLowerCase();
        if (lowerText.includes('hola') || lowerText.includes('cómo estás')) detectedCode = 'es';
        else if (lowerText.includes('bonjour') || lowerText.includes('comment allez-vous')) detectedCode = 'fr';
        else if (lowerText.includes('hallo') || lowerText.includes('wie geht es dir')) detectedCode = 'de';
        else if (lowerText.includes('namaste') || lowerText.includes('kya hal hai')) detectedCode = 'hi';

        currentDetectedSourceLangCode = detectedCode;
        detectedLangSpan.textContent = `Detected: ${MOCK_LANGUAGES.find(l => l.code === detectedCode)?.name || detectedCode.toUpperCase()}`;

        // Mock translation logic
        const mockTranslations = {
            "en": { "hello": "hello", "world": "world", "how are you": "how are you", "what is this": "what is this", "thank you": "thank you", "i love you": "i love you" },
            "es": { "hello": "hola", "world": "mundo", "how are you": "¿cómo estás?", "what is this": "¿qué es esto?", "thank you": "gracias", "i love you": "te amo" },
            "fr": { "hello": "bonjour", "world": "monde", "how are you": "comment allez-vous?", "what is this": "qu'est-ce que c'est?", "thank you": "merci", "i love you": "je t'aime" },
            "de": { "hello": "hallo", "world": "welt", "how are you": "wie geht es dir?", "what is this": "was ist das?", "thank you": "danke", "i love you": "ich liebe dich" },
            "hi": { "hello": "नमस्ते", "world": "दुनिया", "how are you": "आप कैसे हैं?", "what is this": "यह क्या है?", "thank you": "धन्यवाद", "i love you": "मैं तुमसे प्यार करता हूँ" },
            "ja": { "hello": "こんにちは", "world": "世界", "how are you": "お元気ですか？", "what is this": "これは何ですか？", "thank you": "ありがとうございます", "i love you": "愛してる" },
            "zh": { "hello": "你好", "world": "世界", "how are you": "你好吗？", "what is this": "这是什么？", "thank you": "谢谢", "i love you": "我爱你" }
        };

        const translatedText = mockTranslations[targetLangCode]?.[lowerText] || `(Mock translation for "${text}" to ${targetLangCode} not available.)`;

        return {
            translatedText: translatedText,
            detectedSourceLanguageCode: detectedCode // Real API would return this
        };
        // --- END MOCK API LOGIC ---

        /*
        // --- REAL API EXAMPLE (UNCOMMENT AND CONFIGURE) ---
        const API_KEY = 'YOUR_ACTUAL_TRANSLATION_API_KEY';
        const API_ENDPOINT = 'https://translation.googleapis.com/language/translate/v2'; // Example for Google

        try {
            const response = await fetch(`${API_ENDPOINT}?key=${API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    q: text,
                    target: targetLangCode,
                    format: 'text' // Or 'html'
                    // source: currentDetectedSourceLangCode // Optionally send detected source language
                })
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error.message || 'Translation API error');
            }
            const data = await response.json();
            const translation = data.data.translations[0];
            
            // A real API might give source language like this:
            // currentDetectedSourceLangCode = translation.detectedSourceLanguage || 'en';
            // detectedLangSpan.textContent = `Detected: ${MOCK_LANGUAGES.find(l => l.code === currentDetectedSourceLangCode)?.name || currentDetectedSourceLangCode.toUpperCase()}`;

            return {
                translatedText: translation.translatedText,
                detectedSourceLanguageCode: currentDetectedSourceLangCode // Use actual API detection
            };
        } catch (error) {
            console.error('Translation API error:', error);
            alert('Failed to translate: ' + error.message);
            return { translatedText: `Error: ${error.message}`, detectedSourceLanguageCode: 'en' };
        }
        */
    }

    // --- Core Translation Logic ---
    async function initiateTranslation() {
        clearTimeout(debounceTimer);
        loader.style.display = 'none'; // Hide loader initially

        const textToTranslate = inputText.value.trim();
        const targetLanguageCode = targetLanguageSelect.value;

        if (textToTranslate === '') {
            outputText.value = '';
            detectedLangSpan.textContent = 'Detected: Auto';
            addToHistoryBtn.style.display = 'none';
            return;
        }

        loader.style.display = 'inline-block'; // Show loader

        debounceTimer = setTimeout(async () => {
            try {
                const result = await callTranslationAPI(textToTranslate, targetLanguageCode);
                outputText.value = result.translatedText;
                // currentDetectedSourceLangCode is updated by callTranslationAPI
                addToHistoryBtn.style.display = 'inline-block'; // Show "Add to History" button
            } catch (error) {
                console.error("Translation failed:", error);
                outputText.value = "Error: Could not translate.";
                detectedLangSpan.textContent = "Detected: Error";
            } finally {
                loader.style.display = 'none'; // Hide loader
            }
        }, DEBOUNCE_DELAY);
    }

    // --- UI Update & Utility Functions ---

    // Populates the target language dropdown
    function populateLanguages() {
        targetLanguageSelect.innerHTML = ''; // Clear existing options
        MOCK_LANGUAGES.forEach(lang => {
            const option = document.createElement('option');
            option.value = lang.code;
            option.textContent = lang.name;
            targetLanguageSelect.appendChild(option);
        });
    }

    // Character and Word Counter
    function updateCounts() {
        const text = inputText.value;
        charCountSpan.textContent = `${text.length} characters`;
        const words = text.split(/\s+/).filter(word => word.length > 0);
        wordCountSpan.textContent = `${words.length} words`;
    }

    // --- Speech-to-Text (Input) ---
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.interimResults = false;
        recognition.lang = 'en-US'; // Default, ideally set dynamically based on detected input language
        recognition.continuous = false; // Listen once per click

        recognition.onstart = () => {
            isRecognizing = true;
            voiceInputBtn.classList.add('microphone-active');
            voiceInputBtn.innerHTML = '<i class="fas fa-microphone-alt-slash"></i> Stop';
            inputText.placeholder = "Listening...";
            inputText.value = ''; // Clear input for new speech
            updateCounts();
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            inputText.value = transcript;
            updateCounts();
            initiateTranslation();
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            alert(`Speech recognition error: ${event.error}. Please ensure microphone access is granted and try again.`);
        };

        recognition.onend = () => {
            isRecognizing = false;
            voiceInputBtn.classList.remove('microphone-active');
            voiceInputBtn.innerHTML = '<i class="fas fa-microphone"></i> Speak';
            inputText.placeholder = "Enter text to translate or speak into the microphone...";
        };

        voiceInputBtn.addEventListener('click', () => {
            if (isRecognizing) {
                recognition.stop();
            } else {
                recognition.start();
            }
        });
    } else {
        voiceInputBtn.style.display = 'none';
        console.warn('Speech Recognition API not supported in this browser.');
    }

    // --- Text-to-Speech (Output) ---
    const synth = window.speechSynthesis;
    let speechUtterance;

    // Wait for voices to be loaded
    synth.onvoiceschanged = () => {
        // This event might fire multiple times, or not at all.
        // It's good practice to ensure voices are available before trying to use them.
    };

    voiceOutputBtn.addEventListener('click', () => {
        const textToSpeak = outputText.value.trim();
        if (textToSpeak === '') return;

        if (isSpeaking) {
            synth.cancel(); // Stop current speech
            isSpeaking = false;
            voiceOutputBtn.innerHTML = '<i class="fas fa-volume-up"></i> Listen';
            return;
        }

        speechUtterance = new SpeechSynthesisUtterance(textToSpeak);
        speechUtterance.lang = targetLanguageSelect.value; // Use selected target language

        // Find a voice that matches the language
        const voices = synth.getVoices();
        const selectedVoice = voices.find(voice => voice.lang.startsWith(targetLanguageSelect.value));
        if (selectedVoice) {
            speechUtterance.voice = selectedVoice;
        }

        speechUtterance.onstart = () => {
            isSpeaking = true;
            voiceOutputBtn.innerHTML = '<i class="fas fa-volume-mute"></i> Stop';
        };
        speechUtterance.onend = () => {
            isSpeaking = false;
            voiceOutputBtn.innerHTML = '<i class="fas fa-volume-up"></i> Listen';
        };
        speechUtterance.onerror = (event) => {
            console.error('Speech synthesis error:', event.error);
            alert('Could not speak the text.');
            isSpeaking = false;
            voiceOutputBtn.innerHTML = '<i class="fas fa-volume-up"></i> Listen';
        };

        synth.speak(speechUtterance);
    });

    // --- Local Storage Management for History & Settings ---
    const HISTORY_KEY = 'translationHistory';
    const LAST_TARGET_LANG_KEY = 'lastTargetLanguage';

    function loadHistory() {
        const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
        renderHistory(history);
        return history;
    }

    function saveHistory(history) {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
        renderHistory(history);
    }

    function renderHistory(history) {
        historyListDiv.innerHTML = '';
        if (history.length === 0) {
            historyListDiv.appendChild(noHistoryMsg);
            return;
        }

        history.forEach((item, index) => {
            const historyItemDiv = document.createElement('div');
            historyItemDiv.classList.add('history-item');
            historyItemDiv.innerHTML = `
                <div class="text-group">
                    <div class="original-text">${item.originalText}</div>
                    <div class="translated-text">${item.translatedText}</div>
                </div>
                <div class="langs">${MOCK_LANGUAGES.find(l => l.code === item.sourceLangCode)?.name || item.sourceLangCode.toUpperCase()} &rarr; ${MOCK_LANGUAGES.find(l => l.code === item.targetLangCode)?.name || item.targetLangCode.toUpperCase()}</div>
                <button class="remove-history-item" data-index="${index}"><i class="fas fa-trash-alt"></i></button>
            `;
            historyItemDiv.addEventListener('click', (event) => {
                // Only trigger if not clicking the delete button itself
                if (!event.target.closest('.remove-history-item')) {
                    inputText.value = item.originalText;
                    targetLanguageSelect.value = item.targetLangCode;
                    currentDetectedSourceLangCode = item.sourceLangCode; // Assuming we trust history
                    detectedLangSpan.textContent = `Detected: ${MOCK_LANGUAGES.find(l => l.code === item.sourceLangCode)?.name || item.sourceLangCode.toUpperCase()}`;
                    updateCounts();
                    initiateTranslation();
                }
            });
            historyListDiv.appendChild(historyItemDiv);
        });

        // Attach listeners for remove buttons
        historyListDiv.querySelectorAll('.remove-history-item').forEach(button => {
            button.addEventListener('click', (event) => {
                event.stopPropagation(); // Prevent history item click
                const indexToRemove = parseInt(button.dataset.index);
                let currentHistory = loadHistory();
                currentHistory.splice(indexToRemove, 1);
                saveHistory(currentHistory);
            });
        });
    }

    // --- Event Listeners ---

    // Input text changes
    inputText.addEventListener('input', () => {
        updateCounts();
        initiateTranslation();
    });

    // Target language selection changes
    targetLanguageSelect.addEventListener('change', initiateTranslation);

    // Swap Languages button
    swapLanguagesBtn.addEventListener('click', async () => {
        const currentInput = inputText.value.trim();
        const currentOutput = outputText.value.trim();
        const currentTargetLang = targetLanguageSelect.value;

        // If no text, or no detected source lang yet, or target matches source, don't swap
        if (currentInput === '' || currentDetectedSourceLangCode === 'en' || currentTargetLang === currentDetectedSourceLangCode) {
            alert("No text to swap, or cannot swap if source and target are the same/undefined.");
            return;
        }

        // Swap the text fields
        inputText.value = currentOutput;
        outputText.value = currentInput; // Temporarily, it will be re-translated

        // Set the new target language to the previously detected source language
        targetLanguageSelect.value = currentDetectedSourceLangCode;

        // Update detected source language based on new input
        // This will be properly updated after the new translation API call
        detectedLangSpan.textContent = `Detected: ${MOCK_LANGUAGES.find(l => l.code === currentTargetLang)?.name || currentTargetLang.toUpperCase()}`;
        currentDetectedSourceLangCode = currentTargetLang; // New source is old target

        updateCounts();
        initiateTranslation(); // Re-translate with new settings
    });

    // Copy Output button
    copyOutputBtn.addEventListener('click', () => {
        if (outputText.value.trim() === '') return;
        navigator.clipboard.writeText(outputText.value)
           .then(() => alert('Translated text copied to clipboard!'))
           .catch(err => console.error('Failed to copy: ', err));
    });

    // Clear Input button
    clearInputBtn.addEventListener('click', () => {
        inputText.value = '';
        outputText.value = '';
        detectedLangSpan.textContent = 'Detected: Auto';
        addToHistoryBtn.style.display = 'none';
        updateCounts();
    });

    // Add to History button
    addToHistoryBtn.addEventListener('click', () => {
        const originalText = inputText.value.trim();
        const translatedText = outputText.value.trim();
        const sourceLangCode = currentDetectedSourceLangCode;
        const targetLangCode = targetLanguageSelect.value;

        if (originalText === '' || translatedText === '') {
            alert("Nothing to add to history.");
            return;
        }

        const newHistoryItem = {
            originalText,
            translatedText,
            sourceLangCode,
            targetLangCode,
            timestamp: new Date().toISOString()
        };

        let currentHistory = loadHistory();
        // Prevent duplicate entries if the exact same translation was just added
        const isDuplicate = currentHistory.some(item =>
            item.originalText === originalText &&
            item.translatedText === translatedText &&
            item.sourceLangCode === sourceLangCode &&
            item.targetLangCode === targetLangCode
        );

        if (!isDuplicate) {
            currentHistory.unshift(newHistoryItem); // Add to the beginning
            saveHistory(currentHistory);
        } else {
            alert("This translation is already in your history!");
        }
    });

    // Clear All History button
    clearHistoryBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to clear all translation history?")) {
            localStorage.removeItem(HISTORY_KEY);
            renderHistory([]);
        }
    });

    // --- Initialization ---
    function initializeApp() {
        populateLanguages();
        updateCounts();
        loadHistory();

        // Load last used target language from local storage
        const lastTargetLang = localStorage.getItem(LAST_TARGET_LANG_KEY);
        if (lastTargetLang && MOCK_LANGUAGES.some(l => l.code === lastTargetLang)) {
            targetLanguageSelect.value = lastTargetLang;
        } else {
            // Default to English if no preference or invalid code
            targetLanguageSelect.value = 'en';
        }

        // Save target language preference when it changes
        targetLanguageSelect.addEventListener('change', () => {
            localStorage.setItem(LAST_TARGET_LANG_KEY, targetLanguageSelect.value);
        });
    }

    initializeApp();
});