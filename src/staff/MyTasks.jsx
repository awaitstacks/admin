// // // staff/MyTasks.jsx — Staff login → My Tasks (/my-tasks)
// // // Tabs:
// // //   Uncompleted — ellaa open task-um date wise (ETA extend, ETA request, vera staff forward panni vandhadhu — badge oda inga dhaan)
// // //   Pending     — date thaandiduchu (RED blink) + Completed la irundhu Reopen pannadhu — idhu rendu mattum
// // //   Forwarded   — naan forward pannadhu: approval ku waiting (PURPLE blink) + approve aagi avanga kitta pona tasks
// // //   Completed   — Mark complete pannadhu (Reopen pannalaam)
// // // Ellaa open tab laiyum 3 button: ETA request · Forward · Mark complete
// // // Order eppovum original date (ETA kku munnaadi irundha date) — day wise schedule maaraadhu.
// // import { useCallback, useContext, useEffect, useState } from "react";
// // import axios from "axios";
// // import { toast } from "react-toastify";
// // import { AlertTriangle, BellOff, BellRing, CalendarClock, CheckCircle2, Forward, RotateCcw, Volume2, CornerDownRight, SlidersHorizontal, Repeat } from "lucide-react";
// // import { StaffContext } from "./StaffContext";
// // import { fetchMyTasks, dueInfo, TASKS_CHANGED, desktopAlertsSupported, playChime, testAlert, TONES, getTone, setTone, previewTone, isAlarmOn, setAlarmOn, getAlarmSettings, setAlarmSettings, ALARM_DEFAULTS, FAST_OPTIONS, SLOW_OPTIONS, VOLUMES, setAlarmOwner } from "./taskReminders";
// // import { Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, fmtDay, fmtDayW, fmtDateTime, staffName, tripName, SearchPick, PickChips } from "../pages/TaskPlanner/tpShared";

// // const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
// // const api = async (method, path, body) => {
// //   try {
// //     const { data } = await axios({ method, url: `${backendUrl}/api/touradmin/task-planner${path}`, data: body });
// //     return data;
// //   } catch (e) {
// //     return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
// //   }
// // };
// // const changed = () => window.dispatchEvent(new Event(TASKS_CHANGED));

// // // Endha tab?
// // const bucketOf = (t, today) => {
// //   if (t.status === "completed") return "completed";
// //   if (t.pendingRequest?.type === "forward") return "forwarded";
// //   const remindToday = (t.remindDates || []).includes(today);
// //   if (t.dueDate && t.dueDate < today && !remindToday) return "pending"; // date thaandiduchu
// //   if (t.reopenedAt) return "pending"; // Reopen pannadhu
// //   return "uncompleted"; // ETA / forward aagi vandhadhu — ingaye date wise
// // };
// // const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// // const isOverdue = (t, today) => t.status === "pending" && t.dueDate && t.dueDate < today && !(t.remindDates || []).includes(today);
// // const byOriginalDate = (a, b) =>
// //   String(a.originalDueDate || a.dueDate).localeCompare(String(b.originalDueDate || b.dueDate)) || String(a.tripStartDate).localeCompare(String(b.tripStartDate));

// // // Blink (border glow) — reduced motion la nikkum
// // const BlinkStyles = () => (
// //   <style>{`
// //     @keyframes tpBlinkRed { 0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,.55); border-color: rgb(248,113,113); } 50% { box-shadow: 0 0 0 7px rgba(239,68,68,0); border-color: rgb(254,202,202); } }
// //     @keyframes tpBlinkViolet { 0%,100% { box-shadow: 0 0 0 0 rgba(139,92,246,.55); border-color: rgb(167,139,250); } 50% { box-shadow: 0 0 0 7px rgba(139,92,246,0); border-color: rgb(221,214,254); } }
// //     .tp-blink-red { animation: tpBlinkRed 1.4s ease-in-out infinite; }
// //     .tp-blink-violet { animation: tpBlinkViolet 1.6s ease-in-out infinite; }
// //     @media (prefers-reduced-motion: reduce) { .tp-blink-red, .tp-blink-violet { animation: none; } }
// //   `}</style>
// // );

// // function TaskCard({ t, today, onAction }) {
// //   const open = t.status === "pending";
// //   const isToday = (t.remindDates || []).includes(today);
// //   const late = isOverdue(t, today);
// //   const req = t.pendingRequest;
// //   const fwdWait = req?.type === "forward";
// //   const fwdIn = !!t.forwardedFrom && !fwdWait;
// //   const lastRejected = t.lastDecision?.status === "rejected" && !req ? t.lastDecision : null;

// //   const frame = !open
// //     ? "border-gray-200"
// //     : late
// //       ? "border-red-400 bg-red-50/40 tp-blink-red"
// //       : fwdWait
// //         ? "border-violet-400 bg-violet-50/40 tp-blink-violet"
// //         : req?.type === "eta"
// //           ? "border-amber-300 bg-amber-50/30"
// //           : t.reopenedAt
// //             ? "border-orange-300 bg-orange-50/30"
// //           : isToday
// //             ? "border-green-300"
// //             : "border-gray-200";

// //   return (
// //     <li className={`rounded-2xl border-2 bg-white p-4 shadow-sm ${frame}`}>
// //       {/* Mela banner — enna nilaimai */}
// //       {open && late && (
// //         <p className="mb-3 flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-[13.5px] font-semibold text-white">
// //           <AlertTriangle size={16} /> You have not completed this task yet. It was due on {fmtDay(t.dueDate)}.
// //         </p>
// //       )}
// //       {open && fwdWait && (
// //         <p className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-[13.5px] font-semibold text-white">
// //           <Forward size={16} /> Waiting for approval to forward to {(req.toStaffs?.length ? req.toStaffs : [req.toStaff]).map(staffName).join(", ")}. “{req.reason}”
// //           <button type="button" className="ml-auto underline underline-offset-2" onClick={() => onAction("withdraw", t)}>
// //             Withdraw request
// //           </button>
// //         </p>
// //       )}
// //       {open && req?.type === "eta" && (
// //         <p className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-amber-100 px-3 py-2 text-[13.5px] font-semibold text-amber-900">
// //           <CalendarClock size={16} /> ETA request waiting for approval: move to {fmtDay(req.newDate)}. “{req.reason}”
// //           <button type="button" className="ml-auto underline underline-offset-2" onClick={() => onAction("withdraw", t)}>
// //             Withdraw request
// //           </button>
// //         </p>
// //       )}
// //       {open && t.reopenedAt && !late && (
// //         <p className="mb-3 flex items-center gap-2 rounded-xl bg-orange-100 px-3 py-2 text-[13.5px] font-semibold text-orange-900">
// //           <RotateCcw size={16} /> Reopened{t.reopenedBy ? ` by ${t.reopenedBy === "Self" ? "you" : t.reopenedBy}` : ""} on {fmtDateTime(t.reopenedAt)}. Complete it again when done.
// //         </p>
// //       )}

// //       <div className="flex flex-wrap items-start justify-between gap-3">
// //         <div className="min-w-0 flex-1 basis-full lg:basis-0">
// //           <div className="flex flex-wrap items-center gap-2">
// //             <h3 className="text-[15.5px] font-bold text-gray-900">{t.title}</h3>
// //             {open && isToday && <Badge color="green" dot>Today</Badge>}
// //             {late && <Badge color="red" dot>Overdue</Badge>}
// //             {t.repeatEvery && (
// //               <Badge color="amber">
// //                 <Repeat size={12} /> {t.repeatEvery === "week" ? "Every week" : "Every month"}
// //               </Badge>
// //             )}
// //             {t.kind !== "manual" && t.tripCode && (
// //               <Badge color={t.baseOn === "vendor" ? "violet" : "blue"}>{t.baseOn === "vendor" ? "Vendor start" : "Trip start"}{t.daysBefore != null ? ` − ${t.daysBefore} days` : ""}</Badge>
// //             )}
// //             {open && fwdIn && (
// //               <span title={`Forwarded to you${t.forwardedFrom.name ? ` by ${t.forwardedFrom.name}` : ""}${t.forwardedFrom.at ? ` on ${fmtDateTime(t.forwardedFrom.at)}` : ""}`}>
// //                 <Badge color="violet">
// //                   <CornerDownRight size={12} /> Forwarded{t.forwardedFrom.name ? ` by ${t.forwardedFrom.name.replace(/\s*\(.*\)$/, "")}` : ""}
// //                 </Badge>
// //               </span>
// //             )}
// //             {open && t.etaChanged && !req && (
// //               <span title={`ETA extended to ${fmtDay(t.dueDate)}${t.originalDueDate && t.originalDueDate !== t.dueDate ? ` (was ${fmtDay(t.originalDueDate)})` : ""}`}>
// //                 <Badge color="amber">
// //                   <CalendarClock size={12} /> ETA extended{t.originalDueDate && t.originalDueDate !== t.dueDate ? ` · was ${fmtDay(t.originalDueDate, false)}` : ""}
// //                 </Badge>
// //               </span>
// //             )}
// //           </div>
// //           <p className="mt-0.5 text-[13.5px] text-gray-600">
// //             {t.tripCode ? (
// //               <>
// //                 <span className="font-mono font-semibold text-gray-800">{t.tripCode}</span> · {tripName(t.variantName, t.tripStartDate)} · trip starts {fmtDay(t.tripStartDate)}
// //                 {t.vendorStartDate ? ` · vendor starts ${fmtDay(t.vendorStartDate)}` : ""}
// //               </>
// //             ) : (
// //               t.variantName || "General task"
// //             )}
// //           </p>
// //           {t.description && <p className="mt-1 text-[13.5px] text-gray-700">{t.description}</p>}
// //           <p className="mt-1 text-[13px] text-gray-500">
// //             {open ? (
// //               (t.remindDates || []).length > 2 ? (
// //                 <>Remind every day from {fmtDayW([...t.remindDates].sort()[0])} to {fmtDayW([...t.remindDates].sort()[t.remindDates.length - 1])}</>
// //               ) : (
// //                 <>Remind on {[...(t.remindDates || [])].sort().map((d) => fmtDayW(d)).join(" and ")}</>
// //               )
// //             ) : (
// //               <>Completed {fmtDateTime(t.completedAt)}</>
// //             )}
// //           </p>
// //         </div>
// //         {/* Mobile: 3 button keela onnu keela onnu · Tablet: keela oru varisai · Desktop: pakkathula */}
// //         <div className="grid w-full gap-2 sm:grid-cols-3 lg:flex lg:w-auto lg:flex-wrap">
// //           {open ? (
// //             <>
// //               <Btn kind="light" className="px-3 py-1.5 text-[13px]" disabled={!!req} onClick={() => onAction("eta", t)}>
// //                 <CalendarClock size={15} /> ETA request
// //               </Btn>
// //               <Btn kind="light" className="px-3 py-1.5 text-[13px]" disabled={!!req} onClick={() => onAction("forward", t)}>
// //                 <Forward size={15} /> Forward
// //               </Btn>
// //               <Btn className="px-3 py-1.5 text-[13px]" onClick={() => onAction("complete", t)}>
// //                 <CheckCircle2 size={15} /> Mark complete
// //               </Btn>
// //             </>
// //           ) : (
// //             <Btn kind="light" className="px-3 py-1.5 text-[13px] sm:col-start-3" onClick={() => onAction("reopen", t)}>
// //               <RotateCcw size={15} /> Reopen
// //             </Btn>
// //           )}
// //         </div>
// //       </div>

// //       {lastRejected && open && (
// //         <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-800">
// //           Your {lastRejected.type === "eta" ? "ETA" : "forward"} request was rejected{lastRejected.note ? `: “${lastRejected.note}”` : "."}
// //         </div>
// //       )}
// //     </li>
// //   );
// // }

// // // Naan forward panni approve aanadhu — read only
// // function ForwardedOutCard({ f }) {
// //   const t = f.task;
// //   const done = t.status === "completed";
// //   return (
// //     <li className="rounded-2xl border-2 border-violet-200 bg-white p-4 shadow-sm">
// //       <div className="flex flex-wrap items-start justify-between gap-3">
// //         <div className="min-w-0 flex-1">
// //           <h3 className="text-[15.5px] font-bold text-gray-900">{t.title}</h3>
// //           <p className="mt-0.5 text-[13.5px] text-gray-600">
// //             {t.tripCode ? (
// //               <>
// //                 <span className="font-mono font-semibold text-gray-800">{t.tripCode}</span> · {tripName(t.variantName, t.tripStartDate)} · trip starts {fmtDay(t.tripStartDate)}
// //                 {t.vendorStartDate ? ` · vendor starts ${fmtDay(t.vendorStartDate)}` : ""}
// //               </>
// //             ) : (
// //               t.variantName || "General task"
// //             )}
// //           </p>
// //           <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[13.5px] text-violet-800">
// //             <Forward size={15} /> You forwarded this to <b>{(f.toStaffs?.length ? f.toStaffs : [f.toStaff]).map(staffName).join(", ")}</b>
// //             {f.approvedAt ? ` · approved ${fmtDateTime(f.approvedAt)}` : ""}
// //             {f.approvedBy ? ` by ${f.approvedBy}` : ""}
// //           </p>
// //           {f.reason && <p className="mt-1.5 rounded-lg bg-gray-50 px-3 py-1.5 text-[13px] text-gray-700">Your reason: “{f.reason}”</p>}
// //           <p className="mt-1 text-[13px] text-gray-500">Due {fmtDayW(t.dueDate)}</p>
// //         </div>
// //         {done ? (
// //           <Badge color="green" dot>Completed</Badge>
// //         ) : t.withThem ? (
// //           <Badge color="amber" dot>Pending with them</Badge>
// //         ) : (
// //           <Badge color="gray" dot>Moved again</Badge>
// //         )}
// //       </div>
// //     </li>
// //   );
// // }

// // const EMPTY_TEXT = {
// //   uncompleted: "No new tasks. You're all caught up.",
// //   pending: "Nothing pending. Overdue and reopened tasks will show here.",
// //   forwarded: "You have not forwarded any task.",
// //   completed: "Completed tasks will show here.",
// // };

