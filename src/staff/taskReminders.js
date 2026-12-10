// staff/taskReminders.js — Staff login la task ALARM.
//   • Task remind date vandhaa (inniku / overdue) → loud alarm + popup + desktop notification
//   • Mark complete pannura varaikkum thirumba adikkum:
//       - One time task / repeat task oda mudhal naal (e.g. 20 days before) → 10 nimishathukku oru thadava
//       - Repeat task oda rendaavadhu naal (e.g. 19 days before)          → 4 mani ku oru thadava
//       - ETA approve aana task → pudhu date la, 10 nimishathukku oru thadava
//       - Date thaandiyum complete pannala (overdue)                       → daily 4 mani ku oru thadava
//   • Pudhusaa task vandhaa → page la chinna message mattum (sound / desktop ILLA).
//     Alarm andha task oda remind date la dhaan start aagum.
//   • Ellaam login aana staff ku mattum — avanga task, avanga browser key (vera staff login la adikkaadhu)
//   • Button edhuvum theva illa: login click / page la mudhal click la sound + desktop permission thaanaa ON
//   • Ore browser la 2-3 tab open irundhaalum alarm oru thadava dhaan (localStorage lock)
// StaffApp la ore oru thadava use pannum (useTaskReminders).
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { StaffContext } from "./StaffContext";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
export const MY_TASKS_PATH = "/my-tasks";
export const TASKS_CHANGED = "tp:tasks-changed"; // My Tasks page la action aanaa udane refresh
const FETCH_MS = 2 * 60 * 1000; // 2 nimishathukku oru thadava server la check
const TICK_MS = 30 * 1000; // 30 second ku oru thadava alarm time aachaa nu paakkum
export const ALARM_FAST_MS = 10 * 60 * 1000; // 10 nimisham
export const ALARM_SLOW_MS = 4 * 60 * 60 * 1000; // 4 mani

// ── Staff thaane set pannalaam (Google Calendar reminder maadhiri) — browser la save ──
//   fast : remind date anniku evlo nimishathukku oru thadava (default 10 nimisham)
//   slow : overdue / repeat rendaavadhu naal (default 4 mani)
//   from / to : indha neram kulla mattum adikkum (e.g. 09:30 – 18:30)
//   vol  : soft / medium / loud
// Ellaa alarm setting um STAFF WISE — ore browser la vera staff login pannaalum avanga setting thani
let alarmOwner = ""; // login aana staff id (useTaskReminders / MyTasks set pannum)
export const setAlarmOwner = (sid) => {
  alarmOwner = sid ? String(sid) : "";
};
const own = (k) => `${k}:${alarmOwner || "anon"}`;
const SETTINGS_KEY = "tpAlarmSettings";
export const ALARM_DEFAULTS = { fast: 10, slow: 240, from: "00:00", to: "23:59", vol: "medium" }; // fast / slow = nimisham
export const FAST_OPTIONS = [5, 10, 15, 30, 60, 120];
export const SLOW_OPTIONS = [30, 60, 120, 240, 480];
export const VOLUMES = [
  { key: "soft", label: "Soft", gain: 0.25 },
  { key: "medium", label: "Medium", gain: 0.55 },
  { key: "loud", label: "Loud", gain: 1 },
];
export const getAlarmSettings = () => {
  try {
    return { ...ALARM_DEFAULTS, ...(JSON.parse(localStorage.getItem(own(SETTINGS_KEY)) || "{}") || {}) };
  } catch {
    return { ...ALARM_DEFAULTS };
  }
};
export const setAlarmSettings = (next) => {
  try {
    localStorage.setItem(own(SETTINGS_KEY), JSON.stringify({ ...getAlarmSettings(), ...next }));
  } catch {
    /* ignore */
  }
};
// Ippo alarm time window kulla irukkaa (from–to)? to < from na raathiri thaandum (e.g. 22:00 – 06:00)
export const inAlarmHours = (d = new Date()) => {
  const { from, to } = getAlarmSettings();
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return from <= to ? hm >= from && hm <= to : hm >= from || hm <= to;
};

