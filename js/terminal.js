/* The laptop. Add a command by adding a function to COMMANDS. */
(() => {
  const out = document.getElementById("out"), input = document.getElementById("cmd"), screen = document.getElementById("screen");
  const history = []; let at = 0;

  const print = (text, cls) => {
    const row = document.createElement("div");
    row.textContent = text; if (cls) row.className = cls;
    out.append(row);
  };
  const go = (id) => { location.hash = id; };

  const FILES = {
    "about.txt": "Kusum Swarnakar. Kolkata.\nAutomation Executive at Crizac, studying cybersecurity.\nChaotic, connoisseur, curious.",
    "skills.txt": "python  playwright  xpath  css selectors  json\njavascript  react  html  css  tailwind\ngit  figma  canva\nand crochet, which is a skill, thank you",
    "contact.txt": "contactkusum07@gmail.com\ngithub.com/Kusum0710\ninstagram.com/twilight.relics",
    "diary.txt": "cat: diary.txt: Permission denied (Kookie is sitting on it)",
  };
  const PANELS = ["about", "work", "projects", "loves", "shop", "contact", "music"];

  const COMMANDS = {
    help: () => "whoami      who lives here\nls, cat     look through my files\nprojects    things I built\nwork        what I do all day\nskills      what I use\ncontact     say hi\nopen <x>    " + PANELS.join(", ") + "\nplay <1-4>  put a tape on\nstop        silence\nscan        security scan of this room\ntabs        how many are open\npet         pet Kookie\nclear, exit",
    whoami: () => FILES["about.txt"],
    ls: () => Object.keys(FILES).join("  "),
    cat: (name) => !name ? "meow. (try: cat about.txt)" : FILES[name] ?? FILES[name + ".txt"] ?? `cat: ${name}: no such file. Kookie may have eaten it.`,
    projects: () => "Resonance             a voice journal that grows landscapes\nStock Mover           which stock goes where, by the rules\nWeb security scanner  python, being built right now\n\nopen projects  for details and links",
    work: () => "Automation Executive, Crizac Ltd. October 2025 to present.\nBrowser automation in Python and Playwright, 20+ workflows,\nand one portal nobody has to fill in by hand any more.\n\nopen work  for the full version",
    skills: () => FILES["skills.txt"],
    contact: () => FILES["contact.txt"],
    open: (name) => { if (!PANELS.includes(name)) return "open what? " + PANELS.join(", "); go(name); return "opening " + name; },
    play: (n) => { const i = Math.min(4, Math.max(1, parseInt(n, 10) || 1)) - 1; return "now playing: " + Music.play(i); },
    stop: () => { Music.stop(); return "okay. silence. how brave."; },
    scan: () => "scanning room...\n[high]  cat has root access\n[high]  47 open tabs\n[med]   lip balm left in plain sight\n[low]   capybara unresponsive (this is normal)\n[info]  snacks detected on shelf\nJust a joke scan. The real scanner is still in progress.",
    tabs: () => "47. Do not close them. I need all of them.",
    pet: () => { Room.poke("kookie"); return "prrrrr. (she's behind this window)"; },
    meow: () => "meow to you too.",
    sudo: () => "Kookie is the only administrator here. Kookie says no.",
    rm: () => "absolutely not.",
    clear: () => { out.replaceChildren(); },
    exit: () => { document.getElementById("terminal").close(); },
  };

  function run(line) {
    print("$ " + line, "in");
    const [name, ...args] = line.trim().toLowerCase().split(/\s+/);
    if (name) {
      const command = Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : null;
      const result = command ? command(args.join(" ")) : `${name}: command not found. Try help.`;
      if (result) print(result);
      history.push(line); at = history.length;
    }
    screen.scrollTop = screen.scrollHeight;
  }

  const enter = (e) => { e.preventDefault(); run(input.value); input.value = ""; };
  document.getElementById("prompt").addEventListener("submit", enter);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) return enter(e);
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    at = Math.min(history.length, Math.max(0, at + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = history[at] ?? "";
  });
  screen.addEventListener("click", () => { if (!String(getSelection())) input.focus(); });

  ["help", "whoami", "projects", "scan", "play 2"].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = c; b.addEventListener("click", () => run(c));
    document.getElementById("chips").append(b);
  });
  print("Welcome to my laptop. Please ignore the tabs. Type help to start.");
})();