// // export default function MyTasks() {
// //   const { staff: me } = useContext(StaffContext);
// //   const [tab, setTab] = useState("uncompleted");
// //   const [data, setData] = useState(null);
// //   const [fwdOut, setFwdOut] = useState([]); // naan forward pannadhu (approved)
// //   const [today, setToday] = useState("");
// //   const [staffOpts, setStaffOpts] = useState([]);
// //   const [dialog, setDialog] = useState(null); // { kind, task }
// //   const [form, setForm] = useState({ newDate: "", reason: "", toStaffIds: [] });
// //   const [busy, setBusy] = useState(false);
// //   const [perm, setPerm] = useState(desktopAlertsSupported() ? Notification.permission : "unsupported");
// //   const [tone, setToneState] = useState(getTone());
// //   const [alarmOn, setAlarmOnState] = useState(isAlarmOn());
// //   const [alarmCfg, setAlarmCfg] = useState(getAlarmSettings()); // staff set panna gap / neram / volume
// //   // Login maarinaa andha staff oda setting ah thirumba padi
// //   useEffect(() => {
// //     setAlarmOwner(me?._id);
// //     setToneState(getTone());
// //     setAlarmOnState(isAlarmOn());
// //     setAlarmCfg(getAlarmSettings());
// //   }, [me?._id]);
// //   const [cfgOpen, setCfgOpen] = useState(null); // settings modal draft

// //   const load = useCallback(async (opts) => {
// //     const r = await fetchMyTasks();
// //     if (!r?.success) {
// //       if (opts?.silent) return; // background refresh fail aanaa — irukra list apdiye, message venaam
// //       setData((d) => d || []);
// //       return toast.error(r?.message || "Could not load your tasks.", { toastId: "mytasks-load" });
// //     }
// //     setToday(r.today);
// //     setData(r.data);
// //     setFwdOut(r.forwardedOut || []);
// //   }, []);
// //   useEffect(() => {
// //     load();
// //     api("get", "/my/staff-options").then((r) => r.success && setStaffOpts(r.data));
// //     window.addEventListener(TASKS_CHANGED, load);
// //     // Refresh button press pannaama: admin assign / edit pannadhu thaanaa varum
// //     //   1 nimishathukku oru thadava + indha tab ku thirumba vandhaa udane (loading illa, list apdiye update)
// //     const AUTO_MS = 60 * 1000;
// //     const tick = setInterval(() => document.visibilityState === "visible" && load({ silent: true }), AUTO_MS);
// //     const onBack = () => document.visibilityState === "visible" && load({ silent: true });
// //     window.addEventListener("focus", onBack);
// //     document.addEventListener("visibilitychange", onBack);
// //     return () => {
// //       window.removeEventListener(TASKS_CHANGED, load);
// //       clearInterval(tick);
// //       window.removeEventListener("focus", onBack);
// //       document.removeEventListener("visibilitychange", onBack);
// //     };
// //   }, [load]);

// //   const afterChange = async (msg) => {
// //     toast.success(msg);
// //     setDialog(null);
// //     changed(); // load + alarm count refresh
// //   };

// //   // Mark complete / Withdraw / Reopen — mudhalla confirm kekkum, apram dhaan pannum
// //   const [confirm, setConfirm] = useState(null); // { kind, task }
// //   // Filters — ellaa tab kum: year / month (remind date) / trip
// //   const NO_FILT = { fy: "", fm: "", ty: "", tm: "", trips: [] };
// //   const [filt, setFilt] = useState(NO_FILT);
// //   const [clearAsk, setClearAsk] = useState(false);
// //   const doClear = async () => {
// //     setBusy(true);
// //     // Filter la theriyura completed tasks mattum clear
// //     const r = await api("post", "/my/tasks/clear-completed", filtered ? { ids: list.map((t) => t._id) } : { month: "all" });
// //     setBusy(false);
// //     if (!r.success) return toast.error(r.message);
// //     setClearAsk(false);
// //     toast.success(r.message);
// //     return changed();
// //   };
// //   const doConfirmed = async () => {
// //     const { kind, task } = confirm;
// //     setBusy(true);
// //     const r =
// //       kind === "withdraw"
// //         ? await api("delete", `/my/requests/${task.pendingRequest._id}`)
// //         : await api("patch", `/my/tasks/${task._id}/${kind}`, {});
// //     setBusy(false);
// //     if (!r.success) return toast.error(r.message);
// //     setConfirm(null);
// //     return afterChange(r.message);
// //   };
// //   const onAction = async (kind, task) => {
// //     if (kind === "complete" || kind === "reopen" || kind === "withdraw") return setConfirm({ kind, task });
// //     setForm({ newDate: "", reason: "", toStaffIds: [] });
// //     setDialog({ kind, task });
// //   };

// //   const send = async () => {
// //     const { kind, task } = dialog;
// //     if (kind === "eta" && !form.newDate) return toast.error("Please select the new date.");
// //     if (kind === "forward" && !form.toStaffIds.length) return toast.error("Please select at least one employee.");
// //     if (!form.reason.trim()) return toast.error("Please enter the reason.");
// //     setBusy(true);
// //     const r =
// //       kind === "eta"
// //         ? await api("post", `/my/tasks/${task._id}/eta-request`, { newDate: form.newDate, reason: form.reason })
// //         : await api("post", `/my/tasks/${task._id}/forward-request`, { toStaffIds: form.toStaffIds, reason: form.reason });
// //     setBusy(false);
// //     return r.success ? afterChange(r.message) : toast.error(r.message);
// //   };

// //   const askPermission = async () => {
// //     if (!desktopAlertsSupported()) return;
// //     const p = await Notification.requestPermission();
// //     setPerm(p);
// //     if (p === "granted") {
// //       playChime();
// //       toast.success("Desktop alerts are on.");
// //     } else toast.info("Desktop alerts are off. You can allow them from the browser's site settings.");
// //   };
// //   const pickTone = (k) => {
// //     setTone(k);
// //     setToneState(k);
// //     previewTone(k);
// //   };
// //   const everyText = (m) => (m < 60 ? `${m} minutes` : m === 60 ? "1 hour" : `${m / 60} hours`);
// //   const fmtTime = (hm) => {
// //     const [h, m] = hm.split(":").map(Number);
// //     return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
// //   };
// //   const allDay = alarmCfg.from === "00:00" && alarmCfg.to === "23:59";
// //   const saveCfg = () => {
// //     if (!cfgOpen.from || !cfgOpen.to) return toast.error("Please pick both times.");
// //     setAlarmSettings(cfgOpen);
// //     setAlarmCfg(getAlarmSettings());
// //     setCfgOpen(null);
// //     toast.success("Reminder settings saved.");
// //   };
// //   const pickVol = (k) => {
// //     setAlarmSettings({ vol: k });
// //     setAlarmCfg(getAlarmSettings());
// //     previewTone(tone);
// //   };
// //   const toggleAlarm = () => {
// //     const next = !alarmOn;
// //     setAlarmOn(next);
// //     setAlarmOnState(next);
// //     toast.info(next ? "Alarm is on." : "Alarm is off. You will still see reminders on this page.");
// //   };

// //   // Filter options — tasks la irundhu (year, trip)
// //   const dayOfT = (t) => String(t.originalDueDate || t.dueDate || "");
// //   const allT = data || [];
// //   const years = [...new Set(allT.map((t) => dayOfT(t).slice(0, 4)).filter(Boolean))].sort().reverse();
// //   const tripOpts = [...new Map(allT.filter((t) => t.tripCode).map((t) => [t.tripCode, t])).values()]
// //     .sort((a, b) => String(a.tripStartDate).localeCompare(String(b.tripStartDate)))
// //     .map((t) => ({ value: t.tripCode, text: `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`, sub: t.tripStartDate ? `Trip starts ${fmtDay(t.tripStartDate)}` : "" }));
// //   if (allT.some((t) => !t.tripCode)) tripOpts.push({ value: "none", text: "No trip (manual and repeating tasks)", sub: "" });
// //   const filtered = !!(filt.fy || filt.fm || filt.ty || filt.tm || filt.trips.length);
// //   // From year + month, To year + month (Task Scheduler maadhiri). Year illaama month mattum — ellaa year layum andha month
// //   const dateOk = (d) => {
// //     const ym = d.slice(0, 7);
// //     const m = ym.slice(5, 7);
// //     if (filt.fy && ym < `${filt.fy}-${filt.fm || "01"}`) return false;
// //     if (filt.ty && ym > `${filt.ty}-${filt.tm || "12"}`) return false;
// //     const lo = !filt.fy && filt.fm;
// //     const hi = !filt.ty && filt.tm;
// //     if (lo && hi) return lo <= hi ? m >= lo && m <= hi : m >= lo || m <= hi;
// //     if (lo) return filt.ty ? m >= lo : m === lo;
// //     if (hi) return filt.fy ? m <= hi : m === hi;
// //     return true;
// //   };
// //   const matchF = (t) => {
// //     if (!t) return false;
// //     if (!dateOk(dayOfT(t))) return false;
// //     if (filt.trips.length) return filt.trips.includes(t.tripCode || "none");
// //     return true;
// //   };
// //   const groups = { uncompleted: [], pending: [], forwarded: [], completed: [] };
// //   allT.filter(matchF).forEach((t) => groups[bucketOf(t, today)].push(t));
// //   Object.keys(groups).forEach((k) => groups[k].sort(byOriginalDate));
// //   groups.completed.sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)));
// //   const fwdShown = fwdOut.filter((f) => matchF(f.task));
// //   // Mela header — filter paakkaama (inniku enna pannanum)
// //   const lateCount = allT.filter((t) => bucketOf(t, today) === "pending" && isOverdue(t, today)).length;
// //   const { count } = dueInfo(data, today);
// //   const list = groups[tab];

// //   return (
// //     <div className="mx-auto max-w-4xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
// //       <BlinkStyles />
// //       <header className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-6 text-white shadow-lg sm:px-8">
// //         <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
// //         <div className="relative pl-10 lg:pl-0">
// //           <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">My Tasks</h1>
// //           <p className="mt-0.5 text-[14px] text-white/90">
// //             {data ? (count ? `${count} task${count === 1 ? "" : "s"} need${count === 1 ? "s" : ""} your attention today.` : "Nothing due today.") : " "}
// //             {lateCount > 0 && <b className="ml-1">{lateCount} overdue.</b>}
// //           </p>
// //         </div>
// //       </header>

// //       {/* Alarm settings */}
// //       <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
// //         <button
// //           type="button"
// //           role="switch"
// //           aria-checked={alarmOn}
// //           onClick={toggleAlarm}
// //           className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[13.5px] font-semibold ${alarmOn ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700"}`}
// //         >
// //           {alarmOn ? <BellRing size={16} /> : <BellOff size={16} />}
// //           Alarm {alarmOn ? "on" : "off"}
// //         </button>
// //         <label className="flex min-w-[11rem] flex-1 items-center gap-2 text-[13px] font-semibold text-gray-600 sm:min-w-0 sm:flex-none">
// //           Tone
// //           <select className={`${inputCls} min-w-0 py-2 sm:!w-auto`} value={tone} onChange={(e) => pickTone(e.target.value)} aria-label="Alarm tone" disabled={!alarmOn}>
// //             <optgroup label="Mild">
// //               {TONES.filter((t) => t.mild).map((t) => (
// //                 <option key={t.key} value={t.key}>{t.label}</option>
// //               ))}
// //             </optgroup>
// //             <optgroup label="Loud">
// //               {TONES.filter((t) => !t.mild).map((t) => (
// //                 <option key={t.key} value={t.key}>{t.label}</option>
// //               ))}
// //             </optgroup>
// //           </select>
// //         </label>
// //         <div className={`inline-flex rounded-xl bg-gray-100 p-1 ${alarmOn ? "" : "opacity-50"}`} role="radiogroup" aria-label="Volume">
// //           {VOLUMES.map((v) => (
// //             <button
// //               key={v.key}
// //               type="button"
// //               role="radio"
// //               aria-checked={alarmCfg.vol === v.key}
// //               disabled={!alarmOn}
// //               onClick={() => pickVol(v.key)}
// //               className={`rounded-lg px-2.5 py-1 text-[12.5px] font-semibold ${alarmCfg.vol === v.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
// //             >
// //               {v.label}
// //             </button>
// //           ))}
// //         </div>
// //         <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={() => previewTone(tone)} disabled={!alarmOn}>
// //           <Volume2 size={16} /> Play
// //         </Btn>
// //         <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={() => setCfgOpen({ ...alarmCfg })} disabled={!alarmOn}>
// //           <SlidersHorizontal size={16} /> Reminder settings
// //         </Btn>
// //         <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={testAlert}>
// //           <BellRing size={16} /> Test alert
// //         </Btn>
// //         {alarmOn && (
// //           <p className="w-full px-1 text-[12.5px] text-gray-500">
// //             Rings every {everyText(alarmCfg.fast)} on the reminder day, every {everyText(alarmCfg.slow)} when overdue
// //             {allDay ? ", all day." : `, only between ${fmtTime(alarmCfg.from)} and ${fmtTime(alarmCfg.to)}.`}
// //           </p>
// //         )}
// //         {perm === "default" && (
// //           <Btn kind="light" className="w-full py-2 sm:w-auto" onClick={askPermission}>
// //             Turn on desktop alerts
// //           </Btn>
// //         )}
// //         {perm === "denied" && <span className="text-[12.5px] text-gray-500">Desktop alerts are blocked in this browser.</span>}
// //       </div>