// Indha task ku evlo neram gap la alarm? (staff set panna neram)
export const alarmGap = (t, today) => {
  const { fast, slow } = getAlarmSettings();
  const F = (Number(fast) || 10) * 60 * 1000;
  const S = (Number(slow) || 240) * 60 * 1000;
  const dates = [...(t.remindDates || [])].sort();
  const idx = dates.indexOf(today);
  if (idx === -1) return S; // overdue
  if (dates.length > 1 && idx > 0) return S; // repeat — rendaavadhu naal
  return F; // one time / repeat mudhal naal / ETA pudhu date
};

export const fetchMyTasks = async () => {
  try {
    const { data } = await axios.get(`${backendUrl}/api/touradmin/task-planner/my/tasks`);
    return data;
  } catch (e) {
    return e.response?.data || { success: false, message: "Could not load your tasks. Please try again." };
  }
};

export const desktopAlertsSupported = () => typeof window !== "undefined" && "Notification" in window;

// ════════════════════════ Sound ════════════════════════
// Browser rule: page la user oru thadava click / key press pannaa dhaan sound varum.
// Login button click um adhula serum (page reload illana). Refresh pannaa, mudhal click la unlock.
// Click ku munnaadi alarm vandhaa — "pending", click pannadhum adikkum.
let audioCtx = null;
let pendingAlarm = false;
const getCtx = () => {
  if (audioCtx) return audioCtx;
  const Ctx = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!Ctx) return null;
  try {
    audioCtx = new Ctx();
  } catch {
    audioCtx = null;
  }
  return audioCtx;
};

// ── Alarm tones (staff My Tasks la choose pannalaam, browser la save aagum) ──
//   "custom" → admin/public/alarm.mp3 file (unga sondha ringtone podalaam)
export const TONES = [
  // Mild — mella, kaadhu ku comfortable
  { key: "softchime", label: "Soft chime", mild: true },
  { key: "gentlebell", label: "Gentle bell", mild: true },
  { key: "marimba", label: "Marimba", mild: true },
  { key: "harp", label: "Harp", mild: true },
  { key: "softbeep", label: "Soft beep", mild: true },
  // Loud
  { key: "digital", label: "Digital alarm clock" },
  { key: "bell", label: "Bell" },
  { key: "siren", label: "Siren" },
  { key: "chime", label: "Chime" },
  { key: "custom", label: "My sound file (alarm.mp3)" },
];
const TONE_KEY = "tpAlarmTone";
const OFF_KEY = "tpAlarmOff";
// Staff alarm OFF pannalaam (My Tasks la switch). OFF na sound + desktop varaadhu, page la chinna popup mattum.
export const isAlarmOn = () => {
  try {
    return localStorage.getItem(own(OFF_KEY)) !== "1";
  } catch {
    return true;
  }
};
export const setAlarmOn = (on) => {
  try {
    if (on) localStorage.removeItem(own(OFF_KEY));
    else localStorage.setItem(own(OFF_KEY), "1");
  } catch {
    /* ignore */
  }
};
export const getTone = () => {
  try {
    return localStorage.getItem(own(TONE_KEY)) || "softchime"; // default mild
  } catch {
    return "softchime";
  }
};
export const setTone = (key) => {
  try {
    localStorage.setItem(own(TONE_KEY), key);
  } catch {
    /* ignore */
  }
};

const note = (ctx, out, { at, freq, dur, type = "square", vol = 0.9, to }) => {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (to) o.frequency.linearRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + dur + 0.02);
};

