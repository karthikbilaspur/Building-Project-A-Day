(() => {
    "use strict";

    const $ = s => document.querySelector(s);
    const source = $("#sourceLang");
    const target = $("#targetLang");
    const input = $("#sourceText");
    const output = $("#translatedText");
    const status = $("#status");
    const state = $("#translationState");
    const historyList = $("#historyList");

    let latest = null;
    let history = [];

    try {
        history = JSON.parse(localStorage.getItem("lingua-history")) || [];
    } catch { }

    function saveHistory() {
        try {
            localStorage.setItem("lingua-history", JSON.stringify(history.slice(0, 20)));
        } catch { }
    }

    function renderHistory() {
        historyList.replaceChildren();

        if (!history.length) {
            const p = document.createElement("p");
            p.className = "muted";
            p.textContent = "Saved translations will appear here.";
            historyList.append(p);
            return;
        }

        history.slice(0, 20).forEach(item => {
            const row = document.createElement("article");
            row.className = "history-item";

            const content = document.createElement("div");
            const top = document.createElement("strong");
            const bottom = document.createElement("p");

            top.textContent = `${item.from.toUpperCase()} → ${item.to.toUpperCase()} · ${item.text}`;
            bottom.textContent = item.result;
            content.append(top, bottom);

            const load = document.createElement("button");
            load.className = "mini";
            load.type = "button";
            load.textContent = "Use";
            load.addEventListener("click", () => {
                source.value = item.from;
                target.value = item.to;
                input.value = item.text;
                output.value = item.result;
                latest = item;
                $("#count").textContent = `${input.value.length} / 4500`;
                status.textContent = "Loaded saved translation.";
            });

            row.append(content, load);
            historyList.append(row);
        });
    }

    function setBusy(busy) {
        $("#translate").disabled = busy;
        $("#translate").textContent = busy ? "Translating…" : "Translate text ↗";
        state.textContent = busy ? "Working" : "Ready";
    }

    async function translate() {
        const text = input.value.trim();

        if (!text) {
            status.textContent = "Enter some text first.";
            input.focus();
            return;
        }

        if (source.value === target.value) {
            output.value = text;
            latest = { from: source.value, to: target.value, text, result: text };
            status.textContent = "Source and target are the same; text copied as-is.";
            return;
        }

        setBusy(true);
        status.textContent = "Contacting translation service…";

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        try {
            const pair = `${source.value}|${target.value}`;
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`;

            const response = await fetch(url, { signal: controller.signal });
            if (!response.ok) {
                throw new Error(`Translation service returned ${response.status}.`);
            }

            const data = await response.json();
            if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
                throw new Error(data.responseDetails || "The service could not translate this text.");
            }

            const result = data.responseData.translatedText;
            output.value = result;
            latest = { from: source.value, to: target.value, text, result };
            state.textContent = "Translated";
            status.textContent = "Translation complete. Review it before relying on it.";
            $("#detected").textContent = "Provided by MyMemory";
        } catch (err) {
            status.textContent = err.name === "AbortError"
                ? "The request timed out. Please try again."
                : `${err.message} Check your connection or try a shorter phrase.`;
            state.textContent = "Unavailable";
        } finally {
            clearTimeout(timeout);
            setBusy(false);
            if (latest) state.textContent = "Translated";
        }
    }

    $("#translate").addEventListener("click", translate);

    $("#swap").addEventListener("click", () => {
        [source.value, target.value] = [target.value, source.value];
        [input.value, output.value] = [output.value, input.value];
        latest = null;
        $("#count").textContent = `${input.value.length} / 4500`;
    });

    input.addEventListener("input", () => {
        $("#count").textContent = `${input.value.length} / 4500`;
        latest = null;
    });

    input.addEventListener("keydown", e => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") translate();
    });

    $("#clear").addEventListener("click", () => {
        input.value = "";
        output.value = "";
        latest = null;
        $("#count").textContent = "0 / 4500";
        status.textContent = "Text cleared.";
        input.focus();
    });

    $("#copy").addEventListener("click", async () => {
        if (!output.value) return;
        try {
            await navigator.clipboard.writeText(output.value);
            status.textContent = "Translation copied.";
        } catch {
            status.textContent = "Clipboard unavailable; select the translated text to copy.";
        }
    });

    function speak(text, lang) {
        if (!text.trim()) {
            status.textContent = "There is no text to read.";
            return;
        }
        if (!("speechSynthesis" in window)) {
            status.textContent = "Text-to-speech is not supported in this browser.";
            return;
        }
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        speechSynthesis.speak(utterance);
    }

    $("#speakInput").addEventListener("click", () => speak(input.value, source.value));
    $("#speakOutput").addEventListener("click", () => speak(output.value, target.value));

    $("#save").addEventListener("click", () => {
        if (!latest) {
            status.textContent = "Translate some text before saving it.";
            return;
        }
        history.unshift({ ...latest });
        history = history.slice(0, 20);
        saveHistory();
        renderHistory();
        status.textContent = "Translation saved in this browser.";
    });

    $("#clearHistory").addEventListener("click", () => {
        history = [];
        saveHistory();
        renderHistory();
        status.textContent = "History cleared.";
    });

    renderHistory();
})();