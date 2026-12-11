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
      flavorBurst();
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

/* Extra motion: parallax, letter wobble, flavor burst, counters.
   All GSAP, all skipped for reduced-motion users. */
if (hasGsap && !prefersReducedMotion) {
  initHeroParallax();
  initLetterWobble();
  initCounters();
}

/* Bag and stickers drift with the mouse, title leans back. */
function initHeroParallax() {
  const bagX = gsap.quickTo(".hero-bag", "x", { duration: 0.7, ease: "power3.out" });
  const titleX = gsap.quickTo(".hero-title", "x", { duration: 1, ease: "power3.out" });
  const stickerX = gsap.quickTo(".sticker", "x", { duration: 0.9, ease: "power3.out" });

  window.addEventListener("pointermove", (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    bagX(x * 36);
    titleX(x * -20);
    stickerX(x * 16);
  }, { passive: true });
}

/* Letters keep breathing on a slow wave, and jump on hover. */
function initLetterWobble() {
  document.querySelectorAll(".hero-title .letter").forEach((letter, index) => {
    gsap.to(letter, {
      y: "+=7",
      duration: 1.5 + (index % 3) * 0.25,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      delay: index * 0.09,
    });

    letter.addEventListener("pointerenter", () => {
      gsap.fromTo(letter,
        { scale: 1.22 },
        { scale: 1, duration: 0.55, ease: "elastic.out(1, 0.35)" });
    });
  });
}

/* Spec numbers count up when they scroll into view. */
function initCounters() {
  if (typeof window.ScrollTrigger === "undefined") return;

  document.querySelectorAll(".spec strong").forEach((el) => {
    const match = el.textContent.match(/^(\d+)(.*)$/);
    if (!match) return;

    const target = Number(match[1]);
    const suffix = match[2];
    const counter = { value: 0 };

    gsap.to(counter, {
      value: target,
      duration: 1.2,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => { el.textContent = Math.round(counter.value) + suffix; },
    });
  });
}

/* Confetti burst from the bag on every flavor switch. */
function flavorBurst() {
  if (!hasGsap || prefersReducedMotion) return;

  const hero = document.querySelector(".hero");
  const bag = document.querySelector(".hero-bag").getBoundingClientRect();
  const heroRect = hero.getBoundingClientRect();
  const colors = ["#ff2e9a", "#a6f200", "#ffffff", "#111111"];

  for (let i = 0; i < 26; i++) {
    const piece = document.createElement("span");
    piece.className = "burst-piece";
    const size = 7 + Math.random() * 9;
    piece.style.width = size + "px";
    piece.style.height = size * (0.5 + Math.random()) + "px";
    piece.style.background = colors[i % colors.length];
    piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "3px";
    piece.style.left = (bag.left - heroRect.left + bag.width / 2) + "px";
    piece.style.top = (bag.top - heroRect.top + bag.height / 2) + "px";
    hero.appendChild(piece);

    gsap.to(piece, {
      x: (Math.random() - 0.5) * 560,
      y: (Math.random() - 0.72) * 480,
      rotation: (Math.random() - 0.5) * 540,
      autoAlpha: 0,
      duration: 0.9 + Math.random() * 0.5,
      ease: "power2.out",
      onComplete: () => piece.remove(),
    });
  }
}

/* Stickers float and tilt on their own loops, out of sync. */
if (hasGsap && !prefersReducedMotion) {
  document.querySelectorAll(".sticker").forEach((sticker, index) => {
    gsap.to(sticker, {
      y: index === 0 ? -18 : 16,
      rotation: index === 0 ? "+=6" : "-=6",
      duration: 2.2 + index * 0.5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      delay: 1.2 + index * 0.4,
    });
  });
}

/* Crunch-O-Meter: the slider shakes the bag and inflates the word.
   The bag follows whichever flavor is active in the hero. */
(function initMeter() {
  const range = document.getElementById("meterRange");
  const bag = document.getElementById("meterBag");
  const word = document.getElementById("meterWord");
  const label = document.getElementById("meterLabel");
  if (!range || !bag || !word || !label) return;

  const flavorBags = {
    "acid-lime": "assets/bag-acid-lime.webp",
    "pink-punch": "assets/bag-pink-punch.webp",
    "berry-riot": "assets/bag-berry-riot.webp",
  };
  new MutationObserver(() => {
    bag.src = flavorBags[document.body.dataset.flavor];
  }).observe(document.body, { attributes: true, attributeFilter: ["data-flavor"] });

  const levels = [
    [15, "Library-safe. Barely a crunch."],
    [40, "Office-crunch level"],
    [65, "The whole floor heard that."],
    [88, "Neighbors are filing a complaint."],
    [101, "FULL RIOT. Security has been called."],
  ];

  let shake = null;
  let burstDone = false;

  function apply() {
    const value = Number(range.value);
    label.textContent = levels.find(([max]) => value < max)[1];
    word.style.transform = `scale(${0.82 + value / 220}) rotate(${(value - 50) / 28}deg)`;

    if (shake) shake.kill();
    if (hasGsap && !prefersReducedMotion && value > 4) {
      const amp = value / 9;
      shake = gsap.to(bag, {
        x: amp, rotation: amp / 2.4,
        duration: Math.max(0.035, 0.16 - value / 900),
        ease: "none", yoyo: true, repeat: -1,
      });
    } else {
      bag.style.transform = "";
    }

    if (value >= 100 && !burstDone) {
      burstDone = true;
      flavorBurst();
    }
    if (value < 92) burstDone = false;
  }

  range.addEventListener("input", apply);
  apply();
})();
