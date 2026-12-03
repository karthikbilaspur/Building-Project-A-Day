document.addEventListener('DOMContentLoaded', () => {

    // --- Preloader ---
    const preloader = document.getElementById('preloader');
    if (preloader) {
        window.addEventListener('load', () => {
            preloader.classList.add('hidden');
            // Remove preloader after transition
            preloader.addEventListener('transitionend', () => {
                preloader.remove();
            });
        });
    }

    // --- Background Slider ---
    const images = [
        'https://picsum.photos/1920/1080?random=1', // Placeholder images
        'https://picsum.photos/1920/1080?random=2',
        'https://picsum.photos/1920/1080?random=3'
    ];
    let currentImageIndex = 0;
    const sliderContainer = document.querySelector('.background-slider');

    // Preload images and create elements
    function preloadAndCreateImages() {
        images.forEach((src, index) => {
            const img = new Image();
            img.src = src;
            img.alt = `Background image ${index + 1}`;
            img.classList.add('fade-in'); // Add a class for potential CSS fade-in
            if (index === 0) {
                img.classList.add('active');
            }
            sliderContainer.appendChild(img);
        });
    }

    // Function to start the slider animation
    function startSlider() {
        preloadAndCreateImages(); // Call once to set up
        setInterval(() => {
            const currentImg = sliderContainer.children[currentImageIndex];
            currentImg.classList.remove('active');

            currentImageIndex = (currentImageIndex + 1) % images.length;

            const nextImg = sliderContainer.children[currentImageIndex];
            nextImg.classList.add('active');
        }, 8000); // Change image every 8 seconds (slower for better experience)
    }
    startSlider();

    // --- Button Ripple Effect ---
    const rippleButtons = document.querySelectorAll('.ripple-effect');

    rippleButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const x = e.clientX - e.target.getBoundingClientRect().left;
            const y = e.clientY - e.target.getBoundingClientRect().top;

            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            this.appendChild(ripple);

            // Remove the ripple element after animation
            ripple.addEventListener('animationend', function() {
                this.remove();
            });
        });
    });

    // --- Chatbot ---
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotWindow = document.getElementById('chatbot-window');
    const chatbotClose = document.querySelector('.chatbot-close');
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const chatSend = document.getElementById('chat-send');

    // Toggle chatbot visibility
    chatbotToggle.addEventListener('click', () => {
        const isOpen = chatbotWindow.classList.toggle('open');
        chatbotToggle.setAttribute('aria-expanded', isOpen);
        chatbotWindow.setAttribute('aria-hidden',!isOpen);
        if (isOpen) {
            chatInput.focus(); // Focus input when opened
            chatMessages.scrollTop = chatMessages.scrollHeight; // Scroll to bottom
        }
    });

    // Close chatbot
    chatbotClose.addEventListener('click', () => {
        chatbotWindow.classList.remove('open');
        chatbotToggle.setAttribute('aria-expanded', false);
        chatbotWindow.setAttribute('aria-hidden', true);
    });

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('chat-message', sender);
        msgDiv.textContent = text;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Scroll to bottom
    }

    // Initial bot greeting
    addMessage('Hello! How can I assist you today?', 'bot');

    chatSend.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    function sendMessage() {
        const userMessage = chatInput.value.trim();
        if (userMessage) {
            addMessage(userMessage, 'user');
            chatInput.value = '';
            chatInput.disabled = true; // Disable input while bot is "typing"
            chatSend.disabled = true;

            setTimeout(() => {
                const botResponse = getBotResponse(userMessage);
                addMessage(botResponse, 'bot');
                chatInput.disabled = false;
                chatSend.disabled = false;
                chatInput.focus();
            }, 1500); // Simulate bot typing time
        }
    }

    function getBotResponse(userMessage) {
        const lowerCaseMessage = userMessage.toLowerCase();
        if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi')) {
            return 'Hi there! What can I help you with?';
        } else if (lowerCaseMessage.includes('product')) {
            return 'Our product offers cutting-edge features like AI integration, real-time analytics, and secure cloud storage. What specific feature are you interested in?';
        } else if (lowerCaseMessage.includes('features')) {
            return 'We have many exciting features! You can find more details in our Features section above, or ask me about a specific one.';
        } else if (lowerCaseMessage.includes('contact')) {
            return 'You can reach our sales team at sales@yourbrand.com or call us at +1 (555) 123-4567 during business hours.';
        } else if (lowerCaseMessage.includes('thank')) {
            return 'You\'re most welcome! Is there anything else I can assist you with?';
        } else if (lowerCaseMessage.includes('about')) {
            return 'We are a leading tech company focused on delivering innovative solutions that simplify your life and boost productivity.';
        } else {
            return 'I\'m still learning! For more complex queries, please visit our FAQ section or use the contact form.';
        }
    }

    // --- Countdown Timer ---
    const countdownElement = document.getElementById('countdown-timer');
    // Set your target date and time. Use ISO 8601 for reliability.
    // Example: June 25, 2026, 10:00:00 AM in your local timezone (+05:30)
    const targetDate = new Date('2026-06-25T10:00:00+05:30'); // Adjust timezone if needed

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) {
            clearInterval(countdownInterval);
            countdownElement.innerHTML = 'UPDATE IS LIVE!';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        countdownElement.innerHTML = `
            <span>${days}</span>d
            <span>${String(hours).padStart(2, '0')}</span>h
            <span>${String(minutes).padStart(2, '0')}</span>m
            <span>${String(seconds).padStart(2, '0')}</span>s
        `;
    }

    const countdownInterval = setInterval(updateCountdown, 1000);
    updateCountdown(); // Initial call to display immediately

    // --- Smooth Scrolling for Navigation ---
    document.querySelectorAll('.nav-link').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            document.querySelector(targetId).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

});