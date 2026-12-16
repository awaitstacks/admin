// ══════════════════════════════════════════════════════════════════════════════
// Pudhu deploy vandhaa ellaa site layum (Admin, Tour Admin, Staff) login thaanaa poidum.
// Vite build pannumbodhu /assets/index-<hash>.js peyar maarum — adhu dhaan "version".
//  • Page open aagumbodhu: kadaisiya paatha version ilaama vera version na → logout.
//  • Page open la irukkumbodhu: 1 nimishathukku oru thadava + tab ku thirumba vandhaa server la check.
//    Pudhu version vandhaa:
//      Free ah irundhaa (type pannala / popup open illa / save pannaadha maatram illa) → udane logout.
//      Work pannitu irundhaa → mela valadhu moolai la chinna card, 15 nimisham countdown.
//        Page block aagaadhu — timer odumbodhe work pannalaam.
//        Card ah pidichu (drag) edha idathukku vena nagathalaam; "–" kuduthaa chinna chip.
//        "Log out now" → udane logout.
//        "+15 minutes" → timer thirumba 15:00 (max 4 thadava, total 75 nimisham).
//        Timer 0 aana thaanaa logout.
//    Login pannaama (login page la) irundhaa popup illaama thaanaa reload.
// Token mattum dhaan azhiyum — alarm sound, tone maadhiri settings apdiye irukkum.
// Dev mode (npm run dev) la idhu vela seyyaadhu.
// ══════════════════════════════════════════════════════════════════════════════

const BUILD_KEY = "gv_build_id";
const CHECK_MS = 60 * 1000;
const WAIT_MS = 15 * 60 * 1000;
const MAX_EXTENDS = 4;
const LAST_MINUTE_MS = 60 * 1000;
const AUTH_KEY_RE = /token|auth|jwt|session/i;

const ASSET_RE = /\/assets\/[^"'?#\s]+\.js/g;

const assetsOf = (list) => [...new Set(list.map((u) => (String(u).match(ASSET_RE) || [])[0]).filter(Boolean))].sort();

const loadedAssets = () => assetsOf([...document.querySelectorAll("script[src]")].map((s) => s.src));

const serverAssets = async () => {
  const res = await fetch(`/?__v=${Date.now()}`, { cache: "no-store", headers: { Accept: "text/html" } });
  if (!res.ok) return null;
  const html = await res.text();
  return assetsOf(html.match(ASSET_RE) || []);
};

const loginKeys = (store) => {
  try {
    return Object.keys(store).filter((k) => k !== BUILD_KEY && AUTH_KEY_RE.test(k));
  } catch {
    return [];
  }
};

const isLoggedIn = () => loginKeys(window.localStorage).length + loginKeys(window.sessionStorage).length > 0;

// Evvalavu login key azhichom nu return pannum
const clearLogin = () => {
  let removed = 0;
  [window.localStorage, window.sessionStorage].forEach((store) => {
    loginKeys(store).forEach((k) => {
      try {
        store.removeItem(k);
        removed += 1;
      } catch {
        // storage block aagirundhaa vittudu
      }
    });
  });
  return removed;
};

// Type panraanga / popup open / save pannaadha maatram irukku → kettutu dhaan logout
const isBusy = () => {
  const el = document.activeElement;
  const typing =
    el &&
    (el.tagName === "TEXTAREA" ||
      el.tagName === "SELECT" ||
      (el.tagName === "INPUT" && !["checkbox", "radio", "button", "submit"].includes(el.type)) ||
      el.isContentEditable);
  // Screen la theriyura popup mattum (maraichu vechirukra drawer / modal ah kanakku edukkaadhu)
  const dialogOpen = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], [aria-modal="true"]')].some((d) => {
    if (d.closest("[data-gv-version]")) return false;
    const r = d.getBoundingClientRect();
    const st = window.getComputedStyle(d);
    return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none" && Number(st.opacity) > 0;
  });
  const unsaved = (window.__tpUnsaved || 0) > 0;
  return typing || dialogOpen || unsaved;
};