// //       {/* Reminder settings — Google Calendar maadhiri staff thaane set pannalaam (indha browser la save) */}
// //       {cfgOpen && (
// //         <Modal
// //           title="Reminder settings"
// //           onClose={() => setCfgOpen(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setCfgOpen({ ...ALARM_DEFAULTS, vol: cfgOpen.vol })}>Reset</Btn>
// //               <Btn kind="light" onClick={() => setCfgOpen(null)}>Cancel</Btn>
// //               <Btn onClick={saveCfg}>Save</Btn>
// //             </>
// //           }
// //         >
// //           <div className="space-y-4">
// //             <Field label="On the reminder day, ring every">
// //               <select className={inputCls} value={cfgOpen.fast} onChange={(e) => setCfgOpen({ ...cfgOpen, fast: Number(e.target.value) })}>
// //                 {FAST_OPTIONS.map((m) => <option key={m} value={m}>{everyText(m)}</option>)}
// //               </select>
// //             </Field>
// //             <Field label="When a task is overdue, ring every" hint="Also used for the second day of a repeat task.">
// //               <select className={inputCls} value={cfgOpen.slow} onChange={(e) => setCfgOpen({ ...cfgOpen, slow: Number(e.target.value) })}>
// //                 {SLOW_OPTIONS.map((m) => <option key={m} value={m}>{everyText(m)}</option>)}
// //               </select>
// //             </Field>
// //             <Field label="Ring only between" hint="Outside these hours the alarm stays quiet. It rings again when the time starts.">
// //               <div className="flex items-center gap-2">
// //                 <input type="time" className={inputCls} value={cfgOpen.from} onChange={(e) => setCfgOpen({ ...cfgOpen, from: e.target.value })} aria-label="From time" />
// //                 <span className="text-gray-500">to</span>
// //                 <input type="time" className={inputCls} value={cfgOpen.to} onChange={(e) => setCfgOpen({ ...cfgOpen, to: e.target.value })} aria-label="To time" />
// //               </div>
// //               {cfgOpen.from === "00:00" && cfgOpen.to === "23:59" ? (
// //                 <p className="mt-1.5 text-[12.5px] font-semibold text-green-700">Now set to ring all day.</p>
// //               ) : (
// //                 <button type="button" className="mt-1.5 text-[12.5px] font-semibold text-blue-700 hover:underline" onClick={() => setCfgOpen({ ...cfgOpen, from: "00:00", to: "23:59" })}>
// //                   Set to all day (00:00–23:59)
// //                 </button>
// //               )}
// //             </Field>
// //           </div>
// //         </Modal>
// //       )}

// //       {/* Filters — From year + month · To year + month · Trip (search, pala trip) — ellaa tab kum */}
// //       {data && allT.length > 0 && (
// //         <div className="mb-4 space-y-2.5 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
// //           <div className="grid gap-2.5 sm:grid-cols-2">
// //             {[
// //               ["From", "fy", "fm"],
// //               ["To", "ty", "tm"],
// //             ].map(([label, yk, mk]) => (
// //               <div key={label} className="flex items-center gap-1.5" role="group" aria-label={`${label} year and month`}>
// //                 <span className="w-10 shrink-0 text-[13px] font-semibold text-gray-500">{label}</span>
// //                 <select className={`${inputCls} py-2`} aria-label={`${label} year`} value={filt[yk]} onChange={(e) => setFilt({ ...filt, [yk]: e.target.value })}>
// //                   <option value="">All years</option>
// //                   {years.map((y) => <option key={y} value={y}>{y}</option>)}
// //                 </select>
// //                 <select className={`${inputCls} py-2`} aria-label={`${label} month`} value={filt[mk]} onChange={(e) => setFilt({ ...filt, [mk]: e.target.value })}>
// //                   <option value="">All months</option>
// //                   {MONTHS.map((n, i) => <option key={n} value={String(i + 1).padStart(2, "0")}>{n}</option>)}
// //                 </select>
// //               </div>
// //             ))}
// //           </div>
// //           <div className="flex flex-wrap gap-2.5">
// //             <SearchPick className="basis-full sm:basis-auto" placeholder="Search trip..." options={tripOpts} value={filt.trips} onChange={(list) => setFilt({ ...filt, trips: list })} />
// //             <button type="button" disabled={!filtered} onClick={() => setFilt(NO_FILT)}
// //               className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[13.5px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
// //               Clear
// //             </button>
// //           </div>
// //           <div className="flex flex-wrap items-center gap-1.5">
// //             <PickChips allText="All trips" options={tripOpts} value={filt.trips} onChange={(list) => setFilt({ ...filt, trips: list })} />
// //             <span className="ml-auto text-[12px] text-gray-500">Dates go by the task&apos;s remind date.</span>
// //           </div>
// //         </div>
// //       )}

// //       <Tabs
// //         value={tab}
// //         onChange={setTab}
// //         tabs={[
// //           { key: "uncompleted", label: "Uncompleted", count: data ? groups.uncompleted.length : undefined },
// //           { key: "pending", label: "Pending", count: data ? groups.pending.length : undefined },
// //           { key: "forwarded", label: "Forwarded", count: data ? groups.forwarded.length + fwdShown.length : undefined },
// //           { key: "completed", label: "Completed", count: data ? groups.completed.length : undefined },
// //         ]}
// //       />

// //       {data && tab === "completed" && groups.completed.length > 0 && (
// //         <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
// //           <span className="text-[13px] text-gray-600">{list.length} completed{filtered ? " for these filters" : ""}</span>
// //           <button type="button" onClick={() => setClearAsk(true)} disabled={!list.length}
// //             className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-[13px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">
// //             Clear {filtered ? "these" : "all"} completed
// //           </button>
// //         </div>
// //       )}

// //       {clearAsk && (
// //         <Modal
// //           title="Clear completed tasks?"
// //           onClose={() => !busy && setClearAsk(false)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setClearAsk(false)} disabled={busy}>Cancel</Btn>
// //               <Btn kind="danger" onClick={doClear} disabled={busy}>{busy ? "Please wait…" : `Yes, clear ${list.length}`}</Btn>
// //             </>
// //           }
// //         >
// //           <p className="text-[14px] text-gray-700">
// //             {list.length} completed task{list.length === 1 ? "" : "s"} {filtered ? "shown with your filters " : ""}will be removed from your list.
// //           </p>
// //           <p className="mt-2 rounded-xl bg-gray-50 px-4 py-3 text-[13px] text-gray-600">
// //             This only cleans up your page. The tasks stay saved, and the admin team can still see them in Task Scheduler and Employee Performance.
// //           </p>
// //         </Modal>
// //       )}

// //       {!data ? (
// //         <Loading />
// //       ) : !list.length && !(tab === "forwarded" && fwdShown.length) ? (
// //         <Empty>{filtered ? "No tasks for these filters." : EMPTY_TEXT[tab]}</Empty>
// //       ) : (
// //         <ul className="space-y-3">
// //           {list.map((t) => (
// //             <TaskCard key={t._id} t={t} today={today} onAction={onAction} />
// //           ))}
// //           {tab === "forwarded" && fwdShown.length > 0 && (
// //             <>
// //               {list.length > 0 && <li className="pt-2 text-[13px] font-semibold text-gray-500">Forwarded and approved</li>}
// //               {fwdShown.map((f) => (
// //                 <ForwardedOutCard key={f._id} f={f} />
// //               ))}
// //             </>
// //           )}
// //         </ul>
// //       )}

// //       {confirm && (
// //         <Modal
// //           title={confirm.kind === "complete" ? "Mark this task complete?" : confirm.kind === "reopen" ? "Reopen this task?" : "Withdraw this request?"}
// //           onClose={() => !busy && setConfirm(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setConfirm(null)} disabled={busy}>Cancel</Btn>
// //               <Btn kind={confirm.kind === "withdraw" ? "danger" : "primary"} onClick={doConfirmed} disabled={busy}>
// //                 {busy ? "Please wait…" : confirm.kind === "complete" ? "Yes, mark complete" : confirm.kind === "reopen" ? "Yes, reopen" : "Yes, withdraw"}
// //               </Btn>
// //             </>
// //           }
// //         >
// //           <div className="rounded-xl bg-gray-50 px-4 py-3">
// //             <p className="text-[15px] font-bold text-gray-900">{confirm.task.title}</p>
// //             {confirm.task.tripCode && <p className="text-[13px] text-gray-600">{confirm.task.tripCode} · {tripName(confirm.task.variantName, confirm.task.tripStartDate)}</p>}
// //           </div>
// //           <p className="mt-3 text-[14px] text-gray-700">
// //             {confirm.kind === "complete"
// //               ? "The alarm for this task will stop. You can reopen it from the Completed tab if needed."
// //               : confirm.kind === "reopen"
// //                 ? "The task will move back to Pending and the alarm will start again."
// //                 : `Your ${confirm.task.pendingRequest?.type === "forward" ? "forward" : "ETA"} request will be cancelled. The admin team will see it in Revoked history.`}
// //           </p>
// //         </Modal>
// //       )}

// //       {dialog && (
// //         <Modal
// //           title={dialog.kind === "eta" ? "Ask for a new date" : "Forward this task"}
// //           onClose={() => setDialog(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setDialog(null)}>Cancel</Btn>
// //               <Btn onClick={send} disabled={busy}>{busy ? "Sending…" : "Send for approval"}</Btn>
// //             </>
// //           }
// //         >
// //           <div className="rounded-xl bg-gray-50 p-3">
// //             <p className="text-[14px] font-semibold text-gray-900">{dialog.task.title}</p>
// //             <p className="text-[13px] text-gray-500">
// //               {dialog.task.tripCode ? `${dialog.task.tripCode} · ` : ""}current date {fmtDay(dialog.task.dueDate)}
// //             </p>
// //           </div>
// //           {dialog.kind === "eta" ? (
// //             <Field label="New date">
// //               <input type="date" min={today} className={inputCls} value={form.newDate} onChange={(e) => setForm({ ...form, newDate: e.target.value })} />
// //             </Field>
// //           ) : (
// //             <Field label="Forward to" hint="Tick one or more. Everyone ticked gets this task once the admin team approves. Until then it stays with you.">
// //               {/* Pala per select pannalaam — checkbox list */}
// //               <div className="max-h-56 space-y-0.5 overflow-auto rounded-xl border border-gray-200 p-1.5">
// //                 {staffOpts
// //                   .filter((s) => String(s._id) !== String(me?._id))
// //                   .map((s) => {
// //                     const id = String(s._id);
// //                     const on = form.toStaffIds.includes(id);
// //                     return (
// //                       <label key={id} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[14px] hover:bg-gray-50 ${on ? "bg-violet-50 font-semibold text-violet-900" : "text-gray-800"}`}>
// //                         <input
// //                           type="checkbox"
// //                           className="h-4 w-4 shrink-0 accent-violet-600"
// //                           checked={on}
// //                           onChange={() => setForm({ ...form, toStaffIds: on ? form.toStaffIds.filter((x) => x !== id) : [...form.toStaffIds, id] })}
// //                         />
// //                         {staffName(s)}
// //                       </label>
// //                     );
// //                   })}
// //               </div>
// //               {form.toStaffIds.length > 0 && <p className="mt-1 text-[12.5px] text-violet-800">{form.toStaffIds.length} selected</p>}
// //             </Field>
// //           )}
// //           <Field label="Reason">
// //             <textarea className={inputCls} rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} maxLength={500} />
// //           </Field>
// //         </Modal>
// //       )}
// //     </div>
// //   );
// // }


// // staff/MyTasks.jsx — Staff login → My Tasks (/my-tasks)
// // Tabs:
// //   Uncompleted — ellaa open task-um date wise (ETA extend, ETA request, vera staff forward panni vandhadhu — badge oda inga dhaan)
// //   Pending     — date thaandiduchu (RED blink) + Completed la irundhu Reopen pannadhu — idhu rendu mattum
// //   Forwarded   — naan forward pannadhu: approval ku waiting (PURPLE blink) + approve aagi avanga kitta pona tasks
// //   Completed   — Mark complete pannadhu (Reopen pannalaam)
// // Ellaa open tab laiyum 3 button: ETA request · Forward · Mark complete
// // Order eppovum original date (ETA kku munnaadi irundha date) — day wise schedule maaraadhu.
// import { useCallback, useContext, useEffect, useState } from "react";
// import axios from "axios";
// import { toast } from "react-toastify";
// import { AlertTriangle, BellOff, BellRing, CalendarClock, CheckCircle2, Forward, RotateCcw, Volume2, CornerDownRight, SlidersHorizontal, Repeat } from "lucide-react";
// import { StaffContext } from "./StaffContext";
// import { fetchMyTasks, dueInfo, TASKS_CHANGED, desktopAlertsSupported, playChime, testAlert, TONES, getTone, setTone, previewTone, isAlarmOn, setAlarmOn, getAlarmSettings, setAlarmSettings, ALARM_DEFAULTS, FAST_OPTIONS, SLOW_OPTIONS, VOLUMES, setAlarmOwner } from "./taskReminders";
// import { Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, fmtDay, fmtDayW, fmtDateTime, staffName, tripName, SearchPick, PickChips } from "../pages/TaskPlanner/tpShared";

// const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
// const api = async (method, path, body) => {
//   try {
//     const { data } = await axios({ method, url: `${backendUrl}/api/touradmin/task-planner${path}`, data: body });
//     return data;
//   } catch (e) {
//     return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
//   }
// };
// const changed = () => window.dispatchEvent(new Event(TASKS_CHANGED));

// // Endha tab?
// const bucketOf = (t, today) => {
//   if (t.status === "completed") return "completed";
//   if (t.pendingRequest?.type === "forward") return "forwarded";
//   const remindToday = (t.remindDates || []).includes(today);
//   if (t.dueDate && t.dueDate < today && !remindToday) return "pending"; // date thaandiduchu
//   if (t.reopenedAt) return "pending"; // Reopen pannadhu
//   return "uncompleted"; // ETA / forward aagi vandhadhu — ingaye date wise
// };
// const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// const isOverdue = (t, today) => t.status === "pending" && t.dueDate && t.dueDate < today && !(t.remindDates || []).includes(today);
// const byOriginalDate = (a, b) =>
//   String(a.originalDueDate || a.dueDate).localeCompare(String(b.originalDueDate || b.dueDate)) || String(a.tripStartDate).localeCompare(String(b.tripStartDate));

