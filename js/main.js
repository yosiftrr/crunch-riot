/*
  CRUNCH RIOT
  Warped type, a flavor switcher that recolors the whole page,
  and a catch-the-chips game that pays out a scratch-card code.

  Progressive enhancement: without GSAP the page still shows and
  the flavor buttons still work, just without the spin. Every
  animation is skipped for reduced-motion users.
*/

const FLAVORS = {
  "acid-lime":  { name: "Acid Lime",  line: "Zesty. Tangy. Loud enough to hear.",   bag: "assets/bag-acid-lime.webp" },
  "pink-punch": { name: "Pink Punch", line: "Hot, sweet, and slightly unhinged.",   bag: "assets/bag-pink-punch.webp" },
  "berry-riot": { name: "Berry Riot", line: "Spicy berry heat. Addictively bold.",  bag: "assets/bag-berry-riot.webp" },
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGsap = typeof window.gsap !== "undefined";
const hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== "undefined";
const canAnimate = hasGsap && !prefersReducedMotion;

warpTitle();
initFlavorPicker();
initFlavorCards();
initDropForm();
initGame();

if (canAnimate) {
  playEntrance();
  initHeroParallax();
  initLetterWobble();
  floatStickers();
}
if (canAnimate && hasScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  revealOnScroll();
  initCounters();
}

/* ---------- Hero ---------- */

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

      const wave = Math.sin(index * 1.15);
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

/* Stickers float and tilt on their own loops, out of sync. */
function floatStickers() {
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

/* Confetti burst from the bag on every flavor switch and game win. */
function flavorBurst() {
  if (!canAnimate) return;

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

/* ---------- Flavor switching ---------- */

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

      /* Page colors swap through CSS variables on body[data-flavor]. */
      swapBag(current, next, () => { switching = false; });
      flavorBurst();
      current = next;
      document.body.dataset.flavor = next;
      document.getElementById("flavorName").textContent = FLAVORS[next].name;
      document.getElementById("flavorLine").textContent = FLAVORS[next].line;
    });
  });
}

/* Old bag spins out, new bag spins in. Both live in one fixed-size
   stage, so the swap never shifts the layout. */
function swapBag(from, to, done) {
  const oldBag = document.querySelector(`[data-bag="${from}"]`);
  const newBag = document.querySelector(`[data-bag="${to}"]`);

  if (!canAnimate) {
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

/* Tapping a flavor card flips the whole page to that flavor
   and takes you back to the hero to see it. */
function initFlavorCards() {
  document.querySelectorAll("[data-card]").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelector(`[data-flavor-btn="${card.dataset.card}"]`).click();
      document.querySelector(".hero").scrollIntoView({ behavior: "smooth" });
    });
  });
}

/* Keep an image showing whichever flavor is active. */
function followFlavor(img) {
  new MutationObserver(() => {
    img.src = FLAVORS[document.body.dataset.flavor].bag;
  }).observe(document.body, { attributes: true, attributeFilter: ["data-flavor"] });
}

/* ---------- Scroll motion ---------- */

