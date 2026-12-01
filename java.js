/* ==========================================================================
   script.js — makes the portfolio interactive
   The skill pop-up text lives in skills-data.js (edit that file, not this one).

   What's inside:
     1. Mobile menu
     2. Header shadow when scrolling
     3. Highlight the current section in the menu
     4. Fade-in on scroll (and skill bars filling)
     5. Project filter buttons
     6. Skill pop-up card
     7. Footer year
   ========================================================================== */


/* ---------- 1. Mobile menu ---------- */
const menuButton = document.querySelector(".nav-toggle");
const menu       = document.querySelector(".nav-links");
const menuLinks  = document.querySelectorAll(".nav-links a");

function openMenu(isOpen) {
    menu.classList.toggle("open", isOpen);
    menuButton.setAttribute("aria-expanded", isOpen);
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

menuButton.addEventListener("click", () => {
    openMenu(!menu.classList.contains("open"));
});

// Close the menu after clicking a link, or when pressing Escape
menuLinks.forEach(link => {
    link.addEventListener("click", () => openMenu(false));
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") openMenu(false);
});


/* ---------- 2. Header shadow when scrolling ---------- */
const header = document.querySelector(".site-header");

function updateHeader() {
    header.classList.toggle("scrolled", window.scrollY > 10);
}

updateHeader();                                           // also check on page load
window.addEventListener("scroll", updateHeader, { passive: true });


/* ---------- 3. Highlight the current section in the menu ---------- */
const sections = document.querySelectorAll("main section");

// The browser tells us whenever a section crosses the middle of the screen
const sectionWatcher = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        menuLinks.forEach(link => {
            const isCurrent = link.getAttribute("href") === "#" + entry.target.id;
            link.classList.toggle("active", isCurrent);
        });
    });
}, { rootMargin: "-45% 0px -50% 0px" });

sections.forEach(section => sectionWatcher.observe(section));


/* ---------- 4. Fade-in on scroll ---------- */
// Adding the "in" class makes an element fade up (and fills its skill bars)
const fadeItems = document.querySelectorAll(".reveal");

const fadeWatcher = new IntersectionObserver((entries, watcher) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const item = entry.target;
        item.classList.add("in");
        watcher.unobserve(item);                          // only animate once

        // After the fade finishes, hand control back to the card's own hover
        // effects so they feel quick and are not slowed by the fade timing
        setTimeout(() => {
            item.classList.remove("reveal");
            item.style.transitionDelay = "";
        }, 1300);
    });
}, { threshold: 0.15 });

fadeItems.forEach((item, index) => {
    // Small stagger: cards in the same row arrive one after another
    item.style.transitionDelay = (index % 3) * 90 + "ms";
    fadeWatcher.observe(item);
});


/* ---------- 5. Project filter buttons ---------- */
const filterButtons = document.querySelectorAll(".filter");
const projectCards  = document.querySelectorAll(".project-card");

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        const chosen = button.dataset.filter;             // all, apps, design or practice

        // Highlight only the clicked button
        filterButtons.forEach(b => {
            b.classList.toggle("active", b === button);
            b.setAttribute("aria-pressed", b === button);
        });

        // Show matching cards, hide the rest
        projectCards.forEach(card => {
            const matches = chosen === "all" || card.dataset.category === chosen;
            card.classList.toggle("is-hidden", !matches);
            card.classList.add("in");                     // make sure shown cards are visible
        });
    });
});


/* ---------- 6. Skill pop-up card ---------- */
const dialog = document.getElementById("skill-dialog");

// Puts a list of words into a <ul>, one <li> per item
function fillList(list, items) {
    list.innerHTML = "";
    items.forEach(text => {
        const li = document.createElement("li");
        li.textContent = text;
        list.appendChild(li);
    });
}

// Fills the pop-up with one skill's details, then opens it
function showSkill(key) {
    const skill = skillDetails[key];                      // from skills-data.js
    if (!skill) return;

    const badge = document.getElementById("skill-badge");
    badge.textContent = skill.badge;
    badge.className   = "sd-badge " + skill.type;

    document.getElementById("skill-cat").textContent     = skill.category;
    document.getElementById("skill-title").textContent   = skill.title;
    document.getElementById("skill-level").textContent   = skill.level;
    document.getElementById("skill-summary").textContent = skill.summary;
    document.getElementById("skill-next").textContent    = skill.next;

    fillList(document.getElementById("skill-uses"), skill.uses);
    fillList(document.getElementById("skill-projects"), skill.projects);

    // Set the bar length, and restart its fill animation each time
    const bar = document.getElementById("skill-meter");
    bar.style.setProperty("--level", skill.percent + "%");
    bar.style.animation = "none";
    bar.offsetWidth;                                      // forces the browser to reset
    bar.style.animation = "";

    dialog.showModal();
    document.documentElement.classList.add("modal-open"); // stops the page scrolling behind
}

// Every button with data-skill="..." opens its card
document.querySelectorAll("[data-skill]").forEach(button => {
    button.addEventListener("click", () => showSkill(button.dataset.skill));
});

// Close with the X button or by clicking the dark area outside the card
dialog.addEventListener("click", event => {
    const clickedOutside = event.target === dialog;
    const clickedX       = event.target.closest("[data-close]");
    if (clickedOutside || clickedX) dialog.close();
});

// Whenever the card closes (X, Esc or outside click), let the page scroll again
dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("modal-open");
});


/* ---------- 7. Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