// // Blink (border glow) — reduced motion la nikkum
// const BlinkStyles = () => (
//   <style>{`
//     @keyframes tpBlinkRed { 0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,.55); border-color: rgb(248,113,113); } 50% { box-shadow: 0 0 0 7px rgba(239,68,68,0); border-color: rgb(254,202,202); } }
//     @keyframes tpBlinkViolet { 0%,100% { box-shadow: 0 0 0 0 rgba(139,92,246,.55); border-color: rgb(167,139,250); } 50% { box-shadow: 0 0 0 7px rgba(139,92,246,0); border-color: rgb(221,214,254); } }
//     .tp-blink-red { animation: tpBlinkRed 1.4s ease-in-out infinite; }
//     .tp-blink-violet { animation: tpBlinkViolet 1.6s ease-in-out infinite; }
//     @media (prefers-reduced-motion: reduce) { .tp-blink-red, .tp-blink-violet { animation: none; } }
//   `}</style>
// );

// function TaskCard({ t, today, onAction }) {
//   const open = t.status === "pending";
//   const isToday = (t.remindDates || []).includes(today);
//   const late = isOverdue(t, today);
//   const req = t.pendingRequest;
//   const fwdWait = req?.type === "forward";
//   const fwdIn = !!t.forwardedFrom && !fwdWait;
//   const lastRejected = t.lastDecision?.status === "rejected" && !req ? t.lastDecision : null;

//   const frame = !open
//     ? "border-gray-200"
//     : late
//       ? "border-red-400 bg-red-50/40 tp-blink-red"
//       : fwdWait
//         ? "border-violet-400 bg-violet-50/40 tp-blink-violet"
//         : req?.type === "eta"
//           ? "border-amber-300 bg-amber-50/30"
//           : t.reopenedAt
//             ? "border-orange-300 bg-orange-50/30"
//           : isToday
//             ? "border-green-300"
//             : "border-gray-200";

//   return (
//     <li className={`rounded-2xl border-2 bg-white p-4 shadow-sm ${frame}`}>
//       {/* Mela banner — enna nilaimai */}
//       {open && late && (
//         <p className="mb-3 flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-[13.5px] font-semibold text-white">
//           <AlertTriangle size={16} /> You have not completed this task yet. It was due on {fmtDay(t.dueDate)}.
//         </p>
//       )}
//       {open && fwdWait && (
//         <p className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-[13.5px] font-semibold text-white">
//           <Forward size={16} /> Waiting for approval to forward to {(req.toStaffs?.length ? req.toStaffs : [req.toStaff]).map(staffName).join(", ")}. “{req.reason}”
//           <button type="button" className="ml-auto underline underline-offset-2" onClick={() => onAction("withdraw", t)}>
//             Withdraw request
//           </button>
//         </p>
//       )}
//       {open && req?.type === "eta" && (
//         <p className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-amber-100 px-3 py-2 text-[13.5px] font-semibold text-amber-900">
//           <CalendarClock size={16} /> ETA request waiting for approval: move to {fmtDay(req.newDate)}. “{req.reason}”
//           <button type="button" className="ml-auto underline underline-offset-2" onClick={() => onAction("withdraw", t)}>
//             Withdraw request
//           </button>
//         </p>
//       )}
//       {open && t.reopenedAt && !late && (
//         <p className="mb-3 flex items-center gap-2 rounded-xl bg-orange-100 px-3 py-2 text-[13.5px] font-semibold text-orange-900">
//           <RotateCcw size={16} /> Reopened{t.reopenedBy ? ` by ${t.reopenedBy === "Self" ? "you" : t.reopenedBy}` : ""} on {fmtDateTime(t.reopenedAt)}. Complete it again when done.
//         </p>
//       )}

//       <div className="flex flex-wrap items-start justify-between gap-3">
//         <div className="min-w-0 flex-1 basis-full lg:basis-0">
//           <div className="flex flex-wrap items-center gap-2">
//             <h3 className="text-[15.5px] font-bold text-gray-900">{t.title}</h3>
//             {open && isToday && <Badge color="green" dot>Today</Badge>}
//             {late && <Badge color="red" dot>Overdue</Badge>}
//             {t.repeatEvery && (
//               <Badge color="amber">
//                 <Repeat size={12} /> {t.repeatEvery === "week" ? "Every week" : "Every month"}
//               </Badge>
//             )}
//             {t.kind !== "manual" && t.tripCode && (
//               <Badge color={t.baseOn === "vendor" ? "violet" : "blue"}>{t.baseOn === "vendor" ? "Vendor start" : "Trip start"}{t.daysBefore != null ? ` − ${t.daysBefore} days` : ""}</Badge>
//             )}
//             {open && fwdIn && (
//               <span title={`Forwarded to you${t.forwardedFrom.name ? ` by ${t.forwardedFrom.name}` : ""}${t.forwardedFrom.at ? ` on ${fmtDateTime(t.forwardedFrom.at)}` : ""}`}>
//                 <Badge color="violet">
//                   <CornerDownRight size={12} /> Forwarded{t.forwardedFrom.name ? ` by ${t.forwardedFrom.name.replace(/\s*\(.*\)$/, "")}` : ""}
//                 </Badge>
//               </span>
//             )}
//             {open && t.etaChanged && !req && (
//               <span title={`ETA extended to ${fmtDay(t.dueDate)}${t.originalDueDate && t.originalDueDate !== t.dueDate ? ` (was ${fmtDay(t.originalDueDate)})` : ""}`}>
//                 <Badge color="amber">
//                   <CalendarClock size={12} /> ETA extended{t.originalDueDate && t.originalDueDate !== t.dueDate ? ` · was ${fmtDay(t.originalDueDate, false)}` : ""}
//                 </Badge>
//               </span>
//             )}
//           </div>
//           <p className="mt-0.5 text-[13.5px] text-gray-600">
//             {t.tripCode ? (
//               <>
//                 <span className="font-mono font-semibold text-gray-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span> · {tripName(t.variantName, t.tripStartDate)} · trip starts {fmtDay(t.tripStartDate)}
//                 {t.vendorStartDate ? ` · vendor starts ${fmtDay(t.vendorStartDate)}` : ""}
//               </>
//             ) : (
//               t.variantName || "General task"
//             )}
//           </p>
//           {t.description && <p className="mt-1 text-[13.5px] text-gray-700">{t.description}</p>}
//           <p className="mt-1 text-[13px] text-gray-500">
//             {open ? (
//               (t.remindDates || []).length > 2 ? (
//                 <>Remind every day from {fmtDayW([...t.remindDates].sort()[0])} to {fmtDayW([...t.remindDates].sort()[t.remindDates.length - 1])}</>
//               ) : (
//                 <>Remind on {[...(t.remindDates || [])].sort().map((d) => fmtDayW(d)).join(" and ")}</>
//               )
//             ) : (
//               <>Completed {fmtDateTime(t.completedAt)}</>
//             )}
//           </p>
//         </div>
//         {/* Mobile: 3 button keela onnu keela onnu · Tablet: keela oru varisai · Desktop: pakkathula */}
//         <div className="grid w-full gap-2 sm:grid-cols-3 lg:flex lg:w-auto lg:flex-wrap">
//           {open ? (
//             <>
//               <Btn kind="light" className="px-3 py-1.5 text-[13px]" disabled={!!req} onClick={() => onAction("eta", t)}>
//                 <CalendarClock size={15} /> ETA request
//               </Btn>
//               <Btn kind="light" className="px-3 py-1.5 text-[13px]" disabled={!!req} onClick={() => onAction("forward", t)}>
//                 <Forward size={15} /> Forward
//               </Btn>
//               <Btn className="px-3 py-1.5 text-[13px]" onClick={() => onAction("complete", t)}>
//                 <CheckCircle2 size={15} /> Mark complete
//               </Btn>
//             </>
//           ) : (
//             <Btn kind="light" className="px-3 py-1.5 text-[13px] sm:col-start-3" onClick={() => onAction("reopen", t)}>
//               <RotateCcw size={15} /> Reopen
//             </Btn>
//           )}
//         </div>
//       </div>

//       {lastRejected && open && (
//         <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-800">
//           Your {lastRejected.type === "eta" ? "ETA" : "forward"} request was rejected{lastRejected.note ? `: “${lastRejected.note}”` : "."}
//         </div>
//       )}
//     </li>
//   );
// }

// // Naan forward panni approve aanadhu — read only
// function ForwardedOutCard({ f }) {
//   const t = f.task;
//   const done = t.status === "completed";
//   return (
//     <li className="rounded-2xl border-2 border-violet-200 bg-white p-4 shadow-sm">
//       <div className="flex flex-wrap items-start justify-between gap-3">
//         <div className="min-w-0 flex-1">
//           <h3 className="text-[15.5px] font-bold text-gray-900">{t.title}</h3>
//           <p className="mt-0.5 text-[13.5px] text-gray-600">
//             {t.tripCode ? (
//               <>
//                 <span className="font-mono font-semibold text-gray-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span> · {tripName(t.variantName, t.tripStartDate)} · trip starts {fmtDay(t.tripStartDate)}
//                 {t.vendorStartDate ? ` · vendor starts ${fmtDay(t.vendorStartDate)}` : ""}
//               </>
//             ) : (
//               t.variantName || "General task"
//             )}
//           </p>
//           <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[13.5px] text-violet-800">
//             <Forward size={15} /> You forwarded this to <b>{(f.toStaffs?.length ? f.toStaffs : [f.toStaff]).map(staffName).join(", ")}</b>
//             {f.approvedAt ? ` · approved ${fmtDateTime(f.approvedAt)}` : ""}
//             {f.approvedBy ? ` by ${f.approvedBy}` : ""}
//           </p>
//           {f.reason && <p className="mt-1.5 rounded-lg bg-gray-50 px-3 py-1.5 text-[13px] text-gray-700">Your reason: “{f.reason}”</p>}
//           <p className="mt-1 text-[13px] text-gray-500">Due {fmtDayW(t.dueDate)}</p>
//         </div>
//         {done ? (
//           <Badge color="green" dot>Completed</Badge>
//         ) : t.withThem ? (
//           <Badge color="amber" dot>Pending with them</Badge>
//         ) : (
//           <Badge color="gray" dot>Moved again</Badge>
//         )}
//       </div>
//     </li>
//   );
// }

// const EMPTY_TEXT = {
//   uncompleted: "No new tasks. You're all caught up.",
//   pending: "Nothing pending. Overdue and reopened tasks will show here.",
//   forwarded: "You have not forwarded any task.",
//   completed: "Completed tasks will show here.",
// };

// export default function MyTasks() {
//   const { staff: me } = useContext(StaffContext);
//   const [tab, setTab] = useState("uncompleted");
//   const [data, setData] = useState(null);
//   const [fwdOut, setFwdOut] = useState([]); // naan forward pannadhu (approved)
//   const [today, setToday] = useState("");
//   const [staffOpts, setStaffOpts] = useState([]);
//   const [dialog, setDialog] = useState(null); // { kind, task }
//   const [form, setForm] = useState({ newDate: "", reason: "", toStaffIds: [] });
//   const [busy, setBusy] = useState(false);
//   const [perm, setPerm] = useState(desktopAlertsSupported() ? Notification.permission : "unsupported");
//   const [tone, setToneState] = useState(getTone());
//   const [alarmOn, setAlarmOnState] = useState(isAlarmOn());
//   const [alarmCfg, setAlarmCfg] = useState(getAlarmSettings()); // staff set panna gap / neram / volume
//   // Login maarinaa andha staff oda setting ah thirumba padi
//   useEffect(() => {
//     setAlarmOwner(me?._id);
//     setToneState(getTone());
//     setAlarmOnState(isAlarmOn());
//     setAlarmCfg(getAlarmSettings());
//   }, [me?._id]);
//   const [cfgOpen, setCfgOpen] = useState(null); // settings modal draft

//   const load = useCallback(async (opts) => {
//     const r = await fetchMyTasks();
//     if (!r?.success) {
//       if (opts?.silent) return; // background refresh fail aanaa — irukra list apdiye, message venaam
//       setData((d) => d || []);
//       return toast.error(r?.message || "Could not load your tasks.", { toastId: "mytasks-load" });
//     }
//     setToday(r.today);
//     setData(r.data);
//     setFwdOut(r.forwardedOut || []);
//   }, []);
//   useEffect(() => {
//     load();
//     api("get", "/my/staff-options").then((r) => r.success && setStaffOpts(r.data));
//     window.addEventListener(TASKS_CHANGED, load);
//     // Refresh button press pannaama: admin assign / edit pannadhu thaanaa varum
//     //   1 nimishathukku oru thadava + indha tab ku thirumba vandhaa udane (loading illa, list apdiye update)
//     const AUTO_MS = 60 * 1000;
//     const tick = setInterval(() => document.visibilityState === "visible" && load({ silent: true }), AUTO_MS);
//     const onBack = () => document.visibilityState === "visible" && load({ silent: true });
//     window.addEventListener("focus", onBack);
//     document.addEventListener("visibilitychange", onBack);
//     return () => {
//       window.removeEventListener(TASKS_CHANGED, load);
//       clearInterval(tick);
//       window.removeEventListener("focus", onBack);
//       document.removeEventListener("visibilitychange", onBack);
//     };
//   }, [load]);

//   const afterChange = async (msg) => {
//     toast.success(msg);
//     setDialog(null);
//     changed(); // load + alarm count refresh
//   };