const TONE_PLAYERS = {
  // ── Mild tones ──
  // Soft chime — mi so ti, mella
  softchime: (ctx, out, t0) => {
    [659, 784, 988].forEach((f, i) => note(ctx, out, { at: t0 + i * 0.35, freq: f, dur: 1.3, type: "sine", vol: 0.35 }));
  },
  // Gentle bell — rendu thadava mella "ting"
  gentlebell: (ctx, out, t0) => {
    for (let r = 0; r < 2; r += 1) {
      note(ctx, out, { at: t0 + r * 1.4, freq: 880, dur: 2.2, type: "sine", vol: 0.35 });
      note(ctx, out, { at: t0 + r * 1.4, freq: 1760, dur: 1.2, type: "sine", vol: 0.12 });
    }
  },
  // Marimba — chinna marakkattai sound
  marimba: (ctx, out, t0) => {
    [523, 659, 784, 659, 523].forEach((f, i) => note(ctx, out, { at: t0 + i * 0.2, freq: f, dur: 0.35, type: "triangle", vol: 0.45 }));
  },
  // Harp — mela poora arpeggio
  harp: (ctx, out, t0) => {
    [392, 523, 659, 784, 1046].forEach((f, i) => note(ctx, out, { at: t0 + i * 0.12, freq: f, dur: 1.4, type: "sine", vol: 0.28 }));
  },
  // Soft beep — rendu chinna beep, 2 round
  softbeep: (ctx, out, t0) => {
    for (let r = 0; r < 2; r += 1) for (let i = 0; i < 2; i += 1) note(ctx, out, { at: t0 + r * 0.9 + i * 0.22, freq: 880, dur: 0.15, type: "sine", vol: 0.3 });
  },
  // ── Loud tones ──
  // beep-beep-beep-beep … (alarm clock), 3 round
  digital: (ctx, out, t0) => {
    for (let r = 0; r < 3; r += 1) for (let i = 0; i < 4; i += 1) note(ctx, out, { at: t0 + r * 1.1 + i * 0.16, freq: 2000, dur: 0.1, type: "square", vol: 0.8 });
  },
  // Temple / school bell — ding … ding … ding
  bell: (ctx, out, t0) => {
    for (let r = 0; r < 4; r += 1) {
      const at = t0 + r * 0.8;
      [
        [523, 0.9],
        [1046, 0.5],
        [1568, 0.3],
        [2093, 0.2],
      ].forEach(([f, v]) => note(ctx, out, { at, freq: f, dur: 1.4, type: "sine", vol: v }));
    }
  },
  // Siren — mela keezha, 3 thadava
  siren: (ctx, out, t0) => {
    for (let r = 0; r < 3; r += 1) {
      note(ctx, out, { at: t0 + r * 1.0, freq: 650, to: 1300, dur: 0.5, type: "sawtooth", vol: 0.6 });
      note(ctx, out, { at: t0 + r * 1.0 + 0.5, freq: 1300, to: 650, dur: 0.5, type: "sawtooth", vol: 0.6 });
    }
  },
  // Chime — do mi so do, 2 round
  chime: (ctx, out, t0) => {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => note(ctx, out, { at: t0 + i * 0.28, freq: f, dur: 0.6, type: "triangle", vol: 0.9 }));
  },
};

let customAudio = null;
const ring = (ctx, tone = getTone()) => {
  try {
    if (tone === "custom") {
      customAudio = customAudio || new Audio("/alarm.mp3");
      customAudio.currentTime = 0;
      customAudio.volume = (VOLUMES.find((v) => v.key === getAlarmSettings().vol) || VOLUMES[1]).gain;
      customAudio.play().catch(() => ring(ctx, "softchime")); // file illana soft chime
      return;
    }
    // Volume (staff choose panradhu) → master gain
    const master = ctx.createGain();
    master.gain.value = (VOLUMES.find((v) => v.key === getAlarmSettings().vol) || VOLUMES[1]).gain;
    const comp = ctx.createDynamicsCompressor();
    comp.connect(master).connect(ctx.destination);
    (TONE_PLAYERS[tone] || TONE_PLAYERS.softchime)(ctx, comp, ctx.currentTime + 0.05);
  } catch {
    /* sound illana popup + desktop irukku */
  }
};

