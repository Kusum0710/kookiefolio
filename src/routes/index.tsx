import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import portrait from "@/assets/portrait.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kusum Swarnakar — Cloud · DevOps · Cybersecurity Aspirant" },
      { name: "description", content: "Portfolio of Kusum Swarnakar — BCA graduate, automation executive, and curious builder working across cloud, DevOps and cybersecurity." },
      { property: "og:title", content: "Kusum Swarnakar — Portfolio" },
      { property: "og:description", content: "BCA graduate, automation executive, and curious builder across cloud, DevOps and cybersecurity." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    links: [
      { rel: "canonical", href: "/" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;1,9..144,400&family=DM+Sans:wght@300;400;500;600&display=swap" },
    ],
  }),
  component: Portfolio,
});

const NAME = "Kusum Swarnakar";
const TAGLINE = "I keep automations alive, forms behaving, and curious ideas shipping.";

const SKILLS: Record<string, string[]> = {
  "Programming": ["JavaScript", "Python", "C", "HTML5", "CSS3"],
  "Cloud · DevOps · Security": ["API Workflows", "Automation Monitoring", "Incident Handling", "Workflow Optimization", "Dynamic Forms", "Process Reliability", "Cybersecurity Fundamentals"],
  "Frontend": ["ReactJS", "Tailwind CSS"],
  "Tools": ["Git", "GitHub", "VS Code", "Figma", "Canva", "Excel", "PowerPoint"],
  "Soft skills": ["Problem Solving", "Communication", "Collaboration", "Analytical Thinking", "Leadership"],
};

const EXPERIENCE = [
  {
    company: "Crizac Ltd",
    title: "Automation Executive",
    dates: "Sep 2025 — Present",
    bullets: [
      "Monitor and manage automation workflows in a high-volume production environment, keeping operations smooth and reliable.",
      "Diagnose failed automation cases through log analysis, workflow validation, and re-triggering of processes.",
      "Maintain dynamic form configurations — field mappings, submission rules and data-flow accuracy across automated pipelines.",
      "Surface recurring bottlenecks and cut manual effort by refining workflow handling practices.",
    ],
  },
];

const PROJECTS = [
  {
    name: "Weather Application",
    desc: "A responsive ReactJS weather app with real-time tracking, location-based forecasts and autocomplete city search powered by OpenWeather and GeoDB.",
    tags: ["ReactJS", "OpenWeather API", "GeoDB", "Async State"],
    github: "#",
    live: "#",
  },
];

const EDUCATION = [
  { degree: "Bachelor of Computer Applications (BCA)", school: "Institute of Management Study, MAKAUT", years: "2022 — 2025", note: "CGPA 8.4" },
  { degree: "Higher Secondary (Science)", school: "Swami Pranabananda Vidyapith, WBCHSE", years: "2021", note: "81%" },
];

const HIGHLIGHTS = [
  "Grade A — Cybersecurity Beginner Training, ITOrizon",
  "Winner — Inter-College Coding Competition, iLead Kolkata",
  "Diploma in Fine Arts (First Division) — Bangiya Sangeet Kala Kendra",
  "Multi-time winner in inter-school quiz & creative competitions",
];

