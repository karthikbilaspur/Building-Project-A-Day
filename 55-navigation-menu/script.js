(() => {
    "use strict";
    const menuToggle = document.querySelector("#menuToggle");
    const navList = document.querySelector("#navList");
    const dropdowns = document.querySelectorAll(".dropdown");

    const closeDropdown = (dropdown) => {
        dropdown.classList.remove("open");
        dropdown.querySelector(".dropdown-toggle")?.setAttribute("aria-expanded", "false");
    };
    const closeAllDropdowns = (except = null) => {
        dropdowns.forEach(d => { if (d !== except) closeDropdown(d); });
    };

    menuToggle?.addEventListener("click", () => {
        const isOpen = navList.classList.toggle("show");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        if (!isOpen) closeAllDropdowns();
    });

    dropdowns.forEach((dropdown) => {
        const toggle = dropdown.querySelector(".dropdown-toggle");
        toggle?.addEventListener("click", (e) => {
            e.stopPropagation();
            const willOpen = !dropdown.classList.contains("open");
            closeAllDropdowns(dropdown);
            dropdown.classList.toggle("open", willOpen);
            toggle.setAttribute("aria-expanded", String(willOpen));
        });
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".dropdown")) closeAllDropdowns();
        if (window.innerWidth <= 768 && !e.target.closest(".navigation-menu")) {
            navList.classList.remove("show");
            menuToggle?.setAttribute("aria-expanded", "false");
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const open = document.querySelector(".dropdown.open");
        closeAllDropdowns();
        navList.classList.remove("show");
        menuToggle?.setAttribute("aria-expanded", "false");
        (open?.querySelector(".dropdown-toggle") || menuToggle)?.focus();
    });

    // Active link on click
    document.querySelectorAll(".nav-list .nav-link[href]").forEach(link => {
        link.addEventListener("click", () => {
            document.querySelectorAll(".nav-link.active").forEach(l => {
                l.classList.remove("active"); l.removeAttribute("aria-current");
            });
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
            if (window.innerWidth <= 768) {
                navList.classList.remove("show");
                menuToggle?.setAttribute("aria-expanded", "false");
                closeAllDropdowns();
            }
        });
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            navList.classList.remove("show");
            menuToggle?.setAttribute("aria-expanded", "false");
        }
    });
})();