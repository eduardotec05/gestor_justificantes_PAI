/* ==========================================================================
   SIJAF — Ultra-Minimalist Apple & Meta Keynote Controller
   ========================================================================== */

const AURORA_STATES = [
  { color: "radial-gradient(circle, #2997ff 0%, #5e5ce6 45%, transparent 70%)", top: "-18%", left: "16%" },
  { color: "radial-gradient(circle, #0064e0 0%, #2997ff 45%, transparent 70%)", top: "12%", left: "22%" },
  { color: "radial-gradient(circle, #ff453a 0%, #ff9f0a 45%, transparent 70%)", top: "8%", left: "18%" },
  { color: "radial-gradient(circle, #2997ff 0%, #30d158 45%, transparent 70%)", top: "-12%", left: "20%" },
  { color: "radial-gradient(circle, #5e5ce6 0%, #2997ff 45%, transparent 70%)", top: "15%", left: "15%" },
  { color: "radial-gradient(circle, #2997ff 0%, #64d2ff 45%, transparent 70%)", top: "10%", left: "24%" },
  { color: "radial-gradient(circle, #ff9f0a 0%, #2997ff 45%, transparent 70%)", top: "14%", left: "18%" },
  { color: "radial-gradient(circle, #30d158 0%, #2997ff 45%, transparent 70%)", top: "8%", left: "22%" },
  { color: "radial-gradient(circle, #5e5ce6 0%, #0064e0 45%, transparent 70%)", top: "12%", left: "16%" },
  { color: "radial-gradient(circle, #2997ff 0%, #5e5ce6 45%, transparent 70%)", top: "16%", left: "20%" },
  { color: "radial-gradient(circle, #64d2ff 0%, #30d158 45%, transparent 70%)", top: "10%", left: "18%" },
  { color: "radial-gradient(circle, #30d158 0%, #0064e0 45%, transparent 70%)", top: "14%", left: "22%" },
  { color: "radial-gradient(circle, #2997ff 0%, #ff9f0a 45%, transparent 70%)", top: "10%", left: "20%" },
  { color: "radial-gradient(circle, #2997ff 0%, #5e5ce6 45%, transparent 70%)", top: "-10%", left: "18%" },
  { color: "radial-gradient(circle, #0064e0 0%, #64d2ff 45%, transparent 70%)", top: "12%", left: "20%" }
];

document.addEventListener("DOMContentLoaded", () => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dotsWrap = document.getElementById("ctrlDots");
  const prevBtn = document.getElementById("btnPrev");
  const nextBtn = document.getElementById("btnNext");
  const fullBtn = document.getElementById("btnFull");
  const aurora = document.getElementById("auroraGlow");

  let current = 0;
  let wheelLock = false;

  slides.forEach((_, idx) => {
    const dot = document.createElement("div");
    dot.className = `ctrl-dot ${idx === 0 ? "active" : ""}`;
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      goTo(idx);
    });
    dotsWrap.appendChild(dot);
  });

  const dots = Array.from(dotsWrap.children);

  function goTo(index) {
    if (index < 0 || index >= slides.length) return;
    current = index;

    slides.forEach((s, i) => {
      s.classList.remove("active", "prev");
      if (i === current) s.classList.add("active");
      else if (i < current) s.classList.add("prev");
    });

    dots.forEach((d, i) => d.classList.toggle("active", i === current));

    const state = AURORA_STATES[current % AURORA_STATES.length];
    if (aurora && state) {
      aurora.style.background = state.color;
      aurora.style.top = state.top;
      aurora.style.left = state.left;
    }
  }

  prevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    goTo(current - 1);
  });

  nextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    goTo(current + 1);
  });

  fullBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  // Click anywhere on right/left side of stage to advance/back like Keynote
  document.querySelector(".keynote-stage").addEventListener("click", (e) => {
    if (e.target.closest(".keynote-controls")) return;
    if (e.clientX > window.innerWidth * 0.3) {
      goTo(current + 1);
    } else {
      goTo(current - 1);
    }
  });

  // Keyboard Navigation
  window.addEventListener("keydown", (e) => {
    if (["ArrowRight", " ", "PageDown", "Enter"].includes(e.key)) {
      e.preventDefault();
      goTo(current + 1);
    } else if (["ArrowLeft", "Backspace", "PageUp"].includes(e.key)) {
      e.preventDefault();
      goTo(current - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(slides.length - 1);
    } else if (e.key.toLowerCase() === "f") {
      fullBtn.click();
    }
  });

  // Smooth Trackpad / Wheel Swipe
  window.addEventListener("wheel", (e) => {
    if (wheelLock || Math.abs(e.deltaY) < 28) return;
    wheelLock = true;
    if (e.deltaY > 0) goTo(current + 1);
    else goTo(current - 1);
    setTimeout(() => { wheelLock = false; }, 720);
  }, { passive: true });

  goTo(0);
});