const mmss = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// ─── Mela valadhu moolai la chinna card (plain DOM — React page ah thodaadhu) ─────
// Page ah block pannaadhu: card ah thavira matha ellaa idathulayum work pannalaam.
// "–" kuduthaa chinna timer chip aagum; chip ah click pannaa thirumba card.
// Card / chip ah pidichu edha idathukku vena nagathalaam (mouse + touch).
const STYLE_ID = "gv-version-style";
const STYLE = `
[data-gv-version]{font-family:inherit;box-sizing:border-box;color:#0f172a}
[data-gv-version] *{box-sizing:border-box}
.gvv-card{position:fixed;top:76px;right:16px;z-index:2147483000;width:min(344px,calc(100vw - 32px));
  border-radius:22px;background:rgba(255,255,255,.96);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  border:1px solid rgba(22,163,74,.18);box-shadow:0 18px 40px -12px rgba(15,23,42,.28),0 2px 6px rgba(15,23,42,.06);
  overflow:hidden;animation:gvv-in .35s cubic-bezier(.2,.9,.3,1.2);touch-action:none;cursor:grab}
.gvv-card.gvv-drag,.gvv-chip.gvv-drag{cursor:grabbing;user-select:none;animation:none}
.gvv-card button{cursor:pointer}
.gvv-grip{display:flex;justify-content:center;padding-top:8px}
.gvv-grip i{width:36px;height:4px;border-radius:999px;background:#cbd5e1}
.gvv-body{padding:8px 16px 14px}
.gvv-top{display:flex;align-items:center;gap:12px}
.gvv-icon{flex:none;width:40px;height:40px;border-radius:14px;display:grid;place-items:center;color:#fff;
  background:linear-gradient(135deg,#22c55e,#0ea5e9);box-shadow:0 6px 14px -4px rgba(14,165,233,.55)}
.gvv-icon svg{animation:gvv-spin 3s linear infinite}
.gvv-head{flex:1;min-width:0}
.gvv-title{font-size:15px;font-weight:700;line-height:1.2}
.gvv-sub{margin-top:2px;font-size:12.5px;color:#64748b}
.gvv-min{flex:none;width:28px;height:28px;border:0;border-radius:9px;background:#f1f5f9;color:#475569;cursor:pointer;
  display:grid;place-items:center;font:inherit;font-size:18px;line-height:1}
.gvv-min:hover{background:#e2e8f0}
.gvv-time{margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:10px 14px;border-radius:16px;background:#f0fdf4}
.gvv-time.gvv-late{background:#fef2f2}
.gvv-time span{font-size:12.5px;font-weight:600;color:#15803d}
.gvv-time.gvv-late span{color:#b91c1c}
.gvv-time b{font-size:24px;font-weight:800;letter-spacing:.5px;font-variant-numeric:tabular-nums;color:#166534}
.gvv-time.gvv-late b{color:#b91c1c}
.gvv-warn{display:none;margin-top:10px;padding:8px 12px;border-radius:12px;background:#fef2f2;color:#b91c1c;font-size:12.5px;font-weight:600;line-height:1.45}
.gvv-note{margin-top:10px;font-size:12px;color:#64748b}
.gvv-actions{display:flex;gap:8px;margin-top:12px}
.gvv-btn{flex:1 1 auto;height:38px;padding:0 14px;border-radius:999px;font:inherit;font-size:13px;font-weight:700;
  cursor:pointer;white-space:nowrap;transition:transform .12s ease,background .12s ease}
.gvv-btn:active{transform:scale(.97)}
.gvv-btn:focus-visible,.gvv-min:focus-visible,.gvv-chip:focus-visible{outline:2px solid #0ea5e9;outline-offset:2px}
.gvv-ghost{border:1px solid #d1d5db;background:#fff;color:#1f2937}
.gvv-ghost:hover{background:#f8fafc}
.gvv-main{border:0;background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;box-shadow:0 6px 14px -6px rgba(22,163,74,.7)}
.gvv-main:hover{background:linear-gradient(135deg,#15803d,#166534)}
.gvv-bar{height:4px;background:#e2e8f0}
.gvv-bar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#0ea5e9);transition:width 1s linear}
.gvv-late-bar i{background:linear-gradient(90deg,#f87171,#dc2626)}
.gvv-chip{position:fixed;top:76px;right:16px;z-index:2147483000;display:none;align-items:center;gap:8px;height:38px;padding:0 14px 0 8px;
  border-radius:999px;border:1px solid rgba(22,163,74,.25);background:rgba(255,255,255,.96);backdrop-filter:blur(10px);
  box-shadow:0 10px 24px -10px rgba(15,23,42,.35);cursor:grab;touch-action:none;font:inherit;font-size:13px;font-weight:700;color:#166534;
  font-variant-numeric:tabular-nums;animation:gvv-in .3s ease}
.gvv-chip .gvv-dot{width:24px;height:24px;border-radius:999px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#22c55e,#0ea5e9)}
.gvv-chip.gvv-late{color:#b91c1c;border-color:rgba(220,38,38,.3)}
@keyframes gvv-in{from{opacity:0;transform:translateY(-10px) scale(.97)}to{opacity:1;transform:none}}
@keyframes gvv-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.gvv-card,.gvv-chip{animation:none}.gvv-icon svg{animation:none}.gvv-bar i{transition:none}}
`;

const ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>';
const ICON_SM = ICON.replace(/width="20" height="20"/, 'width="13" height="13"');

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

const buildUi = ({ onLogout, onExtend }) => {
  if (!document.getElementById(STYLE_ID)) {
    const st = el("style");
    st.id = STYLE_ID;
    st.textContent = STYLE;
    document.head.append(st);
  }

  const card = el("div", "gvv-card");
  card.setAttribute("data-gv-version", "");
  card.setAttribute("role", "status");

  const body = el("div", "gvv-body");
  const top = el("div", "gvv-top");
  const icon = el("div", "gvv-icon");
  icon.innerHTML = ICON;
  const head = el("div", "gvv-head");
  head.append(el("div", "gvv-title", "New update ready"), el("div", "gvv-sub", "Keep working. Drag this card anywhere."));
  const minBtn = el("button", "gvv-min", "–");
  minBtn.type = "button";
  minBtn.setAttribute("aria-label", "Minimise");
  top.append(icon, head, minBtn);

  const time = el("div", "gvv-time");
  const timeValue = el("b");
  time.append(el("span", "", "Logging out in"), timeValue);

  const warn = el("div", "gvv-warn", "You have unsaved changes on this page. Save them before the timer ends.");
  const note = el("div", "gvv-note");

  const actions = el("div", "gvv-actions");
  const extendBtn = el("button", "gvv-btn gvv-ghost", "+15 minutes");
  extendBtn.type = "button";
  const logoutBtn = el("button", "gvv-btn gvv-main", "Log out now");
  logoutBtn.type = "button";
  actions.append(extendBtn, logoutBtn);

  body.append(top, time, warn, note, actions);
  const bar = el("div", "gvv-bar");
  const fill = el("i");
  bar.append(fill);
  const grip = el("div", "gvv-grip");
  grip.append(el("i"));
  grip.title = "Drag to move";
  card.append(grip, body, bar);

  // Chinna chip (minimise pannaa)
  const chip = el("button", "gvv-chip");
  chip.type = "button";
  chip.setAttribute("data-gv-version", "");
  chip.setAttribute("aria-label", "Show update details");
  const dot = el("span", "gvv-dot");
  dot.innerHTML = ICON_SM;
  const chipText = el("span");
  chip.append(dot, chipText);

  // ── Nagathura idam (card um chip um ore idathula) ──
  let pos = null; // { x, y } — null na default mela valadhu moolai
  const place = (node) => {
    if (!pos) {
      node.style.left = "";
      node.style.top = "";
      node.style.right = "";
      return;
    }
    const w = node.offsetWidth || 0;
    const h = node.offsetHeight || 0;
    const x = Math.min(Math.max(8, pos.x), Math.max(8, window.innerWidth - w - 8));
    const y = Math.min(Math.max(8, pos.y), Math.max(8, window.innerHeight - h - 8));
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    node.style.right = "auto";
  };

  let moved = false;
  const draggable = (node) => {
    node.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (node !== chip && e.target.closest("button")) return; // card la button click ah drag aakka koodadhu
      const r = node.getBoundingClientRect();
      const dx = e.clientX - r.left;
      const dy = e.clientY - r.top;
      const sx = e.clientX;
      const sy = e.clientY;
      moved = false;
      const move = (ev) => {
        if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
        moved = true;
        node.classList.add("gvv-drag");
        pos = { x: ev.clientX - dx, y: ev.clientY - dy };
        place(node);
        pos = { x: parseFloat(node.style.left), y: parseFloat(node.style.top) }; // screen ku ulla irukra idam
      };
      const up = () => {
        node.classList.remove("gvv-drag");
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    });
  };
  draggable(card);
  draggable(chip);
  window.addEventListener("resize", () => place(small ? chip : card));

  let small = false;
  const setSmall = (v) => {
    small = v;
    card.style.display = v ? "none" : "";
    chip.style.display = v ? "inline-flex" : "none";
    place(v ? chip : card);
  };
  minBtn.addEventListener("click", () => setSmall(true));
  chip.addEventListener("click", () => {
    if (moved) {
      moved = false; // nagathinadhu — click illa
      return;
    }
    setSmall(false);
  });
  logoutBtn.addEventListener("click", onLogout);
  extendBtn.addEventListener("click", onExtend);

  document.body.append(card, chip);
  setSmall(false);

  let wasLate = false;
  return {
    render(left, total, extendsLeft) {
      const late = left <= LAST_MINUTE_MS;
      // Kadaisi 1 nimisham → minimise pannirundhaalum card thirumba varum
      if (late && !wasLate && small) setSmall(false);
      wasLate = late;
      timeValue.textContent = mmss(left);
      chipText.textContent = `Logout in ${mmss(left)}`;
      time.classList.toggle("gvv-late", late);
      chip.classList.toggle("gvv-late", late);
      bar.classList.toggle("gvv-late-bar", late);
      fill.style.width = `${Math.max(0, Math.min(100, (left / total) * 100))}%`;
      warn.style.display = (window.__tpUnsaved || 0) > 0 ? "block" : "none";
      extendBtn.style.display = extendsLeft > 0 ? "" : "none";
      note.textContent =
        extendsLeft > 0
          ? `You can add 15 minutes ${extendsLeft === 1 ? "once more" : `${extendsLeft} more times`}.`
          : "No more extensions. Please save your work now.";
    },
  };
};

