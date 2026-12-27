const chatDisplay = document.getElementById('chat-display');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');
const quickRepliesContainer = document.getElementById('quick-replies');
const clearChatButton = document.getElementById('clear-chat-button');

let lastTopic = null;
let replyTimeout = null;
let isResponding = false;

const WELCOME = "Hello! I'm MediBot. How can I help you today?";

const knowledgeBase = [
  {
    keywords: /\b(chest pain|can't breathe|cannot breathe|difficulty breathing|suicid\w*|kill myself|overdose|unconscious|severe bleeding|stroke|coughing blood)\b/i,
    response: 'This could be an emergency. Please contact your local emergency services or go to the nearest emergency room now. Do not wait for a chatbot reply.',
    topic: null
  },
  {
    keywords: /\b(hello|hi|hey)\b/i,
    response: 'Hello there! How can I assist you with your health today?',
    topic: null
  },
  {
    keywords: /how are you/i,
    response: "I'm a bot, but I'm functioning perfectly! How are you feeling?",
    topic: null
  },
  {
    keywords: /\b(fever|febrile|high temperature)\b/i,
    response: "A fever is usually a sign that your body is fighting an infection. Rest, drink fluids, and consider acetaminophen or ibuprofen as directed on the label. If it is high, lasts more than a few days, or you feel very unwell, please consult a doctor. Is there anything else you'd like to know about fever?",
    contextualResponse: {
      keywords: /\b(else|more|details|further)\b/i,
      response: 'Watch for warning signs such as a stiff neck, severe headache, rash, confusion, or difficulty breathing, and seek urgent medical care if they appear.',
      topic: 'fever_details'
    },
    topic: 'fever'
  },
  {
    keywords: /\b(headache|head pain|migraine)\b/i,
    response: 'Headaches can be caused by stress, dehydration, or eye strain. Try resting, drinking water, or an over the counter pain reliever as directed on the label. If it is severe, sudden, the worst you have had, or persistent, seek medical advice promptly. Can I tell you more about headache types?',
    contextualResponse: {
      keywords: /\b(types|kinds|classification)\b/i,
      response: 'Common types include tension headaches, migraines, and cluster headaches. Each has distinct characteristics and triggers.',
      topic: 'headache_types'
    },
    topic: 'headache'
  },
  {
    keywords: /\b(cold symptoms|common cold|sniffles|sneez\w*|cough)\b/i,
    response: 'Common cold symptoms include a runny nose, sore throat, coughing, and sneezing. Get plenty of rest, stay hydrated, and use over the counter remedies for symptom relief. It usually resolves in a week or two.',
    topic: 'cold_symptoms'
  },
  {
    keywords: /\b(stomach ache|stomach pain|abdominal pain|belly ache)\b/i,
    response: 'Stomach aches range from indigestion to more serious conditions. Try bland foods, water, and rest. If it is very painful, recurring, or accompanied by vomiting, fever, or blood, see a doctor promptly.',
    topic: 'stomach_ache'
  },
  {
    keywords: /\b(sore throat|throat pain|painful swallowing)\b/i,
    response: 'For a sore throat, gargle with salt water, drink warm liquids, and rest your voice. Lozenges can also help. If it worsens, or you have difficulty breathing or swallowing, consult a doctor promptly.',
    topic: 'sore_throat'
  },
  {
    keywords: /\b(thank you|thanks|cheers)\b/i,
    response: "You're welcome! Feel better soon.",
    topic: null
  },
  {
    keywords: /\b(bye|goodbye|farewell)\b/i,
    response: 'Goodbye! Take care and stay healthy.',
    topic: null
  }
];

function addMessage(message, sender, options = {}) {
  const { avatar = sender === 'user' ? '🙋' : '🤖', timestamp = null, save = true } = options;

  const messageElement = document.createElement('div');
  messageElement.className = `message ${sender}-message`;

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

function getBotResponse(userMessage) {
  if (lastTopic) {
    const topicEntry = knowledgeBase.find(entry => entry.topic === lastTopic);
    if (topicEntry?.contextualResponse && topicEntry.contextualResponse.keywords.test(userMessage)) {
      lastTopic = topicEntry.contextualResponse.topic;
      return topicEntry.contextualResponse.response;
    }
  }

  for (const entry of knowledgeBase) {
    if (entry.keywords.test(userMessage)) {
      lastTopic = entry.topic;
      return entry.response;
    }
  }

  lastTopic = null;
  return 'I can only provide general health information and cannot offer a diagnosis or treatment. Please consult a healthcare professional for personalised advice. You can ask me about fever, headache, cold symptoms, stomach ache, or sore throat.';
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
    addMessage(getBotResponse(userText), 'bot');
    setResponding(false);
    replyTimeout = null;
    userInput.focus();
  }, Math.random() * 1000 + 500);
}

function saveChatHistory() {
  const messages = Array.from(chatDisplay.querySelectorAll('.message:not(.typing-indicator)')).map(node => ({
    text: node.querySelector('.message-content').textContent,
    sender: node.classList.contains('user-message') ? 'user' : 'bot',
    avatar: node.querySelector('.avatar').textContent,
    timestamp: node.querySelector('.timestamp').textContent
  }));

  try {
    localStorage.setItem('medicalChatHistory', JSON.stringify(messages));
  } catch {
    // Storage full or blocked, chat still works without history
  }
}

function loadChatHistory() {
  let messages = null;
  try {
    messages = JSON.parse(localStorage.getItem('medicalChatHistory'));
  } catch {
    messages = null;
  }

  if (Array.isArray(messages) && messages.length) {
    messages.forEach(msg => addMessage(msg.text, msg.sender, {
      avatar: msg.avatar,
      timestamp: msg.timestamp,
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
  try { localStorage.removeItem('medicalChatHistory'); } catch {}
  addMessage(WELCOME, 'bot');
  userInput.focus();
}

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  handleUserInput();
});

quickRepliesContainer.addEventListener('click', (event) => {
  const button = event.target.closest('.quick-button');
  if (button && !button.disabled) handleUserInput(button.dataset.question);
});

clearChatButton.addEventListener('click', clearChat);

loadChatHistory();

// Apply saved theme before first paint to avoid a white flash
    try {
      const saved = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark-mode');
      }
} catch {}
