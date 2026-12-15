import { useEffect, useRef, useState } from "react";

// ══════════════════════════════════════════════════════════════════════════════
// Pudhu deploy vandhaa staff portal thaanaa refresh aagum.
// Build pannumbodhu Vite /assets/index-<hash>.js peyar maarum. Server la irukra index.html
// la vara assets peyar, ippo browser la load aagi irukra peyar la illana → pudhu version.
//  • Ovvoru 60 sec ku oru thadava + tab ku thirumba vandhaa check pannum.
//  • Staff edhuvum type pannala / popup open la illa / save pannaadha maatram illa → udane reload.
//  • Busy ah irundhaa → keezha "Refresh now" bar kaattum; free aanadhum thaanaa reload.
// ══════════════════════════════════════════════════════════════════════════════

const CHECK_MS = 60 * 1000;
const BUSY_RETRY_MS = 15 * 1000;

const assetsOf = (list) => new Set(list.map((u) => (u.match(/\/assets\/[^"'?#\s]+\.js/) || [])[0]).filter(Boolean));

const loadedAssets = () => assetsOf([...document.querySelectorAll("script[src]")].map((s) => s.src));

const serverAssets = async () => {
  const res = await fetch(`/?__v=${Date.now()}`, { cache: "no-store", headers: { Accept: "text/html" } });
  if (!res.ok) return null;
  const html = await res.text();
  return assetsOf(html.match(/\/assets\/[^"'?#\s]+\.js/g) || []);
};

// Type panraanga / popup open / save pannaadha maatram irukku → ippo reload panna koodadhu
const isBusy = () => {
  const el = document.activeElement;
  const typing = el && (el.tagName === "TEXTAREA" || el.tagName === "SELECT" || (el.tagName === "INPUT" && !["checkbox", "radio", "button", "submit"].includes(el.type)) || el.isContentEditable);
  const dialogOpen = !!document.querySelector('[role="dialog"]');
  const unsaved = (window.__tpUnsaved || 0) > 0;
  return typing || dialogOpen || unsaved;
};

export function useNewVersionReload() {
  const [ready, setReady] = useState(false);
  const found = useRef(false);

  useEffect(() => {
    const mine = loadedAssets();
    if (!mine.size) return undefined; // dev mode (npm run dev) — check theva illa

    let stop = false;
    let retry = null;

    const tryReload = () => {
      if (stop) return;
      if (!isBusy()) {
        window.location.reload();
        return;
      }
      setReady(true);
      clearTimeout(retry);
      retry = setTimeout(tryReload, BUSY_RETRY_MS);
    };

    const check = async () => {
      if (stop || found.current || document.visibilityState === "hidden") return;
      try {
        const live = await serverAssets();
        if (!live || !live.size) return;
        const changed = [...live].some((a) => !mine.has(a));
        if (changed) {
          found.current = true;
          tryReload();
        }
      } catch {
        // Net illa / server restart aagudhu — adutha check la paathukalaam
      }
    };

    const timer = setInterval(check, CHECK_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", check);
    check();

    return () => {
      stop = true;
      clearInterval(timer);
      clearTimeout(retry);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", check);
    };
  }, []);

  return ready;
}

export function NewVersionBar({ show }) {
  if (!show) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-4 z-[2000] flex justify-center px-4">
      <div className="flex max-w-xl flex-wrap items-center gap-3 rounded-2xl bg-gray-900 px-4 py-3 text-[14px] text-white shadow-2xl">
        <span>A new version of the portal is ready. It will refresh once you finish what you are doing.</span>
        <button type="button" onClick={() => window.location.reload()} className="rounded-full bg-green-500 px-4 py-1.5 text-[13.5px] font-semibold text-white hover:bg-green-600">
          Refresh now
        </button>
      </div>
    </div>
  );
}
