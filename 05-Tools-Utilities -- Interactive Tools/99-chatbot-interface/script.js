const chatDisplay = document.getElementById('chat-display');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');
const quickRepliesContainer = document.getElementById('quick-replies');
const clearChatButton = document.getElementById('clear-chat-button');
const themeButton = document.getElementById('theme-button');
const exportButton = document.getElementById('export-button');
const voiceButton = document.getElementById('voice-button');

let lastTopic = null;
let replyTimeout = null;
let isResponding = false;

const WELCOME = "Hello! I'm MediBot 🩺\nAsk me about fever, headache, cold, stomach ache, sore throat, back pain, allergies, or type 'topics' to see everything I know.";
const HISTORY_KEY = 'medicalChatHistory';
const MAX_HISTORY = 100;

const DEFAULT_CHIPS = [
    'What are cold symptoms?', 'I have a headache', 'What should I do for fever?',
    'Tell me about stomach ache', 'Topics'
];

/* Emergency and crisis entries stay first: first match wins. */
const knowledgeBase = [
    {
        keywords: /\b(suicid\w*|kill myself|end my life|self.?harm|hurt myself)\b/i,
        response: "I'm really glad you told me. Please reach out right now to a trusted person nearby, your local emergency services, or a local crisis helpline, and stay with someone if you can. You do not have to face this alone.",
        topic: null, emergency: true
    },
    {
        keywords: /\b(chest pain|can't breathe|cannot breathe|difficulty breathing|overdose|unconscious|severe bleeding|stroke|coughing blood|face drooping|slurred speech)\b/i,
        response: '🚨 This could be an emergency. Contact your local emergency services or go to the nearest emergency room now. Do not wait for a chatbot reply, and do not drive yourself if you feel very unwell.',
        topic: null, emergency: true
    },
    {
        keywords: /\b(topics|what can you do|help|menu)\b/i,
        response: 'I can share general information about: fever, headache, cold, cough, sore throat, stomach ache, back pain, allergies, acidity, diarrhoea, constipation, dizziness, toothache, ear pain, eye strain, sleep, hydration, and exercise. Tap a chip below or type a topic.',
        topic: null
    },
    { keywords: /\b(hello|hi|hey|namaste)\b/i, response: 'Hello there! How can I assist you with your health today?', topic: null },
    { keywords: /how are you/i, response: "I'm a bot, but I'm functioning perfectly! How are you feeling?", topic: null },
    {
        keywords: /\b(fever|febrile|high temperature)\b/i,
        response: "A fever is usually a sign your body is fighting an infection. Rest, drink fluids, and consider acetaminophen/paracetamol or ibuprofen only as directed on the label. Seek medical care promptly if it is very high, lasts more than a few days, or you feel very unwell. Want the warning signs?",
        contextualResponse: {
            keywords: /\b(else|more|details|further|warning|yes)\b/i,
            response: 'Warning signs include a stiff neck, severe headache, rash, confusion, or difficulty breathing. If any appear, seek urgent medical care.',
            topic: 'fever_details'
        },
        topic: 'fever', chips: ['Fever warning signs', 'Cold symptoms', 'Headache']
    },
    {
        keywords: /\b(headache|head pain|migraine)\b/i,
        response: 'Headaches can come from stress, dehydration, lack of sleep, or eye strain. Resting in a quiet room, drinking water, and an over the counter pain reliever as directed on the label may help. Get urgent care for a sudden severe headache, weakness, vision change, or the worst headache you have had. Want headache types?',
        contextualResponse: {
            keywords: /\b(types|kinds|classification|yes|more)\b/i,
            response: 'Common types include tension headaches (tight band feeling), migraines (throbbing, often with nausea or light sensitivity), and cluster headaches (severe pain around one eye). Triggers and treatment differ, so a doctor can help identify the pattern.',
            topic: 'headache_types'
        },
        topic: 'headache', chips: ['Headache types', 'Eye strain', 'Sleep tips']
    },
    {
        keywords: /\b(cold symptoms|common cold|sniffles|sneez\w*|runny nose|blocked nose)\b/i,
        response: 'Common cold symptoms include a runny or blocked nose, sore throat, coughing, and sneezing. Rest, fluids, and over the counter remedies for symptom relief usually help, and it often resolves in a week or two. See a doctor if breathing is difficult, fever is high or persistent, or symptoms worsen after improving.',
        topic: 'cold_symptoms', chips: ['Cough', 'Sore throat', 'Fever']
    },
    {
        keywords: /\bcough\w*\b/i,
        response: 'A cough often follows a cold and clears as airways heal. Fluids, honey in warm water (not for infants under 1 year), and avoiding smoke can soothe it. Seek care promptly for coughing blood, breathlessness, chest pain, or a cough lasting more than about 3 weeks.',
        topic: 'cough', chips: ['Cold symptoms', 'Sore throat']
    },
    {
        keywords: /\b(stomach ache|stomach pain|abdominal pain|belly ache)\b/i,
        response: 'Stomach aches range from indigestion to more serious conditions. Bland foods, water, and rest may help mild cases. Seek care promptly if pain is severe or localised, or comes with vomiting, fever, blood, a rigid abdomen, or inability to pass urine.',
        topic: 'stomach_ache', chips: ['Acidity', 'Diarrhoea', 'Constipation']
    },
    {
        keywords: /\b(acidity|acid reflux|heartburn|indigestion|gas|bloating)\b/i,
        response: 'Acidity and reflux often worsen with large, spicy, or late meals. Smaller meals, not lying down soon after eating, and avoiding known triggers can help. See a doctor if it is frequent, swallowing is difficult, or there is vomiting, weight loss, or black stools.',
        topic: 'acidity', chips: ['Stomach ache', 'Constipation']
    },
    {
        keywords: /\b(diarrhoea|diarrhea|loose motions?)\b/i,
        response: 'The main risk with diarrhoea is dehydration. Sip water and oral rehydration solution (ORS), and eat light foods as tolerated. Seek care promptly for blood in stool, high fever, severe pain, very little urine, dizziness, or if it lasts more than a couple of days.',
        topic: 'diarrhoea', chips: ['Hydration', 'Stomach ache']
    },
    {
        keywords: /\b(constipation|hard stools?)\b/i,
        response: 'Fibre, fluids, and regular movement usually help constipation. Avoid straining. See a doctor if it persists, or comes with blood, severe pain, vomiting, or unexplained weight loss.',
        topic: 'constipation', chips: ['Hydration', 'Exercise']
    },
    {
        keywords: /\b(sore throat|throat pain|painful swallowing)\b/i,
        response: 'For a sore throat, gargling with salt water, warm liquids, lozenges, and resting your voice can help. Consult a doctor promptly if it worsens, one side is much more swollen, or breathing or swallowing becomes difficult.',
        topic: 'sore_throat', chips: ['Cold symptoms', 'Fever']
    },
    {
        keywords: /\b(back pain|backache|neck pain)\b/i,
        response: 'Most back pain improves with staying gently active, heat or cold packs, and good posture rather than long bed rest. Seek urgent care for leg weakness, numbness around the saddle area, bladder or bowel changes, fever, or pain after a serious fall.',
        topic: 'back_pain', chips: ['Exercise', 'Sleep tips']
    },
    {
        keywords: /\b(allerg\w*|hay fever|itchy eyes)\b/i,
        response: 'Allergies can cause sneezing, itchy eyes, and a runny nose. Avoiding triggers, saline rinses, and antihistamines as directed on the label are common options. Swelling of lips or tongue, wheezing, or difficulty breathing needs emergency care now.',
        topic: 'allergies', chips: ['Cold symptoms', 'Eye strain']
    },
    {
        keywords: /\b(dizz\w*|vertigo|lightheaded)\b/i,
        response: 'Dizziness can come from dehydration, low blood pressure on standing, ear problems, or other causes. Sit or lie down until it passes and rise slowly. Seek urgent care with chest pain, weakness, slurred speech, fainting, or a severe headache.',
        topic: 'dizziness', chips: ['Hydration', 'Headache']
    },
    {
        keywords: /\b(toothache|tooth pain|dental pain)\b/i,
        response: 'Rinsing with warm salt water and an over the counter pain reliever as directed may ease toothache temporarily, but it usually needs a dentist. Seek urgent care for facial swelling, fever, or difficulty opening the mouth or swallowing.',
        topic: 'toothache', chips: ['Headache', 'Fever']
    },
    {
        keywords: /\b(ear ?ache|ear pain)\b/i,
        response: 'Ear pain can follow a cold or ear infection. Do not insert objects or drops unless advised. See a doctor for discharge, hearing loss, fever, swelling behind the ear, or pain that persists.',
        topic: 'ear_pain', chips: ['Cold symptoms', 'Fever']
    },
    {
        keywords: /\b(eye strain|tired eyes|dry eyes|screen)\b/i,
        response: 'Try the 20-20-20 rule: every 20 minutes, look at something about 20 feet away for 20 seconds. Blink often, adjust screen brightness and distance, and take breaks. Seek care for vision changes, eye pain, or redness with discharge.',
        topic: 'eye_strain', chips: ['Headache', 'Sleep tips']
    },
    {
        keywords: /\b(sleep|insomnia|can't sleep|cannot sleep)\b/i,
        response: 'A regular wake time, daylight and activity during the day, a cool dark room, and less screen and caffeine late in the day help most people. Talk to a doctor if poor sleep persists or affects daytime functioning, or if loud snoring with breathing pauses is reported.',
        topic: 'sleep', chips: ['Exercise', 'Headache']
    },
    {
        keywords: /\b(hydration|dehydrat\w*|how much water)\b/i,
        response: 'Thirst, pale yellow urine, and regular urination are practical hydration guides for most healthy adults; needs rise with heat, exercise, fever, vomiting, or diarrhoea. Seek care for very little urine, confusion, or inability to keep fluids down.',
        topic: 'hydration', chips: ['Diarrhoea', 'Fever']
    },
    {
        keywords: /\b(exercise|workout|fitness|walking)\b/i,
        response: 'For most adults, building toward regular moderate activity such as brisk walking, plus strength work on some days, supports heart, mood, and sleep. Start low and progress gradually, and check with a clinician first if you have chest pain, severe breathlessness, or a condition that limits activity.',
        topic: 'exercise', chips: ['Sleep tips', 'Back pain']
    },
    { keywords: /\b(thank you|thanks|cheers)\b/i, response: "You're welcome! Feel better soon. 💙", topic: null },
    { keywords: /\b(bye|goodbye|farewell)\b/i, response: 'Goodbye! Take care and stay healthy.', topic: null }
];

function addMessage(message, sender, options = {}) {
    const { avatar = sender === 'user' ? '🙋' : '🤖', timestamp = null, save = true, emergency = false } = options;

    const messageElement = document.createElement('div');
    messageElement.className = `message ${sender}-message${emergency ? ' emergency' : ''}`;

    const avatarSpan = document.createElement('span');
    avatarSpan.className = 'avatar';
    avatarSpan.setAttribute('aria-hidden', 'true');
    avatarSpan.textContent = avatar;

    const bubble = document.createElement('div');
    bubble.className = 'bubble';

    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = message;

    const time = document.createElement('span');
    time.className = 'timestamp';
    time.textContent = timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    bubble.append(messageContent, time);
    messageElement.append(avatarSpan, bubble);
    chatDisplay.appendChild(messageElement);
    chatDisplay.scrollTop = chatDisplay.scrollHeight;

    if (save) saveChatHistory();
    return messageElement;
}

function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'message bot-message typing-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.innerHTML = '<span class="avatar">🤖</span><div class="bubble"><div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div></div>';
    chatDisplay.appendChild(indicator);
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
    return indicator;
}

function renderChips(labels = DEFAULT_CHIPS) {
    quickRepliesContainer.innerHTML = '';
    labels.forEach(label => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quick-button';
        button.dataset.question = label;
        button.textContent = label;
        button.disabled = isResponding;
        quickRepliesContainer.appendChild(button);
    });
}

