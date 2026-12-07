// staff/taskReminders.js — Staff login la task remind: page la sound + popup, desktop notification.
// StaffApp la ore oru thadava use pannum (useTaskReminders). Ovvoru task kum oru naalaikku oru thadava dhaan.
import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
export const MY_TASKS_PATH = "/my-tasks";
export const TASKS_CHANGED = "tp:tasks-changed"; // My Tasks page la action aanaa count refresh
const POLL_MS = 5 * 60 * 1000;

export const fetchMyTasks = async () => {
  try {
    const { data } = await axios.get(`${backendUrl}/api/touradmin/task-planner/my/tasks`);
    return data;
  } catch (e) {
    return e.response?.data || { success: false, message: "Could not load your tasks. Please try again." };
  }
};

// Chinna "ding-dong" — file venaam
export const playChime = () => {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [
      [880, 0],
      [660, 0.18],
    ].forEach(([freq, at]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.45);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at);
      o.stop(ctx.currentTime + at + 0.5);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1200);
  } catch {
    /* sound illana paravaayilla */
  }
};

export const desktopAlertsSupported = () => typeof window !== "undefined" && "Notification" in window;

const seenKey = (day) => `tpReminded:${day}`;
const readSeen = (day) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(seenKey(day)) || "[]"));
  } catch {
    return new Set();
  }
};
const saveSeen = (day, set) => {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("tpReminded:") && k !== seenKey(day))
      .forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(seenKey(day), JSON.stringify([...set]));
  } catch {
    /* storage illana ovvoru refresh kum varum — paravaayilla */
  }
};

export const dueInfo = (tasks, today) => {
  const pending = (tasks || []).filter((t) => t.status === "pending");
  const todayList = pending.filter((t) => (t.remindDates || []).includes(today));
  const overdue = pending.filter((t) => t.dueDate && t.dueDate < today && !(t.remindDates || []).includes(today));
  return { todayList, overdue, count: todayList.length + overdue.length };
};

export function useTaskReminders({ enabled, onOpen }) {
  const [count, setCount] = useState(0);
  const openRef = useRef(onOpen);
  openRef.current = onOpen;

  const check = useCallback(async () => {
    const r = await fetchMyTasks();
    if (!r?.success) return;
    const today = r.today;
    const { todayList, count: c } = dueInfo(r.data, today);
    setCount(c);

    const seen = readSeen(today);
    const fresh = todayList.filter((t) => !seen.has(String(t._id)));
    if (!fresh.length) return;
    fresh.forEach((t) => seen.add(String(t._id)));
    saveSeen(today, seen);

    const title = fresh.length === 1 ? "Task reminder" : `${fresh.length} task reminders`;
    const body =
      fresh.length === 1
        ? `${fresh[0].title}${fresh[0].tripCode ? ` · ${fresh[0].tripCode}` : ""}`
        : fresh.slice(0, 3).map((t) => t.title).join(", ") + (fresh.length > 3 ? ` and ${fresh.length - 3} more` : "");

    playChime();
    toast.info(`${title}: ${body}`, { autoClose: 10000, onClick: () => openRef.current?.() });
    if (desktopAlertsSupported() && Notification.permission === "granted") {
      try {
        const n = new Notification(title, { body, tag: `tp-${today}`, renotify: true });
        n.onclick = () => {
          window.focus();
          openRef.current?.();
          n.close();
        };
      } catch {
        /* sila browser la service worker illaama varaadhu — page popup irukku */
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    check();
    const id = setInterval(check, POLL_MS);
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    window.addEventListener(TASKS_CHANGED, onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener(TASKS_CHANGED, onFocus);
    };
  }, [enabled, check]);

  return count;
}