const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const languageSelect = document.getElementById('language-select');

const MENU = {
    pizza: { emoji: '🍕', price: 299, desc: 'Fresh dough, mozzarella, basil' },
    burger: { emoji: '🍔', price: 149, desc: 'Juicy patty, cheese, house sauce' },
    salad: { emoji: '🥗', price: 129, desc: 'Mixed greens, cherry tomato, dressing' },
    pasta: { emoji: '🍝', price: 249, desc: 'Creamy Alfredo or spicy Arrabbiata' },
    biryani: { emoji: '🍛', price: 279, desc: 'Dum-cooked, served with raita' },
    dosa: { emoji: '🫓', price: 99, desc: 'Crispy masala dosa with sambar' },
    coffee: { emoji: '☕', price: 79, desc: 'Filter coffee or cappuccino' },
    juice: { emoji: '🧃', price: 89, desc: 'Fresh seasonal fruit juice' },
    cake: { emoji: '🍰', price: 119, desc: 'Chocolate truffle slice' }
};

// Built-in translations (no API key, works offline)
const T = {
    en: {
        welcome: "Welcome to our restaurant! 👋\nType 'menu' to see dishes, or say 'I want 2 pizza'.",
        hello: "Hello! 👋 Welcome. Type 'menu' or tell me what you'd like to eat.",
        added: (items) => `Added ${items} ✅\nAnything else? Say 'bill' when you're done.`,
        empty: "Your cart is empty. Type 'menu' to see what we serve 🍽️",
        unknown: "Sorry, I didn't get that 🤔\nTry 'menu', '2 pizza', 'bill', 'timings' or 'help'."
    },
    hi: {
        welcome: "हमारे रेस्टोरेंट में स्वागत है! 👋\nमेनू देखने के लिए 'menu' लिखें।",
        hello: "नमस्ते! 👋 स्वागत है। 'menu' लिखें या बताएं क्या खाना है।",
        added: (items) => `${items} जोड़ दिया ✅\nऔर कुछ? हो गया तो 'bill' लिखें।`,
        empty: "आपकी टोकरी खाली है। 'menu' लिखें 🍽️",
        unknown: "माफ़ कीजिए, समझ नहीं आया 🤔\n'menu', '2 pizza', 'bill' आज़माएं।"
    },
    es: {
        welcome: "¡Bienvenido a nuestro restaurante! 👋\nEscribe 'menu' para ver los platos.",
        hello: "¡Hola! 👋 Bienvenido. Escribe 'menu' o dime qué quieres comer.",
        added: (items) => `Añadido ${items} ✅\n¿Algo más? Di 'bill' para terminar.`,
        empty: "Tu carrito está vacío. Escribe 'menu' 🍽️",
        unknown: "Perdón, no entendí 🤔\nPrueba 'menu', '2 pizza' o 'bill'."
    },
    fr: {
        welcome: "Bienvenue dans notre restaurant ! 👋\nTapez 'menu' pour voir les plats.",
        hello: "Bonjour ! 👋 Bienvenue. Tapez 'menu' ou dites-moi ce que vous voulez.",
        added: (items) => `Ajouté ${items} ✅\nAutre chose ? Dites 'bill' pour terminer.`,
        empty: "Votre panier est vide. Tapez 'menu' 🍽️",
        unknown: "Désolé, je n'ai pas compris 🤔\nEssayez 'menu', '2 pizza' ou 'bill'."
    },
    de: {
        welcome: "Willkommen in unserem Restaurant! 👋\nSchreiben Sie 'menu' für die Speisekarte.",
        hello: "Hallo! 👋 Willkommen. Schreiben Sie 'menu' oder sagen Sie, was Sie möchten.",
        added: (items) => `${items} hinzugefügt ✅\nNoch etwas? Sagen Sie 'bill' zum Abschluss.`,
        empty: "Ihr Warenkorb ist leer. Schreiben Sie 'menu' 🍽️",
        unknown: "Entschuldigung, nicht verstanden 🤔\nVersuchen Sie 'menu', '2 pizza' oder 'bill'."
    },
    ar: {
        welcome: "مرحباً بكم في مطعمنا! 👋\nاكتب 'menu' لرؤية الأطباق.",
        hello: "مرحباً! 👋 أهلاً وسهلاً. اكتب 'menu' أو أخبرني بما تريد.",
        added: (items) => `تمت إضافة ${items} ✅\nشيء آخر؟ قل 'bill' للإنهاء.`,
        empty: "سلتك فارغة. اكتب 'menu' 🍽️",
        unknown: "عذراً، لم أفهم 🤔\nجرّب 'menu' أو '2 pizza' أو 'bill'."
    }
};
const t = () => T[languageSelect.value] || T.en;

let cart = {}; // { pizza: 2, burger: 1 }
const escapeHtml = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

function addMessage(text, who = 'bot', isHtml = false) {
    const div = document.createElement('div');
    div.className = `msg ${who}`;
    if (isHtml) div.innerHTML = text; else div.textContent = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;
}

function botReply(text, isHtml = false) {
    const typing = addMessage('•••', 'bot typing');
    setTimeout(() => {
        typing.remove();
        addMessage(text, 'bot', isHtml);
    }, 550);
}

const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartSubtotal = () =>
    Object.entries(cart).reduce((sum, [item, qty]) => sum + MENU[item].price * qty, 0);

function menuHtml() {
    const rows = Object.entries(MENU).map(([name, m]) =>
        `<tr><td>${m.emoji} <strong>${name}</strong><br><small>${m.desc}</small></td><td>₹${m.price}</td></tr>`).join('');
    return `📋 <strong>Our Menu</strong><table>${rows}</table>\nSay something like "2 pizza and 1 coffee" to order.`;
}