//   // Mark complete / Withdraw / Reopen — mudhalla confirm kekkum, apram dhaan pannum
//   const [confirm, setConfirm] = useState(null); // { kind, task }
//   // Filters — ellaa tab kum: year / month (remind date) / trip
//   const NO_FILT = { fy: "", fm: "", ty: "", tm: "", trips: [] };
//   const [filt, setFilt] = useState(NO_FILT);
//   const [clearAsk, setClearAsk] = useState(false);
//   const doClear = async () => {
//     setBusy(true);
//     // Filter la theriyura completed tasks mattum clear
//     const r = await api("post", "/my/tasks/clear-completed", filtered ? { ids: list.map((t) => t._id) } : { month: "all" });
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     setClearAsk(false);
//     toast.success(r.message);
//     return changed();
//   };
//   const doConfirmed = async () => {
//     const { kind, task } = confirm;
//     setBusy(true);
//     const r =
//       kind === "withdraw"
//         ? await api("delete", `/my/requests/${task.pendingRequest._id}`)
//         : await api("patch", `/my/tasks/${task._id}/${kind}`, {});
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     setConfirm(null);
//     return afterChange(r.message);
//   };
//   const onAction = async (kind, task) => {
//     if (kind === "complete" || kind === "reopen" || kind === "withdraw") return setConfirm({ kind, task });
//     setForm({ newDate: "", reason: "", toStaffIds: [] });
//     setDialog({ kind, task });
//   };

//   const send = async () => {
//     const { kind, task } = dialog;
//     if (kind === "eta" && !form.newDate) return toast.error("Please select the new date.");
//     if (kind === "forward" && !form.toStaffIds.length) return toast.error("Please select at least one employee.");
//     if (!form.reason.trim()) return toast.error("Please enter the reason.");
//     setBusy(true);
//     const r =
//       kind === "eta"
//         ? await api("post", `/my/tasks/${task._id}/eta-request`, { newDate: form.newDate, reason: form.reason })
//         : await api("post", `/my/tasks/${task._id}/forward-request`, { toStaffIds: form.toStaffIds, reason: form.reason });
//     setBusy(false);
//     return r.success ? afterChange(r.message) : toast.error(r.message);
//   };

//   const askPermission = async () => {
//     if (!desktopAlertsSupported()) return;
//     const p = await Notification.requestPermission();
//     setPerm(p);
//     if (p === "granted") {
//       playChime();
//       toast.success("Desktop alerts are on.");
//     } else toast.info("Desktop alerts are off. You can allow them from the browser's site settings.");
//   };
//   const pickTone = (k) => {
//     setTone(k);
//     setToneState(k);
//     previewTone(k);
//   };
//   const everyText = (m) => (m < 60 ? `${m} minutes` : m === 60 ? "1 hour" : `${m / 60} hours`);
//   const fmtTime = (hm) => {
//     const [h, m] = hm.split(":").map(Number);
//     return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
//   };
//   const allDay = alarmCfg.from === "00:00" && alarmCfg.to === "23:59";
//   const saveCfg = () => {
//     if (!cfgOpen.from || !cfgOpen.to) return toast.error("Please pick both times.");
//     setAlarmSettings(cfgOpen);
//     setAlarmCfg(getAlarmSettings());
//     setCfgOpen(null);
//     toast.success("Reminder settings saved.");
//   };
//   const pickVol = (k) => {
//     setAlarmSettings({ vol: k });
//     setAlarmCfg(getAlarmSettings());
//     previewTone(tone);
//   };
//   const toggleAlarm = () => {
//     const next = !alarmOn;
//     setAlarmOn(next);
//     setAlarmOnState(next);
//     toast.info(next ? "Alarm is on." : "Alarm is off. You will still see reminders on this page.");
//   };

//   // Filter options — tasks la irundhu (year, trip)
//   const dayOfT = (t) => String(t.originalDueDate || t.dueDate || "");
//   const allT = data || [];
//   const years = [...new Set(allT.map((t) => dayOfT(t).slice(0, 4)).filter(Boolean))].sort().reverse();
//   // Heading wise: New trips (Tour Costing) · Old trips (Add Tour — pazhaya tours, code "OLD-…") · No trip
//   const isOldCode = (c) => String(c || "").startsWith("OLD-");
//   const tripOpts = [...new Map(allT.filter((t) => t.tripCode).map((t) => [t.tripCode, t])).values()]
//     .sort((a, b) => Number(isOldCode(a.tripCode)) - Number(isOldCode(b.tripCode)) || String(a.tripStartDate).localeCompare(String(b.tripStartDate)))
//     .map((t) => ({
//       value: t.tripCode,
//       group: isOldCode(t.tripCode) ? "Old trips (Add Tour)" : "New trips (Tour Costing)",
//       text: isOldCode(t.tripCode) ? tripName(t.variantName, t.tripStartDate) : `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`,
//       sub: t.tripStartDate ? `Trip starts ${fmtDay(t.tripStartDate)}` : "",
//     }));
//   if (allT.some((t) => !t.tripCode)) tripOpts.push({ value: "none", group: "No trip", text: "No trip (manual and repeating tasks)", sub: "" });
//   const filtered = !!(filt.fy || filt.fm || filt.ty || filt.tm || filt.trips.length);
//   // From year + month, To year + month (Task Scheduler maadhiri). Year illaama month mattum — ellaa year layum andha month
//   const dateOk = (d) => {
//     const ym = d.slice(0, 7);
//     const m = ym.slice(5, 7);
//     if (filt.fy && ym < `${filt.fy}-${filt.fm || "01"}`) return false;
//     if (filt.ty && ym > `${filt.ty}-${filt.tm || "12"}`) return false;
//     const lo = !filt.fy && filt.fm;
//     const hi = !filt.ty && filt.tm;
//     if (lo && hi) return lo <= hi ? m >= lo && m <= hi : m >= lo || m <= hi;
//     if (lo) return filt.ty ? m >= lo : m === lo;
//     if (hi) return filt.fy ? m <= hi : m === hi;
//     return true;
//   };
//   const matchF = (t) => {
//     if (!t) return false;
//     if (!dateOk(dayOfT(t))) return false;
//     if (filt.trips.length) return filt.trips.includes(t.tripCode || "none");
//     return true;
//   };
//   const groups = { uncompleted: [], pending: [], forwarded: [], completed: [] };
//   allT.filter(matchF).forEach((t) => groups[bucketOf(t, today)].push(t));
//   Object.keys(groups).forEach((k) => groups[k].sort(byOriginalDate));
//   groups.completed.sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)));
//   const fwdShown = fwdOut.filter((f) => matchF(f.task));
//   // Mela header — filter paakkaama (inniku enna pannanum)
//   const lateCount = allT.filter((t) => bucketOf(t, today) === "pending" && isOverdue(t, today)).length;
//   const { count } = dueInfo(data, today);
//   const list = groups[tab];

//   return (
//     <div className="mx-auto max-w-4xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
//       <BlinkStyles />
//       <header className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-6 text-white shadow-lg sm:px-8">
//         <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
//         <div className="relative pl-10 lg:pl-0">
//           <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">My Tasks</h1>
//           <p className="mt-0.5 text-[14px] text-white/90">
//             {data ? (count ? `${count} task${count === 1 ? "" : "s"} need${count === 1 ? "s" : ""} your attention today.` : "Nothing due today.") : " "}
//             {lateCount > 0 && <b className="ml-1">{lateCount} overdue.</b>}
//           </p>
//         </div>
//       </header>

//       {/* Alarm settings */}
//       <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
//         <button
//           type="button"
//           role="switch"
//           aria-checked={alarmOn}
//           onClick={toggleAlarm}
//           className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[13.5px] font-semibold ${alarmOn ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700"}`}
//         >
//           {alarmOn ? <BellRing size={16} /> : <BellOff size={16} />}
//           Alarm {alarmOn ? "on" : "off"}
//         </button>
//         <label className="flex min-w-[11rem] flex-1 items-center gap-2 text-[13px] font-semibold text-gray-600 sm:min-w-0 sm:flex-none">
//           Tone
//           <select className={`${inputCls} min-w-0 py-2 sm:!w-auto`} value={tone} onChange={(e) => pickTone(e.target.value)} aria-label="Alarm tone" disabled={!alarmOn}>
//             <optgroup label="Mild">
//               {TONES.filter((t) => t.mild).map((t) => (
//                 <option key={t.key} value={t.key}>{t.label}</option>
//               ))}
//             </optgroup>
//             <optgroup label="Loud">
//               {TONES.filter((t) => !t.mild).map((t) => (
//                 <option key={t.key} value={t.key}>{t.label}</option>
//               ))}
//             </optgroup>
//           </select>
//         </label>
//         <div className={`inline-flex rounded-xl bg-gray-100 p-1 ${alarmOn ? "" : "opacity-50"}`} role="radiogroup" aria-label="Volume">
//           {VOLUMES.map((v) => (
//             <button
//               key={v.key}
//               type="button"
//               role="radio"
//               aria-checked={alarmCfg.vol === v.key}
//               disabled={!alarmOn}
//               onClick={() => pickVol(v.key)}
//               className={`rounded-lg px-2.5 py-1 text-[12.5px] font-semibold ${alarmCfg.vol === v.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
//             >
//               {v.label}
//             </button>
//           ))}
//         </div>
//         <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={() => previewTone(tone)} disabled={!alarmOn}>
//           <Volume2 size={16} /> Play
//         </Btn>
//         <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={() => setCfgOpen({ ...alarmCfg })} disabled={!alarmOn}>
//           <SlidersHorizontal size={16} /> Reminder settings
//         </Btn>
//         <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={testAlert}>
//           <BellRing size={16} /> Test alert
//         </Btn>
//         {alarmOn && (
//           <p className="w-full px-1 text-[12.5px] text-gray-500">
//             Rings every {everyText(alarmCfg.fast)} on the reminder day, every {everyText(alarmCfg.slow)} when overdue
//             {allDay ? ", all day." : `, only between ${fmtTime(alarmCfg.from)} and ${fmtTime(alarmCfg.to)}.`}
//           </p>
//         )}
//         {perm === "default" && (
//           <Btn kind="light" className="w-full py-2 sm:w-auto" onClick={askPermission}>
//             Turn on desktop alerts
//           </Btn>
//         )}
//         {perm === "denied" && <span className="text-[12.5px] text-gray-500">Desktop alerts are blocked in this browser.</span>}
//       </div>

//       {/* Reminder settings — Google Calendar maadhiri staff thaane set pannalaam (indha browser la save) */}
//       {cfgOpen && (
//         <Modal
//           title="Reminder settings"
//           onClose={() => setCfgOpen(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setCfgOpen({ ...ALARM_DEFAULTS, vol: cfgOpen.vol })}>Reset</Btn>
//               <Btn kind="light" onClick={() => setCfgOpen(null)}>Cancel</Btn>
//               <Btn onClick={saveCfg}>Save</Btn>
//             </>
//           }
//         >
//           <div className="space-y-4">
//             <Field label="On the reminder day, ring every">
//               <select className={inputCls} value={cfgOpen.fast} onChange={(e) => setCfgOpen({ ...cfgOpen, fast: Number(e.target.value) })}>
//                 {FAST_OPTIONS.map((m) => <option key={m} value={m}>{everyText(m)}</option>)}
//               </select>
//             </Field>
//             <Field label="When a task is overdue, ring every" hint="Also used for the second day of a repeat task.">
//               <select className={inputCls} value={cfgOpen.slow} onChange={(e) => setCfgOpen({ ...cfgOpen, slow: Number(e.target.value) })}>
//                 {SLOW_OPTIONS.map((m) => <option key={m} value={m}>{everyText(m)}</option>)}
//               </select>
//             </Field>
//             <Field label="Ring only between" hint="Outside these hours the alarm stays quiet. It rings again when the time starts.">
//               <div className="flex items-center gap-2">
//                 <input type="time" className={inputCls} value={cfgOpen.from} onChange={(e) => setCfgOpen({ ...cfgOpen, from: e.target.value })} aria-label="From time" />
//                 <span className="text-gray-500">to</span>
//                 <input type="time" className={inputCls} value={cfgOpen.to} onChange={(e) => setCfgOpen({ ...cfgOpen, to: e.target.value })} aria-label="To time" />
//               </div>
//               {cfgOpen.from === "00:00" && cfgOpen.to === "23:59" ? (
//                 <p className="mt-1.5 text-[12.5px] font-semibold text-green-700">Now set to ring all day.</p>
//               ) : (
//                 <button type="button" className="mt-1.5 text-[12.5px] font-semibold text-blue-700 hover:underline" onClick={() => setCfgOpen({ ...cfgOpen, from: "00:00", to: "23:59" })}>
//                   Set to all day (00:00–23:59)
//                 </button>
//               )}
//             </Field>
//           </div>
//         </Modal>
//       )}

//       {/* Filters — From year + month · To year + month · Trip (search, pala trip) — ellaa tab kum */}
//       {data && allT.length > 0 && (
//         <div className="mb-4 space-y-2.5 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
//           <div className="grid gap-2.5 sm:grid-cols-2">
//             {[
//               ["From", "fy", "fm"],
//               ["To", "ty", "tm"],
//             ].map(([label, yk, mk]) => (
//               <div key={label} className="flex items-center gap-1.5" role="group" aria-label={`${label} year and month`}>
//                 <span className="w-10 shrink-0 text-[13px] font-semibold text-gray-500">{label}</span>
//                 <select className={`${inputCls} py-2`} aria-label={`${label} year`} value={filt[yk]} onChange={(e) => setFilt({ ...filt, [yk]: e.target.value })}>
//                   <option value="">All years</option>
//                   {years.map((y) => <option key={y} value={y}>{y}</option>)}
//                 </select>
//                 <select className={`${inputCls} py-2`} aria-label={`${label} month`} value={filt[mk]} onChange={(e) => setFilt({ ...filt, [mk]: e.target.value })}>
//                   <option value="">All months</option>
//                   {MONTHS.map((n, i) => <option key={n} value={String(i + 1).padStart(2, "0")}>{n}</option>)}
//                 </select>
//               </div>
//             ))}
//           </div>
//           <div className="flex flex-wrap gap-2.5">
//             <SearchPick className="basis-full sm:basis-auto" placeholder="Search trip..." options={tripOpts} value={filt.trips} onChange={(list) => setFilt({ ...filt, trips: list })} />
//             <button type="button" disabled={!filtered} onClick={() => setFilt(NO_FILT)}
//               className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[13.5px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
//               Clear
//             </button>
//           </div>
//           <div className="flex flex-wrap items-center gap-1.5">
//             <PickChips allText="All trips" options={tripOpts} value={filt.trips} onChange={(list) => setFilt({ ...filt, trips: list })} />
//             <span className="ml-auto text-[12px] text-gray-500">Dates go by the task&apos;s remind date.</span>
//           </div>
//         </div>
//       )}

