const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const languageSelect = document.getElementById('language-select');
const cartBadge = document.getElementById('cart-badge');

const MENU = {
    pizza: { emoji: '🍕', price: 299, cat: 'Main', veg: true, desc: 'Fresh dough, mozzarella, basil', aliases: ['pizzas'] },
    burger: { emoji: '🍔', price: 149, cat: 'Main', veg: false, desc: 'Juicy patty, cheese, house sauce', aliases: ['burgers'] },
    salad: { emoji: '🥗', price: 129, cat: 'Starter', veg: true, desc: 'Mixed greens, cherry tomato', aliases: ['salads'] },
    pasta: { emoji: '🍝', price: 249, cat: 'Main', veg: true, desc: 'Creamy Alfredo or spicy Arrabbiata', aliases: ['pastas', 'spaghetti'] },
    biryani: { emoji: '🍛', price: 279, cat: 'Main', veg: false, desc: 'Dum-cooked, served with raita', aliases: ['biryanis'] },
    dosa: { emoji: '🫓', price: 99, cat: 'Main', veg: true, desc: 'Crispy masala dosa with sambar', aliases: ['dosas'] },
    coffee: { emoji: '☕', price: 79, cat: 'Drinks', veg: true, desc: 'Filter coffee or cappuccino', aliases: ['coffees', 'cappuccino'] },
    juice: { emoji: '🧃', price: 89, cat: 'Drinks', veg: true, desc: 'Fresh seasonal fruit juice', aliases: ['juices'] },
    cake: { emoji: '🍰', price: 119, cat: 'Dessert', veg: true, desc: 'Chocolate truffle slice', aliases: ['cakes', 'pastry'] }
};

const PROMOS = {
    TASTY20: { off: 0.20, min: 499, label: '20% off above ₹499' },
    FIRST10: { off: 0.10, min: 0, label: '10% off, no minimum' }
};

const WORD_NUM = {
    a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
    ek: 1, do: 2, teen: 3
};

const T = {
    en: {
        welcome: "Welcome to our restaurant! 👋\nType 'menu', or say 'I want 2 pizza'.",
        hello: "Hello! 👋 Type 'menu' or tell me what you'd like.",
        added: i => `Added ${i} ✅\nAnything else? Say 'bill' when done.`,
        empty: "Your cart is empty. Type 'menu' 🍽",
        unknown: "Sorry, I didn't get that 🤔\nTry 'menu', '2 pizza', 'bill', 'book a table' or 'help'."
    },
    hi: {
        welcome: "हमारे रेस्टोरेंट में स्वागत है! 👋\n'menu' लिखें या '2 pizza' कहें।",
        hello: "नमस्ते! 👋 'menu' लिखें।",
        added: i => `${i} जोड़ दिया ✅`,
        empty: "टोकरी खाली है। 'menu' लिखें 🍽",
        unknown: "समझ नहीं आया 🤔 'menu' आज़माएं।"
    },
    es: {
        welcome: "¡Bienvenido! 👋 Escribe 'menu'.",
        hello: "¡Hola! 👋 Escribe 'menu'.",
        added: i => `Añadido ${i} ✅`,
        empty: "Carrito vacío. Escribe 'menu' 🍽",
        unknown: "No entendí 🤔 Prueba 'menu'."
    },
    fr: {
        welcome: "Bienvenue ! 👋 Tapez 'menu'.",
        hello: "Bonjour ! 👋 Tapez 'menu'.",
        added: i => `Ajouté ${i} ✅`,
        empty: "Panier vide. Tapez 'menu' 🍽",
        unknown: "Pas compris 🤔 Essayez 'menu'."
    },
    de: {
        welcome: "Willkommen! 👋 Schreiben Sie 'menu'.",
        hello: "Hallo! 👋 Schreiben Sie 'menu'.",
        added: i => `${i} hinzugefügt ✅`,
        empty: "Warenkorb leer. 'menu' schreiben 🍽",
        unknown: "Nicht verstanden 🤔 'menu' versuchen."
    },
    ar: {
        welcome: "مرحباً! 👋 اكتب 'menu'.",
        hello: "مرحباً! 👋 اكتب 'menu'.",
        added: i => `تمت إضافة ${i} ✅`,
        empty: "سلتك فارغة. اكتب 'menu' 🍽",
        unknown: "لم أفهم 🤔 جرّب 'menu'."
    }
};

const t = () => T[languageSelect.value] || T.en;

