"use strict";
const THEMES = [
    { id: "nieve", label: "Nieve blanca" },
    { id: "escarcha", label: "Escarcha azul" },
    { id: "amanecer", label: "Amanecer de invierno" },
];
const ROMANTIC_QUOTES = [
    "Ni los kilómetros ni las madrugadas apagaron lo que sentimos; cada distancia que cruzamos solo demostró cuánto vales.",
    "Nos tocó amar a través de pantallas y zonas horarias, pero jamás nos soltamos cuando más difícil se puso.",
    "Las tormentas intentaron separarnos y los mapas nos pusieron lejos, y aun así aquí estamos, empezando un año más juntos.",
    "No es casualidad haber sobrevivido a tanto: es amor del que no se rinde aunque duela esperar.",
    "Este Año Nuevo pido lo mismo de siempre: que la distancia sea solo un capítulo y el reencuentro, nuestra casa.",
];
class NewYearLoveApp {
    constructor() {
        this.currentThemeIndex = 0;
        this.currentQuoteIndex = 0;
        this.ctx = null;
        this.snowflakes = [];
        this.animationFrameId = null;
        this.isSnowPaused = false;
        this.lastOpenedTrigger = null;
        this.canvas = document.getElementById("snow-canvas");
        if (this.canvas) this.ctx = this.canvas.getContext("2d");
        this.initThemeSwitcher();
        this.initSnowAnimation();
        this.initCountdown();
        this.initQuoteCarousel();
        this.initGalleryLightbox();
        this.initSurpriseNote();
    }
    initThemeSwitcher() {
        const themeBtn = document.getElementById("btn-theme-cycle");
        const themeLabel = document.getElementById("theme-label");
        const savedTheme = localStorage.getItem("ny-theme");
        if (savedTheme) {
            const foundIndex = THEMES.findIndex((t) => t.id === savedTheme);
            if (foundIndex >= 0) this.currentThemeIndex = foundIndex;
        }
        const applyTheme = () => {
            const active = THEMES[this.currentThemeIndex];
            document.documentElement.setAttribute("data-theme", active.id);
            if (themeLabel) themeLabel.textContent = `Tono: ${active.label}`;
            localStorage.setItem("ny-theme", active.id);
        };
        applyTheme();
        themeBtn?.addEventListener("click", () => {
            this.currentThemeIndex = (this.currentThemeIndex + 1) % THEMES.length;
            applyTheme();
        });
    }
    initSnowAnimation() {
        if (!this.canvas || !this.ctx) return;
        const toggleBtn = document.getElementById("btn-toggle-snow");
        const snowIcon = document.getElementById("snow-icon");
        const snowLabel = document.getElementById("snow-label");
        this.isSnowPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const updateSnowButtonUI = () => {
            if (!toggleBtn) return;
            toggleBtn.setAttribute("aria-pressed", String(this.isSnowPaused));
            if (snowIcon) snowIcon.textContent = this.isSnowPaused ? "▶️" : "⏸️";
            if (snowLabel) snowLabel.textContent = this.isSnowPaused ? "Reanudar nieve" : "Pausar nieve";
        };
        const resizeCanvas = () => {
            if (!this.canvas) return;
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        };
        resizeCanvas();
        this.createSnowflakes();
        updateSnowButtonUI();
        window.addEventListener("resize", () => {
            resizeCanvas();
            this.createSnowflakes();
            if (this.isSnowPaused) this.renderSnowFrame(0);
        });
        toggleBtn?.addEventListener("click", () => {
            this.isSnowPaused = !this.isSnowPaused;
            updateSnowButtonUI();
            if (this.isSnowPaused) {
                if (this.animationFrameId !== null) {
                    cancelAnimationFrame(this.animationFrameId);
                    this.animationFrameId = null;
                }
            } else {
                this.startSnowLoop();
            }
        });
        this.renderSnowFrame(0);
        if (!this.isSnowPaused) this.startSnowLoop();
    }
    createSnowflakes() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const count = Math.min(110, Math.max(45, Math.floor(width / 14)));
        this.snowflakes = Array.from({ length: count }, () => {
            const depth = 0.35 + Math.random() * 0.65;
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                radius: 1.5 + depth * 3.1,
                speedY: 0.45 + depth * 1.15,
                driftPhase: Math.random() * Math.PI * 2,
                driftAmplitude: 0.3 + depth * 0.75,
                opacity: 0.35 + depth * 0.55,
                depth,
            };
        });
    }
    startSnowLoop() {
        let lastTime = performance.now();
        const step = (now) => {
            if (this.isSnowPaused) return;
            const delta = Math.min(32, now - lastTime) / 16.67;
            lastTime = now;
            this.renderSnowFrame(delta);
            this.animationFrameId = requestAnimationFrame(step);
        };
        this.animationFrameId = requestAnimationFrame(step);
    }
    renderSnowFrame(delta) {
        if (!this.canvas || !this.ctx) return;
        const { width, height } = this.canvas;
        this.ctx.clearRect(0, 0, width, height);
        const computedStyles = getComputedStyle(document.documentElement);
        const snowColor = computedStyles.getPropertyValue("--snow-color").trim() || "rgba(148, 184, 212, 0.75)";
        const snowGlow = computedStyles.getPropertyValue("--snow-glow").trim() || "rgba(255, 255, 255, 0.95)";
        for (const flake of this.snowflakes) {
            if (delta > 0) {
                flake.y += flake.speedY * delta;
                flake.driftPhase += 0.018 * delta;
                flake.x += Math.sin(flake.driftPhase) * flake.driftAmplitude * delta;
                if (flake.y > height + flake.radius) {
                    flake.y = -flake.radius;
                    flake.x = Math.random() * width;
                }
                if (flake.x > width + flake.radius) flake.x = -flake.radius;
                else if (flake.x < -flake.radius) flake.x = width + flake.radius;
            }
            const gradient = this.ctx.createRadialGradient(flake.x, flake.y, 0, flake.x, flake.y, flake.radius * 1.4);
            gradient.addColorStop(0, snowGlow);
            gradient.addColorStop(0.65, snowColor);
            gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
            this.ctx.save();
            this.ctx.globalAlpha = flake.opacity;
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(flake.x, flake.y, flake.radius * 1.4, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
    }
    initCountdown() {
        const daysEl = document.getElementById("cd-days");
        const hoursEl = document.getElementById("cd-hours");
        const minutesEl = document.getElementById("cd-minutes");
        const secondsEl = document.getElementById("cd-seconds");
        const headingEl = document.getElementById("countdown-heading");
        const bannerEl = document.getElementById("midnight-banner");
        const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
        const updateTimer = () => {
            const now = new Date();
            const isJanFirst = now.getMonth() === 0 && now.getDate() === 1;
            const targetYear = now.getFullYear() + 1;
            const targetDate = new Date(targetYear, 0, 1, 0, 0, 0, 0);
            const diffMs = targetDate.getTime() - now.getTime();
            if (isJanFirst) {
                bannerEl?.classList.remove("hidden");
                if (headingEl) headingEl.textContent = `¡Ya estamos en ${now.getFullYear()}! Próxima cuenta regresiva hacia ${targetYear}:`;
            } else {
                bannerEl?.classList.add("hidden");
                if (headingEl) headingEl.textContent = `Cuenta regresiva para recibir el ${targetYear} juntos`;
            }
            const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
            if (daysEl) daysEl.textContent = pad(Math.floor(totalSeconds / 86400));
            if (hoursEl) hoursEl.textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
            if (minutesEl) minutesEl.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
            if (secondsEl) secondsEl.textContent = pad(totalSeconds % 60);
        };
        updateTimer();
        window.setInterval(updateTimer, 1000);
    }
    initQuoteCarousel() {
        const quoteText = document.getElementById("carousel-quote-text");
        const quoteMeta = document.getElementById("carousel-quote-meta");
        const prevBtn = document.getElementById("btn-quote-prev");
        const randomBtn = document.getElementById("btn-quote-random");
        const nextBtn = document.getElementById("btn-quote-next");
        const renderQuote = () => {
            if (quoteText) quoteText.textContent = ROMANTIC_QUOTES[this.currentQuoteIndex];
            if (quoteMeta) quoteMeta.textContent = `Frase ${this.currentQuoteIndex + 1} de ${ROMANTIC_QUOTES.length}`;
        };
        prevBtn?.addEventListener("click", () => {
            this.currentQuoteIndex = (this.currentQuoteIndex - 1 + ROMANTIC_QUOTES.length) % ROMANTIC_QUOTES.length;
            renderQuote();
        });
        nextBtn?.addEventListener("click", () => {
            this.currentQuoteIndex = (this.currentQuoteIndex + 1) % ROMANTIC_QUOTES.length;
            renderQuote();
        });
        randomBtn?.addEventListener("click", () => {
            if (ROMANTIC_QUOTES.length <= 1) return;
            let nextIndex = this.currentQuoteIndex;
            while (nextIndex === this.currentQuoteIndex) nextIndex = Math.floor(Math.random() * ROMANTIC_QUOTES.length);
            this.currentQuoteIndex = nextIndex;
            renderQuote();
        });
        renderQuote();
    }
    initGalleryLightbox() {
        const modal = document.getElementById("lightbox-modal");
        const modalImg = document.getElementById("lightbox-img");
        const modalCaption = document.getElementById("lightbox-caption");
        const closeBtn = document.getElementById("btn-lightbox-close");
        const cards = document.querySelectorAll(".photo-card");
        if (!modal || !modalImg || !modalCaption) return;
        const openLightbox = (card) => {
            this.lastOpenedTrigger = card;
            modalImg.src = card.dataset.full || card.querySelector("img")?.src || "";
            modalImg.alt = card.querySelector("img")?.alt || card.dataset.caption || "";
            modalCaption.textContent = card.dataset.caption || "";
            modal.classList.remove("hidden");
            document.body.style.overflow = "hidden";
            closeBtn?.focus();
        };
        const closeLightbox = () => {
            if (modal.classList.contains("hidden")) return;
            modal.classList.add("hidden");
            document.body.style.overflow = "";
            modalImg.src = "";
            this.lastOpenedTrigger?.focus();
        };
        cards.forEach((card) => {
            card.addEventListener("click", () => openLightbox(card));
            card.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openLightbox(card);
                }
            });
        });
        closeBtn?.addEventListener("click", closeLightbox);
        modal.addEventListener("click", (event) => {
            if (event.target?.dataset.closeLightbox === "true") closeLightbox();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeLightbox();
        });
    }
    initSurpriseNote() {
        const surpriseBtn = document.getElementById("btn-surprise");
        const surpriseNote = document.getElementById("surprise-note");
        surpriseBtn?.addEventListener("click", () => {
            if (!surpriseNote) return;
            const isHidden = surpriseNote.classList.toggle("hidden");
            surpriseBtn.setAttribute("aria-expanded", String(!isHidden));
            surpriseBtn.textContent = isHidden ? "🎁 Abrir tu regalo sorpresa de Año Nuevo" : "✨ Ocultar regalo sorpresa";
        });
    }
}
document.addEventListener("DOMContentLoaded", () => {
    new NewYearLoveApp();
});