const start = () => {
  const mine = loadedAssets();
  if (!mine.length) return; // dev mode
  const build = mine.join("|");

  // 1. Page open aagumbodhu — munnaadi paatha version illana logout
  //    Login key irundhu azhichaa oru thadava reload (app pazhaya token ah memory la vechirundhaalum login page varum)
  try {
    if (window.localStorage.getItem(BUILD_KEY) !== build) {
      const removed = clearLogin();
      window.localStorage.setItem(BUILD_KEY, build);
      // Deploy ku munnaadi irundha page ku thirumba poga koodadhu — eppovume "/" la irundhu start
      // (login aanadhum Admin → Dashboard, Staff → My Tasks)
      if (removed > 0 || window.location.pathname !== "/") {
        window.location.replace("/");
        return;
      }
    }
  } catch {
    // storage illana check panna mudiyaadhu
  }

  // 2. Open la irukkumbodhu pudhu deploy vandhaa
  let found = false;
  let deadline = 0;
  let extendsLeft = MAX_EXTENDS;
  let tick = null;
  let ui = null;

  const logoutNow = () => {
    clearInterval(tick);
    clearLogin();
    window.location.replace("/"); // login aanadhum default page (Admin → Dashboard, Staff → My Tasks)
  };

  const render = () => {
    const left = deadline - Date.now();
    if (left <= 0) {
      logoutNow();
      return;
    }
    ui.render(left, WAIT_MS, extendsLeft);
  };

  const onExtend = () => {
    if (extendsLeft <= 0) return;
    extendsLeft -= 1;
    deadline = Date.now() + WAIT_MS;
    render();
  };

  const onFound = () => {
    found = true;
    // Login pannaama irundhaa kekka theva illa — pudhu version ah load pannidu
    if (!isLoggedIn()) {
      window.location.reload();
      return;
    }
    // Edhuvum work pannala → kekkaama udane logout
    if (!isBusy()) {
      logoutNow();
      return;
    }
    deadline = Date.now() + WAIT_MS;
    ui = buildUi({ onLogout: logoutNow, onExtend });
    render();
    tick = setInterval(render, 1000);
  };

  const check = async () => {
    if (found || document.visibilityState === "hidden") return;
    try {
      const live = await serverAssets();
      if (!live || !live.length) return;
      if (live.some((a) => !mine.includes(a))) onFound();
    } catch {
      // net illa / server restart aagudhu — adutha check la paathukalaam
    }
  };

  // Console la check panna: window.__gvVersion()
  window.__gvVersion = async () => ({
    mine,
    server: await serverAssets().catch(() => null),
    saved: window.localStorage.getItem(BUILD_KEY),
    found,
    busy: isBusy(),
    leftSeconds: found ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : null,
    extendsLeft,
  });

  setInterval(check, CHECK_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check();
  });
  window.addEventListener("focus", check);
};

if (typeof window !== "undefined" && typeof document !== "undefined") start();