//       <Tabs
//         value={tab}
//         onChange={setTab}
//         tabs={[
//           { key: "uncompleted", label: "Uncompleted", count: data ? groups.uncompleted.length : undefined },
//           { key: "pending", label: "Pending", count: data ? groups.pending.length : undefined },
//           { key: "forwarded", label: "Forwarded", count: data ? groups.forwarded.length + fwdShown.length : undefined },
//           { key: "completed", label: "Completed", count: data ? groups.completed.length : undefined },
//         ]}
//       />

//       {data && tab === "completed" && groups.completed.length > 0 && (
//         <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
//           <span className="text-[13px] text-gray-600">{list.length} completed{filtered ? " for these filters" : ""}</span>
//           <button type="button" onClick={() => setClearAsk(true)} disabled={!list.length}
//             className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-[13px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">
//             Clear {filtered ? "these" : "all"} completed
//           </button>
//         </div>
//       )}

//       {clearAsk && (
//         <Modal
//           title="Clear completed tasks?"
//           onClose={() => !busy && setClearAsk(false)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setClearAsk(false)} disabled={busy}>Cancel</Btn>
//               <Btn kind="danger" onClick={doClear} disabled={busy}>{busy ? "Please wait…" : `Yes, clear ${list.length}`}</Btn>
//             </>
//           }
//         >
//           <p className="text-[14px] text-gray-700">
//             {list.length} completed task{list.length === 1 ? "" : "s"} {filtered ? "shown with your filters " : ""}will be removed from your list.
//           </p>
//           <p className="mt-2 rounded-xl bg-gray-50 px-4 py-3 text-[13px] text-gray-600">
//             This only cleans up your page. The tasks stay saved, and the admin team can still see them in Task Scheduler and Employee Performance.
//           </p>
//         </Modal>
//       )}

//       {!data ? (
//         <Loading />
//       ) : !list.length && !(tab === "forwarded" && fwdShown.length) ? (
//         <Empty>{filtered ? "No tasks for these filters." : EMPTY_TEXT[tab]}</Empty>
//       ) : (
//         <ul className="space-y-3">
//           {list.map((t) => (
//             <TaskCard key={t._id} t={t} today={today} onAction={onAction} />
//           ))}
//           {tab === "forwarded" && fwdShown.length > 0 && (
//             <>
//               {list.length > 0 && <li className="pt-2 text-[13px] font-semibold text-gray-500">Forwarded and approved</li>}
//               {fwdShown.map((f) => (
//                 <ForwardedOutCard key={f._id} f={f} />
//               ))}
//             </>
//           )}
//         </ul>
//       )}

//       {confirm && (
//         <Modal
//           title={confirm.kind === "complete" ? "Mark this task complete?" : confirm.kind === "reopen" ? "Reopen this task?" : "Withdraw this request?"}
//           onClose={() => !busy && setConfirm(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setConfirm(null)} disabled={busy}>Cancel</Btn>
//               <Btn kind={confirm.kind === "withdraw" ? "danger" : "primary"} onClick={doConfirmed} disabled={busy}>
//                 {busy ? "Please wait…" : confirm.kind === "complete" ? "Yes, mark complete" : confirm.kind === "reopen" ? "Yes, reopen" : "Yes, withdraw"}
//               </Btn>
//             </>
//           }
//         >
//           <div className="rounded-xl bg-gray-50 px-4 py-3">
//             <p className="text-[15px] font-bold text-gray-900">{confirm.task.title}</p>
//             {confirm.task.tripCode && <p className="text-[13px] text-gray-600">{confirm.task.tripCode} · {tripName(confirm.task.variantName, confirm.task.tripStartDate)}</p>}
//           </div>
//           <p className="mt-3 text-[14px] text-gray-700">
//             {confirm.kind === "complete"
//               ? "The alarm for this task will stop. You can reopen it from the Completed tab if needed."
//               : confirm.kind === "reopen"
//                 ? "The task will move back to Pending and the alarm will start again."
//                 : `Your ${confirm.task.pendingRequest?.type === "forward" ? "forward" : "ETA"} request will be cancelled. The admin team will see it in Revoked history.`}
//           </p>
//         </Modal>
//       )}

//       {dialog && (
//         <Modal
//           title={dialog.kind === "eta" ? "Ask for a new date" : "Forward this task"}
//           onClose={() => setDialog(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setDialog(null)}>Cancel</Btn>
//               <Btn onClick={send} disabled={busy}>{busy ? "Sending…" : "Send for approval"}</Btn>
//             </>
//           }
//         >
//           <div className="rounded-xl bg-gray-50 p-3">
//             <p className="text-[14px] font-semibold text-gray-900">{dialog.task.title}</p>
//             <p className="text-[13px] text-gray-500">
//               {dialog.task.tripCode ? `${dialog.task.tripCode} · ` : ""}current date {fmtDay(dialog.task.dueDate)}
//             </p>
//           </div>
//           {dialog.kind === "eta" ? (
//             <Field label="New date">
//               <input type="date" min={today} className={inputCls} value={form.newDate} onChange={(e) => setForm({ ...form, newDate: e.target.value })} />
//             </Field>
//           ) : (
//             <Field label="Forward to" hint="Tick one or more. Everyone ticked gets this task once the admin team approves. Until then it stays with you.">
//               {/* Pala per select pannalaam — checkbox list */}
//               <div className="max-h-56 space-y-0.5 overflow-auto rounded-xl border border-gray-200 p-1.5">
//                 {staffOpts
//                   .filter((s) => String(s._id) !== String(me?._id))
//                   .map((s) => {
//                     const id = String(s._id);
//                     const on = form.toStaffIds.includes(id);
//                     return (
//                       <label key={id} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[14px] hover:bg-gray-50 ${on ? "bg-violet-50 font-semibold text-violet-900" : "text-gray-800"}`}>
//                         <input
//                           type="checkbox"
//                           className="h-4 w-4 shrink-0 accent-violet-600"
//                           checked={on}
//                           onChange={() => setForm({ ...form, toStaffIds: on ? form.toStaffIds.filter((x) => x !== id) : [...form.toStaffIds, id] })}
//                         />
//                         {staffName(s)}
//                       </label>
//                     );
//                   })}
//               </div>
//               {form.toStaffIds.length > 0 && <p className="mt-1 text-[12.5px] text-violet-800">{form.toStaffIds.length} selected</p>}
//             </Field>
//           )}
//           <Field label="Reason">
//             <textarea className={inputCls} rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} maxLength={500} />
//           </Field>
//         </Modal>
//       )}
//     </div>
//   );
// }


// staff/MyTasks.jsx — Staff login → My Tasks (/my-tasks)
// Tabs:
//   Uncompleted — ellaa open task-um date wise (ETA extend, ETA request, vera staff forward panni vandhadhu — badge oda inga dhaan)
//   Pending     — date thaandiduchu (RED blink) + Completed la irundhu Reopen pannadhu — idhu rendu mattum
//   Forwarded   — naan forward pannadhu: approval ku waiting (PURPLE blink) + approve aagi avanga kitta pona tasks
//   Completed   — Mark complete pannadhu (Reopen pannalaam)
// Ellaa open tab laiyum 3 button: ETA request · Forward · Mark complete
// Order eppovum original date (ETA kku munnaadi irundha date) — day wise schedule maaraadhu.
import { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AlertTriangle, BellOff, BellRing, CalendarClock, CheckCircle2, Forward, RotateCcw, Volume2, CornerDownRight, SlidersHorizontal, Repeat } from "lucide-react";
import { StaffContext } from "./StaffContext";
import { fetchMyTasks, dueInfo, TASKS_CHANGED, desktopAlertsSupported, playChime, testAlert, TONES, getTone, setTone, previewTone, isAlarmOn, setAlarmOn, getAlarmSettings, setAlarmSettings, ALARM_DEFAULTS, FAST_OPTIONS, SLOW_OPTIONS, VOLUMES, setAlarmOwner } from "./taskReminders";
import { Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, fmtDay, fmtDayW, fmtDateTime, staffName, tripName, SearchPick, PickChips } from "../pages/TaskPlanner/tpShared";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
const api = async (method, path, body) => {
  try {
    const { data } = await axios({ method, url: `${backendUrl}/api/touradmin/task-planner${path}`, data: body });
    return data;
  } catch (e) {
    return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
  }
};
const changed = () => window.dispatchEvent(new Event(TASKS_CHANGED));

