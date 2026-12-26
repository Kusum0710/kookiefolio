/* Four little tunes played live by the browser, so there are no audio files and no licences.
   Notes are MIDI numbers (60 is middle C), one per step, 16 steps to a bar. 0 is silence. */
const Music = (() => {
  const TAPES = [
    { name: "Rain on a tin roof", mood: "slow and soft", bpm: 72, wave: "triangle", swing: 0.18, crackle: true,
      chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 65]],
      lead: [76, 0, 0, 74, 0, 0, 72, 0, 0, 0, 69, 0, 72, 0, 0, 0, 0, 0, 74, 0, 72, 0, 0, 67, 0, 0, 0, 0, 69, 0, 0, 0],
      kick: "x.....x...x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
    { name: "Kookie at 3 a.m.", mood: "zoomies", bpm: 152, wave: "square", swing: 0,
      chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
      lead: [72, 76, 79, 84, 79, 76, 72, 0, 74, 77, 81, 0, 79, 0, 76, 0, 72, 0, 84, 83, 81, 79, 77, 76, 74, 0, 79, 0, 74, 76, 74, 71],
      kick: "x...x...x...x...", snare: "....x.......x.xx", hat: "..x...x...x...x." },
    { name: "Window seat, main character", mood: "dreamy", bpm: 92, wave: "sine", swing: 0, pad: true,
      chords: [[50, 57, 61, 66], [47, 54, 57, 62], [55, 59, 62, 66], [57, 61, 64, 69]],
      lead: [74, 78, 81, 85, 81, 78, 74, 78, 81, 85, 86, 85, 81, 78, 81, 78, 71, 74, 78, 81, 78, 74, 71, 74, 78, 81, 83, 81, 78, 74, 78, 74],
      kick: "x.......x.......", snare: "................", hat: "....x.......x..." },
    { name: "Too much chai", mood: "funky", bpm: 108, wave: "sawtooth", swing: 0.1, bass: true,
      chords: [[52, 59, 62, 67], [52, 59, 62, 67], [57, 60, 64, 67], [59, 63, 66, 69]],
      lead: [0, 0, 76, 0, 0, 79, 0, 76, 0, 0, 74, 0, 71, 0, 74, 0, 0, 0, 76, 0, 79, 0, 81, 0, 0, 79, 0, 76, 0, 74, 0, 0],
      kick: "x..x..x...x..x..", snare: "....x..x.x..x...", hat: "x.xxx.xxx.xxx.xx" },
  ];

  let ac, master, noise, timer, crackle, current = -1, step = 0, due = 0, volume = 0.5;
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);

  function start() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = volume * 0.6;
    const soft = ac.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 3200;
    const limit = ac.createDynamicsCompressor();
    master.connect(soft).connect(limit).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  function envelope(at, peak, length, attack = 0.008) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    g.connect(master);
    return g;
  }
  function note(n, at, length, wave, peak, attack) {
    const o = ac.createOscillator(); o.type = wave; o.frequency.value = hz(n);
    o.connect(envelope(at, peak, length, attack)); o.start(at); o.stop(at + length + 0.05);
  }
  function hiss(at, length, peak, kind, freq) {
    const s = ac.createBufferSource(); s.buffer = noise;
    const f = ac.createBiquadFilter(); f.type = kind; f.frequency.value = freq;
    s.connect(f).connect(envelope(at, peak, length, 0.002)); s.start(at, Math.random() * 0.5); s.stop(at + length + 0.05);
  }
  function kick(at) {
    const o = ac.createOscillator();
    o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.14);
    o.connect(envelope(at, 0.6, 0.22, 0.003)); o.start(at); o.stop(at + 0.3);
  }

  function playStep(t, at, len) {
    const beat = step % 16, chord = t.chords[Math.floor(step / 16) % t.chords.length];
    const quiet = { triangle: 0.2, sine: 0.17, square: 0.06, sawtooth: 0.07 }[t.wave];
    if (beat === 0) {
      const hold = len * 15;
      chord.forEach((n) => note(n, at, hold, t.pad ? "triangle" : "sine", 0.09, t.pad ? 0.5 : 0.03));
      if (!t.bass) note(chord[0] - 12, at, len * 7, "triangle", 0.25);
    }
    if (t.bass && "x..x..x.x..x.x..".charAt(beat) === "x") note(chord[0] - 12 + (beat % 4 === 3 ? 12 : 0), at, len * 1.6, "triangle", 0.35);
    // Leave some space: the lead rests every fourth bar.
    const lead = t.lead[step % t.lead.length];
    if (lead && Math.floor(step / 16) % 4 !== 3) note(lead, at, len * (t.pad ? 5 : 2.2), t.wave, quiet);
    if (t.kick[beat] === "x") kick(at);
    if (t.snare[beat] === "x") hiss(at, 0.14, 0.16, "bandpass", 1700);
    if (t.hat[beat] === "x") hiss(at, 0.04, 0.05, "highpass", 6500);
  }
  function schedule() {
    const t = TAPES[current], len = 60 / t.bpm / 4;
    if (due < ac.currentTime) due = ac.currentTime + 0.05; // tab was asleep: don't rush to catch up
    while (due < ac.currentTime + 0.3) {
      playStep(t, due + (step % 2 ? len * t.swing : 0), len);
      due += len; step++;
    }
  }

  const list = document.getElementById("tapes");
  const stopButton = document.getElementById("stop-music");
  TAPES.forEach((t, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tape";
    const name = document.createElement("b"); name.textContent = t.name;
    const mood = document.createElement("span"); mood.dataset.mood = t.mood;
    b.append(name, mood);
    b.addEventListener("click", () => (current === i ? stop() : play(i)));
    list.append(b);
  });
  function show() {
    [...list.children].forEach((b, i) => {
      b.setAttribute("aria-pressed", i === current);
      const mood = b.querySelector("span");
      mood.textContent = i === current ? "playing, press to stop" : mood.dataset.mood;
    });
    const playing = current >= 0 || spotify;
    stopButton.hidden = !playing;
    Room.setPlaying(playing);
  }

  /* The Spotify player. It loads only when the Music panel opens. Spotify doesn't tell the page
     when it plays, so a click inside the player counts as playing. */
  const song = document.getElementById("song");
  let spotify = false;
  function loadSong() {
    if (song.firstChild) return;
    const f = document.createElement("iframe");
    f.title = "Spotify player"; f.src = song.dataset.src;
    f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    song.append(f);
  }
  function stopSong() {
    if (!spotify) return;
    spotify = false; song.replaceChildren();
    if (document.getElementById("music").open) loadSong();
  }
  document.addEventListener("securitypolicyviolation", (e) => { // some previews block players: the link still works
    if (e.blockedURI.includes("spotify")) song.hidden = true;
  });
  addEventListener("blur", () => setTimeout(() => {
    if (document.activeElement !== song.firstChild || spotify) return;
    stop(); spotify = true; show();
  }));
  new MutationObserver(() => { if (document.getElementById("music").open) loadSong(); })
    .observe(document.getElementById("music"), { attributeFilter: ["open"] });

  function play(i = 0) {
    stopSong();
    if (!ac) start();
    ac.resume();
    halt();
    current = i; step = 0; due = ac.currentTime + 0.1;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(volume * 0.6, ac.currentTime, 0.03);
    if (TAPES[i].crackle) {
      crackle = ac.createBufferSource(); crackle.buffer = noise; crackle.loop = true;
      const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
      const g = ac.createGain(); g.gain.value = 0.025;
      crackle.connect(f).connect(g).connect(master); crackle.start();
    }
    schedule();
    timer = setInterval(schedule, 100);
    show();
    return TAPES[i].name;
  }
  function halt() { clearInterval(timer); crackle?.stop(); crackle = null; }
  function stop() {
    stopSong();
    if (current < 0) return show();
    halt(); current = -1;
    master.gain.setTargetAtTime(0, ac.currentTime, 0.05);
    show();
  }

  document.getElementById("volume").addEventListener("input", (e) => {
    volume = e.target.value / 100;
    if (ac && current >= 0) master.gain.setTargetAtTime(volume * 0.6, ac.currentTime, 0.02);
  });
  stopButton.addEventListener("click", stop);
  show();

  return { play, stop, names: TAPES.map((t) => t.name) };
})();
