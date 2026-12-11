/*
  CRUNCH RIOT — hero
  Warped type + a flavor switcher that recolors the whole page.
  Progressive enhancement: without GSAP the page still shows and
  the flavor buttons still work, just without the spin.
*/

const FLAVORS = {
  "acid-lime":  { name: "Acid Lime",  line: "Zesty. Tangy. Loud enough to hear." },
  "pink-punch": { name: "Pink Punch", line: "Hot, sweet, and slightly unhinged." },
  "berry-riot": { name: "Berry Riot", line: "Spicy berry heat. Addictively bold." },
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGsap = typeof window.gsap !== "undefined";

warpTitle();
initFlavorPicker();
if (hasGsap && !prefersReducedMotion) playEntrance();

/* Split each word into letters and push every letter off the
   baseline with its own rotation and scale — that is the warp. */
function warpTitle() {
  document.querySelectorAll(".hero-title .word").forEach((word) => {
    const letters = word.dataset.word.split("");
    word.textContent = "";

    letters.forEach((letter, index) => {
      const span = document.createElement("span");
      span.className = "letter";
      span.textContent = letter;

      const wave = Math.sin(index * 1.15) ;
      span.style.transform =
        `translateY(${wave * 0.055}em) rotate(${wave * 7}deg) scaleY(${1 + Math.abs(wave) * 0.16})`;

      word.appendChild(span);
    });
  });
}

function playEntrance() {
  const tl = gsap.timeline({ defaults: { ease: "back.out(1.6)" } });

  tl.from(".nav", { y: -30, autoAlpha: 0, duration: 0.5, ease: "power3.out" }, 0)
    .from(".hero-kicker", { scale: 0, rotation: -14, duration: 0.5 }, 0.1)
    .from(".hero-title .letter", {
      yPercent: 60, autoAlpha: 0, scale: 0.4,
      duration: 0.65, stagger: 0.045,
    }, 0.15)
    .from(".hero-bag", { y: 120, rotation: 8, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, 0.45)
    .from(".sticker", { scale: 0, duration: 0.45, stagger: 0.12 }, 0.8)
    .from(".hero-bottom > *", { y: 26, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, 0.75);

  /* The bag never sits still. */
  gsap.to(".hero-bag", {
    y: -14, rotation: -2.5,
    duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.4,
  });
}

function initFlavorPicker() {
  const buttons = document.querySelectorAll("[data-flavor-btn]");
  let current = "acid-lime";
  let switching = false;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.flavorBtn;
      if (next === current || switching) return;
      switching = true;

      buttons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active);
      });

      swapBag(current, next, () => { switching = false; });
      current = next;
      document.body.dataset.flavor = next;
      document.getElementById("flavorName").textContent = FLAVORS[next].name;
      document.getElementById("flavorLine").textContent = FLAVORS[next].line;
    });
  });
}

/* Old bag spins out, new bag spins in. The page colors swap
   through CSS variables on body[data-flavor]. */
function swapBag(from, to, done) {
  const oldBag = document.querySelector(`[data-bag="${from}"]`);
  const newBag = document.querySelector(`[data-bag="${to}"]`);

  if (!hasGsap || prefersReducedMotion) {
    oldBag.classList.remove("is-active");
    newBag.classList.add("is-active");
    done();
    return;
  }

  gsap.to(oldBag, {
    rotationY: 90, scale: 0.82, duration: 0.28, ease: "power2.in",
    onComplete: () => {
      oldBag.classList.remove("is-active");
      gsap.set(oldBag, { clearProps: "all" });
      newBag.classList.add("is-active");
      gsap.fromTo(newBag,
        { rotationY: -90, scale: 0.82 },
        { rotationY: 0, scale: 1, duration: 0.45, ease: "back.out(1.4)", onComplete: done });
    },
  });
}

/* Sections below the hero fade up on scroll (fail-visible). */
if (hasGsap && !prefersReducedMotion && typeof window.ScrollTrigger !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.from(el, {
      y: 44, autoAlpha: 0, duration: 0.7, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
}

/* Tapping a flavor card flips the whole page to that flavor
   and takes you back to the hero to see it. */
document.querySelectorAll("[data-card]").forEach((card) => {
  card.addEventListener("click", () => {
    document.querySelector(`[data-flavor-btn="${card.dataset.card}"]`).click();
    document.querySelector(".hero").scrollIntoView({ behavior: "smooth" });
  });
});

/* Drop signup: no backend, just a confirmation in place. */
document.getElementById("dropForm").addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("dropNote").textContent =
    "You are in. First drop alert is yours — stay loud.";
  event.target.reset();
});