/* State + persistence */
let cart = JSON.parse(localStorage.getItem('restrobot-cart') || '{}');
let promo = localStorage.getItem('restrobot-promo') || null;
let history = JSON.parse(localStorage.getItem('restrobot-history') || '[]');
let reservation = null; // { step, guests, when }

const save = () => {
    localStorage.setItem('restrobot-cart', JSON.stringify(cart));

    if (promo) {
        localStorage.setItem('restrobot-promo', promo);
    } else {
        localStorage.removeItem('restrobot-promo');
    }

    localStorage.setItem('restrobot-history', JSON.stringify(history));
    updateBadge();
};

const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);

const subtotal = () =>
    Object.entries(cart).reduce((sum, [item, qty]) => sum + MENU[item].price * qty, 0);

function totals() {
    const sub = subtotal();
    const p = promo && PROMOS[promo] && sub >= PROMOS[promo].min ? PROMOS[promo] : null;
    const discount = p ? Math.round(sub * p.off) : 0;
    const gst = Math.round((sub - discount) * 0.05);

    return {
        sub,
        discount,
        gst,
        total: sub - discount + gst,
        promoApplied: !!p
    };
}

function updateBadge() {
    cartBadge.textContent = `🛒 ${cartCount()} · ₹${totals().total}`;
}

function addMessage(text, who = 'bot', isHtml = false) {
    const div = document.createElement('div');
    div.className = `msg ${who}`;

    if (isHtml) {
        div.innerHTML = text;
    } else {
        div.textContent = text;
    }

    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;
}

function botReply(text, isHtml = false) {
    const typing = addMessage('•••', 'bot typing');

    setTimeout(() => {
        typing.remove();
        addMessage(text, 'bot', isHtml);
    }, 450);
}

function menuHtml(filter = '') {
    const cats = {};

    Object.entries(MENU).forEach(([name, item]) => {
        if (filter === 'veg' && !item.veg) return;
        if (filter && filter !== 'veg' && item.cat.toLowerCase() !== filter) return;

        (cats[item.cat] ??= []).push([name, item]);
    });

    let rows = '';

    for (const [cat, items] of Object.entries(cats)) {
        rows += `<tr><td class="cat" colspan="2">${cat}</td></tr>`;

        rows += items.map(([name, item]) => `
            <tr>
                <td>
                    ${item.emoji} <strong>${name}</strong> ${item.veg ? '🟢' : '🔴'}<br>
                    <small>${item.desc}</small>
                </td>
                <td>₹${item.price} <button class="add-btn" data-add="${name}">+ Add</button></td>
            </tr>
        `).join('');
    }

    return `📋 <strong>Our Menu</strong> ${filter ? `(${filter})` : ''}<table>${rows}</table>Say "2 pizza and a coffee", or tap + Add.`;
}

function billHtml(title = '🧾 Your Bill') {
    if (!cartCount()) return null;

    const { sub, discount, gst, total } = totals();

    const rows = Object.entries(cart).map(([item, qty]) => `
        <tr>
            <td>
                ${MENU[item].emoji} ${item}
                <button class="qty-btn" data-dec="${item}">−</button>
                ${qty}
                <button class="qty-btn" data-inc="${item}">+</button>
            </td>
            <td>₹${MENU[item].price * qty}</td>
        </tr>
    `).join('');

    return `${title}<table>${rows}
        <tr><td>Subtotal</td><td>₹${sub}</td></tr>
        ${discount ? `<tr class="discount"><td>Promo ${promo}</td><td>−₹${discount}</td></tr>` : ''}
        <tr><td>GST (5%)</td><td>₹${gst}</td></tr>
        <tr class="total-row"><td>Total</td><td>₹${total}</td></tr>
    </table>`;
}

/* Delegated +/- and Add buttons inside bot messages */
chatBox.addEventListener('click', e => {
    const add = e.target.dataset.add;
    const inc = e.target.dataset.inc;
    const dec = e.target.dataset.dec;

    if (add) {
        cart[add] = (cart[add] || 0) + 1;
        save();
        botReply(t().added(`${MENU[add].emoji} 1 × ${add}`));
    }

    if (inc) {
        cart[inc]++;
        save();
        botReply(billHtml('🛒 Updated Order'), true);
    }

    if (dec) {
        cart[dec]--;
        if (cart[dec] <= 0) delete cart[dec];
        save();
        botReply(
            cartCount() ? billHtml('🛒 Updated Order') : t().empty,
            !!cartCount()
        );
    }
});

