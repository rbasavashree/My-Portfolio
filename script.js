document.addEventListener("DOMContentLoaded", () => {
    setCurrentYear();
    initColorGradeSwitcher();
    initCinematicIntro();
    initStarlightCanvas();
    initRoleTyper();
    initScrollEffects();
    initScrollReveal();
    initStatCounters();
    initTiltAndSpotlight();
    initMobileMenu();
    initActiveNavigation();
    initContactValidation();
});

const THEME_PARTICLES = {
    "cinema-gold": { primary: "251, 191, 36", secondary: "34, 211, 238" },
    "cyber-violet": { primary: "192, 132, 252", secondary: "56, 189, 248" },
    "crimson-noir": { primary: "244, 63, 94", secondary: "251, 191, 36" },
};

let activePalette = THEME_PARTICLES["cinema-gold"];

function setCurrentYear() {
    const yearEl = document.getElementById("year");
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
}

/* 1. Live Color Grade Switcher */
function initColorGradeSwitcher() {
    const root = document.documentElement;
    const buttons = document.querySelectorAll("[data-set-theme]");
    if (!buttons.length) return;

    const applyTheme = (themeName) => {
        const validTheme = THEME_PARTICLES[themeName] ? themeName : "cinema-gold";
        root.setAttribute("data-theme", validTheme);
        activePalette = THEME_PARTICLES[validTheme];
        buttons.forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.setTheme === validTheme);
        });
        try {
            localStorage.setItem("portfolio-color-grade", validTheme);
        } catch (_) {
            // Ignore storage restrictions
        }
    };

    try {
        const saved = localStorage.getItem("portfolio-color-grade");
        if (saved && THEME_PARTICLES[saved]) {
            applyTheme(saved);
        }
    } catch (_) {
        // Ignore storage restrictions
    }

    buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
            applyTheme(btn.dataset.setTheme || "cinema-gold");
        });
    });
}

/* 2. Movie-Edit Intro Curtain */
function initCinematicIntro() {
    const intro = document.getElementById("cineIntro");
    const skipBtn = document.getElementById("skipIntro");
    if (!intro) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finishIntro = () => intro.classList.add("is-done");

    if (reducedMotion) {
        finishIntro();
        return;
    }

    const timer = window.setTimeout(finishIntro, 1350);
    const dismissIntro = () => {
        window.clearTimeout(timer);
        finishIntro();
    };

    skipBtn?.addEventListener("click", dismissIntro);
    intro.addEventListener("click", dismissIntro);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !intro.classList.contains("is-done")) {
            dismissIntro();
        }
    });
}

/* 3. Interactive Starlight & Constellation Canvas */
function initStarlightCanvas() {
    const canvas = document.getElementById("cineCanvas");
    if (!canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        const count = Math.min(68, Math.max(26, Math.floor((width * height) / 24000)));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.42,
            vy: (Math.random() - 0.5) * 0.42,
            r: Math.random() * 1.8 + 0.7,
            usePrimary: Math.random() > 0.45,
        }));
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    resize();

    const render = () => {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i += 1) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            const color = p.usePrimary ? activePalette.primary : activePalette.secondary;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${color}, 0.72)`;
            ctx.fill();

            for (let j = i + 1; j < particles.length; j += 1) {
                const q = particles[j];
                const dist = Math.hypot(p.x - q.x, p.y - q.y);
                if (dist < 130) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle = `rgba(${activePalette.secondary}, ${(1 - dist / 130) * 0.16})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }

            const mDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
            if (mDist < 160) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.strokeStyle = `rgba(${activePalette.primary}, ${(1 - mDist / 160) * 0.28})`;
                ctx.lineWidth = 0.9;
                ctx.stroke();
            }
        }

        window.requestAnimationFrame(render);
    };

    render();
}

/* 4. Typewriter Role Cycler */
function initRoleTyper() {
    const el = document.getElementById("roleTyper");
    if (!el) return;

    const roles = (el.dataset.roles || "Software Developer")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    if (roles.length < 2) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = true;

    const tick = () => {
        const current = roles[roleIndex];

        if (isDeleting) {
            charIndex -= 1;
            el.textContent = current.slice(0, charIndex);
            if (charIndex <= 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                window.setTimeout(tick, 360);
                return;
            }
            window.setTimeout(tick, 42);
        } else {
            charIndex += 1;
            el.textContent = current.slice(0, charIndex);
            if (charIndex >= current.length) {
                isDeleting = true;
                window.setTimeout(tick, 1900);
                return;
            }
            window.setTimeout(tick, 75);
        }
    };

    window.setTimeout(tick, 2200);
}