/* Returns { text, emergency, chips } so the UI can style alerts and suggest follow-ups. */
function getBotResponse(userMessage) {
    if (lastTopic) {
        const topicEntry = knowledgeBase.find(entry => entry.topic === lastTopic);
        if (topicEntry?.contextualResponse?.keywords.test(userMessage)) {
            lastTopic = topicEntry.contextualResponse.topic;
            return { text: topicEntry.contextualResponse.response, chips: topicEntry.chips };
        }
    }

    /* Emergency/crisis first, then collect every matching topic (multi-symptom). */
    const emergency = knowledgeBase.find(entry => entry.emergency && entry.keywords.test(userMessage));
    if (emergency) {
        lastTopic = null;
        return { text: emergency.response, emergency: true, chips: DEFAULT_CHIPS };
    }

    const matches = knowledgeBase.filter(entry => !entry.emergency && entry.keywords.test(userMessage));

    if (matches.length) {
        lastTopic = matches[matches.length - 1].topic;
        return {
            text: matches.map(entry => entry.response).join('\n\n'),
            chips: matches.find(entry => entry.chips)?.chips || DEFAULT_CHIPS
        };
    }

    lastTopic = null;
    return {
        text: "I can only provide general health information and cannot offer a diagnosis or treatment. Please consult a healthcare professional for personalised advice. Type 'topics' to see what I know.",
        chips: DEFAULT_CHIPS
    };
}