function parseOrder(msg) {
    const found = [];

    for (const [item, menuItem] of Object.entries(MENU)) {
        const names = [item, ...menuItem.aliases].join('|');
        const regex = new RegExp(`(\\d+|${Object.keys(WORD_NUM).join('|')})?\\s*(?:x\\s*)?(${names})\\b`);
        const match = msg.match(regex);

        if (match) {
            found.push({
                item,
                qty: match[1] ? (parseInt(match[1]) || WORD_NUM[match[1]] || 1) : 1
            });
        }
    }

    return found;
}

function handleReservation(msg) {
    if (!reservation) {
        reservation = { step: 'guests' };
        return botReply("📅 Sure! How many guests? (e.g. '4')");
    }

    if (reservation.step === 'guests') {
        const guests = parseInt(msg.match(/\d+/)?.[0]);

        if (!guests || guests > 20) {
            return botReply('Please tell me guests between 1–20.');
        }

        reservation = { step: 'when', guests };
        return botReply(`Table for ${guests} 👍\nWhen? e.g. 'tomorrow 7pm' or 'today 8:30 pm'`);
    }

    const id = 'TBL' + Math.floor(100 + Math.random() * 900);

    botReply(
        `✅ Reserved! Table for <strong>${reservation.guests}</strong>, ${msg}.\n🎟 Booking ID <strong>${id}</strong> · MG Road, Bengaluru`,
        true
    );

    reservation = null;
}

function handleMessage(raw) {
    const msg = raw.toLowerCase().trim();

    if (reservation && !/cancel|menu|bill/.test(msg)) {
        return handleReservation(msg);
    }

    if (/\b(book|reserve|reservation|table)\b/.test(msg)) {
        const guestsMatch = msg.match(/for\s+(\d+)/);
        reservation = null;

        if (guestsMatch) {
            reservation = { step: 'when', guests: +guestsMatch[1] };

            const when = msg.match(/(today|tomorrow).*|(\d{1,2}(:\d{2})?\s*(am|pm))/);

            if (when && /\d/.test(msg.replace(guestsMatch[0], ''))) {
                return handleReservation(msg);
            }

            return botReply(`Table for ${guestsMatch[1]} 👍 When? e.g. 'tomorrow 7pm'`);
        }

        return handleReservation(msg);
    }

    const promoMatch = msg.toUpperCase().match(/\b(TASTY20|FIRST10)\b/);

    if (promoMatch || msg.includes('offer') || msg.includes('discount') || msg.includes('promo')) {
        if (promoMatch) {
            promo = promoMatch[1];
            save();

            const { sub } = totals();

            return botReply(
                sub >= PROMOS[promo].min
                    ? `🎉 ${promo} applied: ${PROMOS[promo].label}\nSay 'bill' to see it.`
                    : `🎉 ${promo} saved: ${PROMOS[promo].label}\nAdd ₹${PROMOS[promo].min - sub} more to unlock it.`
            );
        }

        return botReply(
            "🎉 Offers:\n• TASTY20 — 20% off above ₹499\n• FIRST10 — 10% off, no minimum\nSay 'apply TASTY20'"
        );
    }

    if (/\b(hi|hello|hey|namaste|hola|bonjour)\b/.test(msg)) {
        return botReply(t().hello);
    }

    if (msg.includes('veg')) {
        return botReply(menuHtml('veg'), true);
    }

    if (/menu|dishes|food/.test(msg)) {
        return botReply(menuHtml(), true);
    }

    if (/drink|dessert|starter|main/.test(msg)) {
        const category = msg.match(/drink|dessert|starter|main/)[0].replace('drink', 'drinks');
        return botReply(menuHtml(category), true);
    }

    if (/timing|open|hours/.test(msg)) {
        return botReply("🕐 Open every day, 9 AM – 11 PM.\nKitchen closes 10:30 PM.");
    }

    if (/location|address|where/.test(msg)) {
        return botReply('📍 MG Road, Bengaluru.\nFree parking 🚗');
    }

    if (msg.includes('help')) {
        return botReply(
            "I can help with:\n" +
            "📋 'menu' / 'veg menu' / 'drinks'\n" +
            "🍕 'two pizzas and a coffee'\n" +
            "🛒 'my order' · 🧾 'bill' · 💳 'pay'\n" +
            "🎉 'apply TASTY20'\n" +
            "📅 'book table for 4 tomorrow 7pm'\n" +
            "🗑 'remove pizza' · 'clear cart'\n" +
            "🧾 'history' — past orders"
        );
    }

    if (msg.includes('history')) {
        return botReply(
            history.length
                ? '🧾 <strong>Past Orders</strong><br>' +
                  history.slice(-5).reverse()
                      .map(order => `${order.id} · ₹${order.total} · ${order.items}`)
                      .join('<br>')
                : 'No orders yet.',
            true
        );
    }

    if (msg.includes('thank')) {
        return botReply("You're welcome! 😊 Anything else?");
    }

    if (/\bbye\b/.test(msg)) {
        return botReply('Goodbye! 👋 Hope to serve you again.');
    }

    if (/remove|cancel/.test(msg)) {
        const items = parseOrder(msg);

        if (items.length && cart[items[0].item]) {
            delete cart[items[0].item];
            save();
            return botReply(`Removed ${items[0].item} 🗑`);
        }

        return botReply("That item isn't in your cart.");
    }

    if (/clear cart|empty cart/.test(msg)) {
        cart = {};
        promo = null;
        save();
        return botReply('Cart cleared 🗑');
    }

    if (/my order|cart/.test(msg)) {
        const html = billHtml('🛒 Your Order');
        return html ? botReply(html, true) : botReply(t().empty);
    }

    if (/bill|total|checkout/.test(msg)) {
        const html = billHtml();

        return html
            ? botReply(html + "\nTap <strong>Pay Now</strong> or type 'pay' 💳", true)
            : botReply(t().empty);
    }

    if (msg.includes('pay')) {
        return payNow();
    }

    const items = parseOrder(msg);

    if (items.length) {
        items.forEach(({ item, qty }) => {
            cart[item] = (cart[item] || 0) + qty;
        });

        save();

        return botReply(
            t().added(
                items.map(({ item, qty }) => `${MENU[item].emoji} ${qty} × ${item}`).join(', ')
            )
        );
    }

    /* Did-you-mean suggestion */
    const word = msg.split(/\s+/).find(w => w.length > 3);
    const near = word && Object.keys(MENU).find(key => key.startsWith(word.slice(0, 3)));

    botReply(
        near
            ? `Did you mean <strong>${near}</strong> ${MENU[near].emoji}? Say "1 ${near}" to add it.`
            : t().unknown,
        !!near
    );
}