/* Sections below the hero fade up on scroll (fail-visible). */
function revealOnScroll() {
  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.from(el, {
      y: 44, autoAlpha: 0, duration: 0.7, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
}

/* Spec numbers count up when they scroll into view. */
function initCounters() {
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

/* ---------- Drop signup ---------- */

/* No backend, just a confirmation in place. */
function initDropForm() {
  document.getElementById("dropForm").addEventListener("submit", (event) => {
    event.preventDefault();
    document.getElementById("dropNote").textContent =
      "You are in. First drop alert is yours — stay loud.";
    event.target.reset();
  });
}

/* ---------- Catch the Crunch game ---------- */

/* Catch 15 chips in 20 seconds, dodge the chilies (-2 each).
   The bag only follows the pointer while a game is running,
   and the cursor hides only then too. */
function initGame() {
  const arena = document.getElementById("arena");
  if (!arena) return;

  const catcher = document.getElementById("catcher");
  const scoreEl = document.getElementById("gameScore");
  const timeEl = document.getElementById("gameTime");
  const overlay = document.getElementById("gameOverlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayCopy = document.getElementById("overlayCopy");
  const startBtn = document.getElementById("gameStart");
  const scratchWrap = document.getElementById("scratchWrap");

  const TARGET = 15;
  const DURATION = 20;
  let playing = false;
  let score = 0;
  let timeLeft = DURATION;
  let spawnTimer = null;
  let clockTimer = null;
  let drops = [];

  followFlavor(catcher);

  arena.addEventListener("pointermove", (event) => {
    if (!playing) return;
    const rect = arena.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - rect.left, 60), rect.width - 60);
    catcher.style.left = x + "px";
  });

  function updateHud() {
    scoreEl.textContent = `Chips ${score} / ${TARGET}`;
    timeEl.textContent = timeLeft + "s";
  }

  function spawnDrop() {
    const isChili = Math.random() < 0.22;
    const drop = document.createElement("div");
    drop.className = isChili ? "chili-drop" : "chip-drop";
    const rect = arena.getBoundingClientRect();
    drop.style.left = (30 + Math.random() * (rect.width - 90)) + "px";
    arena.appendChild(drop);

    drops.push({
      el: drop, isChili,
      y: -60,
      /* Falls faster as the clock runs down. */
      speed: 2.6 + Math.random() * 2.2 + (DURATION - timeLeft) * 0.09,
      spin: (Math.random() - 0.5) * 5,
      angle: Math.random() * 360,
    });
  }

  function gameLoop() {
    if (!playing) return;
    const arenaRect = arena.getBoundingClientRect();
    const catcherRect = catcher.getBoundingClientRect();

    drops = drops.filter((drop) => {
      drop.y += drop.speed;
      drop.angle += drop.spin;
      drop.el.style.transform = `translateY(${drop.y}px) rotate(${drop.angle}deg)`;

      const dropRect = drop.el.getBoundingClientRect();
      const caught =
        dropRect.bottom >= catcherRect.top + 26 &&
        dropRect.bottom <= catcherRect.top + 96 &&
        dropRect.right > catcherRect.left + 14 &&
        dropRect.left < catcherRect.right - 14;

      if (caught) {
        score = Math.max(0, score + (drop.isChili ? -2 : 1));
        updateHud();
        if (canAnimate) {
          gsap.fromTo(catcher, { scale: 1.12 }, { scale: 1, duration: 0.25, ease: "back.out(3)" });
        }
        drop.el.remove();
        if (score >= TARGET) endGame(true);
        return false;
      }
      if (drop.y > arenaRect.height + 70) {
        drop.el.remove();
        return false;
      }
      return true;
    });

    if (playing) requestAnimationFrame(gameLoop);
  }

  function clearDrops() {
    drops.forEach((drop) => drop.el.remove());
    drops = [];
  }

  function startGame() {
    score = 0;
    timeLeft = DURATION;
    playing = true;
    arena.classList.add("playing");
    overlay.hidden = true;
    scratchWrap.hidden = true;
    clearDrops();
    updateHud();

    spawnTimer = setInterval(spawnDrop, 620);
    clockTimer = setInterval(() => {
      timeLeft -= 1;
      updateHud();
      if (timeLeft <= 0) endGame(score >= TARGET);
    }, 1000);
    requestAnimationFrame(gameLoop);
  }

  function endGame(won) {
    playing = false;
    arena.classList.remove("playing");
    clearInterval(spawnTimer);
    clearInterval(clockTimer);
    clearDrops();

    if (won) {
      overlayTitle.textContent = "You Win!";
      overlayCopy.textContent = "Your scratch card is below. Go on, scratch it.";
      startBtn.textContent = "Play Again";
      scratchWrap.hidden = false;
      initScratchCard();
      flavorBurst();
      scratchWrap.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      overlayTitle.textContent = "So Close";
      overlayCopy.textContent = `You caught ${score} of ${TARGET}. One more run?`;
      startBtn.textContent = "Try Again";
    }
    overlay.hidden = false;
  }

  startBtn.addEventListener("click", startGame);
  updateHud();
}

/* ---------- Scratch card ---------- */

/* Silver layer painted over the code, erased with the pointer.
   Past ~30% scratched, the rest clears itself and copy unlocks. */
function initScratchCard() {
  const canvas = document.getElementById("scratchCanvas");
  const copyBtn = document.getElementById("copyCode");
  const note = document.getElementById("scratchNote");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#c9c9c9");
  gradient.addColorStop(0.5, "#f2f2f2");
  gradient.addColorStop(1, "#a8a8a8");
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#111";
  ctx.font = "900 30px 'Archivo Black', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SCRATCH HERE", canvas.width / 2, canvas.height / 2 + 10);

  canvas.style.opacity = "1";
  canvas.style.pointerEvents = "auto";
  copyBtn.hidden = true;
  note.textContent = "Scratch with your mouse or finger to reveal your code.";

  let scratching = false;
  let revealed = false;
  let moves = 0;

  function scratchAt(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  function checkReveal() {
    if (revealed) return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    for (let i = 3; i < pixels.length; i += 64) {
      if (pixels[i] === 0) clear += 1;
    }
    if (clear / (pixels.length / 64) > 0.3) {
      revealed = true;
      canvas.style.transition = "opacity 0.5s ease";
      canvas.style.opacity = "0";
      canvas.style.pointerEvents = "none";
      copyBtn.hidden = false;
      note.textContent = "Code unlocked. Use it on your first order.";
    }
  }

  canvas.onpointerdown = (event) => { scratching = true; scratchAt(event); };
  canvas.onpointermove = (event) => {
    if (!scratching) return;
    scratchAt(event);
    moves += 1;
    if (moves % 14 === 0) checkReveal();
  };
  window.onpointerup = () => { if (scratching) { scratching = false; checkReveal(); } };

  copyBtn.onclick = async () => {
    const code = document.getElementById("discountCode").textContent;
    try {
      await navigator.clipboard.writeText(code);
      copyBtn.textContent = "Copied!";
    } catch {
      copyBtn.textContent = code;
    }
    setTimeout(() => { copyBtn.textContent = "Copy Code"; }, 2200);
  };
}
