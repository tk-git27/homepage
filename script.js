/* =========================================================
   Slider
   ---------------------------------------------------------
   Ein Slider für alle Bildergalerien und die Projektübersicht.

   Markup:
     [data-slider]                 Wurzelelement
       [data-slider-prev|next]     Pfeil-Buttons (optional)
       .slider-viewport            sichtbarer Ausschnitt
         .slider-track > *         die einzelnen Slides
       [data-slider-dots]          Container für die Punkte (werden erzeugt)

   Optionen am Wurzelelement:
     data-auto-height              Höhe passt sich dem aktiven Slide an
     data-url-param="project"      Start-Slide per URL, z. B. ?project=rechnung
   ========================================================= */

const SWIPE_THRESHOLD = 50;

class Slider {

    constructor(root) {
        this.root = root;
        this.viewport = root.querySelector(".slider-viewport");
        this.track = root.querySelector(".slider-track");
        this.slides = [...this.track.children];
        this.autoHeight = root.hasAttribute("data-auto-height");
        this.index = 0;

        this.dots = this.createDots(root.querySelector("[data-slider-dots]"));

        root.querySelector("[data-slider-prev]")
            ?.addEventListener("click", () => this.previous());

        root.querySelector("[data-slider-next]")
            ?.addEventListener("click", () => this.next());

        root.addEventListener("keydown", (event) => {
            if (event.key === "ArrowLeft") this.previous();
            if (event.key === "ArrowRight") this.next();
        });

        onHorizontalSwipe(this.viewport, (direction) => {
            direction === "left" ? this.next() : this.previous();
        });

        if (this.autoHeight) {
            // Höhe auch dann korrekt halten, wenn Bilder erst später laden
            // oder sich die Fensterbreite ändert.
            new ResizeObserver(() => this.updateHeight())
                .observe(this.track);
        }

        this.show(this.initialIndex(root.dataset.urlParam), false);
    }

    createDots(container) {
        if (!container) return [];

        const label = container.dataset.label || "Slide";

        return this.slides.map((_, i) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.setAttribute("aria-label", `${label} ${i + 1}`);
            dot.addEventListener("click", () => this.show(i));
            container.append(dot);
            return dot;
        });
    }

    /** Start-Slide aus der URL lesen: Slug (data-slug) oder Zahl. */
    initialIndex(param) {
        if (!param) return 0;

        const value = new URLSearchParams(location.search).get(param);
        if (value === null) return 0;

        const bySlug = this.slides.findIndex((s) => s.dataset.slug === value);
        if (bySlug !== -1) return bySlug;

        const byNumber = Number(value);
        return Number.isInteger(byNumber) ? byNumber : 0;
    }

    show(index, animate = true) {
        const count = this.slides.length;
        this.index = ((index % count) + count) % count;

        this.track.style.transition = animate ? "" : "none";
        this.track.style.transform = `translateX(-${this.index * 100}%)`;

        this.slides.forEach((slide, i) => {
            slide.inert = i !== this.index;
        });

        this.dots.forEach((dot, i) => {
            const active = i === this.index;
            dot.classList.toggle("active", active);
            dot.setAttribute("aria-current", active);
        });

        this.updateHeight();
    }

    updateHeight() {
        if (!this.autoHeight) return;
        this.viewport.style.height = `${this.slides[this.index].offsetHeight}px`;
    }

    next() { this.show(this.index + 1); }

    previous() { this.show(this.index - 1); }
}


/* =========================================================
   Wisch-Gesten
   ========================================================= */

/**
 * Ruft callback("left" | "right") auf, wenn auf element horizontal
 * gewischt wurde. Überwiegend vertikale Bewegungen (Scrollen) werden ignoriert.
 */
function onHorizontalSwipe(element, callback, shouldIgnore = () => false) {
    let startX = 0;
    let startY = 0;
    let ignored = false;

    element.addEventListener("touchstart", (event) => {
        ignored = shouldIgnore(event);
        startX = event.changedTouches[0].screenX;
        startY = event.changedTouches[0].screenY;
    }, { passive: true });

    element.addEventListener("touchend", (event) => {
        if (ignored) return;

        const dx = event.changedTouches[0].screenX - startX;
        const dy = event.changedTouches[0].screenY - startY;

        if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;

        callback(dx < 0 ? "left" : "right");
    });
}


/* =========================================================
   Tab-Titel passend zum sichtbaren Abschnitt
   ========================================================= */

function syncTitleWithSections() {
    const sections = document.querySelectorAll("section[data-title]");
    if (!sections.length) return;

    // Aktiv ist der Abschnitt, der gerade die Bildschirmmitte schneidet.
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                document.title = entry.target.dataset.title;
            }
        }
    }, { rootMargin: "-50% 0px -50% 0px" });

    sections.forEach((section) => observer.observe(section));
}


/* =========================================================
   Unterseiten: nach rechts wischen = zurück
   ========================================================= */

function enableSwipeBack() {
    const backLink = document.querySelector("[data-back-link]");
    if (!backLink) return;

    onHorizontalSwipe(
        document,
        (direction) => {
            if (direction === "right") location.href = backLink.href;
        },
        // Innerhalb eines Sliders wird stattdessen geblättert.
        (event) => event.target.closest(".slider-viewport")
    );
}


/* =========================================================
   Start
   ========================================================= */

document.querySelectorAll("[data-slider]").forEach((root) => new Slider(root));
syncTitleWithSections();
enableSwipeBack();
