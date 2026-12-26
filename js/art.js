/* Every drawing on the site: the room and Kookie, as little rectangles.
   Colours: M moon, B mist, C lilac, P plum, N night. Kookie's greys: g, d. */
const INK = {
  M: "#F2ECF7", B: "#D9CBEA", C: "#B9A1D6", P: "#6F5A86", N: "#2C2236",
  g: "#8E8A96", d: "#5F5B68",
};

const Art = (() => {
  const pen = (ctx) => (x, y, w, h, c) => {
    ctx.fillStyle = INK[c];
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  // Draws a picture made of text. "." is see-through.
  function sprite(ctx, rows, x, y, flip = false) {
    const width = Math.max(...rows.map((r) => r.length));
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (!INK[ch]) return;
      ctx.fillStyle = INK[ch];
      ctx.fillRect(Math.round(x) + (flip ? width - 1 - i : i), Math.round(y) + j, 1, 1);
    }));
  }

  // Checkerboard shading. step 2 is half filled, 4 is sparse.
  function dither(ctx, x, y, w, h, c, step = 2) {
    ctx.fillStyle = INK[c];
    for (let j = 0; j < h; j++)
      for (let i = (j % 2) * (step / 2); i < w; i += step) ctx.fillRect(x + i, y + j, 1, 1);
  }

  function line(ctx, x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    ctx.fillStyle = INK[c];
    for (let i = 0; i <= n; i++)
      ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
  }

  /* ---------- Kookie ---------- */
  const EARS = ["..N........N..", ".NgN......NgN.", ".NggNNNNNNggN."];
  const FACE = {
    open: ["NggggddddggggN", "NgggggddgggggN", "NgCNCggggCNCgN", "NgCNCggggCNCgN"],
    shut: ["NggggddddggggN", "NgggggddgggggN", "NggggggggggggN", "NgNNNggggNNNgN"],
  };
  const CHIN = ["NggggMPPMggggN", ".NggMMMMMMggN.", "..NNNNNNNNNN.."];
  const head = (eyes) => [...EARS, ...FACE[eyes], ...CHIN];
  const SITTING = [
    "..NggMMMMggN......",
    ".NgggMMMMgggN..NN.",
    ".NgggMMMMgggN.NgdN",
    "NggggMMMMggggNNgdN",
    "NgggggMMgggggNgggN",
    "NggNggMMggNggNggN.",
    "NgMNggNNggNMgNNN..",
    ".NNNNNNNNNNNNN....",
  ];
  const BODY = [
    "..NNNNNNNNNNNNNN..",
    ".NggdggdggdggggggN",
    "NgggdggdggdggggggN",
    "NggggggggggggggggN",
    "NggggggggggggggggN",
    "NgggMMMMMMMMgggggN",
    ".NNgggggggggggNNN.",
  ];

  // x is Kookie's middle, y is the floor under the paws.
  function kookie(ctx, { x, y, pose, frame, flip, blink }) {
    const r = pen(ctx);
    if (pose === "sleep") {
      const breath = frame % 16 < 8 ? 0 : 1;
      const rows = [[6, 9], [4, 14], [2, 18], [1, 20], [0, 22], [0, 22], [0, 22], [1, 20]];
      rows.forEach(([dx, w], j) => {
        const top = y - 9 + j - (j < 4 ? breath : 0);
        r(x - 8 + dx, top, w, j < 4 ? 2 : 1, "N");
        r(x - 7 + dx, top + (j === 0 ? 1 : 0), w - 2, j < 4 ? 2 : 1, j === 7 ? "N" : "g");
      });
      [2, 6, 10].forEach((i) => r(x + i, y - 8 - breath, 1, 3, "d"));
      sprite(ctx, head("shut"), x - 14, y - 10);
      return;
    }
    if (pose === "walk") {
      const left = Math.round(x) - 14;
      const at = (dx, w) => (flip ? left + 28 - dx - w : left + dx);
      const bob = frame % 4 < 2 ? 0 : 1;
      [[4, 0], [8, 2], [14, 1], [18, 3]].forEach(([dx, phase]) => {
        const step = [-1, 0, 1, 0][(frame + phase) % 4];
        r(at(dx + step, 4), y - 5, 4, 5, "N");
        r(at(dx + step + 1, 2), y - 5, 2, 3, "g");
        r(at(dx + step + 1, 2), y - 2, 2, 1, "M");
      });
      const sway = frame % 8 < 4 ? 0 : 1;
      r(at(0 + sway, 4), y - 18, 4, 9, "N");
      r(at(1 + sway, 2), y - 17, 2, 9, "g");
      r(at(1 + sway, 2), y - 15, 2, 1, "d");
      r(at(1, 5), y - 10, 5, 3, "N");
      sprite(ctx, BODY, at(3, 18), y - 11 - bob, flip);
      sprite(ctx, head(blink ? "shut" : "open"), at(14, 14), y - 18 - bob, flip);
      return;
    }
    sprite(ctx, SITTING, x - 7, y - 8);
    if (frame % 12 < 3) r(x + 8, y - 8, 2, 1, "N");
    sprite(ctx, head(blink ? "shut" : "open"), x - 7, y - 17);
  }

  /* ---------- the room ---------- */
  const WINDOW = { x: 153, y: 16, w: 68, h: 50 };

  function room(ctx) {
    const r = pen(ctx);
    const d = (...a) => dither(ctx, ...a);
    const l = (...a) => line(ctx, ...a);

    // The wall, skirting and floorboards are in style.css so they can fill any screen.
    // These are just the ends of the boards.
    [[40, 132], [126, 132], [226, 132], [80, 144], [180, 144], [284, 144], [30, 156], [146, 156], [262, 156], [96, 168], [236, 168]]
      .forEach(([x, y]) => r(x, y, 1, 12, "N"));

    // sky at twilight, the river, and Howrah Bridge
    const w = WINDOW;
    r(w.x, w.y, w.w, w.h, "P");
    d(w.x, w.y + 12, w.w, 8, "C", 4); d(w.x, w.y + 20, w.w, 8, "C", 2);
    r(w.x, w.y + 28, w.w, 8, "C"); d(w.x, w.y + 32, w.w, 6, "B", 2);
    r(w.x, w.y + 38, w.w, 5, "B"); r(w.x, w.y + 43, w.w, 7, "C");
    r(203, 21, 7, 7, "M"); r(204, 20, 5, 9, "M"); r(202, 22, 9, 5, "M");
    [[160, 20], [172, 24], [184, 19], [195, 27], [166, 31]].forEach(([x, y]) => r(x, y, 1, 1, "M"));
    const top = [[153, 55], [168, 42], [187, 51], [206, 42], [221, 55]];
    for (let i = 0; i < 4; i++) l(...top[i], ...top[i + 1], "N");
    for (let x = 155; x < 221; x += 4) {
      const i = top.findIndex((p, k) => k < 4 && x >= p[0] && x <= top[k + 1][0]);
      const [a, b] = [top[i], top[i + 1]];
      const y = Math.round(a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]));
      l(x, y, x, 58, "N"); l(x, y, Math.min(x + 4, 220), 58, "P");
    }
    r(153, 57, 68, 2, "N");
    [167, 205].forEach((x) => { r(x, 42, 3, 20, "N"); r(x - 1, 60, 5, 2, "N"); });
    for (let x = 156; x < 218; x += 9) r(x, 62 + (x % 2), 5, 1, "M");

    // photos on a string
    let prev = null;
    for (let x = 13; x <= 127; x += 3) {
      const y = 60 + Math.round(3 * Math.sin(((x - 13) / 114) * Math.PI));
      if (prev) l(...prev, x, y, "P");
      prev = [x, y];
    }
    const photos = [
      (x, y) => { r(x, y, 9, 8, "P"); r(x + 5, y + 1, 3, 3, "M"); r(x, y + 6, 9, 2, "N"); },
      (x, y) => { r(x, y, 9, 8, "C"); r(x + 4, y + 3, 1, 5, "N"); r(x + 3, y + 1, 3, 3, "M"); r(x + 4, y + 2, 1, 1, "P"); },
      (x, y) => { r(x, y, 9, 8, "N"); r(x + 2, y + 3, 5, 3, "M"); r(x + 7, y + 3, 1, 2, "M"); r(x + 3, y + 1, 1, 1, "C"); r(x + 5, y, 1, 2, "C"); },
      (x, y) => { r(x, y, 9, 8, "P"); r(x, y + 1, 9, 1, "N"); r(x, y + 6, 9, 1, "N"); [1, 4, 7].forEach((i) => { r(x + i, y + 1, 1, 1, "M"); r(x + i, y + 6, 1, 1, "M"); }); r(x + 3, y + 3, 3, 2, "B"); },
      (x, y) => { r(x, y, 9, 8, "C"); r(x + 1, y + 4, 7, 2, "M"); r(x + 3, y + 3, 3, 1, "M"); },
      (x, y) => { r(x, y, 9, 8, "N"); r(x + 2, y + 2, 5, 4, "g"); r(x + 2, y + 1, 1, 1, "g"); r(x + 6, y + 1, 1, 1, "g"); r(x + 3, y + 3, 1, 1, "C"); r(x + 5, y + 3, 1, 1, "C"); },
    ];
    photos.forEach((draw, i) => {
      const x = 16 + i * 19, y = 62 + [0, 1, 2, 2, 1, 0][i];
      r(x, y, 11, 13, "M"); draw(x + 1, y + 1); r(x + 5, y - 2, 1, 4, "C");
    });

    // calendar
    r(231, 21, 23, 29, "M"); r(231, 21, 23, 7, "C");
    [235, 242, 249].forEach((x) => r(x, 19, 1, 4, "B"));
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) r(234 + i * 4, 31 + j * 4, 2, 2, j * 5 + i < 13 ? "P" : "B");
    r(245, 38, 4, 4, "N"); r(246, 39, 2, 2, "C");

    // corkboard
    r(262, 14, 48, 43, "C"); r(264, 16, 44, 39, "P"); d(264, 16, 44, 39, "N", 4);
    r(267, 19, 16, 14, "M"); [[269, 28, 2], [272, 25, 5], [275, 22, 8], [278, 26, 4]].forEach(([x, y, h]) => r(x, y, 2, h, "P"));
    r(287, 21, 17, 13, "B"); r(289, 23, 6, 5, "P"); r(297, 23, 5, 1, "N"); r(297, 26, 4, 1, "N"); r(289, 30, 12, 1, "N");
    r(272, 37, 20, 14, "M"); r(275, 40, 7, 7, "N"); r(277, 41, 3, 5, "M"); r(276, 42, 5, 3, "M"); r(282, 47, 3, 2, "N"); r(286, 40, 4, 1, "P"); r(286, 43, 3, 1, "P");
    [[274, 18], [295, 20], [281, 36]].forEach(([x, y]) => r(x, y, 2, 2, "C"));
    l(275, 20, 295, 22, "C"); l(295, 22, 282, 38, "C");

    // desk
    r(18, 101, 104, 4, "C"); r(18, 104, 104, 1, "N");
    r(22, 105, 4, 41, "C"); r(94, 105, 26, 34, "C"); r(96, 107, 22, 13, "P"); r(96, 122, 22, 15, "P"); r(114, 139, 4, 7, "C"); r(96, 139, 4, 7, "C");
    r(105, 111, 4, 2, "B"); r(105, 128, 4, 2, "B"); r(26, 105, 68, 27, "N"); d(26, 105, 68, 3, "P", 2);
    // chair
    r(50, 112, 28, 4, "B"); r(53, 116, 3, 32, "B"); r(72, 116, 3, 32, "B"); r(56, 130, 16, 2, "B");
    // laptop, stickers included
    r(50, 79, 31, 20, "B"); r(52, 81, 27, 16, "N"); r(47, 99, 37, 2, "M");
    r(54, 83, 9, 1, "C"); r(54, 86, 14, 1, "M"); r(54, 89, 6, 1, "C"); r(62, 89, 10, 1, "M"); r(54, 92, 11, 1, "M");
    // wizard plushie: round glasses, scar, stripy scarf
    r(27, 82, 12, 9, "B"); r(26, 80, 14, 4, "P"); r(28, 78, 10, 2, "P"); r(36, 77, 3, 1, "P"); r(26, 84, 1, 3, "P"); r(39, 84, 1, 3, "P");
    r(28, 85, 4, 4, "N"); r(29, 86, 2, 2, "M"); r(34, 85, 4, 4, "N"); r(35, 86, 2, 2, "M"); r(32, 86, 2, 1, "N"); r(33, 82, 1, 1, "M"); r(34, 83, 1, 1, "M");
    r(27, 91, 12, 2, "M"); [28, 32, 36].forEach((x) => r(x, 91, 2, 2, "P")); r(26, 93, 14, 8, "P"); r(35, 93, 2, 5, "M"); r(35, 95, 2, 1, "P"); r(28, 99, 4, 2, "B"); r(34, 99, 4, 2, "B");
    // earbuds in their case
    r(89, 95, 13, 6, "C"); r(90, 91, 11, 4, "P"); r(91, 92, 9, 2, "N"); r(92, 93, 2, 3, "M"); r(97, 93, 2, 3, "M"); r(95, 98, 1, 1, "M");
    // lip balm
    r(108, 95, 5, 6, "M"); r(108, 97, 5, 2, "C"); r(109, 92, 3, 3, "C");
    // capybara keychain
    r(109, 111, 1, 5, "M"); r(108, 110, 3, 2, "M"); sprite(ctx, [
      "...B...........", ".BBBBB.........", "BBNBBBBBBBB....", "BBBBBBBBBBBBB..", "NBBBBBBBBBBBBB.", "BBBBBBBBBBBBBB.", ".NNBBBBBBBBBBB.", "...BBBBBBBBBBB.", "...BB.BB.BB.BB.",
    ], 101, 115);

    // easel with a portrait of the landlord
    l(150, 80, 142, 145, "C"); l(151, 80, 143, 145, "C"); l(164, 80, 172, 145, "C"); l(163, 80, 171, 145, "C"); r(156, 76, 2, 60, "C");
    r(141, 82, 33, 34, "M"); r(143, 84, 29, 30, "P"); d(143, 84, 29, 14, "C", 4); r(151, 105, 14, 9, "g"); r(149, 108, 18, 6, "g"); r(155, 105, 6, 9, "M"); sprite(ctx, head("open"), 151, 95);
    r(139, 117, 37, 3, "C"); r(144, 114, 6, 3, "B"); l(166, 116, 173, 111, "M");

    // shelf: contact letter on top, films and books, snacks, shop parcel
    r(263, 76, 46, 72, "C"); [79, 101, 123].forEach((y) => r(266, y, 40, y === 123 ? 22 : 19, "N"));
    r(267, 66, 16, 10, "M"); l(267, 66, 275, 71, "P"); l(275, 71, 282, 66, "P"); r(274, 70, 3, 3, "C");
    r(292, 70, 10, 6, "P"); r(293, 63, 2, 7, "C"); r(297, 61, 2, 9, "C"); r(291, 63, 3, 2, "B"); r(298, 60, 4, 2, "B"); r(295, 65, 2, 1, "B");
    [[267, 13, "B"], [271, 16, "P"], [276, 14, "M"], [279, 15, "C"], [284, 12, "P"]].forEach(([x, h, c], i) => { const wd = [3, 4, 2, 4, 3][i]; r(x, 98 - h, wd, h, c); r(x, 100 - h, wd, 1, "N"); });
    r(290, 88, 14, 10, "M"); r(290, 84, 14, 3, "B"); [291, 296, 301].forEach((x) => r(x, 84, 2, 3, "N")); r(293, 91, 8, 1, "P"); r(293, 94, 5, 1, "P");
    r(268, 111, 16, 3, "M"); r(269, 114, 14, 4, "B"); r(272, 118, 8, 2, "B"); r(270, 109, 12, 2, "C"); l(277, 110, 284, 103, "M"); l(275, 110, 281, 103, "M");
    r(290, 108, 12, 12, "P"); r(291, 106, 10, 2, "B"); [[292, 111], [296, 109], [299, 113], [294, 115], [298, 117]].forEach(([x, y]) => r(x, y, 2, 2, "B"));
    r(270, 128, 32, 17, "B"); r(284, 128, 4, 17, "C"); r(270, 134, 32, 2, "C"); r(280, 125, 5, 3, "C"); r(287, 125, 5, 3, "C"); r(285, 126, 2, 2, "M"); r(273, 139, 7, 3, "N");

    // yarn basket
    r(231, 140, 26, 11, "C"); d(231, 140, 26, 11, "P", 2); r(230, 138, 28, 3, "B"); r(233, 132, 8, 6, "M"); l(234, 137, 240, 132, "C"); r(247, 133, 8, 5, "C"); l(248, 137, 253, 133, "M"); l(242, 126, 246, 138, "M");

    // crochet cushion
    r(183, 163, 38, 7, "C"); r(185, 161, 34, 11, "C"); r(187, 162, 30, 6, "B");
    for (let x = 184; x < 220; x += 4) r(x, 170, 2, 3, "B");
    for (let x = 190; x < 215; x += 5) { r(x, 164, 2, 2, "P"); }
  }

  function windowFrame(ctx) {
    const r = pen(ctx), w = WINDOW;
    r(w.x - 3, w.y - 3, w.w + 6, 3, "B"); r(w.x - 3, w.y, 3, w.h, "B"); r(w.x + w.w, w.y, 3, w.h, "B");
    r(w.x + 33, w.y, 2, w.h, "B"); r(w.x - 5, w.y + w.h, w.w + 10, 3, "M"); r(w.x - 5, w.y + w.h + 3, w.w + 10, 1, "P");
  }

  return { pen, sprite, line, room, windowFrame, kookie, head, WINDOW };
})();
