// ══════════════════════════════════════════════════════════════════════════════
// Pudhu deploy vandhaa ellaa site layum (Admin, Tour Admin, Staff) login thaanaa poidum.
// Vite build pannumbodhu /assets/index-<hash>.js peyar maarum — adhu dhaan "version".
//  • Page open aagumbodhu: kadaisiya paatha version ilaama vera version na → logout.
//  • Page open la irukkumbodhu: 1 nimishathukku oru thadava + tab ku thirumba vandhaa server la check.
//    Pudhu version vandhaa → logout + reload (login page varum).
//    Type panraanga / popup open / save pannaadha maatram irundhaa → mudikra varai wait (max 10 nimisham).
// Token mattum dhaan azhiyum — alarm sound, tone maadhiri settings apdiye irukkum.
// Dev mode (npm run dev) la idhu vela seyyaadhu.
// ══════════════════════════════════════════════════════════════════════════════

const BUILD_KEY = "gv_build_id";
const CHECK_MS = 60 * 1000;
const BUSY_RETRY_MS = 15 * 1000;
const MAX_WAIT_MS = 10 * 60 * 1000;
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

// Evvalavu login key azhichom nu return pannum
const clearLogin = () => {
  let removed = 0;
  [window.localStorage, window.sessionStorage].forEach((store) => {
    try {
      Object.keys(store)
        .filter((k) => k !== BUILD_KEY && AUTH_KEY_RE.test(k))
        .forEach((k) => {
          store.removeItem(k);
          removed += 1;
        });
    } catch {
      // storage block aagirundhaa vittudu
    }
  });
  return removed;
};

// Type panraanga / popup open / save pannaadha maatram irukku → ippo logout panna koodadhu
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
    const r = d.getBoundingClientRect();
    const st = window.getComputedStyle(d);
    return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none" && Number(st.opacity) > 0;
  });
  const unsaved = (window.__tpUnsaved || 0) > 0;
  return typing || dialogOpen || unsaved;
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
      if (removed > 0) {
        window.location.reload();
        return;
      }
    }
  } catch {
    // storage illana check panna mudiyaadhu
  }

  // 2. Open la irukkumbodhu pudhu deploy vandhaa
  let found = 0;
  let retry = null;

  const logoutNow = () => {
    clearLogin();
    window.location.reload();
  };

  const tryLogout = () => {
    if (!isBusy() || Date.now() - found > MAX_WAIT_MS) {
      logoutNow();
      return;
    }
    clearTimeout(retry);
    retry = setTimeout(tryLogout, BUSY_RETRY_MS);
  };

  const check = async () => {
    if (found || document.visibilityState === "hidden") return;
    try {
      const live = await serverAssets();
      if (!live || !live.length) return;
      if (live.some((a) => !mine.includes(a))) {
        found = Date.now();
        tryLogout();
      }
    } catch {
      // net illa / server restart aagudhu — adutha check la paathukalaam
    }
  };

  // Console la check panna: window.__gvVersion()
  window.__gvVersion = async () => ({ mine, server: await serverAssets().catch(() => null), saved: window.localStorage.getItem(BUILD_KEY), busy: isBusy(), found: !!found });

  setInterval(check, CHECK_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check();
  });
  window.addEventListener("focus", check);
};

if (typeof window !== "undefined" && typeof document !== "undefined") start();