function setResponding(value) {
    isResponding = value;
    sendButton.disabled = value;
    quickRepliesContainer.querySelectorAll('.quick-button').forEach(btn => { btn.disabled = value; });
}

function handleUserInput(inputOverride = null) {
    const userText = (inputOverride ?? userInput.value).trim();
    if (!userText || isResponding) return;

    addMessage(userText, 'user');
    userInput.value = '';
    setResponding(true);

    const typingIndicator = showTypingIndicator();
    replyTimeout = setTimeout(() => {
        typingIndicator.remove();
        const reply = getBotResponse(userText);
        addMessage(reply.text, 'bot', { emergency: !!reply.emergency });
        renderChips(reply.chips);
        setResponding(false);
        replyTimeout = null;
        userInput.focus();
    }, Math.random() * 700 + 400);
}

function saveChatHistory() {
    const messages = Array.from(chatDisplay.querySelectorAll('.message:not(.typing-indicator)'))
        .slice(-MAX_HISTORY)
        .map(node => ({
            text: node.querySelector('.message-content').textContent,
            sender: node.classList.contains('user-message') ? 'user' : 'bot',
            avatar: node.querySelector('.avatar').textContent,
            timestamp: node.querySelector('.timestamp').textContent,
            emergency: node.classList.contains('emergency')
        }));

    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(messages));
    } catch {
        /* Storage full or blocked: chat still works without history */
    }
}

