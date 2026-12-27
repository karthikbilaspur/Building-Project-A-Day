(() => {
    "use strict";

    const $ = s => document.querySelector(s);
    const tabs = [...document.querySelectorAll('[role="tab"]')];

    function activate(tab, focus = true) {
        if (!tab) return;
        tabs.forEach(t => {
            const on = t === tab;
            t.setAttribute("aria-selected", String(on));
            t.tabIndex = on ? 0 : -1;
            t.classList.toggle("active", on);
            document.getElementById(t.dataset.panel).hidden = !on;
        });
        history.replaceState(null, "", `#${tab.dataset.panel}`);
        if (focus) tab.focus();
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => activate(tab, false));

        tab.addEventListener("keydown", e => {
            let next = null;
            if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
            if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
            if (e.key === "Home") next = tabs[0];
            if (e.key === "End") next = tabs[tabs.length - 1];
            if (next) {
                e.preventDefault();
                activate(next);
            }
        });
    });

    document.querySelectorAll("[data-go]").forEach(btn =>
        btn.addEventListener("click", () =>
            activate(tabs.find(t => t.dataset.panel === btn.dataset.go))
        )
    );

    // Open tab from URL hash, e.g. index.html#contact
    const fromHash = tabs.find(t => t.dataset.panel === location.hash.slice(1));
    if (fromHash) activate(fromHash, false);

    $("#contactForm").addEventListener("submit", e => {
        e.preventDefault();
        const form = e.currentTarget;
        if (!form.reportValidity()) return;

        const name = $("#name").value.trim();
        const email = $("#email").value.trim();
        const message = $("#message").value.trim();

        if (!name || !email || !message) {
            $("#formStatus").textContent = "Please complete all fields.";
            return;
        }

        $("#formStatus").textContent =
            `Thanks, ${name}. Your message passed validation. This demo does not send or store it.`;
        form.reset();
    });
})();