function Portfolio() {
  const [loaded, setLoaded] = useState(false);
  const [typed, setTyped] = useState("");
  const cursorDot = useRef<HTMLDivElement>(null);
  const cursorRing = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] = useState("home");

  // Curtain
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 1300);
    return () => clearTimeout(t);
  }, []);

  // Typewriter
  useEffect(() => {
    if (!loaded) return;
    let i = 0;
    const id = setInterval(() => {
      i++;
      setTyped(TAGLINE.slice(0, i));
      if (i >= TAGLINE.length) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [loaded]);

  // Custom cursor + sparkle trail + click burst
  useEffect(() => {
    if (window.matchMedia("(max-width: 640px)").matches) return;
    let rx = 0, ry = 0, dx = 0, dy = 0;
    let lastSpark = 0;
    const move = (e: MouseEvent) => {
      dx = e.clientX; dy = e.clientY;
      if (cursorDot.current) {
        cursorDot.current.style.left = dx + "px";
        cursorDot.current.style.top = dy + "px";
      }
      const now = performance.now();
      if (now - lastSpark > 70) {
        lastSpark = now;
        const s = document.createElement("div");
        s.className = "spark";
        s.textContent = Math.random() > 0.5 ? "✦" : "✧";
        s.style.left = dx + (Math.random() * 14 - 7) + "px";
        s.style.top = dy + (Math.random() * 14 - 7) + "px";
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 700);
      }
    };
    const raf = () => {
      rx += (dx - rx) * 0.18;
      ry += (dy - ry) * 0.18;
      if (cursorRing.current) {
        cursorRing.current.style.left = rx + "px";
        cursorRing.current.style.top = ry + "px";
      }
      requestAnimationFrame(raf);
    };
    raf();
    const over = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("a, button, .badge, .proj, input, textarea")) {
        cursorRing.current?.classList.add("hover");
      } else {
        cursorRing.current?.classList.remove("hover");
      }
    };
    const click = (e: MouseEvent) => {
      for (let i = 0; i < 8; i++) {
        const c = document.createElement("div");
        c.className = "confetti";
        c.style.left = e.clientX + "px";
        c.style.top = e.clientY + "px";
        const colors = ["#C9A0A0", "#B8A9C9", "#C9A96E", "#A9C9BC"];
        c.style.background = colors[i % colors.length];
        c.style.setProperty("--dx", (Math.cos((i / 8) * Math.PI * 2) * 60) + "px");
        c.style.setProperty("--dy", (Math.sin((i / 8) * Math.PI * 2) * 60) + "px");
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 1100);
      }
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    window.addEventListener("click", click);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      window.removeEventListener("click", click);
    };
  }, []);

  // Reveal observer
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          // stagger children
          const kids = e.target.querySelectorAll<HTMLElement>("[data-stagger] > *");
          kids.forEach((k, i) => {
            k.style.transitionDelay = i * 70 + "ms";
            k.classList.add("in");
          });
        }
      });
    }, { threshold: 0.18 });
    document.querySelectorAll(".reveal, .heading-underline, [data-stagger] > *").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [loaded]);

  // Timeline grow + nav active + hide on scroll
  useEffect(() => {
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (timelineRef.current) {
        const r = timelineRef.current.getBoundingClientRect();
        const total = r.height;
        const seen = Math.min(Math.max(window.innerHeight * 0.7 - r.top, 0), total);
        timelineRef.current.style.setProperty("--grow", String(seen / total));
      }
      if (navRef.current) {
        if (y > lastY && y > 120) navRef.current.style.transform = "translate(-50%,-130%)";
        else navRef.current.style.transform = "translate(-50%,0)";
      }
      lastY = y;
      const sections = ["home", "about", "skills", "work", "projects", "contact"];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= 140 && r.bottom > 140) { setActiveSection(id); break; }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const NAV = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "work", label: "Work" },
    { id: "projects", label: "Projects" },
    { id: "contact", label: "Contact" },
  ];

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const btn = (e.currentTarget as HTMLFormElement).querySelector("button[type=submit]") as HTMLElement;
    if (btn) {
      const r = btn.getBoundingClientRect();
      for (let i = 0; i < 14; i++) {
        const c = document.createElement("div");
        c.className = "confetti";
        c.style.left = (r.left + r.width / 2) + "px";
        c.style.top = (r.top + r.height / 2) + "px";
        const colors = ["#C9A0A0", "#B8A9C9", "#C9A96E", "#A9C9BC", "#fff"];
        c.style.background = colors[i % colors.length];
        c.style.setProperty("--dx", (Math.cos((i / 14) * Math.PI * 2) * 90) + "px");
        c.style.setProperty("--dy", (Math.sin((i / 14) * Math.PI * 2) * 90) + "px");
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 1100);
      }
    }
    (e.target as HTMLFormElement).reset();
  };

  return (
    <div className="grain relative min-h-screen">
      {/* Curtain */}
      <div className={"curtain " + (loaded ? "gone" : "")}>
        <div className="burst">✦</div>
      </div>

      {/* Custom cursor */}
      <div ref={cursorRing} className="cursor-ring" />
      <div ref={cursorDot} className="cursor-dot" />

      {/* Floating sparkles */}
      <div className="sparkle-layer" aria-hidden>
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} style={{ left: (10 + i * 11) + "%", animationDelay: (-i * 2.2) + "s", animationDuration: (14 + i * 1.6) + "s" }}>
            {["✦", "✧", "✵"][i % 3]}
          </span>
        ))}
      </div>

      {/* Nav */}
      <nav ref={navRef} className="fixed top-5 left-1/2 z-50 glass px-5 py-3 flex items-center gap-6 text-sm" style={{ transform: "translate(-50%,0)", transition: "transform .6s cubic-bezier(.34,1.56,.64,1)" }}>
        <a href="#home" className="font-serif text-base tracking-wide" style={{ color: "var(--ink)" }}>
          <span style={{ color: "var(--rose)" }}>♡</span> kusum
        </a>
        <div className="hidden md:flex items-center gap-5 relative">
          {NAV.map((n) => (
            <a key={n.id} href={"#" + n.id} className="nav-link">
              {n.label}
              {activeSection === n.id && <span className="nav-dot" />}
            </a>
          ))}
        </div>
      </nav>

      {/* HERO */}
      <section id="home" className="aurora relative min-h-screen flex items-center justify-center px-6 pt-28 pb-20 overflow-hidden">
        <div className="orb" style={{ width: 320, height: 320, background: "var(--lavender)", top: -60, left: -60 }} />
        <div className="orb" style={{ width: 280, height: 280, background: "var(--rose)", bottom: -40, right: -40, animationDelay: "2s" }} />

        <div className="relative z-10 max-w-6xl w-full">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase mb-5" style={{ color: "var(--gold)" }}>
              ✦ Portfolio · Kolkata, India
            </p>
            <h1 className="text-5xl md:text-7xl leading-[1.05] font-serif">
              {NAME.split("").map((ch, i) => (
                <span key={i} className={"letter " + (loaded ? "in" : "")} style={{ animationDelay: 1.3 + i * 0.04 + "s" }}>
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </h1>
            <p className="mt-5 text-lg md:text-xl font-serif italic" style={{ color: "var(--rose)" }}>

              Cloud · DevOps · Cybersecurity aspirant
            </p>
            <p className={"mt-6 max-w-xl text-base md:text-lg tw-cursor"} style={{ color: "var(--ink-soft)" }}>
              {typed}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a href="#projects" className="cta wiggle">See my work <span>→</span></a>
              <a href="#contact" className="text-sm underline underline-offset-4" style={{ color: "var(--ink-soft)" }}>or say hi ♡</a>
            </div>
          </div>

        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative px-6 py-28 max-w-6xl mx-auto">
        <h2 className="heading-underline text-4xl md:text-5xl font-serif mb-12">About</h2>
        <div className="grid md:grid-cols-[280px_1fr] gap-12 items-start">
          <div className="dashed-frame reveal">
            <div className="aurora-frame rect" style={{ width: 240, height: 280 }}>
              <div className="inner portrait-hover" style={{ width: "100%", height: "100%" }}>
                <img src={portrait} alt="Kusum smiling" className="w-full h-full object-cover" />
                <div className="name-overlay">hi ✦</div>
              </div>
            </div>
          </div>
          <div className="reveal space-y-5 text-lg leading-relaxed" style={{ color: "var(--ink-soft)" }}>
            <p>
              Hi, I'm <span style={{ color: "var(--ink)" }}>Kusum</span> — a BCA graduate from Kolkata with a soft spot for systems that quietly do their job. I currently work as an Automation Executive, where I look after API-driven workflows, dynamic forms, and the occasional misbehaving pipeline.
            </p>
            <p>
              My foundation is in <span style={{ color: "var(--rose)" }}>JavaScript, Python and ReactJS</span>, and I'm steadily growing into <span style={{ color: "var(--lavender)" }}>Cloud, DevOps and Cybersecurity</span>. I love the puzzle of debugging — there's something cozy about turning a failed run into a clean green log.
            </p>
            <p>
              Outside of code, I hold a Diploma in Fine Arts. Maybe that's why I think good engineering and good design feel like the same craft — careful, considered, and quietly delightful.
            </p>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="relative px-6 py-28 max-w-6xl mx-auto">
        <h2 className="heading-underline text-4xl md:text-5xl font-serif mb-12">Skills</h2>
        <div className="space-y-10">
          {Object.entries(SKILLS).map(([cat, items]) => (
            <div key={cat} className="reveal">
              <p className="text-xs tracking-[0.25em] uppercase mb-4" style={{ color: "var(--gold)" }}>{cat}</p>
              <div className="flex flex-wrap gap-3" data-stagger>
                {items.map((s, i) => (
                  <span key={s} className={"badge reveal " + (i % 4 === 0 ? "idle" : "")}>
                    <span style={{ color: "var(--rose)" }}>✦</span>{s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WORK */}
      <section id="work" className="relative px-6 py-28 max-w-6xl mx-auto">
        <h2 className="heading-underline text-4xl md:text-5xl font-serif mb-12">Experience</h2>
        <div ref={timelineRef} className="timeline pl-12">
          {EXPERIENCE.map((e) => (
            <div key={e.company} className="reveal relative mb-12">
              <div className="absolute -left-12 top-2 flex items-center justify-center" style={{ width: 38 }}>
                <span className="tl-dot" />
              </div>
              <div className="glass p-7 breathing-glow">
                <div className="flex flex-wrap justify-between gap-3 mb-2">
                  <h3 className="text-2xl font-serif">{e.title} <span style={{ color: "var(--rose)" }}>·</span> <span style={{ color: "var(--ink-soft)" }}>{e.company}</span></h3>
                  <span className="text-sm" style={{ color: "var(--gold)" }}>{e.dates}</span>
                </div>
                <ul className="mt-3 space-y-2 text-base" style={{ color: "var(--ink-soft)" }}>
                  {e.bullets.map((b, i) => (
                    <li key={i} className="pl-5 relative">
                      <span className="absolute left-0 top-2" style={{ color: "var(--lavender)" }}>✧</span>{b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BENTO: Education + Little wins */}
      <section id="bento" className="relative px-6 py-20 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-6 md:grid-rows-2 gap-4 md:gap-5 auto-rows-[minmax(180px,auto)]">
          {/* Education — large tile */}
          <div className="reveal glass breathing-glow p-7 md:col-span-4 md:row-span-2 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-30 blur-2xl" style={{ background: "var(--lavender)" }} />
            <p className="text-xs tracking-[0.25em] uppercase mb-2" style={{ color: "var(--gold)" }}>✦ Education</p>
            <h3 className="text-2xl md:text-3xl font-serif mb-6">Where I learned to think in systems</h3>
            <div className="grid sm:grid-cols-2 gap-5">
              {EDUCATION.map((ed) => (
                <div key={ed.degree} className="relative pl-4 border-l" style={{ borderColor: "color-mix(in oklab, var(--lavender) 40%, transparent)" }}>
                  <p className="text-base" style={{ color: "var(--ink)" }}>{ed.degree}</p>
                  <p className="text-sm" style={{ color: "var(--ink-soft)" }}>{ed.school}</p>
                  <p className="text-sm mt-1" style={{ color: "var(--gold)" }}>{ed.years} · {ed.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CGPA stat tile */}
          <div className="reveal glass p-6 md:col-span-2 flex flex-col justify-between relative overflow-hidden">
            <p className="text-xs tracking-[0.25em] uppercase" style={{ color: "var(--gold)" }}>BCA · CGPA</p>
            <p className="font-serif leading-none" style={{ fontSize: "3.75rem", color: "var(--rose)" }}>8.4<span className="text-2xl" style={{ color: "var(--ink-soft)" }}>/10</span></p>
            <p className="text-sm" style={{ color: "var(--ink-soft)" }}>MAKAUT, 2025</p>
          </div>

          {/* Little wins tile */}
          <div className="reveal glass breathing-glow p-6 md:col-span-2 relative overflow-hidden">
            <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full opacity-30 blur-2xl" style={{ background: "var(--mint)" }} />
            <p className="text-xs tracking-[0.25em] uppercase mb-3" style={{ color: "var(--gold)" }}>♡ Little wins</p>
            <ul className="space-y-2 text-sm" style={{ color: "var(--ink-soft)" }}>
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="pl-5 relative leading-snug">
                  <span className="absolute left-0 top-1" style={{ color: "var(--mint)" }}>✦</span>{h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>


      {/* PROJECTS */}
      <section id="projects" className="relative px-6 py-28 max-w-6xl mx-auto">
        <h2 className="heading-underline text-4xl md:text-5xl font-serif mb-12">Projects</h2>
        <div className="grid md:grid-cols-2 gap-6" data-stagger>
          {PROJECTS.map((p) => (
            <article key={p.name} className="proj glass breathing-glow p-7 reveal">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-2xl font-serif">{p.name}</h3>
                <span style={{ color: "var(--rose)" }}>✦</span>
              </div>
              <p className="text-base mb-5" style={{ color: "var(--ink-soft)" }}>{p.desc}</p>
              <div className="flex flex-wrap gap-2 mb-5">
                {p.tags.map((t) => <span key={t} className="badge tag">{t}</span>)}
              </div>
              <div className="flex gap-4 text-sm">
                <a href={p.github} className="underline underline-offset-4" style={{ color: "var(--lavender)" }}>GitHub →</a>
                <a href={p.live} className="underline underline-offset-4" style={{ color: "var(--gold)" }}>Live demo →</a>
              </div>
            </article>
          ))}
          <article className="proj glass p-7 reveal flex flex-col justify-center items-center text-center" style={{ minHeight: 220 }}>
            <p className="font-serif text-xl mb-2">More cooking ✦</p>
            <p className="text-sm" style={{ color: "var(--ink-soft)" }}>New experiments in cloud, automation and tiny UI delights — coming soon.</p>
          </article>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative px-6 py-28 max-w-4xl mx-auto">
        <h2 className="heading-underline text-4xl md:text-5xl font-serif mb-6">Say hi ♡</h2>
        <p className="mb-10 text-lg" style={{ color: "var(--ink-soft)" }}>
          Drop a note about a role, a project, or just a hello — I read every one.
        </p>
        <form onSubmit={onSubmit} className="glass p-7 grid gap-4 reveal">
          <div className="grid sm:grid-cols-2 gap-4">
            <input className="field" required placeholder="Your name" />
            <input className="field" required type="email" placeholder="Your email" />
          </div>
          <textarea className="field" rows={5} required placeholder="What's on your mind?" />
          <button type="submit" className="cta self-start">Send with sparkles <span>✦</span></button>
        </form>

        <div className="mt-10 flex flex-wrap items-center gap-6 reveal">
          <span style={{ color: "var(--ink-soft)" }}>Find me:</span>
          <a href="#" aria-label="GitHub" className="badge"><span className="soc-rotate">✦</span> GitHub</a>
          <a href="#" aria-label="LinkedIn" className="badge"><span className="soc-bob">in</span> LinkedIn</a>
          <a href="mailto:hello@kusum.dev" aria-label="Email" className="badge"><span className="soc-pulse">✉</span> Email</a>
        </div>

        <footer className="mt-20 text-center text-xs" style={{ color: "var(--ink-soft)" }}>
          Handcrafted with ♡, dusty rose and a little aurora · © {new Date().getFullYear()} Kusum Swarnakar
        </footer>
      </section>
    </div>
  );
}