function loadChatHistory() {
    let messages = null;
    try {
        messages = JSON.parse(localStorage.getItem(HISTORY_KEY));
    } catch {
        messages = null;
    }

    if (Array.isArray(messages) && messages.length) {
        messages.forEach(msg => addMessage(msg.text, msg.sender, {
            avatar: msg.avatar,
            timestamp: msg.timestamp,
            emergency: !!msg.emergency,
            save: false
        }));
    } else {
        addMessage(WELCOME, 'bot');
    }
}

function clearChat() {
    clearTimeout(replyTimeout);
    replyTimeout = null;
    setResponding(false);
    chatDisplay.innerHTML = '';
    lastTopic = null;
    try { localStorage.removeItem(HISTORY_KEY); } catch {}
    renderChips();
    addMessage(WELCOME, 'bot');
    userInput.focus();
}

function exportChat() {
    const lines = Array.from(chatDisplay.querySelectorAll('.message:not(.typing-indicator)')).map(node => {
        const who = node.classList.contains('user-message') ? 'You' : 'MediBot';
        return `[${node.querySelector('.timestamp').textContent}] ${who}: ${node.querySelector('.message-content').textContent}`;
    });

    const blob = new Blob([lines.join('\n\n')], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'medibot-chat.txt';
    link.click();
    URL.revokeObjectURL(link.href);
}

function syncThemeButton() {
    const dark = document.documentElement.classList.contains('dark-mode');
    themeButton.textContent = dark ? '☀️' : '🌙';
}

themeButton.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark-mode');
    try { localStorage.setItem('medibot-theme', dark ? 'dark' : 'light'); } catch {}
    syncThemeButton();
});

chatForm.addEventListener('submit', event => {
    event.preventDefault();
    handleUserInput();
});

quickRepliesContainer.addEventListener('click', event => {
    const button = event.target.closest('.quick-button');
    if (button && !button.disabled) handleUserInput(button.dataset.question);
});

clearChatButton.addEventListener('click', clearChat);
exportButton.addEventListener('click', exportChat);

/* Voice input (Web Speech API, hidden where unsupported) */
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
    voiceButton.style.display = 'none';
} else {
    voiceButton.addEventListener('click', () => {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-IN';
        voiceButton.classList.add('listening');
        recognition.onresult = e => handleUserInput(e.results[0][0].transcript);
        recognition.onend = () => voiceButton.classList.remove('listening');
        recognition.start();
    });
}

syncThemeButton();
renderChips();
loadChatHistory();
userInput.focus();
