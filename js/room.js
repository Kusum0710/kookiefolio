/* Brings the room to life: clouds, rain, yarn, and whatever Kookie is thinking about. */
const Room = (() => {
  const W = 320, H = 180, FLOOR = 172, FPS = 10;
  const stage = document.getElementById("stage");
  const room = document.getElementById("room");
  const ctx = document.getElementById("scene").getContext("2d");
  const thought = document.getElementById("thought");
  const says = document.getElementById("says");
  const kookieSpot = document.querySelector(".kookie");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Kookie gets interested in everything. Add your own thoughts here.
  const INTERESTS = [
    { x: 64, say: ["one more tab. just one.", "who wrote this bug. oh. me."] },
    { x: 34, say: ["he's a wizard. I'm a cat. equal.", "swish and nap."] },
    { x: 96, say: ["is this song about me?", "next song. no, go back."] },
    { x: 126, say: ["the capybara understands me."] },
    { x: 158, say: ["it needs more purple.", "I could paint that. I will paint that."] },
    { x: 186, say: ["that cloud is a samosa.", "good light. nobody move."] },
    { x: 246, say: ["I could crochet a hat. for the plant."] },
    { x: 284, say: ["movie? movie.", "is it snack time or am I sad?"] },
  ];

  const cat = { x: 200, y: FLOOR - 4, pose: "sit", flip: false, frame: 0, blink: false, goal: null, wait: FPS * 4 };
  const yarn = { x: 224, vx: 0, spin: 0, out: false };
  const clouds = [{ x: 150, y: 24, w: 16 }, { x: 186, y: 32, w: 22 }, { x: 212, y: 19, w: 12 }];
  const drops = Array.from({ length: 34 }, () => ({ x: Math.random() * 68, y: Math.random() * 50 }));
  const bits = []; // hearts and music notes
  let raining = false, playing = false, tick = 0, sayTimer;

  const background = document.createElement("canvas");
  background.width = W; background.height = H;
  Art.room(background.getContext("2d"));

  /* ---------- sizing: whole device pixels, so the art stays crisp ---------- */
  function resize() {
    const small = innerWidth < 960, dpr = devicePixelRatio || 1;
    const top = document.querySelector(".bar").offsetHeight;
    const fit = small ? Math.max(1.9, (innerHeight * 0.62) / H) : Math.min(innerWidth / W, (innerHeight - top) / H);
    const scale = Math.max(small ? 1.9 : Math.ceil(3 * dpr) / dpr, Math.floor(fit * dpr) / dpr);
    const css = document.documentElement.style;
    css.setProperty("--s", scale + "px");
    css.setProperty("--gap", (small ? 0 : Math.max(0, Math.round((innerHeight - top - scale * H) * 0.45))) + "px");
    place(kookieSpot, cat.x - 13, cat.y - 19, 26, 20);
  }
  function place(el, x, y, w, h) {
    el.style.left = (x / W) * 100 + "%"; el.style.top = (y / H) * 100 + "%";
    el.style.width = (w / W) * 100 + "%"; el.style.height = (h / H) * 100 + "%";
  }
  function bubble(el, text, x, y) {
    el.textContent = text; el.hidden = false;
    // Keep the bubble on the stage, whatever its width.
    const half = (el.offsetWidth / 2 / stage.offsetWidth) * W + 3;
    el.style.left = (Math.min(W - half, Math.max(half, x)) / W) * 100 + "%";
    el.style.top = ((y - 3) / H) * 100 + "%";
  }
  function say(text, x, y) {
    thought.hidden = true;
    bubble(says, text, x, y);
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { says.hidden = true; }, 1800 + text.length * 55);
  }

  /* ---------- Kookie ---------- */
  function goTo(goal) { cat.goal = goal; cat.pose = "walk"; thought.hidden = true; }
  function rest(seconds, pose = "sit") { cat.pose = pose; cat.wait = seconds * FPS; cat.goal = null; }

  function arrive() {
    const goal = cat.goal;
    if (goal.nap) return rest(10, "sleep");
    if (goal.yarn) {
      yarn.vx = (yarn.x > 170 ? -1 : 1) * (3 + Math.random() * 2);
      cat.chases = (cat.chases || 0) + 1;
      if (cat.chases < 4) return rest(0.5);
      cat.chases = 0;
      return rest(3);
    }
    cat.explored = true; // no naps before the first idea
    rest(4 + Math.random() * 3);
    if (says.hidden) bubble(thought, pick(goal.say), cat.x, cat.y - 21);
  }

  function think() {
    cat.frame++;
    cat.blink = cat.frame % 34 < 2;
    if (cat.pose === "walk") {
      const target = cat.goal.yarn ? yarn.x : cat.goal.x;
      const gap = target - cat.x, speed = cat.goal.yarn ? 5 : 2.4;
      cat.flip = gap < 0;
      if (Math.abs(gap) <= (cat.goal.yarn ? 14 : speed)) arrive();
      else cat.x += Math.sign(gap) * speed;
    } else if (--cat.wait <= 0) {
      thought.hidden = true;
      if (yarn.out && cat.chases > 0) goTo({ yarn: true });
      else if (cat.explored && Math.random() < 0.16) goTo({ x: 202, nap: true });
      else goTo(pick(INTERESTS.filter((i) => Math.abs(i.x - cat.x) > 20)));
    }
    place(kookieSpot, cat.x - 13, cat.y - 19, 26, 20);
  }

  /* ---------- drawing ---------- */
  const HEART = [".C.C.", "CCCCC", "CCCCC", ".CCC.", "..C.."];
  const NOTE = ["..MM", "..M.", "..M.", "MMM.", "MM.."];

  function draw() {
    const r = Art.pen(ctx), v = Art.WINDOW;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(background, 0, 0);

    ctx.save(); ctx.beginPath(); ctx.rect(v.x, v.y, v.w, v.h); ctx.clip();
    clouds.forEach((c) => {
      const ink = raining ? "P" : "M";
      r(c.x, c.y, c.w, 3, ink); r(c.x + 3, c.y - 2, c.w - 8, 2, ink); r(c.x + 5, c.y - 3, 5, 1, ink);
    });
    if (raining) drops.forEach((d) => r(v.x + d.x, v.y + d.y, 1, 4, "M"));
    ctx.restore();
    Art.windowFrame(ctx);

    if (tick % 10 < 5) r(66, 92, 2, 2, "C"); // laptop cursor
    if (yarn.out) {
      const y = cat.y - 8;
      Art.line(ctx, 244, 150, yarn.x, y + 7, "M");
      r(yarn.x - 4, y, 8, 8, "M"); r(yarn.x - 3, y - 1, 6, 10, "M");
      Art.line(ctx, yarn.x - 3 + (yarn.spin % 3), y + 6, yarn.x + 2, y + (yarn.spin % 3), "C");
    }
    Art.kookie(ctx, cat);
    if (cat.pose === "sleep") {
      const z = Math.floor(tick / 8) % 3;
      for (let i = 0; i <= z; i++) Art.sprite(ctx, ["MMM", "..M", ".M.", "M..", "MMM"], cat.x - 14 - i * 5, cat.y - 18 - i * 6);
    }
    bits.forEach((b) => Art.sprite(ctx, b.art, b.x + Math.sin(b.age / 3) * 2, b.y - b.age));
  }

  function step() {
    tick++;
    clouds.forEach((c) => { if (tick % 5 === 0 && (c.x += 1) > 224) c.x = 150 - c.w; });
    if (raining) drops.forEach((d) => { d.y += 6; if (d.y > 50) { d.y = -4; d.x = Math.random() * 68; } });
    if (Math.abs(yarn.vx) > 0.2) {
      yarn.x += yarn.vx * 2; yarn.vx *= 0.88; yarn.spin++;
      if (yarn.x < 14 || yarn.x > 306) { yarn.x = Math.max(14, Math.min(306, yarn.x)); yarn.vx *= -1; }
    }
    if (playing && tick % 9 === 0) bits.push({ art: NOTE, x: 90 + Math.random() * 8, y: 86, age: 0 });
    bits.forEach((b) => b.age++);
    while (bits.length && bits[0].age > 20) bits.shift();
    think();
    draw();
  }

  let last = 0;
  function loop(now) {
    if (now - last > 1000 / FPS) { last = now; step(); }
    if (!calm.matches) requestAnimationFrame(loop);
  }
  const redraw = () => { if (calm.matches) draw(); };

  /* ---------- poking ---------- */
  const count = {};
  const next = (key, lines) => lines[(count[key] = (count[key] ?? -1) + 1) % lines.length];
  const POKES = {
    kookie() {
      if (!calm.matches) for (let i = 0; i < 3; i++) bits.push({ art: HEART, x: cat.x - 12 + i * 9, y: cat.y - 22, age: -i * 2 });
      if (cat.pose !== "sleep") rest(4);
      say(next("kookie", ["prrrrr.", "again. but slower.", "I was having an idea. it's gone now. keep going.", "I'm not crying, you're crying."]), cat.x, cat.y - 21);
    },
    yarn() {
      yarn.out = true;
      if (calm.matches) { yarn.x = 224; say("Kookie has seen it.", 244, 128); return redraw(); }
      if (Math.abs(yarn.vx) < 0.5) yarn.vx = yarn.x > 160 ? -6 : 6;
      cat.chases = 1;
      goTo({ yarn: true });
      say("YARN.", cat.x, cat.y - 21);
    },
    window() { raining = !raining; say(raining ? "Kolkata weather, installed." : "Okay, laundry can go back out.", 187, 60); redraw(); },
    wizard() { say(next("wizard", ["Mischief managed. Mostly.", "He failed Potions and still got a franchise.", "10 points to whoever hires Kusum."]), 34, 80); },
    lipbalm() { say(next("lipbalm", ["The seventh one this year. The other six are missing.", "Load-bearing lip balm."]), 111, 91); },
    capybara() { say(next("capybara", ["Unbothered.", "Still unbothered.", "He has never missed a deadline. He has never had one."]), 109, 107); },
  };

  document.querySelectorAll(".spot").forEach((el) => {
    if (el.dataset.box) place(el, ...el.dataset.box.split(" ").map(Number));
    if (!el.textContent) el.setAttribute("aria-label", el.dataset.name);
    if (el.dataset.poke) el.addEventListener("click", () => POKES[el.dataset.poke]());
  });

  addEventListener("resize", resize);
  calm.addEventListener("change", () => { thought.hidden = true; if (!calm.matches) requestAnimationFrame(loop); });
  resize();
  if (innerWidth < 960) room.scrollLeft = (room.scrollWidth - room.clientWidth) * 0.62; // start near Kookie on phones
  draw();
  if (!calm.matches) requestAnimationFrame(loop);

  return { poke: (name) => POKES[name](), setPlaying: (on) => { playing = on; } };
})();