// Endha tab?
const bucketOf = (t, today) => {
  if (t.status === "completed") return "completed";
  if (t.pendingRequest?.type === "forward") return "forwarded";
  const remindToday = (t.remindDates || []).includes(today);
  if (t.dueDate && t.dueDate < today && !remindToday) return "pending"; // date thaandiduchu
  if (t.reopenedAt) return "pending"; // Reopen pannadhu
  return "uncompleted"; // ETA / forward aagi vandhadhu — ingaye date wise
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const isOverdue = (t, today) => t.status === "pending" && t.dueDate && t.dueDate < today && !(t.remindDates || []).includes(today);
const byOriginalDate = (a, b) =>
  String(a.originalDueDate || a.dueDate).localeCompare(String(b.originalDueDate || b.dueDate)) || String(a.tripStartDate).localeCompare(String(b.tripStartDate));

// Blink (border glow) — reduced motion la nikkum
const BlinkStyles = () => (
  <style>{`
    @keyframes tpBlinkRed { 0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,.55); border-color: rgb(248,113,113); } 50% { box-shadow: 0 0 0 7px rgba(239,68,68,0); border-color: rgb(254,202,202); } }
    @keyframes tpBlinkViolet { 0%,100% { box-shadow: 0 0 0 0 rgba(139,92,246,.55); border-color: rgb(167,139,250); } 50% { box-shadow: 0 0 0 7px rgba(139,92,246,0); border-color: rgb(221,214,254); } }
    .tp-blink-red { animation: tpBlinkRed 1.4s ease-in-out infinite; }
    .tp-blink-violet { animation: tpBlinkViolet 1.6s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .tp-blink-red, .tp-blink-violet { animation: none; } }
  `}</style>
);

function TaskCard({ t, today, onAction }) {
  const open = t.status === "pending";
  const isToday = (t.remindDates || []).includes(today);
  const late = isOverdue(t, today);
  const req = t.pendingRequest;
  const fwdWait = req?.type === "forward";
  const fwdIn = !!t.forwardedFrom && !fwdWait;
  const lastRejected = t.lastDecision?.status === "rejected" && !req ? t.lastDecision : null;

  const frame = !open
    ? "border-gray-200"
    : late
      ? "border-red-400 bg-red-50/40 tp-blink-red"
      : fwdWait
        ? "border-violet-400 bg-violet-50/40 tp-blink-violet"
        : req?.type === "eta"
          ? "border-amber-300 bg-amber-50/30"
          : t.reopenedAt
            ? "border-orange-300 bg-orange-50/30"
          : isToday
            ? "border-green-300"
            : "border-gray-200";

  return (
    <li className={`rounded-2xl border-2 bg-white p-4 shadow-sm ${frame}`}>
      {/* Mela banner — enna nilaimai */}
      {open && late && (
        <p className="mb-3 flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-[13.5px] font-semibold text-white">
          <AlertTriangle size={16} /> You have not completed this task yet. It was due on {fmtDay(t.dueDate)}.
        </p>
      )}
      {open && fwdWait && (
        <p className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-[13.5px] font-semibold text-white">
          <Forward size={16} /> Waiting for approval to forward to {(req.toStaffs?.length ? req.toStaffs : [req.toStaff]).map(staffName).join(", ")}. “{req.reason}”
          <button type="button" className="ml-auto underline underline-offset-2" onClick={() => onAction("withdraw", t)}>
            Withdraw request
          </button>
        </p>
      )}
      {open && req?.type === "eta" && (
        <p className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-amber-100 px-3 py-2 text-[13.5px] font-semibold text-amber-900">
          <CalendarClock size={16} /> ETA request waiting for approval: move to {fmtDay(req.newDate)}. “{req.reason}”
          <button type="button" className="ml-auto underline underline-offset-2" onClick={() => onAction("withdraw", t)}>
            Withdraw request
          </button>
        </p>
      )}
      {open && t.reopenedAt && !late && (
        <p className="mb-3 flex items-center gap-2 rounded-xl bg-orange-100 px-3 py-2 text-[13.5px] font-semibold text-orange-900">
          <RotateCcw size={16} /> Reopened{t.reopenedBy ? ` by ${t.reopenedBy === "Self" ? "you" : t.reopenedBy}` : ""} on {fmtDateTime(t.reopenedAt)}. Complete it again when done.
        </p>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-full lg:basis-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15.5px] font-bold text-gray-900">{t.title}</h3>
            {open && isToday && <Badge color="green" dot>Today</Badge>}
            {late && <Badge color="red" dot>Overdue</Badge>}
            {t.repeatEvery && (
              <Badge color="amber">
                <Repeat size={12} /> {t.repeatEvery === "week" ? "Every week" : "Every month"}
              </Badge>
            )}
            {t.kind !== "manual" && t.kind !== "dynamic" && t.tripCode && (
              <Badge color={t.baseOn === "vendor" ? "violet" : "blue"}>{t.baseOn === "vendor" ? "Vendor start" : "Trip start"}{t.daysBefore != null ? ` − ${t.daysBefore} days` : ""}</Badge>
            )}
            {open && fwdIn && (
              <span title={`Forwarded to you${t.forwardedFrom.name ? ` by ${t.forwardedFrom.name}` : ""}${t.forwardedFrom.at ? ` on ${fmtDateTime(t.forwardedFrom.at)}` : ""}`}>
                <Badge color="violet">
                  <CornerDownRight size={12} /> Forwarded{t.forwardedFrom.name ? ` by ${t.forwardedFrom.name.replace(/\s*\(.*\)$/, "")}` : ""}
                </Badge>
              </span>
            )}
            {open && t.etaChanged && !req && (
              <span title={`ETA extended to ${fmtDay(t.dueDate)}${t.originalDueDate && t.originalDueDate !== t.dueDate ? ` (was ${fmtDay(t.originalDueDate)})` : ""}`}>
                <Badge color="amber">
                  <CalendarClock size={12} /> ETA extended{t.originalDueDate && t.originalDueDate !== t.dueDate ? ` · was ${fmtDay(t.originalDueDate, false)}` : ""}
                </Badge>
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[13.5px] text-gray-600">
            {t.tripCode ? (
              <>
                <span className="font-mono font-semibold text-gray-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span> · {tripName(t.variantName, t.tripStartDate)} · trip starts {fmtDay(t.tripStartDate)}
                {t.vendorStartDate ? ` · vendor starts ${fmtDay(t.vendorStartDate)}` : ""}
              </>
            ) : (
              t.variantName || "General task"
            )}
          </p>
          {t.description && <p className="mt-1 text-[13.5px] text-gray-700">{t.description}</p>}
          <p className="mt-1 text-[13px] text-gray-500">
            {open ? (
              (t.remindDates || []).length > 2 ? (
                <>Remind every day from {fmtDayW([...t.remindDates].sort()[0])} to {fmtDayW([...t.remindDates].sort()[t.remindDates.length - 1])}</>
              ) : (
                <>Remind on {[...(t.remindDates || [])].sort().map((d) => fmtDayW(d)).join(" and ")}</>
              )
            ) : (
              <>Completed {fmtDateTime(t.completedAt)}</>
            )}
          </p>
        </div>
        {/* Mobile: 3 button keela onnu keela onnu · Tablet: keela oru varisai · Desktop: pakkathula */}
        <div className="grid w-full gap-2 sm:grid-cols-3 lg:flex lg:w-auto lg:flex-wrap">
          {open ? (
            <>
              <Btn kind="light" className="px-3 py-1.5 text-[13px]" disabled={!!req} onClick={() => onAction("eta", t)}>
                <CalendarClock size={15} /> ETA request
              </Btn>
              <Btn kind="light" className="px-3 py-1.5 text-[13px]" disabled={!!req} onClick={() => onAction("forward", t)}>
                <Forward size={15} /> Forward
              </Btn>
              <Btn className="px-3 py-1.5 text-[13px]" onClick={() => onAction("complete", t)}>
                <CheckCircle2 size={15} /> Mark complete
              </Btn>
            </>
          ) : (
            <Btn kind="light" className="px-3 py-1.5 text-[13px] sm:col-start-3" onClick={() => onAction("reopen", t)}>
              <RotateCcw size={15} /> Reopen
            </Btn>
          )}
        </div>
      </div>

      {lastRejected && open && (
        <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-800">
          Your {lastRejected.type === "eta" ? "ETA" : "forward"} request was rejected{lastRejected.note ? `: “${lastRejected.note}”` : "."}
        </div>
      )}
    </li>
  );
}

// Naan forward panni approve aanadhu — read only
function ForwardedOutCard({ f }) {
  const t = f.task;
  const done = t.status === "completed";
  return (
    <li className="rounded-2xl border-2 border-violet-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15.5px] font-bold text-gray-900">{t.title}</h3>
          <p className="mt-0.5 text-[13.5px] text-gray-600">
            {t.tripCode ? (
              <>
                <span className="font-mono font-semibold text-gray-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span> · {tripName(t.variantName, t.tripStartDate)} · trip starts {fmtDay(t.tripStartDate)}
                {t.vendorStartDate ? ` · vendor starts ${fmtDay(t.vendorStartDate)}` : ""}
              </>
            ) : (
              t.variantName || "General task"
            )}
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[13.5px] text-violet-800">
            <Forward size={15} /> You forwarded this to <b>{(f.toStaffs?.length ? f.toStaffs : [f.toStaff]).map(staffName).join(", ")}</b>
            {f.approvedAt ? ` · approved ${fmtDateTime(f.approvedAt)}` : ""}
            {f.approvedBy ? ` by ${f.approvedBy}` : ""}
          </p>
          {f.reason && <p className="mt-1.5 rounded-lg bg-gray-50 px-3 py-1.5 text-[13px] text-gray-700">Your reason: “{f.reason}”</p>}
          <p className="mt-1 text-[13px] text-gray-500">Due {fmtDayW(t.dueDate)}</p>
        </div>
        {done ? (
          <Badge color="green" dot>Completed</Badge>
        ) : t.withThem ? (
          <Badge color="amber" dot>Pending with them</Badge>
        ) : (
          <Badge color="gray" dot>Moved again</Badge>
        )}
      </div>
    </li>
  );
}

const EMPTY_TEXT = {
  uncompleted: "No new tasks. You're all caught up.",
  pending: "Nothing pending. Overdue and reopened tasks will show here.",
  forwarded: "You have not forwarded any task.",
  completed: "Completed tasks will show here.",
};

export default function MyTasks() {
  const { staff: me } = useContext(StaffContext);
  const [tab, setTab] = useState("uncompleted");
  const [data, setData] = useState(null);
  const [fwdOut, setFwdOut] = useState([]); // naan forward pannadhu (approved)
  const [today, setToday] = useState("");
  const [staffOpts, setStaffOpts] = useState([]);
  const [dialog, setDialog] = useState(null); // { kind, task }
  const [form, setForm] = useState({ newDate: "", reason: "", toStaffIds: [] });
  const [busy, setBusy] = useState(false);
  const [perm, setPerm] = useState(desktopAlertsSupported() ? Notification.permission : "unsupported");
  const [tone, setToneState] = useState(getTone());
  const [alarmOn, setAlarmOnState] = useState(isAlarmOn());
  const [alarmCfg, setAlarmCfg] = useState(getAlarmSettings()); // staff set panna gap / neram / volume
  // Login maarinaa andha staff oda setting ah thirumba padi
  useEffect(() => {
    setAlarmOwner(me?._id);
    setToneState(getTone());
    setAlarmOnState(isAlarmOn());
    setAlarmCfg(getAlarmSettings());
  }, [me?._id]);
  const [cfgOpen, setCfgOpen] = useState(null); // settings modal draft

  const load = useCallback(async (opts) => {
    const r = await fetchMyTasks();
    if (!r?.success) {
      if (opts?.silent) return; // background refresh fail aanaa — irukra list apdiye, message venaam
      setData((d) => d || []);
      return toast.error(r?.message || "Could not load your tasks.", { toastId: "mytasks-load" });
    }
    setToday(r.today);
    setData(r.data);
    setFwdOut(r.forwardedOut || []);
  }, []);
  useEffect(() => {
    load();
    api("get", "/my/staff-options").then((r) => r.success && setStaffOpts(r.data));
    window.addEventListener(TASKS_CHANGED, load);
    // Refresh button press pannaama: admin assign / edit pannadhu thaanaa varum
    //   1 nimishathukku oru thadava + indha tab ku thirumba vandhaa udane (loading illa, list apdiye update)
    const AUTO_MS = 60 * 1000;
    const tick = setInterval(() => document.visibilityState === "visible" && load({ silent: true }), AUTO_MS);
    const onBack = () => document.visibilityState === "visible" && load({ silent: true });
    window.addEventListener("focus", onBack);
    document.addEventListener("visibilitychange", onBack);
    return () => {
      window.removeEventListener(TASKS_CHANGED, load);
      clearInterval(tick);
      window.removeEventListener("focus", onBack);
      document.removeEventListener("visibilitychange", onBack);
    };
  }, [load]);

  const afterChange = async (msg) => {
    toast.success(msg);
    setDialog(null);
    changed(); // load + alarm count refresh
  };

  // Mark complete / Withdraw / Reopen — mudhalla confirm kekkum, apram dhaan pannum
  const [confirm, setConfirm] = useState(null); // { kind, task }
  // Filters — ellaa tab kum: year / month (remind date) / trip
  const NO_FILT = { fy: "", fm: "", ty: "", tm: "", trips: [] };
  const [filt, setFilt] = useState(NO_FILT);
  const [clearAsk, setClearAsk] = useState(false);
  const doClear = async () => {
    setBusy(true);
    // Filter la theriyura completed tasks mattum clear
    const r = await api("post", "/my/tasks/clear-completed", filtered ? { ids: list.map((t) => t._id) } : { month: "all" });
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    setClearAsk(false);
    toast.success(r.message);
    return changed();
  };
  const doConfirmed = async () => {
    const { kind, task } = confirm;
    setBusy(true);
    const r =
      kind === "withdraw"
        ? await api("delete", `/my/requests/${task.pendingRequest._id}`)
        : await api("patch", `/my/tasks/${task._id}/${kind}`, {});
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    setConfirm(null);
    return afterChange(r.message);
  };
  const onAction = async (kind, task) => {
    if (kind === "complete" || kind === "reopen" || kind === "withdraw") return setConfirm({ kind, task });
    setForm({ newDate: "", reason: "", toStaffIds: [] });
    setDialog({ kind, task });
  };

  const send = async () => {
    const { kind, task } = dialog;
    if (kind === "eta" && !form.newDate) return toast.error("Please select the new date.");
    if (kind === "forward" && !form.toStaffIds.length) return toast.error("Please select at least one employee.");
    if (!form.reason.trim()) return toast.error("Please enter the reason.");
    setBusy(true);
    const r =
      kind === "eta"
        ? await api("post", `/my/tasks/${task._id}/eta-request`, { newDate: form.newDate, reason: form.reason })
        : await api("post", `/my/tasks/${task._id}/forward-request`, { toStaffIds: form.toStaffIds, reason: form.reason });
    setBusy(false);
    return r.success ? afterChange(r.message) : toast.error(r.message);
  };

  const askPermission = async () => {
    if (!desktopAlertsSupported()) return;
    const p = await Notification.requestPermission();
    setPerm(p);
    if (p === "granted") {
      playChime();
      toast.success("Desktop alerts are on.");
    } else toast.info("Desktop alerts are off. You can allow them from the browser's site settings.");
  };
  const pickTone = (k) => {
    setTone(k);
    setToneState(k);
    previewTone(k);
  };
  const everyText = (m) => (m < 60 ? `${m} minutes` : m === 60 ? "1 hour" : `${m / 60} hours`);
  const fmtTime = (hm) => {
    const [h, m] = hm.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  };
  const allDay = alarmCfg.from === "00:00" && alarmCfg.to === "23:59";
  const saveCfg = () => {
    if (!cfgOpen.from || !cfgOpen.to) return toast.error("Please pick both times.");
    setAlarmSettings(cfgOpen);
    setAlarmCfg(getAlarmSettings());
    setCfgOpen(null);
    toast.success("Reminder settings saved.");
  };
  const pickVol = (k) => {
    setAlarmSettings({ vol: k });
    setAlarmCfg(getAlarmSettings());
    previewTone(tone);
  };
  const toggleAlarm = () => {
    const next = !alarmOn;
    setAlarmOn(next);
    setAlarmOnState(next);
    toast.info(next ? "Alarm is on." : "Alarm is off. You will still see reminders on this page.");
  };

  // Filter options — tasks la irundhu (year, trip)
  const dayOfT = (t) => String(t.originalDueDate || t.dueDate || "");
  const allT = data || [];
  const years = [...new Set(allT.map((t) => dayOfT(t).slice(0, 4)).filter(Boolean))].sort().reverse();
  // Heading wise: New trips (Tour Costing) · Old trips (Add Tour — pazhaya tours, code "OLD-…") · No trip
  const isOldCode = (c) => String(c || "").startsWith("OLD-");
  const tripOpts = [...new Map(allT.filter((t) => t.tripCode).map((t) => [t.tripCode, t])).values()]
    .sort((a, b) => Number(isOldCode(a.tripCode)) - Number(isOldCode(b.tripCode)) || String(a.tripStartDate).localeCompare(String(b.tripStartDate)))
    .map((t) => ({
      value: t.tripCode,
      group: isOldCode(t.tripCode) ? "Old trips (Add Tour)" : "New trips (Tour Costing)",
      text: isOldCode(t.tripCode) ? tripName(t.variantName, t.tripStartDate) : `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`,
      sub: t.tripStartDate ? `Trip starts ${fmtDay(t.tripStartDate)}` : "",
    }));
  if (allT.some((t) => !t.tripCode)) tripOpts.push({ value: "none", group: "No trip", text: "No trip (manual and repeating tasks)", sub: "" });
  const filtered = !!(filt.fy || filt.fm || filt.ty || filt.tm || filt.trips.length);
  // From year + month, To year + month (Task Scheduler maadhiri). Year illaama month mattum — ellaa year layum andha month
  const dateOk = (d) => {
    const ym = d.slice(0, 7);
    const m = ym.slice(5, 7);
    if (filt.fy && ym < `${filt.fy}-${filt.fm || "01"}`) return false;
    if (filt.ty && ym > `${filt.ty}-${filt.tm || "12"}`) return false;
    const lo = !filt.fy && filt.fm;
    const hi = !filt.ty && filt.tm;
    if (lo && hi) return lo <= hi ? m >= lo && m <= hi : m >= lo || m <= hi;
    if (lo) return filt.ty ? m >= lo : m === lo;
    if (hi) return filt.fy ? m <= hi : m === hi;
    return true;
  };
  const matchF = (t) => {
    if (!t) return false;
    if (!dateOk(dayOfT(t))) return false;
    if (filt.trips.length) return filt.trips.includes(t.tripCode || "none");
    return true;
  };
  const groups = { uncompleted: [], pending: [], forwarded: [], completed: [] };
  allT.filter(matchF).forEach((t) => groups[bucketOf(t, today)].push(t));
  Object.keys(groups).forEach((k) => groups[k].sort(byOriginalDate));
  groups.completed.sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)));
  const fwdShown = fwdOut.filter((f) => matchF(f.task));
  // Mela header — filter paakkaama (inniku enna pannanum)
  const lateCount = allT.filter((t) => bucketOf(t, today) === "pending" && isOverdue(t, today)).length;
  const { count } = dueInfo(data, today);
  const list = groups[tab];

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
      <BlinkStyles />
      <header className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-6 text-white shadow-lg sm:px-8">
        <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
        <div className="relative pl-10 lg:pl-0">
          <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">My Tasks</h1>
          <p className="mt-0.5 text-[14px] text-white/90">
            {data ? (count ? `${count} task${count === 1 ? "" : "s"} need${count === 1 ? "s" : ""} your attention today.` : "Nothing due today.") : " "}
            {lateCount > 0 && <b className="ml-1">{lateCount} overdue.</b>}
          </p>
        </div>
      </header>

      {/* Alarm settings */}
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
        <button
          type="button"
          role="switch"
          aria-checked={alarmOn}
          onClick={toggleAlarm}
          className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[13.5px] font-semibold ${alarmOn ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700"}`}
        >
          {alarmOn ? <BellRing size={16} /> : <BellOff size={16} />}
          Alarm {alarmOn ? "on" : "off"}
        </button>
        <label className="flex min-w-[11rem] flex-1 items-center gap-2 text-[13px] font-semibold text-gray-600 sm:min-w-0 sm:flex-none">
          Tone
          <select className={`${inputCls} min-w-0 py-2 sm:!w-auto`} value={tone} onChange={(e) => pickTone(e.target.value)} aria-label="Alarm tone" disabled={!alarmOn}>
            <optgroup label="Mild">
              {TONES.filter((t) => t.mild).map((t) => (
                <option key={t.key} value={t.key}>{t.label}</option>
              ))}
            </optgroup>
            <optgroup label="Loud">
              {TONES.filter((t) => !t.mild).map((t) => (
                <option key={t.key} value={t.key}>{t.label}</option>
              ))}
            </optgroup>
          </select>
        </label>
        <div className={`inline-flex rounded-xl bg-gray-100 p-1 ${alarmOn ? "" : "opacity-50"}`} role="radiogroup" aria-label="Volume">
          {VOLUMES.map((v) => (
            <button
              key={v.key}
              type="button"
              role="radio"
              aria-checked={alarmCfg.vol === v.key}
              disabled={!alarmOn}
              onClick={() => pickVol(v.key)}
              className={`rounded-lg px-2.5 py-1 text-[12.5px] font-semibold ${alarmCfg.vol === v.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
            >
              {v.label}
            </button>
          ))}
        </div>
        <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={() => previewTone(tone)} disabled={!alarmOn}>
          <Volume2 size={16} /> Play
        </Btn>
        <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={() => setCfgOpen({ ...alarmCfg })} disabled={!alarmOn}>
          <SlidersHorizontal size={16} /> Reminder settings
        </Btn>
        <Btn kind="light" className="flex-auto py-2 sm:flex-none" onClick={testAlert}>
          <BellRing size={16} /> Test alert
        </Btn>
        {alarmOn && (
          <p className="w-full px-1 text-[12.5px] text-gray-500">
            Rings every {everyText(alarmCfg.fast)} on the reminder day, every {everyText(alarmCfg.slow)} when overdue
            {allDay ? ", all day." : `, only between ${fmtTime(alarmCfg.from)} and ${fmtTime(alarmCfg.to)}.`}
          </p>
        )}
        {perm === "default" && (
          <Btn kind="light" className="w-full py-2 sm:w-auto" onClick={askPermission}>
            Turn on desktop alerts
          </Btn>
        )}
        {perm === "denied" && <span className="text-[12.5px] text-gray-500">Desktop alerts are blocked in this browser.</span>}
      </div>

      {/* Reminder settings — Google Calendar maadhiri staff thaane set pannalaam (indha browser la save) */}
      {cfgOpen && (
        <Modal
          title="Reminder settings"
          onClose={() => setCfgOpen(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setCfgOpen({ ...ALARM_DEFAULTS, vol: cfgOpen.vol })}>Reset</Btn>
              <Btn kind="light" onClick={() => setCfgOpen(null)}>Cancel</Btn>
              <Btn onClick={saveCfg}>Save</Btn>
            </>
          }
        >
          <div className="space-y-4">
            <Field label="On the reminder day, ring every">
              <select className={inputCls} value={cfgOpen.fast} onChange={(e) => setCfgOpen({ ...cfgOpen, fast: Number(e.target.value) })}>
                {FAST_OPTIONS.map((m) => <option key={m} value={m}>{everyText(m)}</option>)}
              </select>
            </Field>
            <Field label="When a task is overdue, ring every" hint="Also used for the second day of a repeat task.">
              <select className={inputCls} value={cfgOpen.slow} onChange={(e) => setCfgOpen({ ...cfgOpen, slow: Number(e.target.value) })}>
                {SLOW_OPTIONS.map((m) => <option key={m} value={m}>{everyText(m)}</option>)}
              </select>
            </Field>
            <Field label="Ring only between" hint="Outside these hours the alarm stays quiet. It rings again when the time starts.">
              <div className="flex items-center gap-2">
                <input type="time" className={inputCls} value={cfgOpen.from} onChange={(e) => setCfgOpen({ ...cfgOpen, from: e.target.value })} aria-label="From time" />
                <span className="text-gray-500">to</span>
                <input type="time" className={inputCls} value={cfgOpen.to} onChange={(e) => setCfgOpen({ ...cfgOpen, to: e.target.value })} aria-label="To time" />
              </div>
              {cfgOpen.from === "00:00" && cfgOpen.to === "23:59" ? (
                <p className="mt-1.5 text-[12.5px] font-semibold text-green-700">Now set to ring all day.</p>
              ) : (
                <button type="button" className="mt-1.5 text-[12.5px] font-semibold text-blue-700 hover:underline" onClick={() => setCfgOpen({ ...cfgOpen, from: "00:00", to: "23:59" })}>
                  Set to all day (00:00–23:59)
                </button>
              )}
            </Field>
          </div>
        </Modal>
      )}

      {/* Filters — From year + month · To year + month · Trip (search, pala trip) — ellaa tab kum */}
      {data && allT.length > 0 && (
        <div className="mb-4 space-y-2.5 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              ["From", "fy", "fm"],
              ["To", "ty", "tm"],
            ].map(([label, yk, mk]) => (
              <div key={label} className="flex items-center gap-1.5" role="group" aria-label={`${label} year and month`}>
                <span className="w-10 shrink-0 text-[13px] font-semibold text-gray-500">{label}</span>
                <select className={`${inputCls} py-2`} aria-label={`${label} year`} value={filt[yk]} onChange={(e) => setFilt({ ...filt, [yk]: e.target.value })}>
                  <option value="">All years</option>
                  {years.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
                <select className={`${inputCls} py-2`} aria-label={`${label} month`} value={filt[mk]} onChange={(e) => setFilt({ ...filt, [mk]: e.target.value })}>
                  <option value="">All months</option>
                  {MONTHS.map((n, i) => <option key={n} value={String(i + 1).padStart(2, "0")}>{n}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2.5">
            <SearchPick className="basis-full sm:basis-auto" placeholder="Search trip..." options={tripOpts} value={filt.trips} onChange={(list) => setFilt({ ...filt, trips: list })} />
            <button type="button" disabled={!filtered} onClick={() => setFilt(NO_FILT)}
              className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[13.5px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
              Clear
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <PickChips allText="All trips" options={tripOpts} value={filt.trips} onChange={(list) => setFilt({ ...filt, trips: list })} />
            <span className="ml-auto text-[12px] text-gray-500">Dates go by the task&apos;s remind date.</span>
          </div>
        </div>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "uncompleted", label: "Uncompleted", count: data ? groups.uncompleted.length : undefined },
          { key: "pending", label: "Pending", count: data ? groups.pending.length : undefined },
          { key: "forwarded", label: "Forwarded", count: data ? groups.forwarded.length + fwdShown.length : undefined },
          { key: "completed", label: "Completed", count: data ? groups.completed.length : undefined },
        ]}
      />

      {data && tab === "completed" && groups.completed.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
          <span className="text-[13px] text-gray-600">{list.length} completed{filtered ? " for these filters" : ""}</span>
          <button type="button" onClick={() => setClearAsk(true)} disabled={!list.length}
            className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-[13px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">
            Clear {filtered ? "these" : "all"} completed
          </button>
        </div>
      )}

      {clearAsk && (
        <Modal
          title="Clear completed tasks?"
          onClose={() => !busy && setClearAsk(false)}
          footer={
            <>
              <Btn kind="light" onClick={() => setClearAsk(false)} disabled={busy}>Cancel</Btn>
              <Btn kind="danger" onClick={doClear} disabled={busy}>{busy ? "Please wait…" : `Yes, clear ${list.length}`}</Btn>
            </>
          }
        >
          <p className="text-[14px] text-gray-700">
            {list.length} completed task{list.length === 1 ? "" : "s"} {filtered ? "shown with your filters " : ""}will be removed from your list.
          </p>
          <p className="mt-2 rounded-xl bg-gray-50 px-4 py-3 text-[13px] text-gray-600">
            This only cleans up your page. The tasks stay saved, and the admin team can still see them in Task Scheduler and Employee Performance.
          </p>
        </Modal>
      )}

      {!data ? (
        <Loading />
      ) : !list.length && !(tab === "forwarded" && fwdShown.length) ? (
        <Empty>{filtered ? "No tasks for these filters." : EMPTY_TEXT[tab]}</Empty>
      ) : (
        <ul className="space-y-3">
          {list.map((t) => (
            <TaskCard key={t._id} t={t} today={today} onAction={onAction} />
          ))}
          {tab === "forwarded" && fwdShown.length > 0 && (
            <>
              {list.length > 0 && <li className="pt-2 text-[13px] font-semibold text-gray-500">Forwarded and approved</li>}
              {fwdShown.map((f) => (
                <ForwardedOutCard key={f._id} f={f} />
              ))}
            </>
          )}
        </ul>
      )}

      {confirm && (
        <Modal
          title={confirm.kind === "complete" ? "Mark this task complete?" : confirm.kind === "reopen" ? "Reopen this task?" : "Withdraw this request?"}
          onClose={() => !busy && setConfirm(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setConfirm(null)} disabled={busy}>Cancel</Btn>
              <Btn kind={confirm.kind === "withdraw" ? "danger" : "primary"} onClick={doConfirmed} disabled={busy}>
                {busy ? "Please wait…" : confirm.kind === "complete" ? "Yes, mark complete" : confirm.kind === "reopen" ? "Yes, reopen" : "Yes, withdraw"}
              </Btn>
            </>
          }
        >
          <div className="rounded-xl bg-gray-50 px-4 py-3">
            <p className="text-[15px] font-bold text-gray-900">{confirm.task.title}</p>
            {confirm.task.tripCode && <p className="text-[13px] text-gray-600">{confirm.task.tripCode} · {tripName(confirm.task.variantName, confirm.task.tripStartDate)}</p>}
          </div>
          <p className="mt-3 text-[14px] text-gray-700">
            {confirm.kind === "complete"
              ? "The alarm for this task will stop. You can reopen it from the Completed tab if needed."
              : confirm.kind === "reopen"
                ? "The task will move back to Pending and the alarm will start again."
                : `Your ${confirm.task.pendingRequest?.type === "forward" ? "forward" : "ETA"} request will be cancelled. The admin team will see it in Revoked history.`}
          </p>
        </Modal>
      )}

      {dialog && (
        <Modal
          title={dialog.kind === "eta" ? "Ask for a new date" : "Forward this task"}
          onClose={() => setDialog(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setDialog(null)}>Cancel</Btn>
              <Btn onClick={send} disabled={busy}>{busy ? "Sending…" : "Send for approval"}</Btn>
            </>
          }
        >
          <div className="rounded-xl bg-gray-50 p-3">
            <p className="text-[14px] font-semibold text-gray-900">{dialog.task.title}</p>
            <p className="text-[13px] text-gray-500">
              {dialog.task.tripCode ? `${dialog.task.tripCode} · ` : ""}current date {fmtDay(dialog.task.dueDate)}
            </p>
          </div>
          {dialog.kind === "eta" ? (
            <Field label="New date">
              <input type="date" min={today} className={inputCls} value={form.newDate} onChange={(e) => setForm({ ...form, newDate: e.target.value })} />
            </Field>
          ) : (
            <Field label="Forward to" hint="Tick one or more. Everyone ticked gets this task once the admin team approves. Until then it stays with you.">
              {/* Pala per select pannalaam — checkbox list */}
              <div className="max-h-56 space-y-0.5 overflow-auto rounded-xl border border-gray-200 p-1.5">
                {staffOpts
                  .filter((s) => String(s._id) !== String(me?._id))
                  .map((s) => {
                    const id = String(s._id);
                    const on = form.toStaffIds.includes(id);
                    return (
                      <label key={id} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[14px] hover:bg-gray-50 ${on ? "bg-violet-50 font-semibold text-violet-900" : "text-gray-800"}`}>
                        <input
                          type="checkbox"
                          className="h-4 w-4 shrink-0 accent-violet-600"
                          checked={on}
                          onChange={() => setForm({ ...form, toStaffIds: on ? form.toStaffIds.filter((x) => x !== id) : [...form.toStaffIds, id] })}
                        />
                        {staffName(s)}
                      </label>
                    );
                  })}
              </div>
              {form.toStaffIds.length > 0 && <p className="mt-1 text-[12.5px] text-violet-800">{form.toStaffIds.length} selected</p>}
            </Field>
          )}
          <Field label="Reason">
            <textarea className={inputCls} rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} maxLength={500} />
          </Field>
        </Modal>
      )}
    </div>
  );
}