function sendMessage(text) {
    const value = (text ?? userInput.value).trim();
    if (!value) return;

    addMessage(value, 'user');
    userInput.value = '';
    handleMessage(value);
}

document.getElementById('chat-form').addEventListener('submit', e => {
    e.preventDefault();
    sendMessage();
});

document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => sendMessage(chip.dataset.msg));
});

document.getElementById('order-btn').addEventListener('click', () => {
    const html = billHtml('🛒 Confirm Your Order');

    if (html) {
        botReply(html + '\nLooks good? Tap <strong>Pay Now</strong> ✅', true);
    } else {
        botReply(t().empty);
    }
});

function payNow() {
    if (!cartCount()) return botReply(t().empty);

    const { total } = totals();
    const id = 'ORD' + Math.floor(1000 + Math.random() * 9000);

    history.push({
        id,
        total,
        items: Object.entries(cart)
            .map(([item, qty]) => `${qty}×${item}`)
            .join(', '),
        at: Date.now()
    });

    botReply(
        `💳 Payment of ₹${total} successful!\n🎉 Order <strong>${id}</strong> confirmed.\n⏱ Ready in ~25 minutes. Thank you!`,
        true
    );

    cart = {};
    promo = null;
    save();
}

document.getElementById('pay-btn').addEventListener('click', payNow);

document.getElementById('history-btn').addEventListener('click', () => {
    sendMessage('history');
});

document.getElementById('clear-btn').addEventListener('click', () => {
    chatBox.innerHTML = '';
    botReply(t().welcome);
});

languageSelect.addEventListener('change', () => botReply(t().welcome));

/* Voice input (Web Speech API, graceful fallback) */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceBtn = document.getElementById('voice-btn');

if (!SR) {
    voiceBtn.style.display = 'none';
} else {
    voiceBtn.addEventListener('click', () => {
        const recognition = new SR();
        recognition.lang = 'en-IN';

        voiceBtn.classList.add('listening');

        recognition.onresult = e => {
            sendMessage(e.results[0][0].transcript);
        };

        recognition.onend = () => {
            voiceBtn.classList.remove('listening');
        };

        recognition.start();
    });
}

save();
addMessage(t().welcome);

if (cartCount()) {
    botReply(billHtml('🛒 Welcome back! Your saved cart'), true);
}

userInput.focus();