// My Tasks la tone choose pannum podhu kettu paakka
export const previewTone = (tone) => {
  const ctx = getCtx();
  if (!ctx) return;
  const go = () => ring(ctx, tone);
  if (ctx.state === "running") go();
  else ctx.resume?.().then(go).catch(() => {});
};

export const playAlarm = () => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "running") return ring(ctx);
  pendingAlarm = true;
  ctx
    .resume?.()
    .then(() => {
      if (ctx.state === "running" && pendingAlarm) {
        pendingAlarm = false;
        ring(ctx);
      }
    })
    .catch(() => {});
};
export const playChime = playAlarm; // pazhaya per

// Mudhal click / key la: sound unlock + desktop notification permission kekkum (button venaam)
const onFirstGesture = () => {
  const ctx = getCtx();
  if (ctx) {
    const go = () => {
      if (ctx.state === "running" && pendingAlarm) {
        pendingAlarm = false;
        ring(ctx);
      }
    };
    if (ctx.state === "running") go();
    else ctx.resume?.().then(go).catch(() => {});
  }
  if (desktopAlertsSupported() && Notification.permission === "default") {
    try {
      Notification.requestPermission().catch?.(() => {});
    } catch {
      /* pazhaya Safari */
    }
  }
};
if (typeof window !== "undefined" && !window.__tpAudioUnlock) {
  window.__tpAudioUnlock = true;
  ["pointerdown", "keydown", "touchstart"].forEach((ev) => window.addEventListener(ev, onFirstGesture, { passive: true }));
}

// ════════════════════════ Due list ════════════════════════
// Alarm adikka vendiya tasks: pending + (inniku remind date OR date thaandiduchu).
// ETA / Forward request approval ku wait pannura task ku alarm illa.
export const dueInfo = (tasks, today) => {
  const pending = (tasks || []).filter((t) => t.status === "pending");
  const todayList = pending.filter((t) => (t.remindDates || []).includes(today));
  const overdue = pending.filter((t) => t.dueDate && t.dueDate < today && !(t.remindDates || []).includes(today));
  const ringing = [...overdue, ...todayList].filter((t) => !t.pendingRequest);
  return { todayList, overdue, ringing, count: todayList.length + overdue.length };
};

