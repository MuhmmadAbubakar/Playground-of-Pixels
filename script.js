gsap.registerPlugin(ScrollTrigger, Flip);

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const dur = (value) => (reduced ? 0.01 : value);

// Hero entrance
gsap.from(".hero-copy > *", {
  y: 44,
  opacity: 0,
  duration: dur(0.9),
  stagger: 0.09,
  ease: "power3.out",
});
gsap.from(".shape", {
  scale: 0.6,
  opacity: 0,
  duration: dur(0.8),
  stagger: 0.08,
  ease: "back.out(1.7)",
  delay: 0.15,
});
gsap.to(".shape-star", { rotation: 360, duration: dur(14), repeat: -1, ease: "none" });
gsap.to(".shape-logo", { y: -16, rotation: 2, duration: dur(2.4), yoyo: true, repeat: -1, ease: "sine.inOut" });
gsap.to(".shape-profile", { y: 14, duration: dur(2.8), yoyo: true, repeat: -1, ease: "sine.inOut" });

// Reveal section headings
gsap.utils.toArray(".section-head, .cta").forEach((el) => {
  gsap.from(el, {
    y: 48,
    opacity: 0,
    duration: dur(0.85),
    ease: "power3.out",
    scrollTrigger: { trigger: el, start: "top 82%" },
  });
});

// Flip layout demo
const board = document.querySelector("#flipBoard");
document.querySelectorAll("[data-layout]").forEach((button) => {
  button.addEventListener("click", () => {
    const layout = button.dataset.layout;
    const state = Flip.getState(".flip-card");
    if (layout === "shuffle") {
      [...board.children]
        .sort(() => Math.random() - 0.5)
        .forEach((card) => board.appendChild(card));
    } else {
      board.classList.toggle("is-grid", layout === "grid");
      board.classList.toggle("is-list", layout === "list");
      document.querySelectorAll("[data-layout]").forEach((b) =>
        b.classList.toggle("is-active", b === button),
      );
    }
    Flip.from(state, {
      duration: dur(0.75),
      ease: "power3.inOut",
      stagger: 0.035,
      absolute: true,
      nested: true,
    });
  });
});

// ScrollTrigger horizontal story
const track = document.querySelector("#scrollTrack");
const getScrollAmount = () => Math.max(0, track.scrollWidth - track.parentElement.clientWidth + 40);
gsap.to(track, {
  x: () => -getScrollAmount(),
  ease: "none",
  scrollTrigger: {
    trigger: ".scroll-section",
    start: "top top",
    end: () => `+=${getScrollAmount() + 500}`,
    pin: true,
    scrub: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      document.querySelector("#scrollProgress").style.width = `${self.progress * 100}%`;
    },
  },
});

// Marquee
gsap.to("#marqueeTrack", {
  xPercent: -50,
  duration: dur(18),
  repeat: -1,
  ease: "none",
});

// Drag strip with simple inertia
const viewport = document.querySelector("#dragViewport");
const strip = document.querySelector("#dragStrip");
let dragX = 0;
let startX = 0;
let startDragX = 0;
let lastX = 0;
let lastTime = 0;
let velocity = 0;
let dragging = false;
let inertiaTween;

const clampDrag = (x) => {
  const min = Math.min(0, viewport.clientWidth - strip.scrollWidth);
  return gsap.utils.clamp(min, 0, x);
};
const renderDrag = () => gsap.set(strip, { x: dragX });

viewport.addEventListener("pointerdown", (event) => {
  dragging = true;
  inertiaTween?.kill();
  startX = lastX = event.clientX;
  startDragX = dragX;
  lastTime = performance.now();
  velocity = 0;
  viewport.setPointerCapture(event.pointerId);
});
viewport.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  const now = performance.now();
  const dt = Math.max(1, now - lastTime);
  velocity = ((event.clientX - lastX) / dt) * 16.7;
  lastX = event.clientX;
  lastTime = now;
  dragX = clampDrag(startDragX + event.clientX - startX);
  renderDrag();
});
const endDrag = () => {
  if (!dragging) return;
  dragging = false;
  const target = clampDrag(dragX + velocity * 14);
  const proxy = { x: dragX };
  inertiaTween = gsap.to(proxy, {
    x: target,
    duration: dur(0.9),
    ease: "power3.out",
    onUpdate: () => {
      dragX = proxy.x;
      renderDrag();
    },
  });
};
viewport.addEventListener("pointerup", endDrag);
viewport.addEventListener("pointercancel", endDrag);

// Text lab
const demo = document.querySelector("#textDemo");
const originalText = demo.textContent;
const split = (mode) => {
  demo.textContent = "";
  const parts = mode === "words" ? originalText.split(" ") : [...originalText];
  parts.forEach((part, index) => {
    const span = document.createElement("span");
    span.className = mode === "words" ? "word" : "char";
    span.textContent = part === " " ? "\u00A0" : part;
    demo.appendChild(span);
    if (mode === "words" && index < parts.length - 1) demo.append(" ");
  });
  return demo.querySelectorAll("span");
};

const scramble = () => {
  const chars = "!<>-_\\/[]{}=+*^?#________";
  const obj = { progress: 0 };
  gsap.to(obj, {
    progress: 1,
    duration: dur(1.1),
    ease: "none",
    onUpdate: () => {
      const settled = Math.floor(obj.progress * originalText.length);
      demo.textContent =
        originalText.slice(0, settled) +
        [...originalText.slice(settled)]
          .map((c) => (c === " " ? " " : chars[Math.floor(Math.random() * chars.length)]))
          .join("");
    },
    onComplete: () => (demo.textContent = originalText),
  });
};

const textAnimations = {
  chars: () => gsap.from(split("chars"), { y: 70, opacity: 0, rotation: 8, stagger: 0.035, duration: dur(0.7), ease: "back.out(1.8)" }),
  words: () => gsap.from(split("words"), { y: 60, opacity: 0, stagger: 0.12, duration: dur(0.75), ease: "power3.out" }),
  scramble,
  alpha: () => gsap.from(split("chars"), { opacity: 0, stagger: 0.045, duration: dur(0.6), ease: "power2.out" }),
  side: () => gsap.from(split("chars"), { x: -80, opacity: 0, stagger: 0.03, duration: dur(0.7), ease: "power3.out" }),
  updown: () =>
    gsap.from(split("chars"), {
      y: (i) => (i % 2 ? 70 : -70),
      opacity: 0,
      stagger: 0.035,
      duration: dur(0.75),
      ease: "back.out(1.6)",
    }),
};

document.querySelectorAll("[data-text]").forEach((button) => {
  button.addEventListener("click", () => textAnimations[button.dataset.text]());
});

ScrollTrigger.create({
  trigger: "#text",
  start: "top 65%",
  once: true,
  onEnter: () => textAnimations.chars(),
});