/* 5. Scroll Laser & Timeline Beam */
function initScrollEffects() {
    const laser = document.getElementById("scrollLaser");
    const beam = document.getElementById("timelineBeam");
    const timelineWrap = document.querySelector(".timeline-wrap");

    const updateOnScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (laser && docHeight > 0) {
            const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
            laser.style.width = `${pct}%`;
        }

        if (beam && timelineWrap) {
            const rect = timelineWrap.getBoundingClientRect();
            const viewMid = window.innerHeight * 0.65;
            const progress = Math.min(1, Math.max(0, (viewMid - rect.top) / rect.height));
            beam.style.height = `${progress * 100}%`;
        }
    };

    window.addEventListener("scroll", updateOnScroll, { passive: true });
    updateOnScroll();
}

/* 6. Scroll Reveal */
function initScrollReveal() {
    const items = document.querySelectorAll(".cine-reveal");
    if (!items.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
        items.forEach((el) => el.classList.add("is-visible"));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    items.forEach((el) => observer.observe(el));
}

/* 7. Stat Counters */
function initStatCounters() {
    const counters = document.querySelectorAll("[data-count]");
    if (!counters.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = Number(el.dataset.count || 0);
                const suffix = el.dataset.suffix || "";
                const decimals = Number(el.dataset.decimals ?? 1);
                const duration = 1100;
                const start = performance.now();

                const step = (now) => {
                    const progress = Math.min(1, (now - start) / duration);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
                    if (progress < 1) {
                        window.requestAnimationFrame(step);
                    }
                };

                window.requestAnimationFrame(step);
                observer.unobserve(el);
            });
        },
        { threshold: 0.45 }
    );

    counters.forEach((el) => observer.observe(el));
}

/* 8. 3D Tilt & Spotlight */
function initTiltAndSpotlight() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    document.querySelectorAll(".spotlight-card").forEach((card) => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
            card.style.setProperty("--my", `${e.clientY - rect.top}px`);
        });
    });

    if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll("[data-tilt]").forEach((card) => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "";
        });
    });
}

/* 9. Mobile Hamburger Menu */
function initMobileMenu() {
    const toggleBtn = document.getElementById("navToggle");
    const navMenu = document.getElementById("navMenu");
    if (!toggleBtn || !navMenu) return;

    const closeMenu = () => {
        navMenu.classList.remove("is-open");
        toggleBtn.setAttribute("aria-expanded", "false");
    };

    toggleBtn.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
            closeMenu();
            toggleBtn.focus();
        }
    });
}

/* 10. Active Nav Link Highlighting */
function initActiveNavigation() {
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");
    if (!sections.length || !navLinks.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.getAttribute("id");
                navLinks.forEach((link) => {
                    link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
                });
            });
        },
        { rootMargin: "-35% 0px -50% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
}

/* 11. Contact Form Validation */
function initContactValidation() {
    const form = document.getElementById("contactForm");
    const statusEl = document.getElementById("formStatus");
    if (!form || !statusEl) return;

    const validators = [
        {
            input: document.getElementById("name"),
            error: document.getElementById("nameError"),
            check: (val) => (val.trim().length >= 2 ? "" : "Please enter at least 2 characters for your name."),
        },
        {
            input: document.getElementById("email"),
            error: document.getElementById("emailError"),
            check: (val) =>
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
                    ? ""
                    : "Please enter a valid email address.",
        },
        {
            input: document.getElementById("message"),
            error: document.getElementById("messageError"),
            check: (val) =>
                val.trim().length >= 10 ? "" : "Please enter a message of at least 10 characters.",
        },
    ];

    const validateField = ({ input, error, check }) => {
        if (!input || !error) return true;
        const msg = check(input.value);
        error.textContent = msg;
        input.setAttribute("aria-invalid", msg ? "true" : "false");
        return !msg;
    };

    validators.forEach((field) => {
        field.input?.addEventListener("input", () => {
            if (field.input.getAttribute("aria-invalid") === "true") {
                validateField(field);
            }
        });
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        statusEl.textContent = "";
        statusEl.className = "form-status";

        const isValid = validators.every(validateField);
        if (!isValid) {
            statusEl.textContent = "Please fix the errors above before submitting.";
            statusEl.classList.add("is-error");
            return;
        }

        const name = form.name.value.trim();
        const email = form.email.value.trim();
        const message = form.message.value.trim();

        statusEl.textContent = `Thanks, ${name}! Opening your email app to send to r.basavashree@gmail.com.`;
        statusEl.classList.add("is-success");

        const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        window.location.href = `mailto:r.basavashree@gmail.com?subject=${subject}&body=${body}`;

        form.reset();
        validators.forEach(({ input, error }) => {
            input?.setAttribute("aria-invalid", "false");
            if (error) error.textContent = "";
        });
    });
}