function billHtml(title = '🧾 Your Bill') {
    if (!cartCount()) return null;
    const subtotal = cartSubtotal();
    const gst = Math.round(subtotal * 0.05);
    const rows = Object.entries(cart).map(([item, qty]) =>
        `<tr><td>${MENU[item].emoji} ${item} × ${qty}</td><td>₹${MENU[item].price * qty}</td></tr>`).join('');
    return `${title}<table>${rows}
    <tr><td>Subtotal</td><td>₹${subtotal}</td></tr>
    <tr><td>GST (5%)</td><td>₹${gst}</td></tr>
    <tr class="total-row"><td>Total</td><td>₹${subtotal + gst}</td></tr></table>`;
}

// Parse "2 pizzas and a burger", "pizza", "3 coffee please"
function parseOrder(msg) {
    const found = [];
    for (const item of Object.keys(MENU)) {
        const match = msg.match(new RegExp(`(\\d+)?\\s*${item}s?\\b`));
        if (match) found.push({ item, qty: match[1] ? parseInt(match[1]) : 1 });
    }
    return found;
}

function handleMessage(raw) {
    const msg = raw.toLowerCase().trim();

    if (/\b(hi|hello|hey|namaste|hola|bonjour)\b/.test(msg)) return botReply(t().hello);
    if (msg.includes('menu') || msg.includes('dishes') || msg.includes('food')) return botReply(menuHtml(), true);
    if (msg.includes('timing') || msg.includes('open') || msg.includes('hours'))
        return botReply("🕐 We're open every day, 9 AM – 11 PM.\nKitchen closes at 10:30 PM.");
    if (msg.includes('location') || msg.includes('address') || msg.includes('where'))
        return botReply("📍 Find us at MG Road, Bengaluru.\nFree parking available 🚗");
    if (msg.includes('offer') || msg.includes('discount'))
        return botReply("🎉 Today's offer: 20% off on orders above ₹499!\nUse code TASTY20 at payment.");
    if (msg.includes('help'))
        return botReply("I can help with:\n📋 'menu' — see dishes\n🍕 '2 pizza' — add to cart\n🛒 'my order' — view cart\n🧾 'bill' — see total\n💳 'pay' — checkout\n🗑️ 'remove pizza' — remove item\n🕐 'timings' · 📍 'location' · 🎉 'offers'");
    if (msg.includes('thank')) return botReply("You're welcome! 😊 Anything else?");
    if (msg.includes('bye')) return botReply("Goodbye! 👋 Hope to serve you again soon.");

    // Remove item
    if (msg.includes('remove') || msg.includes('cancel')) {
        const items = parseOrder(msg);
        if (items.length && cart[items[0].item]) {
            delete cart[items[0].item];
            return botReply(`Removed ${items[0].item} 🗑️\n${cartCount() ? "Say 'bill' to see your updated total." : 'Your cart is now empty.'}`);
        }
        return botReply("That item isn't in your cart.");
    }
    if (msg.includes('clear cart') || msg.includes('empty cart')) {
        cart = {};
        return botReply("Cart cleared 🗑️ Type 'menu' to start again.");
    }

    // View cart / bill
    if (msg.includes('my order') || msg.includes('cart')) {
        const html = billHtml('🛒 Your Order');
        return html ? botReply(html, true) : botReply(t().empty);
    }
    if (msg.includes('bill') || msg.includes('total') || msg.includes('checkout')) {
        const html = billHtml();
        return html
            ? botReply(html + "\nTap <strong>Pay Now</strong> below or type 'pay' 💳", true)
            : botReply(t().empty);
    }
    if (msg.includes('pay')) return payNow();

    // Order items (checked last so 'remove pizza' etc. win)
    const items = parseOrder(msg);
    if (items.length) {
        items.forEach(({ item, qty }) => { cart[item] = (cart[item] || 0) + qty; });
        const summary = items.map(({ item, qty }) => `${MENU[item].emoji} ${qty} × ${item}`).join(', ');
        return botReply(t().added(summary));
    }

    botReply(t().unknown);
}

function sendMessage(text) {
    const value = (text ?? userInput.value).trim();
    if (!value) return;
    addMessage(value, 'user'); // shown instantly, original casing kept
    userInput.value = '';
    handleMessage(value);
}

document.getElementById('chat-form').addEventListener('submit', e => {
    e.preventDefault(); // Enter key now works
    sendMessage();
});
document.querySelectorAll('.chip').forEach(chip =>
    chip.addEventListener('click', () => sendMessage(chip.dataset.msg)));

document.getElementById('order-btn').addEventListener('click', () => {
    const html = billHtml('🛒 Confirm Your Order');
    if (!html) return botReply(t().empty);
    botReply(html + "\nLooks good? Tap <strong>Pay Now</strong> to confirm ✅", true);
});

function payNow() {
    if (!cartCount()) return botReply(t().empty);
    const total = cartSubtotal() + Math.round(cartSubtotal() * 0.05);
    const orderId = 'ORD' + Math.floor(1000 + Math.random() * 9000);
    botReply(`💳 Payment of ₹${total} successful!\n🎉 Order <strong>${orderId}</strong> confirmed.\n⏱️ Ready in ~25 minutes. Thank you!`, true);
    cart = {};
}
document.getElementById('pay-btn').addEventListener('click', payNow);

document.getElementById('clear-btn').addEventListener('click', () => {
    chatBox.innerHTML = '';
    cart = {};
    botReply(t().welcome);
});

languageSelect.addEventListener('change', () => botReply(t().welcome));

// Welcome message
addMessage(t().welcome);
userInput.focus();