// ════════════════════════ Storage (tabs share) ════════════════════════
// Staff wise key — ore browser la vera staff login pannaalum mix aagaadhu
const LAST_ALARM_KEY = (sid) => `tpAlarmAt:${sid}`; // { taskId: last alarm time }
const KNOWN_KEY = (sid) => `tpKnownTasks:${sid}`;
const read = (k, fallback) => {
  try {
    const v = localStorage.getItem(k);
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
};

const desktop = (title, body, tag, onOpen) => {
  if (!desktopAlertsSupported() || Notification.permission !== "granted") return;
  try {
    // requireInteraction — staff close / click pannura varaikkum screen la irukkum
    const n = new Notification(title, { body, tag, renotify: true, requireInteraction: true });
    n.onclick = () => {
      window.focus();
      onOpen?.();
      n.close();
    };
  } catch {
    /* page popup irukku */
  }
};

// Ore oru popup mattum — pudhu reminder vandhaa pazhaya popup ah update pannum (adukki adukki nikkaadhu).
// pauseOnFocusLoss false — vera tab / app la irundhaalum time mudinjaa close aagum.
const showOne = (id, kind, text, autoClose, onClick) => {
  const opts = { toastId: id, autoClose, pauseOnFocusLoss: false, onClick };
  if (toast.isActive(id)) toast.update(id, { ...opts, render: text, type: kind });
  else toast[kind](text, opts);
};

const listText = (list) =>
  list.length === 1
    ? `${list[0].title}${list[0].tripCode ? ` · ${list[0].tripCode}` : ""}`
    : list.slice(0, 3).map((t) => t.title).join(", ") + (list.length > 3 ? ` and ${list.length - 3} more` : "");

// My Tasks "Test alert" button
export const testAlert = () => {
  playAlarm();
  showOne("tp-test", "info", "Task reminder: this is a test alert.", 6000);
  desktop("Task reminder", "This is a test alert. Your reminders will look like this.", "tp-test");
};

// ════════════════════════ Hook ════════════════════════
export function useTaskReminders({ enabled, onOpen }) {
  const { staff } = useContext(StaffContext);
  const sid = staff?._id ? String(staff._id) : "";
  const sidRef = useRef(sid);
  sidRef.current = sid;
  setAlarmOwner(sid); // render la ye — child page (My Tasks) setting padikkum munnaadi
  const [count, setCount] = useState(0);
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  const ringingRef = useRef([]);

  // Endha task ku alarm time aachu? (task wise gap — 10 nimisham / 4 mani). Ellaa tab um ore localStorage.
  const todayRef = useRef("");
  const maybeRing = useCallback(() => {
    const list = ringingRef.current;
    if (!sidRef.current) return;
    if (!inAlarmHours()) return; // staff set panna neram kulla illa — andha neram vandhadhum adikkum
    const key = LAST_ALARM_KEY(sidRef.current);
    const last = read(key, {}) || {};
    const now = Date.now();
    const due = list.filter((t) => now - (Number(last[String(t._id)]) || 0) >= alarmGap(t, todayRef.current));
    // Pazhaya / complete aana task entries clean
    const next = {};
    list.forEach((t) => {
      const id = String(t._id);
      if (last[id]) next[id] = last[id];
    });
    if (!due.length) return write(key, next);
    due.forEach((t) => (next[String(t._id)] = now));
    write(key, next);
    const title = due.length === 1 ? "Task reminder" : `${due.length} tasks need your attention`;
    // Ellaa due task um ore popup la (ringing list full ah kaattum)
    const all = list.length > due.length ? list : due;
    const head = all.length === 1 ? "Task reminder" : `${all.length} tasks need your attention`;
    showOne("tp-reminder", "warning", `${head}: ${listText(all)}`, 15000, () => openRef.current?.());
    if (!isAlarmOn()) return; // alarm OFF — sound / desktop illa
    playAlarm();
    desktop(title, `${listText(due)}. Mark it complete in My Tasks to stop this alarm.`, "tp-alarm", () => openRef.current?.());
  }, []);

  const check = useCallback(async () => {
    const r = await fetchMyTasks();
    if (!r?.success) return;
    const { ringing, count: c } = dueInfo(r.data, r.today);
    setCount(c);

    // Pudhu task (assign / forward aagi vandhadhu) — chinna message mattum, alarm illa
    const forSid = sidRef.current;
    if (!forSid) return;
    const pendingIds = (r.data || []).filter((t) => t.status === "pending").map((t) => String(t._id));
    const known = read(KNOWN_KEY(forSid), null);
    if (Array.isArray(known)) {
      const fresh = (r.data || []).filter((t) => t.status === "pending" && !known.includes(String(t._id)));
      if (fresh.length) {
        const title = fresh.length === 1 ? "New task assigned to you" : `${fresh.length} new tasks assigned to you`;
        showOne("tp-new-task", "info", `${title}: ${listText(fresh)}`, 8000, () => openRef.current?.());
      }
    }
    write(KNOWN_KEY(forSid), pendingIds); // mudhal login la message illa — apram vara pudhusu mattum

    // Inniku / overdue tasks — andha task oda gap aachunaa adikkum
    todayRef.current = r.today;
    ringingRef.current = ringing;
    maybeRing();
  }, [maybeRing]);

  useEffect(() => {
    ringingRef.current = []; // staff maarinaa pazhaya list venaam
    if (!enabled || !sid) return undefined;
    check();
    const fetchId = setInterval(check, FETCH_MS);
    const tickId = setInterval(() => maybeRing(), TICK_MS);
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    window.addEventListener(TASKS_CHANGED, onFocus);
    return () => {
      clearInterval(fetchId);
      clearInterval(tickId);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener(TASKS_CHANGED, onFocus);
    };
  }, [enabled, sid, check, maybeRing]);

  return count;
}