

// // // pages/TaskPlanner/TaskScheduler.jsx — /task-scheduler
// // // Tabs: New task · All created tasks · Assign · All staff tasks
// // //   Automatic: One time (X days before trip) / Repeat (X & X-1 days before)
// // //   Manual: fixed date
// // // Created tasks + Assign checkbox list — One time / Repeat / Manual thani thaniyaa
// // import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// // import { toast } from "react-toastify";
// // import { Pencil, Check, X, CalendarClock, Plus, ListChecks, UserPlus, Users, Repeat, CalendarDays, Clock, Trash2, Search, ChevronLeft, ChevronRight, ChevronDown, RotateCcw } from "lucide-react";
// // import { colorOf, initials, useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, StaffMultiSelect, fmtDay, fmtDayW, staffName, todayIST, tripName, SearchPick, PickChips } from "./tpShared";

// // const blankTask = { title: "", description: "", type: "auto", mode: "once", baseOn: "trip", daysBefore: "", manualDate: "", manualEndDate: "", manualWeekdays: [], repeatEvery: "week", repeatWeekdays: [], repeatMonthDays: [], defaultStaff: [] };
// // // Kizhamai — Mon first (0 = Sun … 6 = Sat)
// // const WEEK = [[1, "Mon"], [2, "Tue"], [3, "Wed"], [4, "Thu"], [5, "Fri"], [6, "Sat"], [0, "Sun"]];
// // const WD_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// // const weekdayOf = (day) => new Date(`${day}T00:00:00Z`).getUTCDay();
// // const wdText = (wd = []) => WEEK.filter(([n]) => wd.includes(n)).map(([n]) => (wd.length === 1 ? WD_LONG[n] : WEEK.find((w) => w[0] === n)[1])).join(", ");
// // // Manual: from–to la (kizhamai kuduthaa andha naal mattum) remind dates
// // const manualDates = (from, to, wd = []) => {
// //   if (!from) return [];
// //   const end = to && to > from ? to : from;
// //   const out = [];
// //   for (let d = from; d <= end && out.length < 62; d = addDaysStr(d, 1)) if (!wd.length || wd.includes(weekdayOf(d))) out.push(d);
// //   return out;
// // };

// // // ─── Occurrence basis: ovvoru vaaram (kizhamai) / ovvoru maasam (date). manualDate = start, manualEndDate = end ("" = mudivu illa)
// // const isOcc = (t) => t?.type === "manual" && (t.repeatEvery === "week" || t.repeatEvery === "month");
// // const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"}`;
// // const monthDaysText = (days = []) => [...days].sort((a, b) => a - b).map(ordinal).join(", ");
// // const occursOn = (t, day) => {
// //   if (t.manualDate && day < t.manualDate) return false;
// //   if (t.manualEndDate && day > t.manualEndDate) return false;
// //   if (t.repeatEvery === "week") return (t.repeatWeekdays || []).includes(weekdayOf(day));
// //   const [y, m, d] = day.split("-").map(Number);
// //   const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
// //   return (t.repeatMonthDays || []).some((n) => Math.min(n, last) === d);
// // };
// // // from la irundhu adutha "count" occurrence dates (max 400 naal paakkum)
// // const nextOccurrences = (t, from, count = 3) => {
// //   const out = [];
// //   for (let d = from, i = 0; i < 400 && out.length < count; d = addDaysStr(d, 1), i += 1) {
// //     if (t.manualEndDate && d > t.manualEndDate) break;
// //     if (occursOn(t, d)) out.push(d);
// //   }
// //   return out;
// // };
// // const occText = (t) =>
// //   `${t.repeatEvery === "week" ? `Every ${wdText(t.repeatWeekdays || [])}` : `Every month on the ${monthDaysText(t.repeatMonthDays || [])}`}, from ${fmtDayW(t.manualDate, true)}${t.manualEndDate ? ` to ${fmtDayW(t.manualEndDate, true)}` : ""}`;

// // // Manual range: "From 10 Dec to 15 Dec" / "On 10 Dec" / "Every Friday, 4 Dec to 25 Dec"
// // const rangeText = (from, to, wd = []) =>
// //   to && to > from ? (wd.length ? `Every ${wdText(wd)}, ${fmtDayW(from)} to ${fmtDayW(to)}` : `From ${fmtDayW(from)} to ${fmtDayW(to)}`) : `On ${fmtDayW(from)}`;
// // // Remind dates list → 3+ naal na range aa kaattu
// // const remindText = (dates) => {
// //   const d = [...(dates || [])].sort();
// //   const daily = d.every((x, i) => i === 0 || addDaysStr(d[i - 1], 1) === x);
// //   if (d.length > 2 && daily) return `${fmtDayW(d[0])} to ${fmtDayW(d[d.length - 1])} (daily)`;
// //   if (d.length > 2) return `${fmtDayW(d[0])} to ${fmtDayW(d[d.length - 1])} (${d.length} days)`;
// //   return d.map((x) => fmtDayW(x)).join(" and ");
// // };
// // const rangeDays = (from, to) => {
// //   if (!from) return [];
// //   const out = [];
// //   for (let d = from; d <= (to && to > from ? to : from) && out.length < 62; d = addDaysStr(d, 1)) out.push(d);
// //   return out;
// // };

// // // Moonu vagai — colour + label
// // const KINDS = [
// //   { key: "once", label: "One time", hint: "Reminds once, X days before trip or vendor start", icon: Clock, bar: "bg-emerald-500", soft: "bg-emerald-50 text-emerald-800", ring: "ring-emerald-200", badge: "green" },
// //   { key: "repeat", label: "Repeat", hint: "Reminds on 2 days: X and X-1 days before trip or vendor start", icon: Repeat, bar: "bg-blue-500", soft: "bg-blue-50 text-blue-800", ring: "ring-blue-200", badge: "blue" },
// //   { key: "manual", label: "Manual", hint: "Reminds on a fixed date, or every day in a date range", icon: CalendarDays, bar: "bg-violet-500", soft: "bg-violet-50 text-violet-800", ring: "ring-violet-200", badge: "violet" },
// //   { key: "occurrence", label: "Occurrence basis", hint: "Every week or every month on picked days. Each time is a separate task.", icon: Repeat, bar: "bg-amber-500", soft: "bg-amber-50 text-amber-800", ring: "ring-amber-200", badge: "amber" },
// //   { key: "dynamic", label: "Dynamic", hint: "Dates are picked for each trip when you assign it", icon: CalendarClock, bar: "bg-teal-500", soft: "bg-teal-50 text-teal-800", ring: "ring-teal-200", badge: "teal" },
// // ];
// // const addDaysStr = (day, n) => {
// //   const [y, m, d] = String(day).split("-").map(Number);
// //   const dt = new Date(Date.UTC(y, m - 1, d + n));
// //   return dt.toISOString().slice(0, 10);
// // };
// // // Endha date vechu count — "Trip start" / "Vendor start"
// // const baseLabel = (t) => (t.baseOn === "vendor" ? "Vendor start" : "Trip start");
// // const BaseBadge = ({ t }) => (t.type === "manual" || t.kind === "manual" || t.type === "dynamic" || t.kind === "dynamic" ? null : <Badge color={t.baseOn === "vendor" ? "violet" : "blue"}>{baseLabel(t)}</Badge>);
// // const isDyn = (t) => t?.type === "dynamic";
// // const kindOf = (t) => (isOcc(t) ? "occurrence" : isDyn(t) ? "dynamic" : t.type === "manual" ? "manual" : t.mode === "repeat" ? "repeat" : "once");
// // const KIND = Object.fromEntries(KINDS.map((k) => [k.key, k]));

// // const rulePreview = (f) => {
// //   if (f.type === "dynamic") return "No date here. When you assign it, select one or more trips and enter the from and to dates for each trip. If the trip start date changes later, the dates move with it.";
// //   if (f.type === "occurrence") {
// //     const days = f.repeatEvery === "week" ? f.repeatWeekdays || [] : f.repeatMonthDays || [];
// //     if (!days.length) return f.repeatEvery === "week" ? "Pick the day(s) of the week." : "Pick the date(s) of the month.";
// //     if (!f.manualDate) return "Pick the start date.";
// //     if (f.manualEndDate && f.manualEndDate < f.manualDate) return "End date must be on or after the start date.";
// //     const t = { ...f, type: "manual" };
// //     const next = nextOccurrences(t, f.manualDate, f.manualEndDate ? 62 : 3);
// //     if (!next.length) return "None of the picked days fall between the start and end dates.";
// //     const what = f.repeatEvery === "week" ? `every ${wdText(f.repeatWeekdays)}` : `every month on the ${monthDaysText(f.repeatMonthDays)}`;
// //     const list = (ds) => ds.map((d) => fmtDayW(d, true)).join(", ");
// //     if (f.manualEndDate) {
// //       const shown = next.length > 12 ? `${list(next.slice(0, 12))} and ${next.length - 12} more` : list(next);
// //       return `Reminds ${what} until ${fmtDay(f.manualEndDate)}: ${next.length} time${next.length === 1 ? "" : "s"}, each a separate task. ${shown}.`;
// //     }
// //     return `Reminds ${what}, with no end date. Each time is a separate task. Next: ${list(next)}, and so on.`;
// //   }
// //   if (f.type === "manual") {
// //     if (!f.manualDate) return "Pick the from date. The to date is optional.";
// //     if (f.manualEndDate && f.manualEndDate < f.manualDate) return "To date must be on or after the from date.";
// //     if (f.manualEndDate && f.manualEndDate > f.manualDate && f.manualWeekdays?.length) {
// //       const ds = manualDates(f.manualDate, f.manualEndDate, f.manualWeekdays);
// //       if (!ds.length) return `No ${wdText(f.manualWeekdays)} between these dates. Pick other days or dates.`;
// //       return `Reminds every ${wdText(f.manualWeekdays)} from ${fmtDay(f.manualDate)} to ${fmtDay(f.manualEndDate)}: ${ds.length} day${ds.length === 1 ? "" : "s"}, first on ${fmtDayW(ds[0])}.`;
// //     }
// //     return f.manualEndDate && f.manualEndDate > f.manualDate
// //       ? `Reminds every day from ${fmtDay(f.manualDate)} to ${fmtDay(f.manualEndDate)}.`
// //       : `Reminds on ${fmtDay(f.manualDate)}.`;
// //   }
// //   const n = Number(f.daysBefore);
// //   const base = f.baseOn === "vendor" ? "vendor start date" : "trip start date";
// //   if (f.daysBefore === "" || !Number.isInteger(n) || n < 0) return `Type how many days before the ${base}.`;
// //   if (f.mode === "repeat") return n === 0 ? `Reminds on the ${base} only.` : `Reminds ${n} and ${n - 1} days before the ${base} of every trip.`;
// //   return n === 0 ? `Reminds on the ${base}.` : `Reminds ${n} day${n === 1 ? "" : "s"} before the ${base} of every trip.`;
// // };

// // const Segmented = ({ value, onChange, options, label }) => (
// //   <div className="flex w-full flex-col gap-1 rounded-xl border border-gray-300 bg-white p-1 sm:inline-flex sm:w-auto sm:flex-row sm:gap-0" role="radiogroup" aria-label={label}>
// //     {options.map((o) => (
// //       <button
// //         key={o.value}
// //         type="button"
// //         role="radio"
// //         aria-checked={value === o.value}
// //         onClick={() => onChange(o.value)}
// //         className={`flex-1 rounded-lg px-2 py-2 text-[13.5px] font-semibold sm:flex-initial sm:px-4 sm:py-1.5 ${value === o.value ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
// //       >
// //         {o.label}
// //       </button>
// //     ))}
// //   </div>
// // );

// // const typeBadge = (t) => {
// //   const k = KIND[kindOf(t)];
// //   return <Badge color={k.badge}>{isOcc(t) ? "Occurrence basis" : isDyn(t) ? "Dynamic" : t.type === "manual" ? "Manual" : `Automatic · ${k.label.toLowerCase()}`}</Badge>;
// // };
// // // "20 days before trip · next 18 Dec 2026 (NEP03)"
// // const whenText = (t) => (isOcc(t) ? occText(t) : isDyn(t) ? "Dates are picked when you assign it to a trip" : t.type === "manual" ? rangeText(t.manualDate, t.manualEndDate, t.manualWeekdays || []) : t.rule);

// // // ════════════════════════ New task (create / edit) ════════════════════════
// // function NewTaskTab({ api, editing, staff = [], onDone }) {
// //   const [f, setF] = useState(blankTask);
// //   const [saving, setSaving] = useState(false);
// //   useEffect(() => {
// //     setF(
// //       editing
// //         ? {
// //             title: editing.title, description: editing.description || "", type: isOcc(editing) ? "occurrence" : editing.type, mode: editing.mode || "once", baseOn: editing.baseOn || "trip", daysBefore: editing.daysBefore ?? "",
// //             manualDate: editing.manualDate || "", manualEndDate: editing.manualEndDate || "", manualWeekdays: editing.manualWeekdays || [],
// //             repeatEvery: editing.repeatEvery || "week", repeatWeekdays: editing.repeatWeekdays || [], repeatMonthDays: editing.repeatMonthDays || [],
// //             defaultStaff: editing.defaultStaff || [],
// //           }
// //         : blankTask,
// //     );
// //   }, [editing]);
// //   const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));
// //   // Occurrence ku start date default inniku
// //   const setType = (v) => {
// //     if (v !== "dynamic") lastStatic.current = v;
// //     setF((x) => ({ ...x, type: v, ...(v === "occurrence" && !x.manualDate ? { manualDate: todayIST() } : {}) }));
// //   };
// //   // Static ku thirumba vandhaa — munnaadi select panna type (Automatic / Manual / Occurrence)
// //   const lastStatic = useRef("auto");
// //   const toggleIn = (k, n) => setF((x) => ({ ...x, [k]: (x[k] || []).includes(n) ? x[k].filter((y) => y !== n) : [...(x[k] || []), n] }));

// //   const save = async (e) => {
// //     e.preventDefault();
// //     if (!f.title.trim()) return toast.error("Please enter the task title.");
// //     setSaving(true);
// //     const body =
// //       f.type === "occurrence"
// //         ? { ...f, daysBefore: undefined, manualWeekdays: [], defaultStaff: [], repeatWeekdays: f.repeatEvery === "week" ? f.repeatWeekdays : [], repeatMonthDays: f.repeatEvery === "month" ? f.repeatMonthDays : [] }
// //         : f.type === "dynamic"
// //           ? { title: f.title, description: f.description, type: "dynamic", defaultStaff: f.defaultStaff || [] } // Dynamic — date Assign la
// //           : { ...f, daysBefore: f.type === "auto" ? Number(f.daysBefore) : undefined, manualWeekdays: [], repeatEvery: "", repeatWeekdays: [], repeatMonthDays: [] }; // Manual = every day (kizhamai ku Occurrence basis)
// //     const r = editing ? await api.put(`/templates/${editing._id}`, body) : await api.post("/templates", body);
// //     setSaving(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(editing ? "Task updated." : "Task created.");
// //     setF(blankTask);
// //     onDone();
// //   };

// //   return (
// //     <Card title={editing ? `Edit task · ${editing.title}` : "New task"} className="max-w-2xl">
// //       <form onSubmit={save} className="space-y-5">
// //         <Field label="Task title">
// //           <input className={inputCls} value={f.title} onChange={set("title")} placeholder="e.g. Book hotel rooms" maxLength={150} />
// //         </Field>
// //         <Field label="Details (optional)">
// //           <textarea className={inputCls} rows={2} value={f.description} onChange={set("description")} maxLength={1000} />
// //         </Field>
// //         <div className="grid gap-5 sm:grid-cols-2">
// //           {/* Static (Automatic / Manual / Occurrence basis — date task laye) · Dynamic (date Assign la, trip ku) */}
// //           <div className="sm:col-span-2">
// //             <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Static or dynamic</span>
// //             <Segmented
// //               label="Static or dynamic"
// //               value={f.type === "dynamic" ? "dynamic" : "static"}
// //               onChange={(g) => setType(g === "dynamic" ? "dynamic" : lastStatic.current || "auto")}
// //               options={[
// //                 { value: "static", label: "Static" },
// //                 { value: "dynamic", label: "Dynamic" },
// //               ]}
// //             />
// //             <p className="mt-1 text-[12.5px] text-gray-500">
// //               {f.type === "dynamic"
// //                 ? "Only the title and employees here. You pick the dates for each trip when you assign it."
// //                 : "The dates are set here: counted from the trip, a fixed date, or every week or month."}
// //             </p>
// //           </div>
// //           {f.type !== "dynamic" && (
// //           <div className="sm:col-span-2">
// //             <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Type</span>
// //             <Segmented
// //               label="Task type"
// //               value={f.type}
// //               onChange={setType}
// //               options={[
// //                 { value: "auto", label: "Automatic" },
// //                 { value: "manual", label: "Manual" },
// //                 { value: "occurrence", label: "Occurrence basis" },
// //               ]}
// //             />
// //             <p className="mt-1 text-[12.5px] text-gray-500">
// //               {f.type === "auto"
// //                 ? "Counts back from the trip start date or the vendor start date."
// //                 : f.type === "occurrence"
// //                   ? "Repeats every week or every month, like salary on the 5th or a Friday review."
// //                   : "Fixed date or date range, not counted from the trip date."}
// //             </p>
// //           </div>
// //           )}
// //           {f.type === "occurrence" && (
// //             <div>
// //               <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Repeats</span>
// //               <Segmented
// //                 label="Repeats"
// //                 value={f.repeatEvery}
// //                 onChange={set("repeatEvery")}
// //                 options={[
// //                   { value: "week", label: "Every week" },
// //                   { value: "month", label: "Every month" },
// //                 ]}
// //               />
// //             </div>
// //           )}
// //           {f.type === "auto" && (
// //             <div>
// //               <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Remind</span>
// //               <Segmented
// //                 label="Remind"
// //                 value={f.mode}
// //                 onChange={set("mode")}
// //                 options={[
// //                   { value: "once", label: "One time" },
// //                   { value: "repeat", label: "Repeat (2 days)" },
// //                 ]}
// //               />
// //             </div>
// //           )}
// //         </div>
// //         {f.type === "occurrence" ? (
// //           <div className="space-y-4">
// //             {f.repeatEvery === "week" ? (
// //               <div>
// //                 <p className="mb-1.5 text-[13px] font-semibold text-gray-700">On these days</p>
// //                 <div className="flex flex-wrap gap-1.5">
// //                   {WEEK.map(([n, l]) => {
// //                     const on = (f.repeatWeekdays || []).includes(n);
// //                     return (
// //                       <button key={n} type="button" aria-pressed={on} onClick={() => toggleIn("repeatWeekdays", n)}
// //                         className={`w-12 rounded-lg border py-1.5 text-[13px] font-semibold transition ${on ? "border-amber-500 bg-amber-50 text-amber-900" : "border-gray-300 bg-white text-gray-700 hover:border-amber-400"}`}>
// //                         {l}
// //                       </button>
// //                     );
// //                   })}
// //                 </div>
// //                 <p className="mt-1 text-[12.5px] text-gray-500">Pick one or more days. Example: Fri for a weekly room allocation review.</p>
// //               </div>
// //             ) : (
// //               <div>
// //                 <p className="mb-1.5 text-[13px] font-semibold text-gray-700">On these dates</p>
// //                 <div className="grid max-w-sm grid-cols-7 gap-1.5" role="group" aria-label="Dates of the month">
// //                   {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => {
// //                     const on = (f.repeatMonthDays || []).includes(n);
// //                     return (
// //                       <button key={n} type="button" aria-pressed={on} onClick={() => toggleIn("repeatMonthDays", n)}
// //                         className={`h-9 rounded-lg border text-[13px] font-semibold tabular-nums transition ${on ? "border-amber-500 bg-amber-50 text-amber-900" : "border-gray-300 bg-white text-gray-700 hover:border-amber-400"}`}>
// //                         {n}
// //                       </button>
// //                     );
// //                   })}
// //                 </div>
// //                 <p className="mt-1 text-[12.5px] text-gray-500">Example: 5 for salary on the 5th of every month. If a month is shorter (29, 30, 31), the last day of that month is used.</p>
// //               </div>
// //             )}
// //             <div className="grid gap-4 sm:grid-cols-2">
// //               <Field label="Start date">
// //                 <input type="date" className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
// //               </Field>
// //               <Field label="End date (optional)" hint="Leave empty to keep repeating.">
// //                 <input type="date" min={f.manualDate || todayIST()} className={inputCls} value={f.manualEndDate} onChange={set("manualEndDate")} />
// //               </Field>
// //             </div>
// //           </div>
// //         ) : f.type === "dynamic" ? null : f.type === "auto" ? (
// //           <div className="grid gap-5 sm:grid-cols-2">
// //             <div>
// //               <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Count from</span>
// //               <Segmented
// //                 label="Count from"
// //                 value={f.baseOn}
// //                 onChange={set("baseOn")}
// //                 options={[
// //                   { value: "trip", label: "Trip start date" },
// //                   { value: "vendor", label: "Vendor start date" },
// //                 ]}
// //               />
// //               <p className="mt-1 text-[12.5px] text-gray-500">Both dates come from Tour Costing.</p>
// //             </div>
// //             <Field label={f.baseOn === "vendor" ? "Days before vendor start" : "Days before trip start"}>
// //               <input type="number" inputMode="numeric" min="0" max="365" className={`${inputCls} !w-40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`} value={f.daysBefore} onChange={set("daysBefore")} onWheel={(e) => e.currentTarget.blur()} placeholder="30" />
// //             </Field>
// //           </div>
// //         ) : (
// //           <div className="grid gap-4 sm:grid-cols-2">
// //             <Field label="From date">
// //               <input type="date" min={todayIST()} className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
// //             </Field>
// //             <Field label="To date (optional)" hint="Leave empty for one day only. Up to 62 days. For every week or every month, use Occurrence basis.">
// //               <input type="date" min={f.manualDate || todayIST()} className={inputCls} value={f.manualEndDate} onChange={set("manualEndDate")} />
// //             </Field>
// //           </div>
// //         )}
// //         {f.type !== "occurrence" && (
// //           <Block
// //             label="Assign to (optional)"
// //             hint={
// //               f.type === "auto"
// //                 ? "When you assign a trip, this task goes to these employees. You can change it for one assign in the Assign tab."
// //                 : f.type === "dynamic"
// //                   ? "When you assign it to a trip, these employees are filled in. You can change them in the Assign tab."
// //                 : "When you assign it (with or without a trip), this task goes to these employees. You can change it for one assign in the Assign tab."
// //             }
// //           >
// //             <StaffMultiSelect staff={staff} value={f.defaultStaff || []} onChange={(v) => setF((x) => ({ ...x, defaultStaff: v }))} placeholder="Select employees" />
// //           </Block>
// //         )}
// //         <p className="rounded-xl bg-blue-50 px-3 py-2 text-[13.5px] font-medium text-blue-800">{rulePreview(f)}</p>
// //         {editing && (
// //           <p className="text-[12.5px] text-gray-500">
// //             {f.type === "occurrence"
// //               ? "Start and end date changes apply to employees you give it to from now on; employees who already have it keep their dates. Day changes apply to everyone from today: upcoming tasks on days you removed are taken off, completed ones stay."
// //               : f.type === "dynamic"
// //                 ? "Employee changes apply to trips you assign from now on. Tasks already given to staff stay as they are."
// //               : "Date and employee changes apply to trips you assign from now on. Tasks already given to staff keep their dates and employees."}
// //           </p>
// //         )}
// //         <div className="flex gap-2">
// //           <Btn type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save task" : "Create task"}</Btn>
// //           {editing && (
// //             <Btn kind="light" onClick={() => onDone()}>Cancel</Btn>
// //           )}
// //         </div>
// //       </form>
// //     </Card>
// //   );
// // }

// // // Field maadhiri, aanaa <div> — ulla dropdown / checkbox list irundhaa <label> click ah kozhappum
// // const Block = ({ label, hint, children }) => (
// //   <div>
// //     <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
// //     {children}
// //     {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
// //   </div>
// // );

// // // "Assigned to: Ravi, Priya" — automatic / manual = default employees; occurrence = ippo yaarukku pogudhu
// // const nameOf = (x) => `${x.fullName}${x.inactive ? " (inactive)" : ""}`;
// // const AssignedCol = ({ t }) => {
// //   const occ = isOcc(t);
// //   const list = occ ? t.givenTo || [] : t.defaultStaffList || [];
// //   return (
// //     <div className="w-full min-[1180px]:w-60 min-[1180px]:shrink-0">
// //       <p className="text-[12px] font-semibold text-gray-500">{occ ? "Given to" : "Assigned to"}</p>
// //       {list.length && occ ? (
// //         // Occurrence — ovvoruthar ku avanga from – to (task la ippo ulla date la irundhu vera na kaattum)
// //         <ul className="space-y-0.5">
// //           {list.map((x) => {
// //             const own = (x.from || "") !== (t.manualDate || "") || (x.to || "") !== (t.manualEndDate || "");
// //             return (
// //               <li key={x._id} className="text-[13.5px] leading-snug">
// //                 <span className="font-semibold text-gray-900">{nameOf(x)}</span>
// //                 {own && x.from && <span className="block text-[12px] text-gray-500">{fmtDay(x.from)}{x.to ? ` to ${fmtDay(x.to)}` : " onwards"}</span>}
// //               </li>
// //             );
// //           })}
// //         </ul>
// //       ) : list.length ? (
// //         <p className="text-[13.5px] font-semibold text-gray-900">{list.map(nameOf).join(", ")}</p>
// //       ) : (
// //         <p className="text-[13px] text-amber-700" title={occ ? "Give it in the Assign tab." : "Set it in Edit, or pick employees in the Assign tab."}>
// //           {occ ? "Not given yet" : "Not set"}
// //         </p>
// //       )}
// //     </div>
// //   );
// // };

// // // ════════════════════════ All created tasks ════════════════════════
// // function CreatedTasksTab({ api, templates, reload, onEdit }) {
// //   const [offing, setOffing] = useState(null); // Turn off — confirm kettu dhaan
// //   const [switching, setSwitching] = useState(false);
// //   const doToggle = async (t) => {
// //     setSwitching(true);
// //     const r = await api.put(`/templates/${t._id}`, { active: !t.active });
// //     setSwitching(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(t.active ? "Task turned off. It won't be added to new trips." : "Task turned on.");
// //     setOffing(null);
// //     reload();
// //   };
// //   const toggle = (t) => (t.active ? setOffing(t) : doToggle(t));
// //   // Delete — mudhalla evlo staff tasks irukku nu kaatti confirm
// //   const [del, setDel] = useState(null); // { t, pending, completed, trips }
// //   const [deleting, setDeleting] = useState(false);
// //   const askDelete = async (t) => {
// //     const r = await api.get(`/templates/${t._id}/usage`);
// //     if (!r.success) return toast.error(r.message);
// //     setDel({ t, ...r.data });
// //   };
// //   const doDelete = async () => {
// //     setDeleting(true);
// //     const r = await api.del(`/templates/${del.t._id}`);
// //     setDeleting(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(r.message);
// //     setDel(null);
// //     reload();
// //   };
// //   if (!templates) return <Loading />;
// //   if (!templates.length) return <Empty>No tasks yet. Create one in the New task tab.</Empty>;

// //   return (
// //     <div className="space-y-6">
// //       {KINDS.map((k) => {
// //         const rows = templates.filter((t) => kindOf(t) === k.key);
// //         const Icon = k.icon;
// //         return (
// //           <section key={k.key} className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
// //             <span className={`absolute inset-y-0 left-0 w-1.5 ${k.bar}`} aria-hidden="true" />
// //             <h3 className={`flex items-start justify-between gap-3 px-5 py-3 sm:items-center sm:px-6 ${k.soft}`}>
// //               <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[16px] font-bold">
// //                 <Icon size={18} /> {k.label}
// //                 <span className="basis-full text-[12.5px] font-medium opacity-80 sm:basis-auto sm:text-[13px]"><span className="hidden sm:inline">· </span>{k.hint}</span>
// //               </span>
// //               <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[12.5px] font-bold">{rows.length}</span>
// //             </h3>
// //             {!rows.length ? (
// //               <p className="px-5 py-5 text-[13.5px] text-gray-500 sm:px-6">No {k.label.toLowerCase()} tasks.</p>
// //             ) : (
// //               <ul className="divide-y divide-gray-100">
// //                 {rows.map((t) => (
// //                   <li key={t._id} className={`flex flex-wrap items-center gap-2 py-4 pl-5 pr-4 sm:gap-3 sm:pl-6 sm:pr-5 ${t.active ? "" : "opacity-60"}`}>
// //                     {/* Tablet (1180px keezha) — task info mela full width; Assigned to + buttons keezha (idikkaama) */}
// //                     <div className="min-w-0 flex-1 basis-full min-[1180px]:basis-0">
// //                       <div className="flex flex-wrap items-center gap-2">
// //                         <span className="text-[15px] font-semibold text-gray-900">{t.title}</span>
// //                         {typeBadge(t)}
// //                         <BaseBadge t={t} />
// //                         {!t.active && <Badge>Off</Badge>}
// //                       </div>
// //                       <p className="text-[13.5px] text-gray-600">{whenText(t)}</p>
// //                       {t.description && <p className="mt-0.5 text-[13px] text-gray-500">{t.description}</p>}
// //                     </div>
// //                     <AssignedCol t={t} />
// //                     <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => onEdit(t)}><Pencil size={14} /> Edit</Btn>
// //                     <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => toggle(t)}>{t.active ? "Turn off" : "Turn on"}</Btn>
// //                     <Btn kind="light" className="px-3 py-1.5 text-[13px] text-red-600 hover:bg-red-50" onClick={() => askDelete(t)} title="Delete this task"><Trash2 size={14} /> Delete</Btn>
// //                   </li>
// //                 ))}
// //               </ul>
// //             )}
// //           </section>
// //         );
// //       })}

// //       {offing && (
// //         <Modal
// //           title="Turn off this task?"
// //           onClose={() => !switching && setOffing(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setOffing(null)} disabled={switching}>Cancel</Btn>
// //               <Btn kind="danger" onClick={() => doToggle(offing)} disabled={switching}>{switching ? "Turning off…" : "Yes, turn off"}</Btn>
// //             </>
// //           }
// //         >
// //           <div className="rounded-xl bg-gray-50 px-4 py-3">
// //             <p className="text-[15px] font-bold text-gray-900">{offing.title}</p>
// //             <p className="text-[13px] text-gray-600">{whenText(offing)}</p>
// //           </div>
// //           <ul className="mt-3 space-y-1.5 text-[14px] text-gray-700">
// //             <li>• It won&apos;t be added to new trips, and you can&apos;t assign it until you turn it on again.</li>
// //             {isOcc(offing) && <li>• No new dates will be given to staff while it is off.</li>}
// //             <li>• Tasks already given to staff stay as they are.</li>
// //           </ul>
// //           <p className="mt-3 text-[13px] text-gray-500">You can turn it on again anytime.</p>
// //         </Modal>
// //       )}

// //       {del && (
// //         <Modal
// //           title="Delete this task?"
// //           onClose={() => !deleting && setDel(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setDel(null)} disabled={deleting}>Cancel</Btn>
// //               <Btn kind="danger" onClick={doDelete} disabled={deleting}><Trash2 size={15} /> {deleting ? "Deleting…" : "Yes, delete"}</Btn>
// //             </>
// //           }
// //         >
// //           <div className="rounded-xl bg-gray-50 px-4 py-3">
// //             <p className="text-[15px] font-bold text-gray-900">{del.t.title}</p>
// //             <p className="text-[13px] text-gray-600">{whenText(del.t)}</p>
// //           </div>
// //           <ul className="mt-3 space-y-1.5 text-[14px] text-gray-700">
// //             <li>• It won't be added to any trip from now on{del.trips ? ` (it's assigned to ${del.trips} trip${del.trips === 1 ? "" : "s"} now)` : ""}.</li>
// //             {del.pending > 0 && <li>• <b className="text-red-700">{del.pending} task{del.pending === 1 ? "" : "s"} not yet completed by staff</b> will be removed from their My Tasks page.</li>}
// //             {del.completed > 0 && <li>• {del.completed} task{del.completed === 1 ? "" : "s"} already completed by staff will stay in Employee Performance.</li>}
// //           </ul>
// //           <p className="mt-3 text-[13px] text-gray-500">This can't be undone. To stop it only for a while, use Turn off instead.</p>
// //         </Modal>
// //       )}
// //     </div>
// //   );
// // }

// // // ════════════════════════ Assign tab ════════════════════════
// // // Trip — box laye type panni search (combobox). Default "No trip (manual tasks only)".
// // function TripSearchSelect({ value, onChange, options, emptyLabel }) {
// //   const [open, setOpen] = useState(false);
// //   const [find, setFind] = useState("");
// //   const [hi, setHi] = useState(0); // keyboard highlight
// //   const box = useRef(null);
// //   const inp = useRef(null);
// //   useEffect(() => {
// //     if (!open) return undefined;
// //     const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
// //     document.addEventListener("mousedown", close);
// //     return () => document.removeEventListener("mousedown", close);
// //   }, [open]);
// //   const f = find.trim().toLowerCase();
// //   const all = [{ value: "", label: emptyLabel, search: emptyLabel.toLowerCase() }, ...options];
// //   const shown = f ? options.filter((o) => o.search.includes(f)) : all;
// //   const cur = options.find((o) => o.value === value);
// //   const pick = (v) => { onChange(v); setOpen(false); setFind(""); inp.current?.blur(); };
// //   const onKey = (e) => {
// //     if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, shown.length - 1)); }
// //     else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
// //     else if (e.key === "Enter") { e.preventDefault(); if (open && shown[hi]) pick(shown[hi].value); }
// //     else if (e.key === "Escape") { setOpen(false); setFind(""); inp.current?.blur(); }
// //   };
// //   return (
// //     <div ref={box} className="relative">
// //       <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
// //       <input
// //         ref={inp}
// //         role="combobox"
// //         aria-expanded={open}
// //         aria-autocomplete="list"
// //         className={`${inputCls} pl-10 pr-16 ${!open && !cur ? "placeholder:text-gray-800" : ""}`}
// //         value={open ? find : cur ? cur.label : ""}
// //         placeholder={open ? "Type trip code, tour name or month" : emptyLabel}
// //         onFocus={() => { setOpen(true); setFind(""); setHi(0); }}
// //         onChange={(e) => { setFind(e.target.value); setOpen(true); setHi(0); }}
// //         onKeyDown={onKey}
// //       />
// //       {value && !open && (
// //         <button type="button" onClick={() => onChange("")} title="Back to no trip (manual tasks only)" aria-label="Clear trip"
// //           className="absolute right-9 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
// //           <X size={15} />
// //         </button>
// //       )}
// //       <ChevronDown size={16} className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 transition ${open ? "rotate-180" : ""}`} />
// //       {open && (
// //         <ul className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg" role="listbox">
// //           {shown.map((o, i) => (
// //             <li key={o.value || "none"}>
// //               <button type="button" role="option" aria-selected={o.value === value} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o.value)} onMouseEnter={() => setHi(i)}
// //                 className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] ${i === hi ? "bg-gray-50" : ""} ${o.value === value ? "font-semibold text-green-800" : o.value ? "text-gray-800" : "text-gray-600"}`}>
// //                 {o.value === value ? <Check size={15} className="shrink-0" /> : <span className="w-[15px] shrink-0" />}
// //                 <span className="min-w-0 flex-1 truncate" title={o.label}>{o.label}</span>
// //               </button>
// //             </li>
// //           ))}
// //           {f && !shown.length && <li className="px-3 py-3 text-[13px] text-gray-500">No trip matches “{find.trim()}”.</li>}
// //         </ul>
// //       )}
// //     </div>
// //   );
// // }

// // function AssignTab({ api, templates, staff, visit = 0 }) {
// //   const [tripIds, setTripIds] = useState([]); // pala trips select pannalaam — [] = trip illaama (manual / occurrence)
// //   const tripId = tripIds.join(","); // "" = trip illa (flag + key)
// //   const [allTrips, setAllTrips] = useState([]);
// //   useEffect(() => {
// //     api.get("/costings").then((r) => r.success && setAllTrips(r.data));
// //   }, [api]);
// //   // Pazhaya tours (Tour Costing ku munnaadi Add Tour la create pannadhu) — Available / Booking Closed mattum
// //   const [oldTours, setOldTours] = useState([]);
// //   const [oldKey, setOldKey] = useState(0);
// //   useEffect(() => {
// //     api.get("/old-tours").then((r) => r.success && setOldTours(r.data));
// //   }, [api, oldKey, visit]);
// //   // Pazhaya tours — Tour Costing trips ku apram (date paakkaadhu; Available / Booking Closed mattum)
// //   // (tripPickOptions keezha — tripOptions apram)
// //   // Dropdown: cancel aagaadha, inniku / apram start aagura trips (date order)
// //   const tripOptions = useMemo(() => {
// //     const from = addDaysStr(todayIST(), -1);
// //     return allTrips.filter((t) => t.status !== "Cancelled" && t.tripStartDate >= from).sort((a, b) => a.tripStartDate.localeCompare(b.tripStartDate));
// //   }, [allTrips]);
// //   const tripPickOptions = useMemo(
// //     () => [
// //       // "New trip" = Tour Costing la create pannadhu · "Old trip" = Tour Costing ku munnaadi Add Tour la create pannadhu
// //       ...tripOptions.map((t) => ({ value: t._id, group: "New trips (Tour Costing)", text: `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`, sub: `Starts ${fmtDay(t.tripStartDate)}` })),
// //       ...oldTours.map((o) => ({ value: `old:${o._id}`, group: "Old trips (Add Tour)", text: o.title, sub: `Starts ${fmtDay(o.tripStartDate)} · ${o.soldOut ? "Sold out" : o.bookingClosed ? "Booking closed" : "Available"}` })),
// //     ],
// //     [tripOptions, oldTours],
// //   );
// //   // tripIds la "old:<tourId>" = pazhaya tour
// //   const isOldId = (id) => String(id).startsWith("old:");
// //   const realTripIds = tripIds.filter((id) => !isOldId(id));
// //   const oldPicked = tripIds.filter(isOldId).map((id) => oldTours.find((o) => `old:${o._id}` === id)).filter(Boolean);
// //   const trips = useMemo(
// //     () => [
// //       ...realTripIds.map((id) => allTrips.find((t) => t._id === id)).filter(Boolean),
// //       ...oldPicked.map((o) => ({ _id: o.linkId || `old:${o._id}`, tripCode: o.tripCode || "Old tour", variantName: o.title, tripStartDate: o.tripStartDate, vendorStartDate: "", old: true })),
// //     ],
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //     [tripIds.join(","), allTrips, oldTours],
// //   );
// //   const trip = trips.length === 1 ? trips[0] : null;
// //   const [picked, setPicked] = useState([]);
// //   const [people, setPeople] = useState([]);
// //   const [saving, setSaving] = useState(false);
// //   const active = useMemo(() => (templates || []).filter((t) => t.active), [templates]);
// //   // Default — ellaa task um tick (Dynamic thavira — adhukku date kudukkanum). Venaam-na untick pannikalaam.
// //   const allIds = active.filter((t) => !isDyn(t)).map((t) => t._id).join(",");
// //   useEffect(() => {
// //     setPicked(allIds ? allIds.split(",") : []);
// //   }, [allIds]);
// //   const togglePick = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
// //   // Yaarukku: ovvoru task row la right side la task la set panna employee name mattum (inga maatha mudiyaadhu — All created tasks / All staff tasks la Edit).
// //   //   Employee set pannaadha task ku — keezha "3." la select panna employees.
// //   // Trip illana — manual + occurrence mattum (automatic ku trip date venum). Trip irundhaa — occurrence illa.
// //   const activeIds = useMemo(() => new Set(staff.map((x) => String(x._id))), [staff]);
// //   const defsOf = (t) => (isOcc(t) ? [] : (t.defaultStaff || []).map(String).filter((id) => activeIds.has(id)));
// //   // Skip — indha assign ku mattum andha employee venaam (task la set pannadhu maaraadhu)
// //   const [skipMap, setSkipMap] = useState({}); // { taskId: [staffIds] }
// //   const skippedOf = (t) => skipMap[t._id] || [];
// //   // Dynamic — row la employees maathalaam (default task la set pannadhu)
// //   const [dynWho, setDynWho] = useState({}); // { taskId: [staffIds] }
// //   const ownWho = (t) => (isDyn(t) ? (dynWho[t._id] ?? defsOf(t)).filter((id) => activeIds.has(id)) : defsOf(t).filter((id) => !skippedOf(t).includes(id))); // indha assign ku pogum
// //   // Dynamic — ovvoru trip ku from / to. { taskId: { tripKey: { from, to } } }
// //   const [dynDates, setDynDates] = useState({});
// //   const dd = (t, tr) => dynDates[t._id]?.[String(tr._id)] || { from: "", to: "" };
// //   const setDd = (t, tr, k, val) =>
// //     setDynDates((m) => {
// //       const cur = { ...dd(t, tr), [k]: val };
// //       if (k === "from" && cur.to && val && cur.to < val) cur.to = ""; // to < from na clear
// //       return { ...m, [t._id]: { ...(m[t._id] || {}), [String(tr._id)]: cur } };
// //     });
// //   const toggleSkip = (t, id) => setSkipMap((m) => {
// //     const cur = m[t._id] || [];
// //     return { ...m, [t._id]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
// //   });
// //   const usable = (t) => (isOcc(t) ? !tripId : tripId ? true : t.type === "manual");
// //   const effPicked = active.filter((t) => usable(t) && picked.includes(t._id)).map((t) => t._id);
// //   const pickedT = active.filter((t) => effPicked.includes(t._id));
// //   const needPick = pickedT.filter((t) => !ownWho(t).length); // employee illaadha ticked tasks — keezha "3." la select
// //   const whoFor = (t) => (ownWho(t).length ? ownWho(t) : people);
// //   const allWho = [...new Set(pickedT.flatMap((t) => whoFor(t)))];
// //   const nameList = (ids) => staff.filter((x) => ids.includes(String(x._id))).map((x) => x.fullName).join(", ");

// //   // ── Preview: indha variant oda trips + already assigned ──
// //   const [existing, setExisting] = useState(null);
// //   const lastTripRef = useRef(undefined);
// //   const [previewKey, setPreviewKey] = useState(0);
// //   useEffect(() => {
// //     let live = true;
// //     // Trip maarinaa mattum loading; assign / tab thirumba vandhaa — pazhaya list kaatti amaidhiyaa update
// //     if (lastTripRef.current !== tripId) setExisting(null);
// //     lastTripRef.current = tripId;
// //     // Trip select pannaa — ellaa active assignments eduthu, select panna trips mattum (pala trips)
// //     const keyIds = trips.map((t) => String(t._id)).filter((id) => !isOldId(id)); // pazhaya tour — link irundhaa adhu
// //     api.get("/assignments", tripIds.length ? {} : { tripId: "none" }).then((a) => {
// //       if (!live) return;
// //       const list = a.success ? a.data : [];
// //       setExisting(tripIds.length ? list.filter((x) => keyIds.includes(String(x.trip))) : list);
// //     });
// //     return () => {
// //       live = false;
// //     };
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, [api, tripId, previewKey, visit, oldTours]);

// //   const preview = useMemo(() => {
// //     if (!existing) return [];
// //     const today = todayIST();
// //     const liveTrips = trips;
// //     const has = new Set(existing.map((a) => `${a.template?._id}:${a.staff?._id}:${a.trip || "none"}`));
// //     // Manual task: ennenna date la already kuduthirukku — adhe date na "Already", vera date na pudhu task
// //     const startsOf = new Map(existing.map((a) => [`${a.template?._id}:${a.staff?._id}:${a.trip || "none"}`, a.starts || []]));
// //     const pickedT = active.filter((t) => effPicked.includes(t._id));
// //     const rows = [];
// //     pickedT.forEach((tp) => {
// //       const dates = isOcc(tp)
// //         ? // End date irundhaa ellaa thadavaiyum; illana adutha 3 (apram um thodarum)
// //           nextOccurrences(tp, tp.manualDate > today ? tp.manualDate : today, tp.manualEndDate ? 62 : 3).map((d) => ({ date: d, trip: null, end: "" }))
// //         : isDyn(tp)
// //           ? // Dynamic — ovvoru trip ku Assign la kudutha date
// //             liveTrips.map((tr) => {
// //               const x = dd(tp, tr);
// //               return x.from ? { date: x.from, trip: tr, end: x.to && x.to > x.from ? x.to : "" } : { date: "", trip: tr, noDate: true };
// //             })
// //         : tp.type === "manual"
// //           ? // Trip select pannirundhaa — manual task um ovvoru trip ku thani (already check trip wise)
// //             (liveTrips.length ? liveTrips : [null]).flatMap((tr) =>
// //               tp.manualWeekdays?.length
// //                 ? manualDates(tp.manualDate, tp.manualEndDate, tp.manualWeekdays).map((d) => ({ date: d, trip: tr, end: "" }))
// //                 : [{ date: tp.manualDate, trip: tr, end: tp.manualEndDate }],
// //             )
// //           : liveTrips.flatMap((tr) => {
// //               const n = Number(tp.daysBefore) || 0;
// //               const start = tp.baseOn === "vendor" ? tr.vendorStartDate : tr.tripStartDate;
// //               if (!start) return [{ date: "", trip: tr, noVendor: true }]; // vendor date illa
// //               const ds = tp.mode === "repeat" && n > 0 ? [addDaysStr(start, -n), addDaysStr(start, -(n - 1))] : [addDaysStr(start, -n)];
// //               return ds.map((d) => ({ date: d, trip: tr }));
// //             });
// //       dates.forEach(({ date, trip, end, noVendor, noDate }) => {
// //         if (noVendor || noDate) {
// //           rows.push({ key: `${tp._id}:${trip._id}:nv`, date: "9999", end: "", task: tp, trip, already: [], past: false, noVendor, noDate, who: whoFor(tp) });
// //           return;
// //         }
// //         if (!date) return;
// //         const keyOf = (sid) => `${tp._id}:${sid}:${trip?._id || "none"}`;
// //         const manualOne = (tp.type === "manual" && !isOcc(tp)) || isDyn(tp); // date paarthu "Already" / pudhu task
// //         const first = isDyn(tp) ? date : manualOne ? (tp.manualWeekdays?.length ? manualDates(tp.manualDate, tp.manualEndDate, tp.manualWeekdays)[0] : tp.manualDate) : "";
// //         const already = whoFor(tp).filter((sid) => has.has(keyOf(sid)) && (!manualOne || (startsOf.get(keyOf(sid)) || []).includes(first)));
// //         // Munnaadi vera date la kuduthadhu — indha pudhu date ku thani task varum
// //         const again = manualOne ? whoFor(tp).filter((sid) => has.has(keyOf(sid)) && !already.includes(sid)) : [];
// //         rows.push({ key: `${tp._id}:${trip?._id || "m"}:${date}`, date, end, task: tp, trip, already, again, who: whoFor(tp), past: (end || date) < today });
// //       });
// //     });
// //     return rows.sort((a, b) => a.date.localeCompare(b.date) || a.task.title.localeCompare(b.task.title));
// //   }, [trips, existing, active, picked, people, tripId, activeIds, skipMap, dynWho, dynDates]);
// //   const peopleNames = staff.filter((s) => allWho.includes(String(s._id)));

// //   // Assign — mudhalla preview summary kaatti confirm vaangitu dhaan save
// //   const [askAssign, setAskAssign] = useState(false);
// //   const assign = () => {
// //     if (!effPicked.length) return toast.error(tripId ? "Please tick at least one task." : "Without a trip, only manual and occurrence basis tasks can be given. Tick one of them or select a trip.");
// //     if (needPick.length && !people.length) return toast.error(`Please select the employee for: ${needPick.map((t) => t.title).join(", ")}.`);
// //     // Dynamic — ovvoru trip ku from date venum
// //     for (const t of pickedT.filter(isDyn)) {
// //       for (const tr of trips) {
// //         const x = dd(t, tr);
// //         if (!x.from) return toast.error(`Please select the from date for ${t.title} (${tr.old ? tr.variantName : tr.tripCode}).`);
// //         if (x.to && x.to < x.from) return toast.error(`To date must be on or after the from date for ${t.title} (${tr.tripCode}).`);
// //         if (x.to && addDaysStr(x.from, 61) < x.to) return toast.error(`From and to dates can be at most 62 days apart for ${t.title} (${tr.tripCode}).`);
// //       }
// //     }
// //     return setAskAssign(true);
// //   };
// //   const doAssign = async () => {
// //     setSaving(true);
// //     const r = await api.post("/assignments", {
// //       ...(realTripIds.length ? { tripIds: realTripIds } : {}),
// //       ...(oldPicked.length ? { oldTourIds: oldPicked.map((o) => o._id) } : {}),
// //       templateIds: effPicked,
// //       staffIds: [],
// //       perTask: Object.fromEntries(pickedT.map((t) => [t._id, whoFor(t)])), // ovvoru task um yaarukku
// //       // Dynamic — ovvoru trip ku date (pazhaya tour link illana "old:<tourId>")
// //       dynDates: Object.fromEntries(pickedT.filter(isDyn).map((t) => [t._id, Object.fromEntries(trips.map((tr) => [String(tr._id), dd(t, tr)]))])),
// //     });
// //     setSaving(false);
// //     if (!r.success) return toast.error(r.message);
// //     setAskAssign(false);
// //     toast.success(r.message);
// //     setPicked(active.filter((t) => !isDyn(t)).map((t) => t._id));
// //     setPeople([]);
// //     setSkipMap({});
// //     setDynWho({});
// //     setDynDates({});
// //     setPreviewKey((k) => k + 1);
// //     setOldKey((k) => k + 1);
// //   };

// //   return (
// //     <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
// //       <Card className="self-start" title="Assign tasks" subtitle="Pick one or more trips (or no trip). All tasks except dynamic ones are ticked. Untick the ones you don't want.">
// //         <div className="space-y-5">
// //           <Block
// //             label="1. Trips (Tour Costing and old tours)"
// //             hint={tripIds.length > 1 ? `${tripIds.length} trips selected. Each trip gets its own tasks.` : tripId ? "Tasks are given for this trip only." : "No trip selected: only manual and occurrence basis tasks can be given."}
// //           >
// // <div className="space-y-2">
// //               <SearchPick
// //                 placeholder="Type trip code, tour name, month, new or old"
// //                 options={tripPickOptions}
// //                 value={tripIds}
// //                 onChange={setTripIds}
// //               />
// //               <div className="flex flex-wrap items-center gap-1.5">
// //                 <PickChips allText="No trip (manual and occurrence basis tasks)" options={tripPickOptions} value={tripIds} onChange={setTripIds} />
// //               </div>
// //             </div>
// //           </Block>

// //           <div>
// //             <div className="mb-1 flex items-center justify-between">
// //               <span className="text-[13px] font-semibold text-gray-700">2. Tasks</span>
// //               {active.length > 0 && (
// //                 <button type="button" className="text-[12.5px] font-semibold text-green-700" onClick={() => setPicked(picked.length === active.length ? [] : active.map((t) => t._id))}>
// //                   {picked.length === active.length ? "Clear all" : "Select all"}
// //                 </button>
// //               )}
// //             </div>
// //             {!active.length ? (
// //               <Empty>No tasks yet. Create tasks in the New task tab.</Empty>
// //             ) : (
// //               <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-xl border border-gray-200 p-2">
// //                 {KINDS.map((k) => {
// //                   const rows = active.filter((t) => kindOf(t) === k.key);
// //                   if (!rows.length) return null;
// //                   const off = k.key === "occurrence" ? !!tripId : k.key !== "manual" && !tripId; // trip illana automatic tasks illa; trip irundhaa occurrence illa
// //                   const allOn = rows.every((t) => picked.includes(t._id));
// //                   const Icon = k.icon;
// //                   return (
// //                     <div key={k.key} className={`overflow-hidden rounded-xl ring-1 ${k.ring} ${off ? "opacity-50" : ""}`}>
// //                       <div className={`flex items-center justify-between px-3 py-2 ${k.soft}`}>
// //                         <span className="flex items-center gap-2 text-[13.5px] font-bold">
// //                           <Icon size={15} /> {k.label}
// //                           {off && <span className="text-[12px] font-medium">· {k.key === "occurrence" ? "choose No trip to give these" : "select a trip to give these"}</span>}
// //                         </span>
// //                         {!off && <button
// //                           type="button"
// //                           className="text-[12.5px] font-semibold underline-offset-2 hover:underline"
// //                           onClick={() =>
// //                             setPicked((p) => (allOn ? p.filter((id) => !rows.some((t) => t._id === id)) : [...new Set([...p, ...rows.map((t) => t._id)])]))
// //                           }
// //                         >
// //                           {allOn ? "Clear" : "Select all"}
// //                         </button>}
// //                       </div>
// //                       <ul className="space-y-0.5 bg-white p-1">
// //                         {rows.map((t) => {
// //                           const on = !off && picked.includes(t._id);
// //                           const own = ownWho(t);
// //                           const defs = defsOf(t);
// //                           return (
// //                             <li key={t._id} className={`flex flex-wrap items-start gap-x-2 rounded-lg pr-2 ${on ? "bg-green-50" : "hover:bg-gray-50"}`}>
// //                               <button type="button" disabled={off} onClick={() => togglePick(t._id)} aria-pressed={on} className="flex min-w-0 flex-1 items-start gap-3 px-3 py-2 text-left disabled:cursor-not-allowed">
// //                                 <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${on ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>{on && <Check size={14} />}</span>
// //                                 <span className="min-w-0 flex-1">
// //                                   <span className="block text-[14px] font-semibold text-gray-800">{t.title}</span>
// //                                   <span className="block text-[12.5px] text-gray-500">{whenText(t)}</span>
// //                                 </span>
// //                               </button>
// //                               {/* Yaarukku — task la set panna employee name mattum (maathanum-na Edit la) */}
// //                               {!off && (
// //                                 <div className="w-full pb-2 pl-11 text-left sm:w-52 sm:max-w-[15rem] sm:shrink-0 sm:pb-2 sm:pl-0 sm:pt-2 sm:text-right">
// //                                   <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-500">Assigned to</span>
// //                                   {isDyn(t) ? (
// //                                     // Dynamic — keezha select panna employees
// //                                     <span className={`block text-[12.5px] leading-snug ${own.length ? "font-semibold uppercase text-gray-800" : on ? "font-semibold text-amber-700" : "text-gray-400"}`}>
// //                                       {own.length ? nameList(own) : on && people.length ? `${nameList(people)} (below)` : "Not set"}
// //                                     </span>
// //                                   ) : defs.length ? (
// //                                     on ? (
// //                                       // Tick pannirundhaa — ovvoru name kum Skip (indha assign ku mattum). Kadaisi aal ah skip panna mudiyaadhu — task ah untick pannu.
// //                                       <span className="flex flex-col items-start gap-1 sm:items-end">
// //                                         {defs.map((id) => {
// //                                           const skipped = skippedOf(t).includes(id);
// //                                           const last = !skipped && own.length === 1;
// //                                           return (
// //                                             <span key={id} className="flex items-center justify-start gap-1.5 sm:justify-end">
// //                                               <span className={`text-[12.5px] font-semibold uppercase leading-snug ${skipped ? "text-gray-400 line-through" : "text-gray-800"}`}>{nameList([id])}</span>
// //                                               <button
// //                                                 type="button"
// //                                                 disabled={last}
// //                                                 onClick={() => toggleSkip(t, id)}
// //                                                 title={last ? "To give this task to no one, untick the task." : skipped ? "Give to this employee" : "Don't give to this employee this time"}
// //                                                 className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ring-1 disabled:cursor-not-allowed disabled:opacity-40 ${skipped ? "bg-white text-green-700 ring-green-300 hover:bg-green-50" : "bg-white text-gray-600 ring-gray-300 hover:bg-gray-50"}`}
// //                                               >
// //                                                 {skipped ? "Undo" : "Skip"}
// //                                               </button>
// //                                             </span>
// //                                           );
// //                                         })}
// //                                       </span>
// //                                     ) : (
// //                                       <span className="block text-[12.5px] font-semibold uppercase leading-snug text-gray-800">{nameList(defs)}</span>
// //                                     )
// //                                   ) : (
// //                                     <span className={`block text-[12.5px] ${on ? "font-semibold text-amber-700" : "text-gray-400"}`}>{on && people.length ? `${nameList(people)} (below)` : "Not set"}</span>
// //                                   )}
// //                                 </div>
// //                               )}
// //                               {/* Dynamic — tick pannaa: employees + ovvoru trip ku from / to */}
// //                               {isDyn(t) && on && (
// //                                 <div className="min-w-0 basis-full space-y-3 pb-3 pl-3 pr-1 sm:pl-11">
// //                                   <div>
// //                                     <span className="mb-1 block text-[12px] font-semibold text-gray-600">Employees</span>
// //                                     <StaffMultiSelect staff={staff} value={own} onChange={(v) => setDynWho((m) => ({ ...m, [t._id]: v }))} placeholder="Select employees" />
// //                                   </div>
// //                                   <div>
// //                                     <span className="mb-1 block text-[12px] font-semibold text-gray-600">Dates for each trip</span>
// //                                     <div className="space-y-1.5">
// //                                       {trips.map((tr) => {
// //                                         const x = dd(t, tr);
// //                                         return (
// //                                           <div key={tr._id} className="rounded-lg bg-white p-2.5 ring-1 ring-gray-200">
// //                                             <p className="text-[12.5px] leading-snug">
// //                                               <span className="font-bold text-gray-800">{tr.old ? tr.variantName : tr.tripCode}</span>
// //                                               <span className="text-gray-500"> · Trip starts {tr.tripStartDate ? fmtDay(tr.tripStartDate) : "not set"}</span>
// //                                             </p>
// //                                             <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
// //                                               <label className="block">
// //                                                 <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">From</span>
// //                                                 <input type="date" className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={x.from} onChange={(e) => setDd(t, tr, "from", e.target.value)} />
// //                                               </label>
// //                                               <label className="block">
// //                                                 <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">To (optional)</span>
// //                                                 <input type="date" min={x.from || undefined} className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={x.to} onChange={(e) => setDd(t, tr, "to", e.target.value)} />
// //                                               </label>
// //                                             </div>
// //                                           </div>
// //                                         );
// //                                       })}
// //                                     </div>
// //                                     <p className="mt-1 text-[12px] text-gray-500">From and to: up to 62 days, reminds every day. If a trip start date changes later, its dates move with it.</p>
// //                                   </div>
// //                                 </div>
// //                               )}
// //                             </li>
// //                           );
// //                         })}
// //                       </ul>
// //                     </div>
// //                   );
// //                 })}
// //               </div>
// //             )}
// //           </div>

// //           {needPick.length > 0 ? (
// //             <Block label="3. Employees for tasks with no employee" hint={`For: ${needPick.map((t) => t.title).join(", ")}.`}>
// //               <StaffMultiSelect staff={staff} value={people} onChange={setPeople} />
// //             </Block>
// //           ) : (
// //             effPicked.length > 0 && (
// //               <div>
// //                 <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">3. Employees</span>
// //                 <p className="rounded-xl bg-green-50 px-3 py-2 text-[13px] text-green-800">Each ticked task goes to the employees shown on its row. Press Skip to leave someone out this time. To change the employees for good, use Edit in All created tasks or All staff tasks.</p>
// //               </div>
// //             )
// //           )}

// //           <Btn onClick={assign} disabled={saving} className="w-full">
// //             {saving ? "Assigning…" : `Assign${effPicked.length ? ` ${effPicked.length} task(s)` : ""}${allWho.length ? ` to ${allWho.length} employee(s)` : ""}`}
// //           </Btn>
// //         </div>
// //       </Card>

// //       {/* Date wise preview — check pannittu Assign */}
// //       <Card title="Preview" subtitle="Date-wise reminders these employees will get. Check, then press Assign.">
// //         {!existing ? (
// //           <Loading />
// //         ) : !effPicked.length ? (
// //           <Empty>{tripId ? "Tick at least one task." : "No trip selected. Tick a manual task, or select a trip for automatic and dynamic tasks."}</Empty>
// //         ) : !preview.length ? (
// //           <Empty>Nothing to preview.</Empty>
// //         ) : (
// //           <>
// //             <p className="mb-1 text-[15px] font-bold text-gray-900">
// //               {trip ? (
// //                 <>
// //                   {tripName(trip.variantName, trip.tripStartDate)} <span className="font-mono text-[13px] text-gray-500">{trip.tripCode}</span>
// //                   <span className="block text-[12.5px] font-medium text-gray-500">
// //                     Trip starts {fmtDay(trip.tripStartDate)} · Vendor starts {trip.vendorStartDate ? fmtDay(trip.vendorStartDate) : "not set"}
// //                   </span>
// //                 </>
// //               ) : trips.length > 1 ? (
// //                 <>
// //                   {trips.length} trips
// //                   <span className="block text-[12.5px] font-medium text-gray-500">{trips.map((t) => t.tripCode).join(", ")}</span>
// //                 </>
// //               ) : (
// //                 "Manual tasks (no trip)"
// //               )}
// //             </p>
// //             <p className="mb-3 text-[13px] text-gray-600">
// //               {peopleNames.length ? (
// //                 <>For <b>{peopleNames.map((p) => p.fullName).join(", ")}</b></>
// //               ) : (
// //                 <span className="text-amber-700">Pick employees to see who gets each reminder.</span>
// //               )}
// //               <span className="mx-2 text-gray-300">|</span>
// //               {preview.length} reminder{preview.length === 1 ? "" : "s"}
// //             </p>
// //             <div className="max-h-[560px] space-y-4 overflow-y-auto pr-1">
// //               {KINDS.map((k) => {
// //                 const rows = preview.filter((r) => kindOf(r.task) === k.key);
// //                 if (!rows.length) return null;
// //                 const Icon = k.icon;
// //                 return (
// //                   <section key={k.key} className={`overflow-hidden rounded-xl ring-1 ${k.ring}`}>
// //                     <h4 className={`flex items-center justify-between px-3 py-2 text-[13.5px] font-bold ${k.soft}`}>
// //                       <span className="flex items-center gap-2"><Icon size={15} /> {k.label}</span>
// //                       <span className="text-[12px] font-semibold">{rows.length}</span>
// //                     </h4>
// //                     <ul className="divide-y divide-gray-100 bg-white">
// //                       {rows.map((r) => (
// //                         <li key={r.key} className="flex flex-col gap-0.5 px-3 py-2 text-[13.5px] sm:flex-row sm:items-start sm:gap-3">
// //                           <span className={`font-semibold sm:w-36 sm:shrink-0 ${r.past ? "text-red-700" : r.noVendor || r.noDate ? "text-gray-400" : "text-gray-900"}`}>
// //                             {r.noVendor || r.noDate ? "No date yet" : fmtDayW(r.date)}
// //                             {r.end && r.end > r.date && <span className="block text-[12px] font-medium text-gray-500">to {fmtDayW(r.end)}</span>}
// //                           </span>
// //                           <span className="min-w-0 flex-1">
// //                             <span className="font-semibold text-gray-800">{r.task.title}</span>
// //                             {r.trip && <span className="ml-2 font-mono text-[12px] text-gray-500">{r.trip.tripCode}</span>}
// //                             {r.task.type !== "manual" && !isDyn(r.task) && <span className="ml-2 text-[12px] text-gray-500">· {r.task.rule}</span>}
// //                             {r.who?.length > 0 ? <span className="block text-[12px] text-gray-600">To {nameList(r.who)}</span> : <span className="block text-[12px] font-medium text-amber-700">No employee yet. Pick one on the left.</span>}
// //                             {r.noVendor && <span className="block text-[12px] font-medium text-amber-700">This trip has no vendor start date. The reminder comes once you add it in Tour Costing.</span>}
// //                             {r.noDate && <span className="block text-[12px] font-medium text-amber-700">Enter the from date for this trip in Tasks (step 2).</span>}
// //                             {r.past && <span className="block text-[12px] font-medium text-red-700">Date passed · will show as overdue</span>}
// //                             {r.again?.length > 0 && (
// //                               <span className="block text-[12px] font-medium text-blue-700">
// //                                 Given before to {staff.filter((x) => r.again.includes(x._id)).map((x) => x.fullName).join(", ")}. A new task comes for this date.
// //                                 {r.again.some((id) => defsOf(r.task).includes(id)) && ownWho(r.task).some((id) => !r.again.includes(id)) && (
// //                                   <button type="button" onClick={() => setSkipMap((m) => ({ ...m, [r.task._id]: [...new Set([...(m[r.task._id] || []), ...r.again.filter((id) => defsOf(r.task).includes(id))])] }))} className="ml-2 font-semibold underline underline-offset-2 hover:text-blue-900">
// //                                     Skip them
// //                                   </button>
// //                                 )}
// //                               </span>
// //                             )}
// //                             {r.already.length > 0 && (
// //                               <span className="block text-[12px] font-medium text-amber-700">
// //                                 Already with {staff.filter((x) => r.already.includes(x._id)).map((x) => x.fullName).join(", ")}
// //                               </span>
// //                             )}
// //                           </span>
// //                         </li>
// //                       ))}
// //                     </ul>
// //                     {k.key === "occurrence" && [...new Set(rows.filter((r) => !r.task.manualEndDate).map((r) => r.task.title))].length > 0 && (
// //                       <p className="border-t border-amber-100 bg-amber-50/60 px-3 py-2 text-[12.5px] text-amber-900">
// //                         No end date for {[...new Set(rows.filter((r) => !r.task.manualEndDate).map((r) => r.task.title))].join(", ")}: only the next 3 are shown here. It keeps repeating after these.
// //                       </p>
// //                     )}
// //                   </section>
// //                 );
// //               })}
// //             </div>
// //           </>
// //         )}
// //       </Card>
// //       {askAssign && (() => {
// //         const pickedT = active.filter((t) => effPicked.includes(t._id));
// //         const n = { once: 0, repeat: 0, dynamic: 0, manual: 0, occurrence: 0 };
// //         pickedT.forEach((t) => { n[kindOf(t)] += 1; });
// //         const real = preview.filter((r) => !r.noVendor && !r.noDate);
// //         const past = real.filter((r) => r.past).length;
// //         const noVendor = preview.filter((r) => r.noVendor).length;
// //         const already = real.filter((r) => r.already.length).length;
// //         return (
// //           <Modal
// //             title="Assign these tasks?"
// //             onClose={() => !saving && setAskAssign(false)}
// //             footer={
// //               <>
// //                 <Btn kind="light" onClick={() => setAskAssign(false)} disabled={saving}>Check again</Btn>
// //                 <Btn onClick={doAssign} disabled={saving}>{saving ? "Assigning…" : "Yes, assign"}</Btn>
// //               </>
// //             }
// //           >
// //             <div className="space-y-3 text-[14px] text-gray-700">
// //               <div className="rounded-xl bg-gray-50 px-4 py-3">
// //                 <p className="text-[12px] font-semibold text-gray-500">{trips.length > 1 ? `${trips.length} trips` : "Trip"}</p>
// //                 {trips.length ? (
// //                   trips.map((t) => <p key={t._id} className="font-semibold text-gray-900">{`${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)} · starts ${fmtDay(t.tripStartDate)}`}</p>)
// //                 ) : (
// //                   <p className="font-semibold text-gray-900">No trip (manual tasks only)</p>
// //                 )}
// //               </div>
// //               <div className="rounded-xl bg-gray-50 px-4 py-3">
// //                 <p className="text-[12px] font-semibold text-gray-500">{pickedT.length} task{pickedT.length === 1 ? "" : "s"}</p>
// //                 <p className="text-gray-800">{[n.once && `${n.once} one time`, n.repeat && `${n.repeat} repeat`, n.manual && `${n.manual} manual`, n.occurrence && `${n.occurrence} occurrence basis`, n.dynamic && `${n.dynamic} dynamic`].filter(Boolean).join(" · ")}</p>
// //                 <p className="mt-1 text-[13px] text-gray-600">{real.length} reminder date{real.length === 1 ? "" : "s"} in total</p>
// //               </div>
// //               <div className="rounded-xl bg-gray-50 px-4 py-3">
// //                 <p className="text-[12px] font-semibold text-gray-500">{peopleNames.length} employee{peopleNames.length === 1 ? "" : "s"}</p>
// //                 <p className="text-gray-800">{peopleNames.map((x) => staffName(x)).join(", ")}</p>
// //               </div>
// //               {(past > 0 || noVendor > 0 || already > 0) && (
// //                 <ul className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13.5px] text-amber-900">
// //                   {past > 0 && <li>• {past} reminder date{past === 1 ? " has" : "s have"} already passed. {past === 1 ? "It" : "They"} will show as overdue for staff.</li>}
// //                   {noVendor > 0 && <li>• {noVendor} task{noVendor === 1 ? "" : "s"} count from vendor start, but this trip has no vendor start date yet.</li>}
// //                   {already > 0 && <li>• {already} reminder{already === 1 ? " is" : "s are"} already given to some of these employees. {already === 1 ? "It" : "They"} won't be added twice.</li>}
// //                 </ul>
// //               )}
// //             </div>
// //           </Modal>
// //         );
// //       })()}
// //     </div>
// //   );
// // }

// // // ════════════════════════ All staff tasks tab ════════════════════════
// // // Employee wise group (per order), ulla date wise (mudhal remind date)
// // const firstDate = (t) => [...(t.remindDates || [])].sort()[0] || t.dueDate || "";
// // const groupByStaff = (rows) => {
// //   const m = new Map();
// //   rows.forEach((t) => {
// //     const key = String(t.assignedTo?._id || t.assignedTo || "none");
// //     if (!m.has(key)) m.set(key, { key, staff: t.assignedTo, rows: [] });
// //     m.get(key).rows.push(t);
// //   });
// //   const list = [...m.values()];
// //   list.forEach((g) => g.rows.sort((a, b) => firstDate(a).localeCompare(firstDate(b)) || String(a.tripStartDate).localeCompare(String(b.tripStartDate))));
// //   return list.sort((a, b) => String(a.staff?.fullName || "").localeCompare(String(b.staff?.fullName || "")));
// // };
// // // Calendar maadhiri picker — "From" / "To" thani thani box. Click pannaa popup:
// // //   mode "month": mela ‹ 2026 ›, keela 12 month · mode "year": 12 years grid
// // const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// // const ymLabel = (ym) => `${MON3[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
// // // value "" = ellaam (anyText kaattum)
// // function PickOne({ mode, prefix, value, min = "", anyText = "All", disabled, onChange }) {
// //   const [open, setOpen] = useState(false);
// //   const [page, setPage] = useState(Number(String(value).slice(0, 4)) || new Date().getFullYear());
// //   const box = useRef(null);
// //   useEffect(() => {
// //     if (!open) return undefined;
// //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// //     const esc = (e) => e.key === "Escape" && setOpen(false);
// //     document.addEventListener("mousedown", off);
// //     document.addEventListener("keydown", esc);
// //     return () => {
// //       document.removeEventListener("mousedown", off);
// //       document.removeEventListener("keydown", esc);
// //     };
// //   }, [open]);
// //   const cells =
// //     mode === "month"
// //       ? MON3.map((n, i) => ({ key: `${page}-${String(i + 1).padStart(2, "0")}`, text: n }))
// //       : Array.from({ length: 12 }, (_, i) => String(page - 7 + i)).map((y) => ({ key: y, text: y }));
// //   return (
// //     <div className="relative" ref={box}>
// //       <button
// //         type="button"
// //         disabled={disabled}
// //         onClick={() => (setOpen(!open), setPage(Number(String(value || min).slice(0, 4)) || new Date().getFullYear()))}
// //         aria-haspopup="dialog"
// //         aria-expanded={open}
// //         className="flex h-11 w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-left text-[14px] text-gray-800 hover:border-indigo-300 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
// //       >
// //         <CalendarDays size={16} className="shrink-0 text-indigo-500" />
// //         <span className="text-gray-500">{prefix}</span>
// //         <span className={`truncate font-semibold ${value ? "" : "text-gray-500"}`}>{!value ? anyText : mode === "month" ? ymLabel(value) : value}</span>
// //         <ChevronDown size={16} className="ml-auto shrink-0 text-gray-500" />
// //       </button>
// //       {open && (
// //         <div role="dialog" aria-label={`${prefix} ${mode}`} className={`absolute z-30 mt-2 w-[280px] rounded-2xl ${prefix === "To" ? "right-0" : "left-0"} bg-white p-3 shadow-xl ring-1 ring-gray-200`}>
// //           <div className="mb-2 flex items-center justify-between">
// //             <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-gray-100" aria-label="Previous" onClick={() => setPage(page - (mode === "month" ? 1 : 12))}>
// //               <ChevronLeft size={16} />
// //             </button>
// //             <span className="text-[14px] font-bold text-gray-900">{mode === "month" ? page : `${cells[0].text} – ${cells[11].text}`}</span>
// //             <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-gray-100" aria-label="Next" onClick={() => setPage(page + (mode === "month" ? 1 : 12))}>
// //               <ChevronRight size={16} />
// //             </button>
// //           </div>
// //           <div className="grid grid-cols-3 gap-1.5">
// //             {cells.map((c) => {
// //               const off = min && c.key < min;
// //               return (
// //                 <button
// //                   key={c.key}
// //                   type="button"
// //                   disabled={off}
// //                   onClick={() => (onChange(c.key), setOpen(false))}
// //                   className={`h-10 rounded-lg text-[13.5px] font-semibold ${c.key === value ? "bg-indigo-600 text-white" : off ? "cursor-not-allowed text-gray-300" : "text-gray-700 hover:bg-indigo-50"}`}
// //                 >
// //                   {c.text}
// //                 </button>
// //               );
// //             })}
// //           </div>
// //           {value && (
// //             <button type="button" className="mt-2.5 w-full border-t border-gray-100 pt-2 text-[13px] font-semibold text-indigo-700 hover:underline" onClick={() => (onChange(""), setOpen(false))}>
// //               Show {anyText.toLowerCase()}
// //             </button>
// //           )}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // // Sales dashboard maadhiri — "Search tour..." type pannaa list, click pannaa select (chip aa varum)
// // function TourSearch({ options, value, disabled, onChange }) {
// //   const [q, setQ] = useState("");
// //   const [open, setOpen] = useState(false);
// //   const box = useRef(null);
// //   useEffect(() => {
// //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// //     document.addEventListener("mousedown", off);
// //     return () => document.removeEventListener("mousedown", off);
// //   }, []);
// //   const term = q.trim().toLowerCase();
// //   const res = options.filter((o) => !term || `${o.text} ${o.sub}`.toLowerCase().includes(term));
// //   const add = (list) => onChange([...new Set([...value, ...list])]);
// //   return (
// //     <div className="relative min-w-[220px] flex-1" ref={box}>
// //       <Search size={17} className="pointer-events-none absolute left-4 top-[22px] -translate-y-1/2 text-gray-400" />
// //       <input
// //         className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-[14px] text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50"
// //         placeholder="Search tour..."
// //         value={q}
// //         disabled={disabled}
// //         onChange={(e) => (setQ(e.target.value), setOpen(true))}
// //         onFocus={() => setOpen(true)}
// //         onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
// //       />
// //       {open && !disabled && (
// //         <div role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-200">
// //           {!res.length ? (
// //             <p className="px-4 py-3 text-[13px] text-gray-500">No tours match.</p>
// //           ) : (
// //             <>
// //               <button type="button" className="w-full border-b border-gray-100 px-4 py-2 text-left text-[13px] font-semibold text-indigo-700 hover:bg-indigo-50" onMouseDown={(e) => (e.preventDefault(), add(res.map((o) => o.value)), setQ(""), setOpen(false))}>
// //                 ✓ Select all ({res.length})
// //               </button>
// //               {res.map((o) => {
// //                 const on = value.includes(o.value);
// //                 return (
// //                   <button key={o.value} type="button" className={`w-full px-4 py-2 text-left hover:bg-gray-50 ${on ? "bg-indigo-50" : ""}`} onMouseDown={(e) => (e.preventDefault(), add([o.value]), setQ(""), setOpen(false))}>
// //                     <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
// //                     {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
// //                   </button>
// //                 );
// //               })}
// //             </>
// //           )}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // // Checkbox dropdown — pala option select pannalaam
// // function MultiPick({ label, allText, options, value, disabled, onChange }) {
// //   const [open, setOpen] = useState(false);
// //   const box = useRef(null);
// //   useEffect(() => {
// //     if (!open) return undefined;
// //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// //     const esc = (e) => e.key === "Escape" && setOpen(false);
// //     document.addEventListener("mousedown", off);
// //     document.addEventListener("keydown", esc);
// //     return () => {
// //       document.removeEventListener("mousedown", off);
// //       document.removeEventListener("keydown", esc);
// //     };
// //   }, [open]);
// //   const picked = options.filter((o) => value.includes(o.value));
// //   const text = !picked.length ? allText : picked.length === 1 ? picked[0].text : `${picked.length} ${label} selected`;
// //   const toggle = (val) => onChange(value.includes(val) ? value.filter((x) => x !== val) : [...value, val]);
// //   return (
// //     <div className="relative" ref={box}>
// //       <button
// //         type="button"
// //         disabled={disabled}
// //         onClick={() => setOpen(!open)}
// //         aria-haspopup="listbox"
// //         aria-expanded={open}
// //         className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-4 text-left text-[14px] text-gray-800 hover:border-indigo-300 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
// //       >
// //         <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
// //         <ChevronDown size={16} className="shrink-0 text-gray-500" />
// //       </button>
// //       {open && (
// //         <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[340px] right-0 left-auto overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
// //           {options.map((o) => (
// //             <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
// //               <input type="checkbox" className="h-4 w-4 shrink-0 accent-indigo-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// //               <span>
// //                 {o.text}
// //                 {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
// //               </span>
// //             </label>
// //           ))}
// //           {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">No tours in these dates.</p>}
// //           <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
// //             <button type="button" className="text-indigo-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
// //             <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // function AllTasksTab({ api, variants, staff, visit = 0 }) {
// //   const [v, setV] = useState({}); // { type, autoFrom, autoTo, trip, manFrom, manTo, fromM, toM, status, staffId, q } — illana default
// //   const [rows, setRows] = useState(null);
// //   const [editing, setEditing] = useState(null); // { task, staffId, dates: [] }
// //   const [deleting, setDeleting] = useState(null); // { task, stopFuture }
// //   const [reopening, setReopening] = useState(null); // completed task — admin reopen confirm
// //   const [busy, setBusy] = useState(false);
// //   const [reloadKey, setReloadKey] = useState(0);
// //   const [rowsToday, setRowsToday] = useState("");
// //   const [upcoming, setUpcoming] = useState([]); // occurrence — innum varaadha thadavaigal (admin ku mattum)
// //   const [costings, setCostings] = useState([]); // Tour Costing la irukra ellaa trip (cancel aanadhu um)
// //   useEffect(() => {
// //     api.get("/costings", { withOld: "1" }).then((r) => r.success && setCostings(r.data)); // pazhaya tours link um (filter / heading ku)
// //   }, [api, reloadKey, visit]);
// //   const today = todayIST();

// //   useEffect(() => {
// //     let live = true;
// //     // setRows(null) illa — edit / delete / tab maaralum list apdiye irukkum, data mattum amaidhiyaa maarum
// //     api.get("/all-tasks", {}).then((r) => {
// //       if (!live) return;
// //       setRows(r.success ? r.data : []);
// //       setUpcoming(r.success ? r.upcoming || [] : []);
// //       if (r.today) setRowsToday(r.today);
// //       if (!r.success) toast.error(r.message);
// //     });
// //     return () => {
// //       live = false;
// //     };
// //   }, [api, reloadKey, visit]);

// //   const saveEdit = async () => {
// //     if (editing.range && editing.range.to && editing.range.to < editing.range.from) return toast.error("To date must be on or after the from date.");
// //     const dates = editing.range ? rangeDays(editing.range.from, editing.range.to) : editing.dates.filter(Boolean);
// //     if (!dates.length) return toast.error("Please select the remind date.");
// //     if (!editing.staffId) return toast.error("Please select the employee.");
// //     setBusy(true);
// //     const changedStaff = editing.staffId !== String(editing.task.assignedTo?._id || "");
// //     const r = await api.patch(`/tasks/${editing.task._id}`, { remindDates: dates, assignedTo: editing.staffId, ...(changedStaff && editing.task.occurrence && editing.moveFuture ? { moveFuture: true } : {}) });
// //     setBusy(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(r.message);
// //     setEditing(null);
// //     setReloadKey((k) => k + 1);
// //   };
// //   const confirmReopen = async () => {
// //     setBusy(true);
// //     const r = await api.patch(`/tasks/${reopening._id}/reopen`, {});
// //     setBusy(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(r.message);
// //     setReopening(null);
// //     setReloadKey((k) => k + 1);
// //   };
// //   const confirmDelete = async () => {
// //     setBusy(true);
// //     const r = await api.del(`/tasks/${deleting.task._id}`);
// //     setBusy(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(r.message);
// //     setDeleting(null);
// //     setReloadKey((k) => k + 1);
// //   };

// //   // ════ Filter ════
// //   // Type: "One time & Repeat" → Year + Trip (trip wise) · "Manual" → Year + Month (month wise)
// //   // Employee select pannaa → andha employee oda ELLAA tasks (type / trip / month paakkaadhu)
// //   // Status: Pending (Overdue / Reopened) · Uncompleted · Completed
// //   const day = rowsToday || today;
// //   const all = rows || [];
// //   const isLate = (t) => t.status !== "completed" && t.dueDate && t.dueDate < day && !(t.remindDates || []).includes(day);
// //   // Trip cancel aana tasks um indha 3 status kulla dhaan (Pending / Uncompleted / Completed)
// //   // Occurrence: staff ku adutha onnu mattum theriyum — admin munnaadiye edit panna future dates um "Upcoming" dhaan
// //   const nextOcc = new Map();
// //   all.forEach((t) => {
// //     if (!t.occurrence || t.status !== "pending" || t.occurrence < day) return;
// //     const k = String(t.assignment);
// //     if (!nextOcc.has(k) || t.occurrence < nextOcc.get(k)) nextOcc.set(k, t.occurrence);
// //   });
// //   const notYet = (t) => t.upcoming || (t.occurrence && t.status === "pending" && t.occurrence > day && t.occurrence !== nextOcc.get(String(t.assignment)));
// //   const stateOf = (t) => (notYet(t) ? "upcoming" : t.status === "completed" ? "completed" : isLate(t) || t.reopenedAt ? "pending" : "uncompleted");
// //   const latestOf = (list) => list.reduce((a, t) => (!a || String(t.createdAt) > String(a.createdAt) ? t : a), null);
// //   const autoRows = all.filter((t) => t.kind !== "manual" && t.kind !== "dynamic" && t.trip);
// //   // Occurrence basis (ovvoru vaaram / maasam) — Manual la irundhu thani
// //   const isOccT = (t) => !!t.occurrence;
// //   const manRows = all.filter((t) => t.kind === "manual" && !isOccT(t));
// //   const occRows = all.filter(isOccT);
// //   const latestAll = latestOf(all);
// //   const type = v.type ?? (latestAll && isOccT(latestAll) ? "occ" : latestAll?.kind === "manual" ? "manual" : latestAll?.kind === "dynamic" ? "dyn" : "auto");
// //   // Occurrence: From year + month, To year + month (thani thani). Month illana — andha year muzhusum
// //   const occYears = [...new Set([day.slice(0, 4), ...occRows.map((t) => String(t.occurrence).slice(0, 4))])].sort();
// //   // Year illaama month mattum kuduthaa — ellaa year layum andha month (From + To month rendum na andha range)
// //   const occOk = (day) => {
// //     const ym = String(day).slice(0, 7);
// //     const m = ym.slice(5, 7);
// //     if (v.oFromY && ym < `${v.oFromY}-${v.oFromM || "01"}`) return false;
// //     if (v.oToY && ym > `${v.oToY}-${v.oToM || "12"}`) return false;
// //     const lo = !v.oFromY && v.oFromM;
// //     const hi = !v.oToY && v.oToM;
// //     if (lo && hi) return lo <= hi ? m >= lo && m <= hi : m >= lo || m <= hi; // Nov → Feb maadhiri
// //     if (lo) return v.oToY ? m >= lo : m === lo;
// //     if (hi) return v.oFromY ? m <= hi : m === hi;
// //     return true;
// //   };
// //   const MON_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// //   const occPart = (y, m) => [m ? MON_FULL[Number(m) - 1] : "", y || ""].filter(Boolean).join(" ");
// //   const fromTxt = occPart(v.oFromY, v.oFromM);
// //   const toTxt = occPart(v.oToY, v.oToM);
// //   const occRangeText = !fromTxt && !toTxt ? "All dates" : fromTxt && toTxt ? (fromTxt === toTxt ? fromTxt : `${fromTxt} – ${toTxt}`) : fromTxt ? (v.oFromY ? `From ${fromTxt}` : `${fromTxt}, every year`) : v.oToY ? `Up to ${toTxt}` : `${toTxt}, every year`;

// //   const latestAuto = latestOf(autoRows);
// //   const defAutoY = latestAuto ? String(latestAuto.tripStartDate).slice(0, 4) : day.slice(0, 4);
// //   // Default: ELLAA year um (From / To set pannala na limit illa)
// //   const autoFrom = v.autoFrom || "0000";
// //   const autoTo = v.autoTo || "9999";
// //   const inYears = (d, a, b) => { const y = String(d || "").slice(0, 4); return y >= a && y <= b; };

// //   const latestMan = latestOf(manRows);
// //   const manYm = latestMan ? firstDate(latestMan).slice(0, 7) : day.slice(0, 7);
// //   // Default: ELLAA month um
// //   const manStart = v.mFrom || "0000-00"; // "YYYY-MM"
// //   const manEnd = v.mTo || "9999-99";
// //   const ymText = (ym) => `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
// //   const manRangeText = !v.mFrom && !v.mTo ? "All months" : v.mFrom && v.mTo ? (v.mFrom === v.mTo ? ymText(v.mFrom) : `${ymText(v.mFrom)} – ${ymText(v.mTo)}`) : v.mFrom ? `From ${ymText(v.mFrom)}` : `Up to ${ymText(v.mTo)}`;
// //   const yearRangeText = !v.autoFrom && !v.autoTo ? "" : v.autoFrom && v.autoTo ? (v.autoFrom === v.autoTo ? ` in ${v.autoFrom}` : ` in ${v.autoFrom} – ${v.autoTo}`) : v.autoFrom ? ` from ${v.autoFrom}` : ` up to ${v.autoTo}`;
// //   const [manFrom, fromM] = manStart.split("-");
// //   const [manTo, toM] = manEnd.split("-");
// //   const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// //   // Trips — Tour Costing la irundhu, ovvoru costing um thani (NEP01, NEP03 thani thani). Cancel aana trip um varum.
// //   const tourKey = (t) => (t.trip ? String(t.trip) : "none");
// //   // Heading wise: New trips (Tour Costing) · Old trips (Add Tour — pazhaya tours)
// //   const costOpt = (c) => ({
// //     value: String(c._id),
// //     group: c.fromOldTour ? "Old trips (Add Tour)" : "New trips (Tour Costing)",
// //     text: c.fromOldTour ? tripName(c.variantName, c.tripStartDate) : `${c.tripCode} · ${tripName(c.variantName, c.tripStartDate)}`,
// //     sub: `Trip starts ${fmtDay(c.tripStartDate)}${c.vendorStartDate ? ` · Vendor starts ${fmtDay(c.vendorStartDate)}` : ""}${c.status === "Cancelled" ? " · Cancelled" : ""}`,
// //   });
// //   const byStart = (a, b) => Number(!!a.fromOldTour) - Number(!!b.fromOldTour) || String(a.tripStartDate).localeCompare(String(b.tripStartDate)) || String(a.tripCode).localeCompare(String(b.tripCode));
// //   const autoCostings = costings.filter((c) => inYears(c.tripStartDate, autoFrom, autoTo)).sort(byStart);
// //   const manTripIds = new Set(manRows.filter((t) => t.trip && firstDate(t).slice(0, 7) >= manStart && firstDate(t).slice(0, 7) <= manEnd).map((t) => String(t.trip)));
// //   const manCostings = costings.filter((c) => (String(c.tripStartDate).slice(0, 7) >= manStart && String(c.tripStartDate).slice(0, 7) <= manEnd) || manTripIds.has(String(c._id))).sort(byStart);
// //   const tourOptions = type === "manual" ? [...manCostings.map(costOpt), { value: "none", group: "No trip", text: "No trip (manual only)", sub: "" }] : autoCostings.map(costOpt);
// //   const autoTours = v.autoTours ?? []; // default: ellaa trip
// //   const manTours = v.manTours ?? [];
// //   const tours = type === "manual" ? manTours : autoTours;
// //   const tourOk = (t) => !tours.length || tours.includes(tourKey(t));

// //   const status = v.status ?? "";
// //   const staffId = v.staffId || "";
// //   const q = ""; // tour search ippo dropdown la select (sales dashboard maadhiri)
// //   const byEmp = !!staffId;
// //   const filtered = Object.keys(v).some((k) => v[k] !== undefined && v[k] !== "" && !(Array.isArray(v[k]) && !v[k].length));

// //   // Occurrence: varappogum thadavaigal um (end date illaadha task ku — To kudukkala na adutha 3 maasam mattum)
// //   const upLimit = addDaysStr(day, 92);
// //   const upRows = upcoming.filter((t) => t.hasEnd || v.oToY || t.occurrence <= upLimit);
// //   const upCut = upcoming.length > upRows.length;
// //   const shownRows = [...all, ...(type === "occ" || byEmp ? upRows : [])].filter((t) => {
// //     if (status && stateOf(t) !== status) return false;
// //     if (byEmp) return String(t.assignedTo?._id || "") === staffId;
// //     if (type === "occ") {
// //       if (!isOccT(t)) return false;
// //       return occOk(t.occurrence);
// //     }
// //     if (type === "manual") {
// //       if (t.kind !== "manual" || isOccT(t)) return false;
// //       const d = firstDate(t);
// //       return d.slice(0, 7) >= manStart && d.slice(0, 7) <= manEnd && tourOk(t);
// //     }
// //     if (t.kind === "manual" || !t.trip) return false;
// //     if ((t.kind === "dynamic") !== (type === "dyn")) return false; // One time & Repeat / Dynamic thani thani
// //     return inYears(t.tripStartDate, autoFrom, autoTo) && tourOk(t);
// //   });

// //   // Sections: trip wise (auto) / ore section (manual / employee)
// //   // Section ulla employee wise (ore employee ku rowSpan), appuram date wise
// //   const empKey = (t) => String(t.assignedTo?._id || "none");
// //   const sortTask = (a, b) => String(a.assignedTo?.fullName || "").localeCompare(String(b.assignedTo?.fullName || "")) || empKey(a).localeCompare(empKey(b)) || firstDate(a).localeCompare(firstDate(b)) || String(a.title).localeCompare(String(b.title));
// //   let sections = [];
// //   if (byEmp) {
// //     // Employee select pannaalum trip wise — ovvoru trip ku thani heading, trip illaadha manual tasks kadaisila
// //     const m = new Map();
// //     shownRows.forEach((t) => {
// //       const k = isOccT(t) ? "occ" : t.trip ? String(t.trip) : "none";
// //       if (!m.has(k))
// //         m.set(
// //           k,
// //           k === "occ" ? { key: "occ", kind: "occ", noTrip: true, rows: [] } : k === "none" ? { key: "none", kind: "man", noTrip: true, rows: [] } : { key: k, kind: "trip", trip: costings.find((x) => String(x._id) === k) || t, rows: [] },
// //         );
// //       m.get(k).rows.push(t);
// //     });
// //     const rank = (x) => (x.kind === "occ" ? 2 : x.noTrip ? 1 : 0); // trips → manual → occurrence
// //     sections = [...m.values()].sort((a, b) => rank(a) - rank(b) || (rank(a) ? 0 : String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate))));
// //     sections.forEach((x) => x.rows.sort(sortTask));
// //   } else if (type === "occ") {
// //     sections = shownRows.length ? [{ key: "occ", kind: "occ", noTrip: true, rows: [...shownRows].sort(sortTask) }] : [];
// //   } else if (type === "manual") {
// //     sections = shownRows.length ? [{ key: "man", kind: "man", rows: [...shownRows].sort(sortTask) }] : [];
// //   } else {
// //     const m = new Map();
// //     shownRows.forEach((t) => {
// //       const k = String(t.trip);
// //       if (!m.has(k)) m.set(k, { key: k, kind: "trip", trip: t, rows: [] });
// //       m.get(k).rows.push(t);
// //     });
// //     // Select panna trip ku task illanaalum heading kaattu ("No tasks")
// //     if (!q && !status) autoTours.forEach((id) => {
// //       const c = costings.find((x) => String(x._id) === id);
// //       if (c && !m.has(id)) m.set(id, { key: id, kind: "trip", trip: c, rows: [] });
// //     });
// //     // Heading ku costing details (vendor date / cancel status) — task la irukradhu pazhasaa irukkalaam
// //     m.forEach((sec) => {
// //       const c = costings.find((x) => String(x._id) === sec.key);
// //       if (c) sec.trip = c;
// //     });
// //     sections = [...m.values()].sort((a, b) => String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate)));
// //     sections.forEach((s) => s.rows.sort(sortTask));
// //   }

// //   const KIND_LABEL = { once: "One time", repeat: "Repeat", manual: "Manual", dynamic: "Dynamic" };
// //   const fCls = "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-[14px] text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50 disabled:text-gray-400";
// //   const seg = (on) => `min-h-[2.25rem] flex-auto whitespace-nowrap rounded-lg px-2 text-[12.5px] font-semibold sm:flex-1 ${on ? "bg-white text-indigo-700 shadow-sm ring-1 ring-indigo-200" : "text-gray-600 hover:text-gray-900"}`;

// //   const statusSel = (
// //     <select className={fCls} value={status} aria-label="Status" onChange={(e) => setV({ ...v, status: e.target.value })}>
// //       <option value="">All status</option>
// //       <option value="pending">Pending (overdue / reopened)</option>
// //       <option value="uncompleted">Uncompleted</option>
// //       <option value="completed">Completed</option>
// //       {(type === "occ" || byEmp) && <option value="upcoming">Upcoming (not given yet)</option>}
// //     </select>
// //   );
// //   const StatusCell = ({ t }) => {
// //     const st = stateOf(t);
// //     if (st === "upcoming") return <Badge color="gray" dot>Upcoming</Badge>;
// //     if (st === "completed") return <Badge color="green" dot>Completed</Badge>;
// //     if (st === "pending")
// //       return (
// //         <span className="flex flex-col items-start gap-1">
// //           {isLate(t) && <Badge color="red" dot>Overdue</Badge>}
// //           {t.reopenedAt && <Badge color="amber" dot>Reopened</Badge>}
// //           {t.reopenedAt && (
// //             <span className="text-[11.5px] text-gray-500" title={new Date(t.reopenedAt).toLocaleString("en-IN")}>
// //               by <b className="text-gray-700">{t.reopenedBy || "—"}</b> · {fmtDay(String(new Date(new Date(t.reopenedAt).getTime() + 330 * 60000).toISOString()).slice(0, 10))}
// //             </span>
// //           )}
// //         </span>
// //       );
// //     return <Badge color="blue" dot>Uncompleted</Badge>;
// //   };
// //   const RemindCell = ({ t }) => (
// //     <>
// //       {(t.remindDates || []).length > 2 ? (
// //         <span className="block font-semibold text-gray-900">{remindText(t.remindDates)}</span>
// //       ) : (
// //         [...(t.remindDates || [])].sort().map((d) => <span key={d} className="block font-semibold text-gray-900">{fmtDayW(d)}</span>)
// //       )}
// //       {/* ETA changed = staff My Tasks la ETA request kuduthu approve aanadhu. Date changed = admin inga Edit la maathunadhu. */}
// //       {t.etaChanged && <span className="mt-0.5 block"><Badge color="amber">ETA changed</Badge></span>}
// //       {!t.etaChanged && t.dateChanged && <span className="mt-0.5 block"><Badge color="blue">Date changed</Badge></span>}
// //       {(t.etaChanged || t.dateChanged) && t.trip && <span className="mt-0.5 block text-[11.5px] leading-snug text-gray-500">Fixed date. Won&apos;t move if the trip date changes.</span>}
// //     </>
// //   );
// //   // Upcoming date — Edit / Delete pannumbodhu andha date ku task create aagum (staff ku andha date varumbodhu dhaan theriyum)
// //   const openUpcoming = async (t, then) => {
// //     setBusy(true);
// //     const r = await api.post("/tasks/upcoming", { assignmentId: t.assignment, occurrence: t.occurrence });
// //     setBusy(false);
// //     if (!r.success) return toast.error(r.message);
// //     then(r.data);
// //   };
// //   const startEdit = (t) => {
// //     const ds = [...(t.remindDates || [])].sort();
// //     setEditing({ task: t, staffId: String(t.assignedTo?._id || ""), dates: ds, range: (t.kind === "manual" || t.kind === "dynamic") && ds.every((x, i) => i === 0 || addDaysStr(ds[i - 1], 1) === x) ? { from: ds[0] || "", to: ds.length > 1 ? ds[ds.length - 1] : "" } : null });
// //   };
// //   const Actions = ({ t }) => t.status === "cancelled" ? null : (
// //     <span className="inline-flex gap-2">
// //       {t.status === "completed" && (
// //         <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setReopening(t)} title="Move back to the employee's Pending list">
// //           <RotateCcw size={14} /> Reopen
// //         </Btn>
// //       )}
// //       <Btn kind="light" className="px-3 py-1.5 text-[13px]" disabled={busy} onClick={() => (t.upcoming ? openUpcoming(t, startEdit) : startEdit(t))}>
// //         <Pencil size={14} /> Edit
// //       </Btn>
// //       <Btn kind="ghostDanger" className="px-3 py-1.5 text-[13px]" disabled={busy} onClick={() => (t.upcoming ? openUpcoming(t, (x) => setDeleting({ task: x, stopFuture: false })) : setDeleting({ task: t, stopFuture: false }))}>
// //         <Trash2 size={14} /> Delete
// //       </Btn>
// //     </span>
// //   );
// //   const EmpCell = ({ t }) => (
// //     <span className="flex items-center gap-2">
// //       <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${colorOf(t.assignedTo?._id || t.assignedTo?.fullName).chip}`}>{initials(t.assignedTo?.fullName)}</span>
// //       <span>
// //         <span className="block font-semibold text-gray-900">{t.assignedTo?.fullName || "Unknown"}</span>
// //         <span className="block font-mono text-[11.5px] text-gray-500">{t.assignedTo?.employeeId || ""}</span>
// //       </span>
// //     </span>
// //   );
// //   const TaskCell = ({ t }) => (
// //     <>
// //       <span className="block font-semibold text-gray-900">{t.title}</span>
// //       <span className="text-[12px] text-gray-500">
// //         {isOccT(t) ? `Occurrence basis · ${t.repeatEvery === "week" ? "every week" : "every month"}` : KIND_LABEL[t.kind] || ""}
// //         {t.kind !== "manual" && t.daysBefore != null && ` · ${t.daysBefore} day${t.daysBefore === 1 ? "" : "s"} before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}`}
// //       </span>
// //       {t.kind !== "manual" && <span className="ml-1.5"><BaseBadge t={t} /></span>}
// //     </>
// //   );

// //   return (
// //     <Card>
// //       <div className={`mb-5 grid grid-cols-1 gap-2.5 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200 sm:grid-cols-2 ${type === "occ" ? "lg:grid-cols-6" : "lg:grid-cols-5"}`}>
// //         <div className={`flex min-h-[2.75rem] flex-wrap gap-1 rounded-xl bg-gray-100 p-1 sm:col-span-2 ${byEmp ? "opacity-40" : ""}`} role="radiogroup" aria-label="Task type">
// //           <button type="button" role="radio" aria-checked={type === "auto"} disabled={byEmp} className={seg(type === "auto")} onClick={() => setV({ ...v, type: "auto" })}>
// //             One time &amp; Repeat
// //           </button>
// //           <button type="button" role="radio" aria-checked={type === "manual"} disabled={byEmp} className={seg(type === "manual")} onClick={() => setV({ ...v, type: "manual" })}>
// //             Manual
// //           </button>
// //           <button type="button" role="radio" aria-checked={type === "occ"} disabled={byEmp} className={seg(type === "occ")} onClick={() => setV({ ...v, type: "occ" })}>
// //             Occurrence basis
// //           </button>
// //           <button type="button" role="radio" aria-checked={type === "dyn"} disabled={byEmp} className={seg(type === "dyn")} onClick={() => setV({ ...v, type: "dyn" })}>
// //             Dynamic
// //           </button>
// //         </div>
// //         {type === "occ" ? (
// //           <>
// //             {[
// //               ["From", "oFromY", "oFromM"],
// //               ["To", "oToY", "oToM"],
// //             ].map(([label, yk, mk]) => (
// //               <div key={label} className="flex items-center gap-1.5 sm:col-span-2 lg:col-span-2" role="group" aria-label={`${label} year and month`}>
// //                 <span className="w-9 shrink-0 text-[13px] font-semibold text-gray-500">{label}</span>
// //                 <select
// //                   className={`${fCls} !px-2.5`}
// //                   aria-label={`${label} year`}
// //                   value={v[yk] || ""}
// //                   disabled={byEmp}
// //                   onChange={(e) => setV({ ...v, [yk]: e.target.value })}
// //                 >
// //                   <option value="">All years</option>
// //                   {occYears.map((y) => <option key={y} value={y}>{y}</option>)}
// //                 </select>
// //                 <select className={`${fCls} !px-2.5`} aria-label={`${label} month`} value={v[mk] || ""} disabled={byEmp} onChange={(e) => setV({ ...v, [mk]: e.target.value })}>
// //                   <option value="">All months</option>
// //                   {MON_FULL.map((n, i) => <option key={n} value={String(i + 1).padStart(2, "0")}>{n}</option>)}
// //                 </select>
// //               </div>
// //             ))}
// //           </>
// //         ) : type === "auto" || type === "dyn" ? (
// //           <>
// //             <PickOne mode="year" prefix="From" anyText="All years" value={v.autoFrom || ""} disabled={byEmp} onChange={(y) => setV({ ...v, autoFrom: y, autoTo: y && v.autoTo && v.autoTo < y ? y : v.autoTo, autoTours: [] })} />
// //             <PickOne mode="year" prefix="To" anyText="All years" value={v.autoTo || ""} min={v.autoFrom || ""} disabled={byEmp} onChange={(y) => setV({ ...v, autoTo: y, autoTours: [] })} />
// //           </>
// //         ) : (
// //           <>
// //             <PickOne mode="month" prefix="From" anyText="All months" value={v.mFrom || ""} disabled={byEmp} onChange={(x) => setV({ ...v, mFrom: x, mTo: x && v.mTo && v.mTo < x ? x : v.mTo, manTours: [] })} />
// //             <PickOne mode="month" prefix="To" anyText="All months" value={v.mTo || ""} min={v.mFrom || ""} disabled={byEmp} onChange={(x) => setV({ ...v, mTo: x, manTours: [] })} />
// //           </>
// //         )}
// //         {type !== "occ" && statusSel}
// //         {/* Line 2 — Employee · Search tour (sales dashboard maadhiri: type → list → click → chip) · Clear */}
// //         <div className="col-span-full flex flex-wrap gap-2.5">
// //           <select className={`${fCls} sm:!w-60`} value={staffId} aria-label="Employee" onChange={(e) => setV({ ...v, staffId: e.target.value })}>
// //             <option value="">All employees</option>
// //             {staff.map((x) => <option key={x._id} value={x._id}>{staffName(x)}</option>)}
// //           </select>
// //           {type === "occ" && <div className="w-full sm:w-60">{statusSel}</div>}
// //           {type !== "occ" && <SearchPick
// //             className="basis-full sm:basis-auto"
// //             disabled={byEmp || type === "occ"}
// //             options={tourOptions}
// //             value={tours}
// //             onChange={(list) => setV({ ...v, [type === "manual" ? "manTours" : "autoTours"]: list })}
// //           />}
// //           {type === "occ" && <span className="hidden flex-1 sm:block" />}
// //           <button
// //             type="button"
// //             disabled={!filtered}
// //             onClick={() => setV({})}
// //             className="flex h-11 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
// //           >
// //             <X size={15} /> Clear
// //           </button>
// //         </div>
// //         {/* Select panna tours — chips (× vechu edukkalaam) */}
// //         <div className="col-span-full flex flex-wrap items-center gap-1.5">
// //           {type === "occ" ? (
// //             <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[12.5px] font-semibold text-amber-800 ring-1 ring-amber-200">
// //               <Repeat size={13} /> No trip · every week / every month tasks
// //             </span>
// //           ) : !tours.length ? (
// //             <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
// //               <ChevronDown size={13} /> {type === "manual" ? "All tours" : `All trips${yearRangeText}`}
// //             </span>
// //           ) : (
// //             tours.map((id) => {
// //               const o = tourOptions.find((x) => x.value === id);
// //               return (
// //                 <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
// //                   {o ? o.text : id === "none" ? "No trip" : "Trip"}
// //                   <button type="button" aria-label="Remove" disabled={byEmp} className="grid h-5 w-5 place-items-center rounded-full hover:bg-indigo-100" onClick={() => setV({ ...v, [type === "manual" ? "manTours" : "autoTours"]: tours.filter((x) => x !== id) })}>
// //                     <X size={12} />
// //                   </button>
// //                 </span>
// //               );
// //             })
// //           )}
// //         </div>
// //       </div>
// //       {byEmp && <p className="-mt-2 mb-4 text-[13px] text-gray-500">Showing every task of this employee, trip wise. Clear the employee to filter by year, month or trip.</p>}
// //       {(type === "occ" || byEmp) && upcoming.length > 0 && (
// //         <p className="-mt-2 mb-4 rounded-xl bg-amber-50 px-3 py-2 text-[13px] text-amber-900">
// //           <b>Upcoming</b> = future dates of every week / every month tasks. The employee sees only the next date in My Tasks. When that date passes, the following one shows up.
// //           {upCut && " Tasks with no end date show the next 3 months here. Pick a To year to see further."}
// //         </p>
// //       )}

// //       {!rows ? (
// //         <Loading />
// //       ) : !sections.length ? (
// //         <Empty>{all.length ? "No tasks for these filters." : "No tasks assigned yet."}</Empty>
// //       ) : (
// //         <div className="space-y-8">
// //           {sections.map((sec) => {
// //             const lateN = sec.rows.filter(isLate).length;
// //             const c = colorOf(sec.kind === "trip" ? sec.key : "manual");
// //             const emps = groupByStaff(sec.rows); // employee wise, ulla date wise
// //             return (
// //               <section key={sec.key} className="space-y-3">
// //                 {/* Trip / Manual heading (employee mode la illa) */}
// //                 {sec.kind !== "emp" && (
// //                   <h3 className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
// //                     {sec.kind === "trip" ? (
// //                       <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
// //                         <span className={`rounded-lg px-2.5 py-1 font-mono text-[13px] font-bold ${c.chip}`}>{sec.trip.tripCode}</span>
// //                         <span className="text-[16px] font-bold text-gray-900">{tripName(sec.trip.variantName, sec.trip.tripStartDate)}</span>
// //                         <span className="text-[13px] text-gray-500">
// //                           Trip starts {fmtDayW(sec.trip.tripStartDate)}
// //                           {sec.trip.vendorStartDate ? ` · Vendor starts ${fmtDayW(sec.trip.vendorStartDate)}` : ""}
// //                         </span>
// //                         {sec.trip.status === "Cancelled" && <Badge color="red" dot>Trip cancelled</Badge>}
// //                       </span>
// //                     ) : (
// //                       <span className="flex items-center gap-3">
// //                         <span className="text-[16px] font-bold text-gray-900">{sec.kind === "occ" ? "Occurrence basis tasks" : sec.noTrip ? "No trip · manual tasks" : "Manual tasks"}</span>
// //                         {sec.kind === "occ" ? !byEmp && <span className="text-[13px] text-gray-500">{occRangeText}</span> : !sec.noTrip && <span className="text-[13px] text-gray-500">{manRangeText}</span>}
// //                       </span>
// //                     )}
// //                     <span className="flex gap-2 text-[12.5px] font-bold">
// //                       <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-700">{emps.length} employee{emps.length === 1 ? "" : "s"} · {sec.rows.length} task{sec.rows.length === 1 ? "" : "s"}</span>
// //                       {lateN > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{lateN} overdue</span>}
// //                     </span>
// //                   </h3>
// //                 )}
// //                 {!sec.rows.length && <p className="rounded-xl border border-dashed border-gray-300 px-4 py-4 text-[13.5px] text-gray-500">No tasks assigned for this trip yet. Use the Assign tab to give tasks.</p>}
// //                 {/* Employee card — mela peyar, keela avanga tasks */}
// //                 {emps.map((g) => {
// //                   const ec = colorOf(g.staff?._id || g.staff?.fullName);
// //                   const eLate = g.rows.filter(isLate).length;
// //                   const showTrip = sec.kind !== "trip" && !sec.noTrip;
// //                   return (
// //                     <div key={g.key} className={`overflow-hidden rounded-2xl ring-1 ${ec.ring}`}>
// //                       <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 ${ec.head}`}>
// //                         <span className="flex items-center gap-3">
// //                           <span className={`grid h-9 w-9 place-items-center rounded-xl text-[13px] font-bold ${ec.chip}`}>{initials(g.staff?.fullName)}</span>
// //                           <span>
// //                             <span className="block text-[15px] font-bold">{g.staff?.fullName || "Unknown"}</span>
// //                             <span className="block font-mono text-[12px] opacity-80">{g.staff?.employeeId || ""}</span>
// //                           </span>
// //                         </span>
// //                         <span className="flex gap-2 text-[12.5px] font-bold">
// //                           <span className="rounded-full bg-white/80 px-2.5 py-0.5">{g.rows.length} task{g.rows.length === 1 ? "" : "s"}</span>
// //                           {eLate > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{eLate} overdue</span>}
// //                         </span>
// //                       </div>
// //                       {/* Mobile — ovvoru task um thani block (table scroll venaam) */}
// //                       <ul className="divide-y divide-gray-100 bg-white sm:hidden">
// //                         {g.rows.map((t) => (
// //                           <li key={t._id} className="space-y-2 px-4 py-3 text-[14px]">
// //                             <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
// //                               <div className="min-w-0 flex-1 basis-40"><TaskCell t={t} /></div>
// //                               <div className="shrink-0"><StatusCell t={t} /></div>
// //                             </div>
// //                             <div className="text-[13px]">
// //                               <span className="block text-[12px] font-semibold text-gray-500">Remind on</span>
// //                               <RemindCell t={t} />
// //                             </div>
// //                             {showTrip && (
// //                               <p className="text-[13px] text-gray-600">
// //                                 {t.tripCode ? <><span className="font-mono font-semibold text-gray-800">{t.tripCode}</span> · {tripName(t.variantName, t.tripStartDate)}</> : "No trip"}
// //                               </p>
// //                             )}
// //                             <div className="[&>span]:flex [&>span]:flex-wrap [&_button]:flex-1"><Actions t={t} /></div>
// //                           </li>
// //                         ))}
// //                       </ul>
// //                       <div className="hidden overflow-x-auto bg-white sm:block">
// //                         <table className="w-full min-w-[680px] text-left text-[14px]">
// //                           <thead className="border-b border-gray-100 text-[12.5px] text-gray-500">
// //                             <tr>
// //                               <th className="w-[200px] py-2 pl-5 pr-3 font-semibold">Remind on</th>
// //                               <th className="py-2 pr-3 font-semibold">Task</th>
// //                               {showTrip && <th className="py-2 pr-3 font-semibold">Trip</th>}
// //                               <th className="w-[130px] py-2 pr-3 font-semibold">Status</th>
// //                               <th className="w-[190px] py-2 pr-5 font-semibold"><span className="sr-only">Actions</span></th>
// //                             </tr>
// //                           </thead>
// //                           <tbody className="divide-y divide-gray-100">
// //                             {g.rows.map((t) => (
// //                               <tr key={t._id}>
// //                                 <td className="py-3 pl-5 pr-3 align-top"><RemindCell t={t} /></td>
// //                                 <td className="py-3 pr-3 align-top"><TaskCell t={t} /></td>
// //                                 {showTrip && (
// //                                   <td className="py-3 pr-3 align-top">
// //                                     {t.tripCode ? (
// //                                       <>
// //                                         <span className="font-mono font-semibold">{t.tripCode}</span>
// //                                         <span className="block text-[12.5px] text-gray-500">{tripName(t.variantName, t.tripStartDate)}</span>
// //                                       </>
// //                                     ) : (
// //                                       <span className="text-gray-500">No trip</span>
// //                                     )}
// //                                   </td>
// //                                 )}
// //                                 <td className="py-3 pr-3 align-top"><StatusCell t={t} /></td>
// //                                 <td className="py-3 pr-5 text-right align-top"><Actions t={t} /></td>
// //                               </tr>
// //                             ))}
// //                           </tbody>
// //                         </table>
// //                       </div>
// //                     </div>
// //                   );
// //                 })}
// //               </section>
// //             );
// //           })}
// //         </div>
// //       )}
// //       {editing && (
// //         <Modal
// //           title={`Edit task · ${editing.task.title}`}
// //           onClose={() => setEditing(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setEditing(null)}>Cancel</Btn>
// //               <Btn onClick={saveEdit} disabled={busy}>{busy ? "Saving…" : "Save changes"}</Btn>
// //             </>
// //           }
// //         >
// //           <p className="text-[13.5px] text-gray-600">
// //             {editing.task.tripCode ? `${editing.task.tripCode} · ${tripName(editing.task.variantName, editing.task.tripStartDate)} · trip starts ${fmtDay(editing.task.tripStartDate)}${editing.task.vendorStartDate ? ` · vendor starts ${fmtDay(editing.task.vendorStartDate)}` : ""}${editing.task.kind !== "manual" ? ` · counted from ${editing.task.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}` : editing.task.variantName}
// //           </p>
// //           <Field label="Employee">
// //             <select className={inputCls} value={editing.staffId} onChange={(e) => setEditing({ ...editing, staffId: e.target.value })}>
// //               {staff.map((s) => (
// //                 <option key={s._id} value={s._id}>{staffName(s)}</option>
// //               ))}
// //             </select>
// //           </Field>
// //           {editing.task.occurrence && editing.staffId !== String(editing.task.assignedTo?._id || "") && (() => {
// //             const newName = staff.find((s) => s._id === editing.staffId)?.fullName || "the new employee";
// //             const oldName = editing.task.assignedTo?.fullName || "the current employee";
// //             const opt = (on, title, sub, val) => (
// //               <button type="button" role="radio" aria-checked={on} onClick={() => setEditing({ ...editing, moveFuture: val })}
// //                 className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition ${on ? "border-amber-500 bg-amber-50" : "border-gray-200 bg-white hover:border-amber-300"}`}>
// //                 <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${on ? "border-amber-600" : "border-gray-300"}`}>{on && <span className="h-2 w-2 rounded-full bg-amber-600" />}</span>
// //                 <span>
// //                   <span className="block text-[14px] font-semibold text-gray-900">{title}</span>
// //                   <span className="block text-[12.5px] text-gray-600">{sub}</span>
// //                 </span>
// //               </button>
// //             );
// //             return (
// //               <div role="radiogroup" aria-label="Which times to give" className="space-y-2">
// //                 <p className="text-[13px] font-semibold text-gray-700">This task repeats {editing.task.repeatEvery === "week" ? "every week" : "every month"}. Give {newName}:</p>
// //                 {opt(!editing.moveFuture, "Only this time", `Next time it goes back to ${oldName}.`, false)}
// //                 {opt(!!editing.moveFuture, "This and every time after", `${oldName} stops getting it. Use this when the work moves for good, for example when someone leaves.`, true)}
// //               </div>
// //             );
// //           })()}
// //           {editing.range ? (
// //             <div className="grid gap-4 sm:grid-cols-2">
// //               <Field label="From date">
// //                 <input type="date" className={inputCls} value={editing.range.from} onChange={(e) => setEditing({ ...editing, range: { ...editing.range, from: e.target.value } })} />
// //               </Field>
// //               <Field label="To date (optional)">
// //                 <input type="date" min={editing.range.from} className={inputCls} value={editing.range.to} onChange={(e) => setEditing({ ...editing, range: { ...editing.range, to: e.target.value } })} />
// //               </Field>
// //             </div>
// //           ) : (
// //           <div className={`grid gap-4 ${editing.dates.length > 1 ? "sm:grid-cols-2" : ""}`}>
// //             {editing.dates.map((d, i) => (
// //               <Field key={i} label={editing.dates.length > 1 ? (i === 0 ? "First remind date" : "Second remind date") : "Remind date"}>
// //                 <input
// //                   type="date"
// //                   className={inputCls}
// //                   value={d}
// //                   onChange={(e) => setEditing({ ...editing, dates: editing.dates.map((x, k) => (k === i ? e.target.value : x)) })}
// //                 />
// //               </Field>
// //             ))}
// //           </div>
// //           )}
// //           <p className="text-[12.5px] text-gray-500">If you change the date, it stays fixed even if the trip date changes later.</p>
// //         </Modal>
// //       )}

// //       {reopening && (
// //         <Modal
// //           title="Reopen this task?"
// //           onClose={() => !busy && setReopening(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setReopening(null)} disabled={busy}>Cancel</Btn>
// //               <Btn onClick={confirmReopen} disabled={busy}>{busy ? "Please wait…" : "Yes, reopen"}</Btn>
// //             </>
// //           }
// //         >
// //           <p className="text-[14px] text-gray-700">
// //             <b>{reopening.title}</b>
// //             {reopening.tripCode ? ` (${reopening.tripCode})` : ""} will move back to <b>{reopening.assignedTo?.fullName}</b>&apos;s Pending list, even if they cleared it from their Completed tab. Their alarm starts again.
// //           </p>
// //         </Modal>
// //       )}

// //       {deleting && (
// //         <Modal
// //           title="Delete this task?"
// //           onClose={() => setDeleting(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setDeleting(null)}>Cancel</Btn>
// //               <Btn kind="danger" onClick={confirmDelete} disabled={busy}>{busy ? "Deleting…" : "Delete task"}</Btn>
// //             </>
// //           }
// //         >
// //           <p className="text-[14px] text-gray-700">
// //             <b>{deleting.task.title}</b>
// //             {deleting.task.tripCode ? ` (${deleting.task.tripCode})` : ""}
// //             {deleting.task.occurrence ? <> on <b>{fmtDayW(deleting.task.occurrence, true)}</b> only</> : ""} will be removed from <b>{deleting.task.assignedTo?.fullName}</b>&apos;s My Tasks. Their alarm for it stops.
// //           </p>
// //           {deleting.task.occurrence && <p className="mt-2 text-[13px] text-gray-500">Other dates of this {deleting.task.repeatEvery === "week" ? "weekly" : "monthly"} task stay as they are. Use this for a holiday or office leave.</p>}
// //         </Modal>
// //       )}
// //     </Card>
// //   );
// // }

// // // ════════════════════════ Page ════════════════════════
// // export default function TaskScheduler() {
// //   const api = useTpApi();
// //   const [tab, setTabRaw] = useState("new");
// //   // Tab maarinaalum component unmount aagaadhu (filter / scroll / select apdiye irukkum) — mudhal thadava open pannum podhu dhaan mount
// //   const [mounted, setMounted] = useState({ new: true });
// //   const [visit, setVisit] = useState({}); // tab wise — andha tab ku thirumba vandhaa mattum amaidhiyaa data refresh
// //   const setTab = (k) => {
// //     setTabRaw(k);
// //     setMounted((m) => (m[k] ? m : { ...m, [k]: true }));
// //     setVisit((v) => ({ ...v, [k]: (v[k] || 0) + 1 }));
// //   };
// //   const [editing, setEditing] = useState(null);
// //   const [templates, setTemplates] = useState(null);
// //   const [variants, setVariants] = useState([]);
// //   const [staff, setStaff] = useState([]);

// //   const loadTemplates = useCallback(async () => {
// //     const r = await api.get("/templates", { all: "1" });
// //     setTemplates(r.success ? r.data : []);
// //     if (!r.success) toast.error(r.message);
// //   }, [api]);

// //   useEffect(() => {
// //     loadTemplates();
// //     api.get("/variants").then((r) => r.success && setVariants(r.data));
// //     api.get("/staff-options").then((r) => r.success && setStaff(r.data));
// //   }, [api, loadTemplates]);

// //   return (
// //     <Page icon={CalendarClock} accent="sky" title="Task Scheduler" subtitle="Create tasks, then assign them to employees for each trip.">
// //       <PageToasts />
// //       <Tabs
// //         value={tab}
// //         onChange={setTab}
// //         tabs={[
// //           { key: "new", label: editing ? "Edit task" : "New task", icon: editing ? Pencil : Plus },
// //           { key: "created", label: "All created tasks", icon: ListChecks, count: templates ? templates.length : undefined },
// //           { key: "assign", label: "Assign", icon: UserPlus },
// //           { key: "all", label: "All staff tasks", icon: Users },
// //         ]}
// //       />
// //       {tab === "new" && (
// //         <NewTaskTab
// //           api={api}
// //           editing={editing}
// //           staff={staff}
// //           onDone={() => {
// //             const wasEditing = !!editing;
// //             setEditing(null);
// //             loadTemplates();
// //             if (wasEditing) setTab("created");
// //           }}
// //         />
// //       )}
// //       {tab === "created" && (
// //         <CreatedTasksTab
// //           api={api}
// //           templates={templates}
// //           reload={loadTemplates}
// //           onEdit={(t) => {
// //             setEditing(t);
// //             setTab("new");
// //             window.scrollTo({ top: 0, behavior: "smooth" });
// //           }}
// //         />
// //       )}
// //       {mounted.assign && (
// //         <div hidden={tab !== "assign"}>
// //           <AssignTab api={api} templates={templates} staff={staff} visit={visit.assign || 0} />
// //         </div>
// //       )}
// //       {mounted.all && (
// //         <div hidden={tab !== "all"}>
// //           <AllTasksTab api={api} variants={variants} staff={staff} visit={visit.all || 0} />
// //         </div>
// //       )}
// //     </Page>
// //   );
// // }

// // pages/TaskPlanner/TaskScheduler.jsx — /task-scheduler
// // Tabs: New task · All created tasks · Assign · All staff tasks
// //   Automatic: One time (X days before trip) / Repeat (X & X-1 days before)
// //   Manual: fixed date
// // Created tasks + Assign checkbox list — One time / Repeat / Manual thani thaniyaa
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { toast } from "react-toastify";
// import { Pencil, Check, X, CalendarClock, Plus, ListChecks, UserPlus, Users, Repeat, CalendarDays, Clock, Trash2, Search, ChevronLeft, ChevronRight, ChevronDown, RotateCcw, Ban, Forward } from "lucide-react";
// import { colorOf, initials, useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, StaffMultiSelect, fmtDay, fmtDayW, staffName, todayIST, tripName, SearchPick, PickChips, offDay, OffTag, useLeaveGuard } from "./tpShared";

// const blankTask = { title: "", description: "", type: "auto", mode: "once", baseOn: "trip", daysBefore: "", manualDate: "", manualEndDate: "", manualWeekdays: [], repeatEvery: "week", repeatWeekdays: [], repeatMonthDays: [], occSkip: [], occMove: [], defaultStaff: [] };
// // Kizhamai — Mon first (0 = Sun … 6 = Sat)
// const WEEK = [[1, "Mon"], [2, "Tue"], [3, "Wed"], [4, "Thu"], [5, "Fri"], [6, "Sat"], [0, "Sun"]];
// const WD_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// const weekdayOf = (day) => new Date(`${day}T00:00:00Z`).getUTCDay();
// const wdText = (wd = []) => WEEK.filter(([n]) => wd.includes(n)).map(([n]) => (wd.length === 1 ? WD_LONG[n] : WEEK.find((w) => w[0] === n)[1])).join(", ");
// // Manual: from–to la (kizhamai kuduthaa andha naal mattum) remind dates
// const manualDates = (from, to, wd = []) => {
//   if (!from) return [];
//   const end = to && to > from ? to : from;
//   const out = [];
//   for (let d = from; d <= end && out.length < 62; d = addDaysStr(d, 1)) if (!wd.length || wd.includes(weekdayOf(d))) out.push(d);
//   return out;
// };

// // ─── Occurrence basis: ovvoru vaaram (kizhamai) / ovvoru maasam (date). manualDate = start, manualEndDate = end ("" = mudivu illa)
// const isOcc = (t) => t?.type === "manual" && (t.repeatEvery === "week" || t.repeatEvery === "month");
// const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"}`;
// const monthDaysText = (days = []) => [...days].sort((a, b) => a - b).map(ordinal).join(", ");
// const occursOn = (t, day) => {
//   // Sunday — skip pannadhu / vera date ku maathunadhu
//   if ((t.occSkip || []).includes(day)) return false;
//   if ((t.occMove || []).some((m) => m.to === day)) return true;
//   if ((t.occMove || []).some((m) => m.from === day)) return false;
//   if (t.manualDate && day < t.manualDate) return false;
//   if (t.manualEndDate && day > t.manualEndDate) return false;
//   if (t.repeatEvery === "week") return (t.repeatWeekdays || []).includes(weekdayOf(day));
//   const [y, m, d] = day.split("-").map(Number);
//   const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
//   return (t.repeatMonthDays || []).some((n) => Math.min(n, last) === d);
// };
// // from la irundhu adutha "count" occurrence dates (max 400 naal paakkum)
// const nextOccurrences = (t, from, count = 3) => {
//   const out = [];
//   // End date irundhaa adhu varaikkum (max 5 varusham), illana 400 naal
//   const maxDays = t.manualEndDate ? 1830 : 400;
//   for (let d = from, i = 0; i < maxDays && out.length < count; d = addDaysStr(d, 1), i += 1) {
//     if (t.manualEndDate && d > t.manualEndDate) break;
//     if (occursOn(t, d)) out.push(d);
//   }
//   return out;
// };
// const occText = (t) =>
//   `${t.repeatEvery === "week" ? `Every ${wdText(t.repeatWeekdays || [])}` : `Every month on the ${monthDaysText(t.repeatMonthDays || [])}`}, from ${fmtDayW(t.manualDate, true)}${t.manualEndDate ? ` to ${fmtDayW(t.manualEndDate, true)}` : ""}`;

// // Manual range: "From 10 Dec to 15 Dec" / "On 10 Dec" / "Every Friday, 4 Dec to 25 Dec"
// const rangeText = (from, to, wd = []) =>
//   to && to > from ? (wd.length ? `Every ${wdText(wd)}, ${fmtDayW(from, true)} to ${fmtDayW(to, true)}` : `From ${fmtDayW(from, true)} to ${fmtDayW(to, true)}`) : `On ${fmtDayW(from, true)}`;
// // Remind dates list → 3+ naal na range aa kaattu
// const remindText = (dates) => {
//   const d = [...(dates || [])].sort();
//   const daily = d.every((x, i) => i === 0 || addDaysStr(d[i - 1], 1) === x);
//   if (d.length > 2 && daily) return `${fmtDayW(d[0], true)} to ${fmtDayW(d[d.length - 1], true)} (daily)`;
//   // Idaiyila naal vittadhu (eg. Sunday skip) — 8 varaikkum ellaa date um kaattu, theliva theriyanum
//   if (d.length > 2 && d.length <= 8) return d.map((x) => fmtDay(x, x === d[d.length - 1])).join(", ");
//   if (d.length > 2) return `${fmtDayW(d[0], true)} to ${fmtDayW(d[d.length - 1], true)} (${d.length} days)`;
//   return d.map((x) => fmtDayW(x, true)).join(" and ");
// };
// const rangeDays = (from, to) => {
//   if (!from) return [];
//   const out = [];
//   for (let d = from; d <= (to && to > from ? to : from) && out.length < 62; d = addDaysStr(d, 1)) out.push(d);
//   return out;
// };

// // Moonu vagai — colour + label
// const KINDS = [
//   { key: "once", label: "One time", hint: "Reminds once, X days before trip or vendor start", icon: Clock, bar: "bg-emerald-500", soft: "bg-emerald-50 text-emerald-800", ring: "ring-emerald-200", badge: "green" },
//   { key: "repeat", label: "Repeat", hint: "Reminds on 2 days: X and X-1 days before trip or vendor start", icon: Repeat, bar: "bg-blue-500", soft: "bg-blue-50 text-blue-800", ring: "ring-blue-200", badge: "blue" },
//   { key: "manual", label: "Manual", hint: "Reminds on a fixed date, or every day in a date range", icon: CalendarDays, bar: "bg-violet-500", soft: "bg-violet-50 text-violet-800", ring: "ring-violet-200", badge: "violet" },
//   { key: "occurrence", label: "Occurrence basis", hint: "Every week or every month on picked days. Each time is a separate task.", icon: Repeat, bar: "bg-amber-500", soft: "bg-amber-50 text-amber-800", ring: "ring-amber-200", badge: "amber" },
//   { key: "dynamic", label: "Dynamic", hint: "Dates are picked for each trip when you assign it", icon: CalendarClock, bar: "bg-teal-500", soft: "bg-teal-50 text-teal-800", ring: "ring-teal-200", badge: "teal" },
// ];
// const addDaysStr = (day, n) => {
//   const [y, m, d] = String(day).split("-").map(Number);
//   const dt = new Date(Date.UTC(y, m - 1, d + n));
//   return dt.toISOString().slice(0, 10);
// };
// // Endha date vechu count — "Trip start" / "Vendor start"
// const baseLabel = (t) => (t.baseOn === "vendor" ? "Vendor start" : "Trip start");
// const BaseBadge = ({ t }) => (t.type === "manual" || t.kind === "manual" || t.type === "dynamic" || t.kind === "dynamic" ? null : <Badge color={t.baseOn === "vendor" ? "violet" : "blue"}>{baseLabel(t)}</Badge>);
// const isDyn = (t) => t?.type === "dynamic";
// const kindOf = (t) => (isOcc(t) ? "occurrence" : isDyn(t) ? "dynamic" : t.type === "manual" ? "manual" : t.mode === "repeat" ? "repeat" : "once");
// const KIND = Object.fromEntries(KINDS.map((k) => [k.key, k]));

// const rulePreview = (f) => {
//   if (f.type === "dynamic") return "No date here. When you assign it, select one or more trips and enter the from and to dates for each trip. If the trip start date changes later, the dates move with it.";
//   if (f.type === "occurrence") {
//     const days = f.repeatEvery === "week" ? f.repeatWeekdays || [] : f.repeatMonthDays || [];
//     if (!days.length) return f.repeatEvery === "week" ? "Pick the day(s) of the week." : "Pick the date(s) of the month.";
//     if (!f.manualDate) return "Pick the start date.";
//     if (f.manualEndDate && f.manualEndDate < f.manualDate) return "End date must be on or after the start date.";
//     const t = { ...f, type: "manual" };
//     // End date irundhaa — end date varaikkum ellaa thadavaiyum (count sariyaa varanum; max 10 varusham)
//     const next = f.manualEndDate
//       ? (() => {
//           const out = [];
//           const till = f.manualEndDate < addDaysStr(f.manualDate, 3653) ? f.manualEndDate : addDaysStr(f.manualDate, 3653);
//           for (let d = f.manualDate; d <= till; d = addDaysStr(d, 1)) if (occursOn(t, d)) out.push(d);
//           return out;
//         })()
//       : nextOccurrences(t, f.manualDate, 3);
//     if (!next.length) return "None of the picked days fall between the start and end dates.";
//     const what = f.repeatEvery === "week" ? `every ${wdText(f.repeatWeekdays)}` : `every month on the ${monthDaysText(f.repeatMonthDays)}`;
//     const list = (ds) => ds.map((d) => fmtDayW(d, true)).join(", ");
//     if (f.manualEndDate) {
//       const shown = next.length > 12 ? `${list(next.slice(0, 12))} and ${next.length - 12} more` : list(next);
//       return `Reminds ${what} until ${fmtDay(f.manualEndDate)}: ${next.length} time${next.length === 1 ? "" : "s"}, each a separate task. ${shown}.`;
//     }
//     return `Reminds ${what}, with no end date. Each time is a separate task. Next: ${list(next)}, and so on.`;
//   }
//   if (f.type === "manual") {
//     if (!f.manualDate) return "Pick the from date. The to date is optional.";
//     if (f.manualEndDate && f.manualEndDate < f.manualDate) return "To date must be on or after the from date.";
//     if (f.manualEndDate && f.manualEndDate > f.manualDate && f.manualWeekdays?.length) {
//       const ds = manualDates(f.manualDate, f.manualEndDate, f.manualWeekdays);
//       if (!ds.length) return `No ${wdText(f.manualWeekdays)} between these dates. Pick other days or dates.`;
//       return `Reminds every ${wdText(f.manualWeekdays)} from ${fmtDay(f.manualDate)} to ${fmtDay(f.manualEndDate)}: ${ds.length} day${ds.length === 1 ? "" : "s"}, first on ${fmtDayW(ds[0], true)}.`;
//     }
//     return f.manualEndDate && f.manualEndDate > f.manualDate
//       ? `Reminds every day from ${fmtDay(f.manualDate)} to ${fmtDay(f.manualEndDate)}.`
//       : `Reminds on ${fmtDay(f.manualDate)}.`;
//   }
//   const n = Number(f.daysBefore);
//   const base = f.baseOn === "vendor" ? "vendor start date" : "trip start date";
//   if (f.daysBefore === "" || !Number.isInteger(n) || n < 0) return `Type how many days before the ${base}.`;
//   if (f.mode === "repeat") return n === 0 ? `Reminds on the ${base} only.` : `Reminds ${n} and ${n - 1} days before the ${base} of every trip.`;
//   return n === 0 ? `Reminds on the ${base}.` : `Reminds ${n} day${n === 1 ? "" : "s"} before the ${base} of every trip.`;
// };

// const Segmented = ({ value, onChange, options, label }) => (
//   <div className="flex w-full flex-col gap-1 rounded-xl border border-gray-300 bg-white p-1 sm:inline-flex sm:w-auto sm:flex-row sm:gap-0" role="radiogroup" aria-label={label}>
//     {options.map((o) => (
//       <button
//         key={o.value}
//         type="button"
//         role="radio"
//         aria-checked={value === o.value}
//         onClick={() => onChange(o.value)}
//         className={`flex-1 rounded-lg px-2 py-2 text-[13.5px] font-semibold sm:flex-initial sm:px-4 sm:py-1.5 ${value === o.value ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
//       >
//         {o.label}
//       </button>
//     ))}
//   </div>
// );

// const typeBadge = (t) => {
//   const k = KIND[kindOf(t)];
//   return <Badge color={k.badge}>{isOcc(t) ? "Occurrence basis" : isDyn(t) ? "Dynamic" : t.type === "manual" ? "Manual" : `Automatic · ${k.label.toLowerCase()}`}</Badge>;
// };
// // "20 days before trip · next 18 Dec 2026 (NEP03)"
// const whenText = (t) => (isOcc(t) ? occText(t) : isDyn(t) ? "Dates are picked when you assign it to a trip" : t.type === "manual" ? rangeText(t.manualDate, t.manualEndDate, t.manualWeekdays || []) : t.rule);

// // ════════════════════════ New task (create / edit) ════════════════════════
// function NewTaskTab({ api, editing, staff = [], onDone, onDirty }) {
//   const [f, setF] = useState(blankTask);
//   const base = useRef(JSON.stringify(blankTask)); // form open pannumbodhu irundha maadhiri — idhula irundhu maarinaa "save pannala"
//   const [saving, setSaving] = useState(false);
//   const [askOff, setAskOff] = useState(null); // Sunday — save ku munnaadi confirm (list)
//   useEffect(() => {
//     const init =
//       editing
//         ? {
//             title: editing.title, description: editing.description || "", type: isOcc(editing) ? "occurrence" : editing.type, mode: editing.mode || "once", baseOn: editing.baseOn || "trip", daysBefore: editing.daysBefore ?? "",
//             manualDate: editing.manualDate || "", manualEndDate: editing.manualEndDate || "", manualWeekdays: editing.manualWeekdays || [],
//             repeatEvery: editing.repeatEvery || "week", repeatWeekdays: editing.repeatWeekdays || [], repeatMonthDays: editing.repeatMonthDays || [],
//             occSkip: editing.occSkip || [], occMove: editing.occMove || [],
//             defaultStaff: editing.defaultStaff || [],
//           }
//         : blankTask;
//     base.current = JSON.stringify(init);
//     setF(init);
//   }, [editing]);
//   useEffect(() => {
//     onDirty?.("new", JSON.stringify(f) !== base.current);
//   }, [f, onDirty]);
//   useEffect(() => () => onDirty?.("new", false), [onDirty]);
//   const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));
//   // Occurrence ku start date default inniku
//   const setType = (v) => {
//     if (v !== "dynamic") lastStatic.current = v;
//     setF((x) => ({ ...x, type: v, ...(v === "occurrence" && !x.manualDate ? { manualDate: todayIST() } : {}) }));
//   };
//   // Static ku thirumba vandhaa — munnaadi select panna type (Automatic / Manual / Occurrence)
//   const lastStatic = useRef("auto");
//   const toggleIn = (k, n) => setF((x) => ({ ...x, [k]: (x[k] || []).includes(n) ? x[k].filter((y) => y !== n) : [...(x[k] || []), n] }));

//   // ─── Sunday ───
//   // Occurrence — varappogum thadavaigal la (end date varaikkum, illana adutha 1 varusham) Sunday — skip / vera date
//   //   End date irundhaa adhu varaikkum (max 5 varusham), illana adutha 1 varusham
//   const occFrom = f.manualDate > todayIST() ? f.manualDate : todayIST();
//   const occTill = f.manualEndDate ? (f.manualEndDate < addDaysStr(occFrom, 1826) ? f.manualEndDate : addDaysStr(occFrom, 1826)) : addDaysStr(occFrom, 365);
//   const occRaw = (() => {
//     if (!(f.type === "occurrence" && f.manualDate && (f.repeatEvery === "week" ? f.repeatWeekdays?.length : f.repeatMonthDays?.length))) return [];
//     const t = { ...f, type: "manual", occSkip: [], occMove: [] };
//     const out = [];
//     for (let d = occFrom; d <= occTill; d = addDaysStr(d, 1)) if (occursOn(t, d)) out.push(d);
//     return out;
//   })();
//   const occOffs = occRaw.filter((d) => offDay(d));
//   const moveOf = (d) => (f.occMove || []).find((m) => m.from === d)?.to || "";
//   const occOpen = occOffs.filter((d) => !(f.occSkip || []).includes(d) && !moveOf(d));
//   const setOcc = (d, v) =>
//     setF((x) => ({
//       ...x,
//       occSkip: v === "skip" ? [...new Set([...(x.occSkip || []), d])] : (x.occSkip || []).filter((y) => y !== d),
//       occMove: [...(x.occMove || []).filter((m) => m.from !== d), ...(v && v !== "skip" ? [{ from: d, to: v }] : [])],
//     }));
//   // Manual / One date — Sunday la irundhaa
//   const manualOffs = f.type === "manual" && f.manualDate ? manualDates(f.manualDate, f.manualEndDate, []).filter((d) => offDay(d)) : [];
//   const offsToAsk = f.type === "occurrence" ? occOpen : manualOffs;

//   const save = async (e, sure = false) => {
//     e?.preventDefault?.();
//     if (!f.title.trim()) return toast.error("Please enter the task title.");
//     if (!sure && offsToAsk.length) return setAskOff(offsToAsk);
//     setAskOff(null);
//     setSaving(true);
//     const body =
//       f.type === "occurrence"
//         ? { ...f, daysBefore: undefined, manualWeekdays: [], defaultStaff: [], repeatWeekdays: f.repeatEvery === "week" ? f.repeatWeekdays : [], repeatMonthDays: f.repeatEvery === "month" ? f.repeatMonthDays : [] }
//         : f.type === "dynamic"
//           ? { title: f.title, description: f.description, type: "dynamic", defaultStaff: f.defaultStaff || [] } // Dynamic — date Assign la
//           : { ...f, daysBefore: f.type === "auto" ? Number(f.daysBefore) : undefined, manualWeekdays: [], repeatEvery: "", repeatWeekdays: [], repeatMonthDays: [] }; // Manual = every day (kizhamai ku Occurrence basis)
//     const r = editing ? await api.put(`/templates/${editing._id}`, body) : await api.post("/templates", body);
//     setSaving(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(editing ? "Task updated." : "Task created.");
//     base.current = JSON.stringify(blankTask);
//     setF(blankTask);
//     onDone();
//   };

//   return (
//     <Card title={editing ? `Edit task · ${editing.title}` : "New task"} className="max-w-2xl">
//       <form onSubmit={save} className="space-y-5">
//         <Field label="Task title">
//           <input className={inputCls} value={f.title} onChange={set("title")} placeholder="e.g. Book hotel rooms" maxLength={150} />
//         </Field>
//         <Field label="Details (optional)">
//           <textarea className={inputCls} rows={2} value={f.description} onChange={set("description")} maxLength={1000} />
//         </Field>
//         <div className="grid gap-5 sm:grid-cols-2">
//           {/* Static (Automatic / Manual / Occurrence basis — date task laye) · Dynamic (date Assign la, trip ku) */}
//           <div className="sm:col-span-2">
//             <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Static or dynamic</span>
//             <Segmented
//               label="Static or dynamic"
//               value={f.type === "dynamic" ? "dynamic" : "static"}
//               onChange={(g) => setType(g === "dynamic" ? "dynamic" : lastStatic.current || "auto")}
//               options={[
//                 { value: "static", label: "Static" },
//                 { value: "dynamic", label: "Dynamic" },
//               ]}
//             />
//             <p className="mt-1 text-[12.5px] text-gray-500">
//               {f.type === "dynamic"
//                 ? "Only the title and employees here. You pick the dates for each trip when you assign it."
//                 : "The dates are set here: counted from the trip, a fixed date, or every week or month."}
//             </p>
//           </div>
//           {f.type !== "dynamic" && (
//           <div className="sm:col-span-2">
//             <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Type</span>
//             <Segmented
//               label="Task type"
//               value={f.type}
//               onChange={setType}
//               options={[
//                 { value: "auto", label: "Automatic" },
//                 { value: "manual", label: "Manual" },
//                 { value: "occurrence", label: "Occurrence basis" },
//               ]}
//             />
//             <p className="mt-1 text-[12.5px] text-gray-500">
//               {f.type === "auto"
//                 ? "Counts back from the trip start date or the vendor start date."
//                 : f.type === "occurrence"
//                   ? "Repeats every week or every month, like salary on the 5th or a Friday review."
//                   : "Fixed date or date range, not counted from the trip date."}
//             </p>
//           </div>
//           )}
//           {f.type === "occurrence" && (
//             <div>
//               <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Repeats</span>
//               <Segmented
//                 label="Repeats"
//                 value={f.repeatEvery}
//                 onChange={set("repeatEvery")}
//                 options={[
//                   { value: "week", label: "Every week" },
//                   { value: "month", label: "Every month" },
//                 ]}
//               />
//             </div>
//           )}
//           {f.type === "auto" && (
//             <div>
//               <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Remind</span>
//               <Segmented
//                 label="Remind"
//                 value={f.mode}
//                 onChange={set("mode")}
//                 options={[
//                   { value: "once", label: "One time" },
//                   { value: "repeat", label: "Repeat (2 days)" },
//                 ]}
//               />
//             </div>
//           )}
//         </div>
//         {f.type === "occurrence" ? (
//           <div className="space-y-4">
//             {f.repeatEvery === "week" ? (
//               <div>
//                 <p className="mb-1.5 text-[13px] font-semibold text-gray-700">On these days</p>
//                 <div className="flex flex-wrap gap-1.5">
//                   {WEEK.map(([n, l]) => {
//                     const on = (f.repeatWeekdays || []).includes(n);
//                     return (
//                       <button key={n} type="button" aria-pressed={on} onClick={() => toggleIn("repeatWeekdays", n)}
//                         className={`w-12 rounded-lg border py-1.5 text-[13px] font-semibold transition ${on ? "border-amber-500 bg-amber-50 text-amber-900" : "border-gray-300 bg-white text-gray-700 hover:border-amber-400"}`}>
//                         {l}
//                       </button>
//                     );
//                   })}
//                 </div>
//                 <p className="mt-1 text-[12.5px] text-gray-500">Pick one or more days. Example: Fri for a weekly room allocation review.</p>
//               </div>
//             ) : (
//               <div>
//                 <p className="mb-1.5 text-[13px] font-semibold text-gray-700">On these dates</p>
//                 <div className="grid max-w-sm grid-cols-7 gap-1.5" role="group" aria-label="Dates of the month">
//                   {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => {
//                     const on = (f.repeatMonthDays || []).includes(n);
//                     return (
//                       <button key={n} type="button" aria-pressed={on} onClick={() => toggleIn("repeatMonthDays", n)}
//                         className={`h-9 rounded-lg border text-[13px] font-semibold tabular-nums transition ${on ? "border-amber-500 bg-amber-50 text-amber-900" : "border-gray-300 bg-white text-gray-700 hover:border-amber-400"}`}>
//                         {n}
//                       </button>
//                     );
//                   })}
//                 </div>
//                 <p className="mt-1 text-[12.5px] text-gray-500">Example: 5 for salary on the 5th of every month. If a month is shorter (29, 30, 31), the last day of that month is used.</p>
//               </div>
//             )}
//             <div className="grid gap-4 sm:grid-cols-2">
//               <Field label="Start date">
//                 <input type="date" className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
//               </Field>
//               <Field label="End date (optional)" hint="Leave empty to keep repeating.">
//                 <input type="date" min={f.manualDate || todayIST()} className={inputCls} value={f.manualEndDate} onChange={set("manualEndDate")} />
//               </Field>
//             </div>
//             {occOffs.length > 0 && (
//               <div className="rounded-xl border border-red-200 bg-red-50 p-3">
//                 <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
//                   <p className="text-[13.5px] font-bold text-red-800">
//                     {occOffs.length} date{occOffs.length === 1 ? " falls" : "s fall"} on a Sunday {f.manualEndDate ? `till ${fmtDay(occTill)}` : "in the next year"}
//                   </p>
//                   {occOpen.length > 1 && (
//                     <button type="button" className="text-[12.5px] font-semibold text-red-700 underline" onClick={() => setF((x) => ({ ...x, occSkip: [...new Set([...(x.occSkip || []), ...occOpen])] }))}>
//                       Skip all {occOpen.length}
//                     </button>
//                   )}
//                 </div>
//                 <ul className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
//                   {occOffs.map((d) => {
//                     const skip = (f.occSkip || []).includes(d);
//                     const to = moveOf(d);
//                     return (
//                       <li key={d} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[12.5px] text-gray-800">
//                         <span className={`w-40 font-semibold ${skip || to ? "text-gray-400 line-through" : ""}`}>{fmtDayW(d, true)}</span>
//                         <OffTag d={d} />
//                         {skip ? (
//                           <>
//                             <b className="text-gray-600">Skipped. No task on this day.</b>
//                             <button type="button" className="font-semibold text-red-700 underline" onClick={() => setOcc(d, "")}>Undo</button>
//                           </>
//                         ) : (
//                           <>
//                             <label className="inline-flex items-center gap-1">
//                               {to ? "Moved to" : "Change to"}
//                               <input type="date" value={to || d} onChange={(e) => setOcc(d, e.target.value && e.target.value !== d ? e.target.value : "")} title="Opens on this date. Pick the new date." className="rounded-md border border-gray-300 px-1.5 py-0.5 text-[12px]" />
//                             </label>
//                             {to && offDay(to) && <OffTag d={to} />}
//                             {to ? (
//                               <button type="button" className="font-semibold text-red-700 underline" onClick={() => setOcc(d, "")}>Undo</button>
//                             ) : (
//                               <button type="button" className="font-semibold text-red-700 underline" onClick={() => setOcc(d, "skip")}>Skip this day</button>
//                             )}
//                           </>
//                         )}
//                       </li>
//                     );
//                   })}
//                 </ul>
//                 {f.manualEndDate && f.manualEndDate > occTill && (
//                   <p className="mt-2 text-[12px] text-red-800">Checked for the next 5 years (till {fmtDay(occTill)}).</p>
//                 )}
//               </div>
//             )}
//           </div>
//         ) : f.type === "dynamic" ? null : f.type === "auto" ? (
//           <div className="grid gap-5 sm:grid-cols-2">
//             <div>
//               <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Count from</span>
//               <Segmented
//                 label="Count from"
//                 value={f.baseOn}
//                 onChange={set("baseOn")}
//                 options={[
//                   { value: "trip", label: "Trip start date" },
//                   { value: "vendor", label: "Vendor start date" },
//                 ]}
//               />
//               <p className="mt-1 text-[12.5px] text-gray-500">Both dates come from Tour Costing.</p>
//             </div>
//             <Field label={f.baseOn === "vendor" ? "Days before vendor start" : "Days before trip start"}>
//               <input type="number" inputMode="numeric" min="0" max="365" className={`${inputCls} !w-40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`} value={f.daysBefore} onChange={set("daysBefore")} onWheel={(e) => e.currentTarget.blur()} placeholder="30" />
//             </Field>
//           </div>
//         ) : (
//           <div className="grid gap-4 sm:grid-cols-2">
//             <Field label="From date">
//               <input type="date" min={todayIST()} className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
//             </Field>
//             <Field label="To date (optional)" hint="Leave empty for one day only. Up to 62 days. For every week or every month, use Occurrence basis.">
//               <input type="date" min={f.manualDate || todayIST()} className={inputCls} value={f.manualEndDate} onChange={set("manualEndDate")} />
//             </Field>
//             {manualOffs.length > 0 && (
//               <p className="flex flex-wrap items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-[13px] font-medium text-red-800 sm:col-span-2">
//                 {manualOffs.length === 1 && !(f.manualEndDate && f.manualEndDate > f.manualDate) ? "This date falls on" : `${manualOffs.length} of these days fall on a Sunday:`}
//                 {manualOffs.slice(0, 6).map((d) => (
//                   <span key={d} className="inline-flex items-center gap-1">
//                     {manualOffs.length > 1 || (f.manualEndDate && f.manualEndDate > f.manualDate) ? <b>{fmtDayW(d, true)}</b> : null}
//                     <OffTag d={d} />
//                   </span>
//                 ))}
//                 {manualOffs.length > 6 && <span>and {manualOffs.length - 6} more</span>}
//               </p>
//             )}
//           </div>
//         )}
//         {f.type !== "occurrence" && (
//           <Block
//             label="Assign to (optional)"
//             hint={
//               f.type === "auto"
//                 ? "When you assign a trip, this task goes to these employees. You can change it for one assign in the Assign tab."
//                 : f.type === "dynamic"
//                   ? "When you assign it to a trip, these employees are filled in. You can change them in the Assign tab."
//                 : "When you assign it (with or without a trip), this task goes to these employees. You can change it for one assign in the Assign tab."
//             }
//           >
//             <StaffMultiSelect staff={staff} value={f.defaultStaff || []} onChange={(v) => setF((x) => ({ ...x, defaultStaff: v }))} placeholder="Select employees" />
//           </Block>
//         )}
//         <p className="rounded-xl bg-blue-50 px-3 py-2 text-[13.5px] font-medium text-blue-800">{rulePreview(f)}</p>
//         {editing && (
//           <p className="text-[12.5px] text-gray-500">
//             {f.type === "occurrence"
//               ? "Start and end date changes apply to employees you give it to from now on; employees who already have it keep their dates. Day changes apply to everyone from today: upcoming tasks on days you removed are taken off, completed ones stay."
//               : f.type === "dynamic"
//                 ? "Employee changes apply to trips you assign from now on. Tasks already given to staff stay as they are."
//               : "Date and employee changes apply to trips you assign from now on. Tasks already given to staff keep their dates and employees."}
//           </p>
//         )}
//         <div className="flex gap-2">
//           <Btn type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save task" : "Create task"}</Btn>
//           {editing && (
//             <Btn kind="light" onClick={() => onDone()}>Cancel</Btn>
//           )}
//         </div>
//       </form>
//       {askOff && (
//         <Modal
//           title="Some dates fall on a Sunday"
//           onClose={() => setAskOff(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setAskOff(null)}>Go back</Btn>
//               <Btn onClick={() => save(null, true)} disabled={saving}>{saving ? "Saving…" : "Save anyway"}</Btn>
//             </>
//           }
//         >
//           <ul className="space-y-1 text-[14px] text-gray-800">
//             {askOff.slice(0, 10).map((d) => (
//               <li key={d} className="flex flex-wrap items-center gap-2">
//                 <b>{fmtDayW(d, true)}</b> <OffTag d={d} />
//               </li>
//             ))}
//             {askOff.length > 10 && <li className="text-gray-500">and {askOff.length - 10} more</li>}
//           </ul>
//           <p className="text-[13.5px] text-gray-600">
//             {f.type === "occurrence" ? "Go back to skip these dates or move them to another day, or save to keep them." : "Go back to pick another date, or save to keep it."}
//           </p>
//         </Modal>
//       )}
//     </Card>
//   );
// }

// // Field maadhiri, aanaa <div> — ulla dropdown / checkbox list irundhaa <label> click ah kozhappum
// const Block = ({ label, hint, children }) => (
//   <div>
//     <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
//     {children}
//     {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
//   </div>
// );

// // "Assigned to: Ravi, Priya" — automatic / manual = default employees; occurrence = ippo yaarukku pogudhu
// const nameOf = (x) => `${x.fullName}${x.inactive ? " (inactive)" : ""}`;
// const AssignedCol = ({ t }) => {
//   const occ = isOcc(t);
//   const list = occ ? t.givenTo || [] : t.defaultStaffList || [];
//   return (
//     <div className="w-full min-[1180px]:w-60 min-[1180px]:shrink-0">
//       <p className="text-[12px] font-semibold text-gray-500">{occ ? "Given to" : "Assigned to"}</p>
//       {list.length && occ ? (
//         // Occurrence — ovvoruthar ku avanga from – to (task la ippo ulla date la irundhu vera na kaattum)
//         <ul className="space-y-0.5">
//           {list.map((x) => {
//             const more = (x.more || []).filter((p) => p?.from);
//             const own = more.length > 0 || (x.from || "") !== (t.manualDate || "") || (x.to || "") !== (t.manualEndDate || "");
//             const span = (p) => `${fmtDay(p.from)}${p.to ? ` to ${fmtDay(p.to)}` : " onwards"}`;
//             return (
//               <li key={x._id} className="text-[13.5px] leading-snug">
//                 <span className="font-semibold text-gray-900">{nameOf(x)}</span>
//                 {own && x.from && <span className="block text-[12px] text-gray-500">{span(x)}</span>}
//                 {more.map((p) => (
//                   <span key={p.from} className="block text-[12px] text-gray-500">and {span(p)}</span>
//                 ))}
//               </li>
//             );
//           })}
//         </ul>
//       ) : list.length ? (
//         <p className="text-[13.5px] font-semibold text-gray-900">{list.map(nameOf).join(", ")}</p>
//       ) : (
//         <p className="text-[13px] text-amber-700" title={occ ? "Give it in the Assign tab." : "Set it in Edit, or pick employees in the Assign tab."}>
//           {occ ? "Not given yet" : "Not set"}
//         </p>
//       )}
//     </div>
//   );
// };

// // ════════════════════════ All created tasks ════════════════════════
// function CreatedTasksTab({ api, templates, reload, onEdit }) {
//   const [offing, setOffing] = useState(null); // Turn off — confirm kettu dhaan
//   const [switching, setSwitching] = useState(false);
//   const doToggle = async (t) => {
//     setSwitching(true);
//     const r = await api.put(`/templates/${t._id}`, { active: !t.active });
//     setSwitching(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(t.active ? "Task turned off. It won't be added to new trips." : "Task turned on.");
//     setOffing(null);
//     reload();
//   };
//   const toggle = (t) => (t.active ? setOffing(t) : doToggle(t));
//   // Delete — mudhalla evlo staff tasks irukku nu kaatti confirm
//   const [del, setDel] = useState(null); // { t, pending, completed, trips }
//   const [deleting, setDeleting] = useState(false);
//   const askDelete = async (t) => {
//     const r = await api.get(`/templates/${t._id}/usage`);
//     if (!r.success) return toast.error(r.message);
//     setDel({ t, ...r.data });
//   };
//   const doDelete = async () => {
//     setDeleting(true);
//     const r = await api.del(`/templates/${del.t._id}`);
//     setDeleting(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setDel(null);
//     reload();
//   };
//   if (!templates) return <Loading />;
//   if (!templates.length) return <Empty>No tasks yet. Create one in the New task tab.</Empty>;

//   return (
//     <div className="space-y-6">
//       {KINDS.map((k) => {
//         const rows = templates.filter((t) => kindOf(t) === k.key);
//         const Icon = k.icon;
//         return (
//           <section key={k.key} className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
//             <span className={`absolute inset-y-0 left-0 w-1.5 ${k.bar}`} aria-hidden="true" />
//             <h3 className={`flex items-start justify-between gap-3 px-5 py-3 sm:items-center sm:px-6 ${k.soft}`}>
//               <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[16px] font-bold">
//                 <Icon size={18} /> {k.label}
//                 <span className="basis-full text-[12.5px] font-medium opacity-80 sm:basis-auto sm:text-[13px]"><span className="hidden sm:inline">· </span>{k.hint}</span>
//               </span>
//               <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[12.5px] font-bold">{rows.length}</span>
//             </h3>
//             {!rows.length ? (
//               <p className="px-5 py-5 text-[13.5px] text-gray-500 sm:px-6">No {k.label.toLowerCase()} tasks.</p>
//             ) : (
//               <ul className="divide-y divide-gray-100">
//                 {rows.map((t) => (
//                   <li key={t._id} className={`flex flex-wrap items-center gap-2 py-4 pl-5 pr-4 sm:gap-3 sm:pl-6 sm:pr-5 ${t.active ? "" : "opacity-60"}`}>
//                     {/* Tablet (1180px keezha) — task info mela full width; Assigned to + buttons keezha (idikkaama) */}
//                     <div className="min-w-0 flex-1 basis-full min-[1180px]:basis-0">
//                       <div className="flex flex-wrap items-center gap-2">
//                         <span className="text-[15px] font-semibold text-gray-900">{t.title}</span>
//                         {typeBadge(t)}
//                         <BaseBadge t={t} />
//                         {!t.active && <Badge>Off</Badge>}
//                       </div>
//                       <p className="text-[13.5px] text-gray-600">{whenText(t)}</p>
//                       {t.description && <p className="mt-0.5 text-[13px] text-gray-500">{t.description}</p>}
//                     </div>
//                     <AssignedCol t={t} />
//                     <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => onEdit(t)}><Pencil size={14} /> Edit</Btn>
//                     <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => toggle(t)}>{t.active ? "Turn off" : "Turn on"}</Btn>
//                     <Btn kind="light" className="px-3 py-1.5 text-[13px] text-red-600 hover:bg-red-50" onClick={() => askDelete(t)} title="Delete this task"><Trash2 size={14} /> Delete</Btn>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </section>
//         );
//       })}

//       {offing && (
//         <Modal
//           title="Turn off this task?"
//           onClose={() => !switching && setOffing(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setOffing(null)} disabled={switching}>Cancel</Btn>
//               <Btn kind="danger" onClick={() => doToggle(offing)} disabled={switching}>{switching ? "Turning off…" : "Yes, turn off"}</Btn>
//             </>
//           }
//         >
//           <div className="rounded-xl bg-gray-50 px-4 py-3">
//             <p className="text-[15px] font-bold text-gray-900">{offing.title}</p>
//             <p className="text-[13px] text-gray-600">{whenText(offing)}</p>
//           </div>
//           <ul className="mt-3 space-y-1.5 text-[14px] text-gray-700">
//             <li>• It won&apos;t be added to new trips, and you can&apos;t assign it until you turn it on again.</li>
//             {isOcc(offing) && <li>• No new dates will be given to staff while it is off.</li>}
//             <li>• Tasks already given to staff stay as they are.</li>
//           </ul>
//           <p className="mt-3 text-[13px] text-gray-500">You can turn it on again anytime.</p>
//         </Modal>
//       )}

//       {del && (
//         <Modal
//           title="Delete this task?"
//           onClose={() => !deleting && setDel(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setDel(null)} disabled={deleting}>Cancel</Btn>
//               <Btn kind="danger" onClick={doDelete} disabled={deleting}><Trash2 size={15} /> {deleting ? "Deleting…" : "Yes, delete"}</Btn>
//             </>
//           }
//         >
//           <div className="rounded-xl bg-gray-50 px-4 py-3">
//             <p className="text-[15px] font-bold text-gray-900">{del.t.title}</p>
//             <p className="text-[13px] text-gray-600">{whenText(del.t)}</p>
//           </div>
//           <ul className="mt-3 space-y-1.5 text-[14px] text-gray-700">
//             <li>• It won't be added to any trip from now on{del.trips ? ` (it's assigned to ${del.trips} trip${del.trips === 1 ? "" : "s"} now)` : ""}.</li>
//             {del.pending > 0 && <li>• <b className="text-red-700">{del.pending} task{del.pending === 1 ? "" : "s"} not yet completed by staff</b> will be removed from their My Tasks page.</li>}
//             {del.completed > 0 && <li>• {del.completed} task{del.completed === 1 ? "" : "s"} already completed by staff will stay in Employee Performance.</li>}
//           </ul>
//           <p className="mt-3 text-[13px] text-gray-500">This can't be undone. To stop it only for a while, use Turn off instead.</p>
//         </Modal>
//       )}
//     </div>
//   );
// }

// // ════════════════════════ Assign tab ════════════════════════
// // Trip — box laye type panni search (combobox). Default "No trip (manual tasks only)".
// function TripSearchSelect({ value, onChange, options, emptyLabel }) {
//   const [open, setOpen] = useState(false);
//   const [find, setFind] = useState("");
//   const [hi, setHi] = useState(0); // keyboard highlight
//   const box = useRef(null);
//   const inp = useRef(null);
//   useEffect(() => {
//     if (!open) return undefined;
//     const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
//     document.addEventListener("mousedown", close);
//     return () => document.removeEventListener("mousedown", close);
//   }, [open]);
//   const f = find.trim().toLowerCase();
//   const all = [{ value: "", label: emptyLabel, search: emptyLabel.toLowerCase() }, ...options];
//   const shown = f ? options.filter((o) => o.search.includes(f)) : all;
//   const cur = options.find((o) => o.value === value);
//   const pick = (v) => { onChange(v); setOpen(false); setFind(""); inp.current?.blur(); };
//   const onKey = (e) => {
//     if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, shown.length - 1)); }
//     else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
//     else if (e.key === "Enter") { e.preventDefault(); if (open && shown[hi]) pick(shown[hi].value); }
//     else if (e.key === "Escape") { setOpen(false); setFind(""); inp.current?.blur(); }
//   };
//   return (
//     <div ref={box} className="relative">
//       <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
//       <input
//         ref={inp}
//         role="combobox"
//         aria-expanded={open}
//         aria-autocomplete="list"
//         className={`${inputCls} pl-10 pr-16 ${!open && !cur ? "placeholder:text-gray-800" : ""}`}
//         value={open ? find : cur ? cur.label : ""}
//         placeholder={open ? "Type trip code, tour name or month" : emptyLabel}
//         onFocus={() => { setOpen(true); setFind(""); setHi(0); }}
//         onChange={(e) => { setFind(e.target.value); setOpen(true); setHi(0); }}
//         onKeyDown={onKey}
//       />
//       {value && !open && (
//         <button type="button" onClick={() => onChange("")} title="Back to no trip (manual tasks only)" aria-label="Clear trip"
//           className="absolute right-9 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
//           <X size={15} />
//         </button>
//       )}
//       <ChevronDown size={16} className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 transition ${open ? "rotate-180" : ""}`} />
//       {open && (
//         <ul className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg" role="listbox">
//           {shown.map((o, i) => (
//             <li key={o.value || "none"}>
//               <button type="button" role="option" aria-selected={o.value === value} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o.value)} onMouseEnter={() => setHi(i)}
//                 className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] ${i === hi ? "bg-gray-50" : ""} ${o.value === value ? "font-semibold text-green-800" : o.value ? "text-gray-800" : "text-gray-600"}`}>
//                 {o.value === value ? <Check size={15} className="shrink-0" /> : <span className="w-[15px] shrink-0" />}
//                 <span className="min-w-0 flex-1 truncate" title={o.label}>{o.label}</span>
//               </button>
//             </li>
//           ))}
//           {f && !shown.length && <li className="px-3 py-3 text-[13px] text-gray-500">No trip matches “{find.trim()}”.</li>}
//         </ul>
//       )}
//     </div>
//   );
// }

// function AssignTab({ api, templates, staff, visit = 0, onDirty }) {
//   // Sunday date — skip illa vera date: { "tplId|tripKey|date": "skip" | "YYYY-MM-DD" }
//   const [dateFix, setDateFix] = useState({});
//   const [tripIds, setTripIds] = useState([]); // pala trips select pannalaam — [] = trip illaama (manual / occurrence)
//   const tripId = tripIds.join(","); // "" = trip illa (flag + key)
//   const [allTrips, setAllTrips] = useState([]);
//   useEffect(() => {
//     api.get("/costings").then((r) => r.success && setAllTrips(r.data));
//   }, [api]);
//   // Pazhaya tours (Tour Costing ku munnaadi Add Tour la create pannadhu) — Available / Booking Closed mattum
//   const [oldTours, setOldTours] = useState([]);
//   const [oldKey, setOldKey] = useState(0);
//   useEffect(() => {
//     api.get("/old-tours").then((r) => r.success && setOldTours(r.data));
//   }, [api, oldKey, visit]);
//   // Pazhaya tours — Tour Costing trips ku apram (date paakkaadhu; Available / Booking Closed mattum)
//   // (tripPickOptions keezha — tripOptions apram)
//   // Dropdown: cancel aagaadha, inniku / apram start aagura trips (date order)
//   const tripOptions = useMemo(() => {
//     const from = addDaysStr(todayIST(), -1);
//     return allTrips.filter((t) => t.status !== "Cancelled" && t.tripStartDate >= from).sort((a, b) => a.tripStartDate.localeCompare(b.tripStartDate));
//   }, [allTrips]);
//   const tripPickOptions = useMemo(
//     () => [
//       // "New trip" = Tour Costing la create pannadhu · "Old trip" = Tour Costing ku munnaadi Add Tour la create pannadhu
//       ...tripOptions.map((t) => ({ value: t._id, group: "New trips (Tour Costing)", text: `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`, sub: `Starts ${fmtDay(t.tripStartDate)}` })),
//       ...oldTours.map((o) => ({ value: `old:${o._id}`, group: "Old trips (Add Tour)", text: o.title, sub: `Starts ${fmtDay(o.tripStartDate)} · ${o.soldOut ? "Sold out" : o.bookingClosed ? "Booking closed" : "Available"}` })),
//     ],
//     [tripOptions, oldTours],
//   );
//   // tripIds la "old:<tourId>" = pazhaya tour
//   const isOldId = (id) => String(id).startsWith("old:");
//   const realTripIds = tripIds.filter((id) => !isOldId(id));
//   const oldPicked = tripIds.filter(isOldId).map((id) => oldTours.find((o) => `old:${o._id}` === id)).filter(Boolean);
//   const trips = useMemo(
//     () => [
//       ...realTripIds.map((id) => allTrips.find((t) => t._id === id)).filter(Boolean),
//       ...oldPicked.map((o) => ({ _id: o.linkId || `old:${o._id}`, tripCode: o.tripCode || "Old tour", variantName: o.title, tripStartDate: o.tripStartDate, vendorStartDate: "", old: true })),
//     ],
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//     [tripIds.join(","), allTrips, oldTours],
//   );
//   const trip = trips.length === 1 ? trips[0] : null;
//   const [picked, setPicked] = useState([]);
//   const [people, setPeople] = useState([]);
//   const [saving, setSaving] = useState(false);
//   const active = useMemo(() => (templates || []).filter((t) => t.active), [templates]);
//   // Default — trip select pannaa ellaa task um tick (Dynamic thavira — adhukku date kudukkanum). Venaam-na untick pannikalaam.
//   //   Trip illaama um (No trip) — manual + occurrence ellaam default tick. Venaam na untick.
//   const allIds = active.filter((t) => !isDyn(t)).map((t) => t._id).join(",");
//   const hasTrip = tripIds.length > 0;
//   useEffect(() => {
//     setPicked(allIds ? allIds.split(",") : []);
//   }, [allIds, hasTrip]);
//   const togglePick = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
//   // Yaarukku: ovvoru task row la right side la task la set panna employee name mattum (inga maatha mudiyaadhu — All created tasks / All staff tasks la Edit).
//   //   Employee set pannaadha task ku — keezha "3." la select panna employees.
//   // Trip illana — manual + occurrence mattum (automatic ku trip date venum). Trip irundhaa — occurrence illa.
//   const activeIds = useMemo(() => new Set(staff.map((x) => String(x._id))), [staff]);
//   const defsOf = (t) => (isOcc(t) ? [] : (t.defaultStaff || []).map(String).filter((id) => activeIds.has(id)));
//   // Skip — indha assign ku mattum andha employee venaam (task la set pannadhu maaraadhu)
//   const [skipMap, setSkipMap] = useState({}); // { taskId: [staffIds] }
//   const skippedOf = (t) => skipMap[t._id] || [];
//   // Dynamic — row la employees maathalaam (default task la set pannadhu)
//   const [dynWho, setDynWho] = useState({}); // { taskId: [staffIds] }
//   // Trip / employees / dates select pannirundhaa — Assign pannaama page vittu pogumbodhu kekkum
//   useEffect(() => {
//     onDirty?.("assign", tripIds.length > 0 || people.length > 0 || Object.keys(skipMap).length > 0 || Object.keys(dynWho).length > 0);
//   }, [tripIds, people, skipMap, dynWho, onDirty]);
//   const ownWho = (t) => (isDyn(t) ? (dynWho[t._id] ?? defsOf(t)).filter((id) => activeIds.has(id)) : defsOf(t).filter((id) => !skippedOf(t).includes(id))); // indha assign ku pogum
//   // Dynamic — ovvoru trip ku from / to. { taskId: { tripKey: { from, to } } }
//   const [dynDates, setDynDates] = useState({});
//   const dd = (t, tr) => dynDates[t._id]?.[String(tr._id)] || { from: "", to: "" };
//   const setDd = (t, tr, k, val) =>
//     setDynDates((m) => {
//       const cur = { ...(m[t._id]?.[String(tr._id)] || { from: "", to: "" }), [k]: val };
//       if (k === "from" && cur.to && val && cur.to < val) cur.to = ""; // to < from na clear
//       return { ...m, [t._id]: { ...(m[t._id] || {}), [String(tr._id)]: cur } };
//     });
//   // Ore trip ku innum dates (eg. Nepal — pala entrance tickets): extra = [{ from, to, note }]
//   const setExtra = (t, tr, fn) =>
//     setDynDates((m) => {
//       const cur = { ...(m[t._id]?.[String(tr._id)] || { from: "", to: "" }) };
//       cur.extra = fn([...(cur.extra || [])]);
//       return { ...m, [t._id]: { ...(m[t._id] || {}), [String(tr._id)]: cur } };
//     });
//   const addExtra = (t, tr) => setExtra(t, tr, (l) => [...l, { from: "", to: "", note: "" }]);
//   const editExtra = (t, tr, i, k, val) =>
//     setExtra(t, tr, (l) =>
//       l.map((e, n) => {
//         if (n !== i) return e;
//         const c = { ...e, [k]: val };
//         if (k === "from" && c.to && val && c.to < val) c.to = "";
//         return c;
//       }),
//     );
//   const dropExtra = (t, tr, i) => setExtra(t, tr, (l) => l.filter((_, n) => n !== i));
//   const entriesOf = (x) => [x, ...(x.extra || [])]; // ore trip la ellaa dates
//   const toggleSkip = (t, id) => setSkipMap((m) => {
//     const cur = m[t._id] || [];
//     return { ...m, [t._id]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
//   });
//   const usable = (t) => (isOcc(t) ? !tripId : tripId ? true : t.type === "manual");
//   const effPicked = active.filter((t) => usable(t) && picked.includes(t._id)).map((t) => t._id);
//   const pickedT = active.filter((t) => effPicked.includes(t._id));
//   const needPick = pickedT.filter((t) => !ownWho(t).length); // employee illaadha ticked tasks — keezha "3." la select
//   const whoFor = (t) => (ownWho(t).length ? ownWho(t) : people);
//   const allWho = [...new Set(pickedT.flatMap((t) => whoFor(t)))];
//   const nameList = (ids) => staff.filter((x) => ids.includes(String(x._id))).map((x) => x.fullName).join(", ");

//   // ── Preview: indha variant oda trips + already assigned ──
//   const [existing, setExisting] = useState(null);
//   const lastTripRef = useRef(undefined);
//   const [previewKey, setPreviewKey] = useState(0);
//   useEffect(() => {
//     let live = true;
//     // Trip maarinaa mattum loading; assign / tab thirumba vandhaa — pazhaya list kaatti amaidhiyaa update
//     if (lastTripRef.current !== tripId) setExisting(null);
//     lastTripRef.current = tripId;
//     // Trip select pannaa — ellaa active assignments eduthu, select panna trips mattum (pala trips)
//     const keyIds = trips.map((t) => String(t._id)).filter((id) => !isOldId(id)); // pazhaya tour — link irundhaa adhu
//     api.get("/assignments", tripIds.length ? {} : { tripId: "none" }).then((a) => {
//       if (!live) return;
//       const list = a.success ? a.data : [];
//       setExisting(tripIds.length ? list.filter((x) => keyIds.includes(String(x.trip))) : list);
//     });
//     return () => {
//       live = false;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [api, tripId, previewKey, visit, oldTours]);

//   const preview = useMemo(() => {
//     if (!existing) return [];
//     const today = todayIST();
//     const liveTrips = trips;
//     const has = new Set(existing.map((a) => `${a.template?._id}:${a.staff?._id}:${a.trip || "none"}`));
//     // Manual task: ennenna date la already kuduthirukku — adhe date na "Already", vera date na pudhu task
//     const startsOf = new Map(existing.map((a) => [`${a.template?._id}:${a.staff?._id}:${a.trip || "none"}`, a.starts || []]));
//     const givenOf = new Map(existing.map((a) => [`${a.template?._id}:${a.staff?._id}:${a.trip || "none"}`, a.given || []]));
//     // Occurrence — aal oda from – to periods; task oda ippo ulla range overlap aagala na pudhu period ah serum (Already illa)
//     const periodsOf = new Map(existing.filter((a) => a.periods).map((a) => [`${a.template?._id}:${a.staff?._id}:none`, a.periods]));
//     const overlap = (a, b) => (!b.to || a.from <= b.to) && (!a.to || b.from <= a.to);
//     const addShown = new Set();
//     const pickedT = active.filter((t) => effPicked.includes(t._id));
//     const rows = [];
//     pickedT.forEach((tp) => {
//       const dates = isOcc(tp)
//         ? // End date irundhaa ellaa thadavaiyum; illana adutha 3 (apram um thodarum)
//           nextOccurrences(tp, tp.manualDate > today ? tp.manualDate : today, tp.manualEndDate ? 400 : 3).map((d) => ({ date: d, trip: null, end: "" }))
//         : isDyn(tp)
//           ? // Dynamic — ovvoru trip ku Assign la kudutha date
//             liveTrips.flatMap((tr) => {
//               const x = dd(tp, tr);
//               if (x.skip) return []; // indha trip ku skip
//               return entriesOf(x).map((e, n) => (e.from ? { date: e.from, trip: tr, end: e.to && e.to > e.from ? e.to : "", note: (e.note || "").trim(), part: n } : { date: "", trip: tr, noDate: true, part: n }));
//             })
//         : tp.type === "manual"
//           ? // Trip select pannirundhaa — manual task um ovvoru trip ku thani (already check trip wise)
//             (liveTrips.length ? liveTrips : [null]).flatMap((tr) =>
//               tp.manualWeekdays?.length
//                 ? manualDates(tp.manualDate, tp.manualEndDate, tp.manualWeekdays).map((d) => ({ date: d, trip: tr, end: "" }))
//                 : [{ date: tp.manualDate, trip: tr, end: tp.manualEndDate }],
//             )
//           : liveTrips.flatMap((tr) => {
//               const n = Number(tp.daysBefore) || 0;
//               const start = tp.baseOn === "vendor" ? tr.vendorStartDate : tr.tripStartDate;
//               if (!start) return [{ date: "", trip: tr, noVendor: true }]; // vendor date illa
//               const ds = tp.mode === "repeat" && n > 0 ? [addDaysStr(start, -n), addDaysStr(start, -(n - 1))] : [addDaysStr(start, -n)];
//               return ds.map((d) => ({ date: d, trip: tr }));
//             });
//       dates.forEach(({ date, trip, end, noVendor, noDate, note, part = 0 }) => {
//         if (noVendor || noDate) {
//           rows.push({ key: `${tp._id}:${trip._id}:nv:${part}`, date: "9999", end: "", task: tp, trip, already: [], past: false, noVendor, noDate, who: whoFor(tp) });
//           return;
//         }
//         if (!date) return;
//         const keyOf = (sid) => `${tp._id}:${sid}:${trip?._id || "none"}`;
//         const manualOne = (tp.type === "manual" && !isOcc(tp)) || isDyn(tp); // date paarthu "Already" / pudhu task
//         const first = isDyn(tp) ? date : manualOne ? (tp.manualWeekdays?.length ? manualDates(tp.manualDate, tp.manualEndDate, tp.manualWeekdays)[0] : tp.manualDate) : "";
//         const occAdd = isOcc(tp)
//           ? whoFor(tp).filter((sid) => has.has(keyOf(sid)) && periodsOf.has(keyOf(sid)) && !periodsOf.get(keyOf(sid)).some((p) => overlap(p, { from: tp.manualDate, to: tp.manualEndDate || "" })))
//           : [];
//         // Blue note — task oda mudhal date la mattum (ovvoru row laiyum repeat aagaama)
//         const occAddInfo = occAdd.length && !addShown.has(tp._id) ? (addShown.add(tp._id), occAdd.map((sid) => ({ sid, periods: periodsOf.get(keyOf(sid)) }))) : [];
//         const already = whoFor(tp).filter((sid) => has.has(keyOf(sid)) && !occAdd.includes(sid) && (!manualOne || (startsOf.get(keyOf(sid)) || []).includes(first)));
//         // Munnaadi vera date la kuduthadhu — indha pudhu date ku thani task varum
//         const again = manualOne ? whoFor(tp).filter((sid) => has.has(keyOf(sid)) && !already.includes(sid)) : [];
//         // Yaarukku endha date la munnaadi kuduthadhu (pazhaiyadhu mudhal)
//         const againInfo = again.map((sid) => ({ sid, given: [...(givenOf.get(keyOf(sid)) || [])].sort((a, b) => a.from.localeCompare(b.from)) }));
//         rows.push({ key: `${tp._id}:${trip?._id || "m"}:${date}:${part}`, date, end, task: tp, trip, already, again, againInfo, occAddInfo, who: whoFor(tp), past: (end || date) < today, note: note || "" });
//       });
//     });
//     return rows.sort((a, b) => a.date.localeCompare(b.date) || a.task.title.localeCompare(b.task.title));
//   }, [trips, existing, active, picked, people, tripId, activeIds, skipMap, dynWho, dynDates]);
//   const peopleNames = staff.filter((s) => allWho.includes(String(s._id)));

//   // Sunday — indha row ku skip / vera date (One time, Repeat, Manual — ore date). Occurrence: New task la; Dynamic: date neenga dhaan podureenga
//   const fixKey = (r) => `${r.task._id}|${r.trip ? String(r.trip._id) : "none"}|${r.date}`;
//   const fixOf = (r) => dateFix[fixKey(r)] || "";
//   const canFix = (r) => !isOcc(r.task) && !isDyn(r.task) && !(r.end && r.end > r.date);
//   const setFix = (r, v) =>
//     setDateFix((m) => {
//       const n = { ...m };
//       if (v) n[fixKey(r)] = v;
//       else delete n[fixKey(r)];
//       return n;
//     });
//   // Already kudutha aal ku preview la maathunaa maaraadhu — pudhusaa pogura aal ku mattum
//   const allAlready = (r) => (r.who || []).length > 0 && r.who.every((id) => (r.already || []).includes(id));
//   // Skip pannaa enna aagum — theliva sollanum (Repeat la matha naal la varum; ore naal task na indha trip ku task ae illa)
//   const skipText = (r) => {
//     const others = preview.filter((x) => x.task._id === r.task._id && String(x.trip?._id || "") === String(r.trip?._id || "") && x.date !== r.date && fixOf(x) !== "skip");
//     return others.length
//       ? `Skipped. Reminder only on ${others.map((x) => fmtDayW(fixOf(x) || x.date, true)).join(" and ")}.`
//       : `Skipped. ${r.task.title} won't be given${r.trip ? ` for ${r.trip.tripCode}` : ""}.`;
//   };
//   const offFixUi = (r) => {
//     const o = offDay(r.date);
//     const v = fixOf(r);
//     if (allAlready(r))
//       return (
//         <span className="mt-1 block rounded-md bg-red-50 px-2 py-1 text-[12px] text-red-800">
//           Falls on {o.label}. Already given, so it can&apos;t be changed here. To change it, go to All staff tasks → Edit.
//         </span>
//       );
//     const oldOnes = (r.already || []).filter((id) => (r.who || []).includes(id));
//     const oldNote = oldOnes.length ? (
//       <span className="block w-full text-[11.5px] text-red-700">
//         Only for {nameList((r.who || []).filter((id) => !oldOnes.includes(id)))}. {nameList(oldOnes)} already {oldOnes.length === 1 ? "has" : "have"} it on {fmtDayW(r.date, true)}; change that in All staff tasks → Edit.
//       </span>
//     ) : null;
//     if (!canFix(r))
//       return (
//         <span className="mt-1 block rounded-md bg-red-50 px-2 py-1 text-[12px] text-red-800">
//           {o.label}. {isOcc(r.task) ? "To skip or move it, edit the task in All created tasks." : "Pick another date in step 2 if needed."}
//         </span>
//       );
//     return (
//       <span className="mt-1 flex flex-wrap items-center gap-2 rounded-md bg-red-50 px-2 py-1.5 text-[12px] text-red-800">
//         {v === "skip" ? (
//           <>
//             <b>{skipText(r)}</b>
//             <button type="button" className="font-semibold underline" onClick={() => setFix(r, "")}>Undo</button>
//           </>
//         ) : (
//           <>
//             <b>{v ? `Moved from ${o.label}` : `Falls on ${o.label}.`}</b>
//             <label className="inline-flex items-center gap-1">
//               {v ? "New date" : "Change to"}
//               <input type="date" value={v || r.date} min={todayIST()} onChange={(e) => setFix(r, e.target.value && e.target.value !== r.date ? e.target.value : "")} title="Opens on this date. Pick the new date." className="rounded-md border border-red-200 bg-white px-1.5 py-0.5 text-[12px] text-gray-800" />
//             </label>
//             {v && offDay(v) && <OffTag d={v} />}
//             {v ? (
//               <button type="button" className="font-semibold underline" onClick={() => setFix(r, "")}>Undo</button>
//             ) : (
//               <button type="button" className="font-semibold underline" onClick={() => setFix(r, "skip")}>Skip this day</button>
//             )}
//           </>
//         )}
//         {oldNote}
//       </span>
//     );
//   };

//   // Assign — mudhalla preview summary kaatti confirm vaangitu dhaan save
//   const [askAssign, setAskAssign] = useState(false);
//   const assign = () => {
//     if (!effPicked.length) return toast.error(tripId ? "Please tick at least one task." : "Without a trip, only manual and occurrence basis tasks can be given. Tick one of them or select a trip.");
//     if (needPick.length && !people.length) return toast.error(`Please select the employee for: ${needPick.map((t) => t.title).join(", ")}.`);
//     // Dynamic — ovvoru trip ku from date venum
//     for (const t of pickedT.filter(isDyn)) {
//       for (const tr of trips) {
//         const x = dd(t, tr);
//         if (x.skip) continue; // indha trip ku venaam
//         const name = tr.old ? tr.variantName : tr.tripCode;
//         const es = entriesOf(x);
//         for (const [n, e] of es.entries()) {
//           const which = es.length > 1 ? ` (date ${n + 1})` : "";
//           if (!e.from) return toast.error(`Please select the from date for ${t.title} (${name})${which}.`);
//           if (e.to && e.to < e.from) return toast.error(`To date must be on or after the from date for ${t.title} (${name})${which}.`);
//           if (e.to && addDaysStr(e.from, 61) < e.to) return toast.error(`From and to dates can be at most 62 days apart for ${t.title} (${name})${which}.`);
//         }
//         if (new Set(es.map((e) => e.from)).size < es.length) return toast.error(`Two dates for ${t.title} (${name}) start on the same day. Pick different from dates.`);
//       }
//     }
//     return setAskAssign(true);
//   };
//   // Sunday fix — backend ku { tplId: { tripKey: { date: "skip" | newDate } } }
//   const fixBody = () => {
//     const out = {};
//     const done = new Set(preview.filter((r) => allAlready(r)).map((r) => fixKey(r))); // already kuduthadhu — maathaadhu
//     Object.entries(dateFix).forEach(([k, v]) => {
//       const [tpl, trip, date] = k.split("|");
//       if (!effPicked.includes(tpl) || done.has(k)) return;
//       ((out[tpl] ||= {})[trip] ||= {})[date] = v;
//     });
//     return out;
//   };
//   const doAssign = async () => {
//     setSaving(true);
//     const r = await api.post("/assignments", {
//       ...(realTripIds.length ? { tripIds: realTripIds } : {}),
//       ...(oldPicked.length ? { oldTourIds: oldPicked.map((o) => o._id) } : {}),
//       templateIds: effPicked,
//       staffIds: [],
//       perTask: Object.fromEntries(pickedT.map((t) => [t._id, whoFor(t)])), // ovvoru task um yaarukku
//       // Dynamic — ovvoru trip ku date (pazhaya tour link illana "old:<tourId>")
//       dynDates: Object.fromEntries(pickedT.filter(isDyn).map((t) => [t._id, Object.fromEntries(trips.map((tr) => [String(tr._id), dd(t, tr)]))])),
//       dateFix: fixBody(), // Sunday — skip / vera date
//     });
//     setSaving(false);
//     if (!r.success) return toast.error(r.message);
//     setAskAssign(false);
//     toast.success(r.message);
//     // Assign aanadhum — form muzhusum pazhaya maadhiri empty (trips, ticks, skip, dynamic ellaam)
//     setTripIds([]);
//     setPicked(allIds ? allIds.split(",") : []); // thirumba default — ellaam tick
//     setPeople([]);
//     setSkipMap({});
//     setDynWho({});
//     setDynDates({});
//     setDateFix({});
//     setPreviewKey((k) => k + 1);
//     setOldKey((k) => k + 1);
//   };

//   return (
//     <div className="grid grid-cols-1 gap-6 min-[1180px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
//       <Card className="self-start" title="Assign tasks" subtitle="Pick one or more trips. All tasks except dynamic ones get ticked; untick the ones you don't want. With no trip, tick only the manual or occurrence basis tasks you want to give.">
//         <div className="space-y-5">
//           <Block
//             label="1. Trips (Tour Costing and old tours)"
//             hint={tripIds.length > 1 ? `${tripIds.length} trips selected. Each trip gets its own tasks.` : tripId ? "Tasks are given for this trip only." : "No trip selected: only manual and occurrence basis tasks can be given."}
//           >
// <div className="space-y-2">
//               <SearchPick
//                 placeholder="Type trip code, tour name, month, new or old"
//                 options={tripPickOptions}
//                 value={tripIds}
//                 onChange={setTripIds}
//               />
//               <div className="flex flex-wrap items-center gap-1.5">
//                 <PickChips allText="No trip (manual and occurrence basis tasks)" options={tripPickOptions} value={tripIds} onChange={setTripIds} />
//               </div>
//             </div>
//           </Block>

//           <div>
//             <div className="mb-1 flex items-center justify-between">
//               <span className="text-[13px] font-semibold text-gray-700">2. Tasks</span>
//               {active.length > 0 && (
//                 <button type="button" className="text-[12.5px] font-semibold text-green-700" onClick={() => setPicked(picked.length === active.length ? [] : active.map((t) => t._id))}>
//                   {picked.length === active.length ? "Clear all" : "Select all"}
//                 </button>
//               )}
//             </div>
//             {!active.length ? (
//               <Empty>No tasks yet. Create tasks in the New task tab.</Empty>
//             ) : (
//               <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-xl border border-gray-200 p-2">
//                 {KINDS.map((k) => {
//                   const rows = active.filter((t) => kindOf(t) === k.key);
//                   if (!rows.length) return null;
//                   const off = k.key === "occurrence" ? !!tripId : k.key !== "manual" && !tripId; // trip illana automatic tasks illa; trip irundhaa occurrence illa
//                   const allOn = rows.every((t) => picked.includes(t._id));
//                   const Icon = k.icon;
//                   return (
//                     <div key={k.key} className={`overflow-hidden rounded-xl ring-1 ${k.ring} ${off ? "opacity-50" : ""}`}>
//                       <div className={`flex items-center justify-between px-3 py-2 ${k.soft}`}>
//                         <span className="flex items-center gap-2 text-[13.5px] font-bold">
//                           <Icon size={15} /> {k.label}
//                           {off && <span className="text-[12px] font-medium">· {k.key === "occurrence" ? "choose No trip to give these" : "select a trip to give these"}</span>}
//                         </span>
//                         {!off && <button
//                           type="button"
//                           className="text-[12.5px] font-semibold underline-offset-2 hover:underline"
//                           onClick={() =>
//                             setPicked((p) => (allOn ? p.filter((id) => !rows.some((t) => t._id === id)) : [...new Set([...p, ...rows.map((t) => t._id)])]))
//                           }
//                         >
//                           {allOn ? "Clear" : "Select all"}
//                         </button>}
//                       </div>
//                       <ul className="space-y-0.5 bg-white p-1">
//                         {rows.map((t) => {
//                           const on = !off && picked.includes(t._id);
//                           const own = ownWho(t);
//                           const defs = defsOf(t);
//                           return (
//                             <li key={t._id} className={`flex flex-wrap items-start gap-x-2 rounded-lg pr-2 ${on ? "bg-green-50" : "hover:bg-gray-50"}`}>
//                               <button type="button" disabled={off} onClick={() => togglePick(t._id)} aria-pressed={on} className="flex min-w-0 flex-1 items-start gap-3 px-3 py-2 text-left disabled:cursor-not-allowed">
//                                 <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${on ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>{on && <Check size={14} />}</span>
//                                 <span className="min-w-0 flex-1">
//                                   <span className="block text-[14px] font-semibold text-gray-800">{t.title}</span>
//                                   <span className="block text-[12.5px] text-gray-500">{whenText(t)}</span>
//                                 </span>
//                               </button>
//                               {/* Yaarukku — task la set panna employee name mattum (maathanum-na Edit la) */}
//                               {!off && (
//                                 <div className="w-full pb-2 pl-11 text-left sm:w-52 sm:max-w-[15rem] sm:shrink-0 sm:pb-2 sm:pl-0 sm:pt-2 sm:text-right">
//                                   <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-500">Assigned to</span>
//                                   {isDyn(t) ? (
//                                     // Dynamic — keezha select panna employees
//                                     <span className={`block text-[12.5px] leading-snug ${own.length ? "font-semibold uppercase text-gray-800" : on ? "font-semibold text-amber-700" : "text-gray-400"}`}>
//                                       {own.length ? nameList(own) : on && people.length ? `${nameList(people)} (below)` : "Not set"}
//                                     </span>
//                                   ) : defs.length ? (
//                                     on ? (
//                                       // Tick pannirundhaa — ovvoru name kum Skip (indha assign ku mattum). Kadaisi aal ah skip panna mudiyaadhu — task ah untick pannu.
//                                       <span className="flex flex-col items-start gap-1 sm:items-end">
//                                         {defs.map((id) => {
//                                           const skipped = skippedOf(t).includes(id);
//                                           const last = !skipped && own.length === 1;
//                                           return (
//                                             <span key={id} className="flex items-center justify-start gap-1.5 sm:justify-end">
//                                               <span className={`text-[12.5px] font-semibold uppercase leading-snug ${skipped ? "text-gray-400 line-through" : "text-gray-800"}`}>{nameList([id])}</span>
//                                               <button
//                                                 type="button"
//                                                 disabled={last}
//                                                 onClick={() => toggleSkip(t, id)}
//                                                 title={last ? "To give this task to no one, untick the task." : skipped ? "Give to this employee" : "Don't give to this employee this time"}
//                                                 className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ring-1 disabled:cursor-not-allowed disabled:opacity-40 ${skipped ? "bg-white text-green-700 ring-green-300 hover:bg-green-50" : "bg-white text-gray-600 ring-gray-300 hover:bg-gray-50"}`}
//                                               >
//                                                 {skipped ? "Undo" : "Skip"}
//                                               </button>
//                                             </span>
//                                           );
//                                         })}
//                                       </span>
//                                     ) : (
//                                       <span className="block text-[12.5px] font-semibold uppercase leading-snug text-gray-800">{nameList(defs)}</span>
//                                     )
//                                   ) : (
//                                     <span className={`block text-[12.5px] ${on ? "font-semibold text-amber-700" : "text-gray-400"}`}>{on && people.length ? `${nameList(people)} (below)` : "Not set"}</span>
//                                   )}
//                                 </div>
//                               )}
//                               {/* Dynamic — tick pannaa: employees + ovvoru trip ku from / to */}
//                               {isDyn(t) && on && (
//                                 <div className="min-w-0 basis-full space-y-3 pb-3 pl-3 pr-1 sm:pl-11">
//                                   <div>
//                                     <span className="mb-1 block text-[12px] font-semibold text-gray-600">Employees</span>
//                                     <StaffMultiSelect staff={staff} value={own} onChange={(v) => setDynWho((m) => ({ ...m, [t._id]: v }))} placeholder="Select employees" />
//                                   </div>
//                                   <div>
//                                     <span className="mb-1 block text-[12px] font-semibold text-gray-600">Dates for each trip</span>
//                                     <div className="space-y-1.5">
//                                       {trips.map((tr) => {
//                                         const x = dd(t, tr);
//                                         // Skip — indha trip ku indha task venaam (kadaisi trip ah skip panna mudiyaadhu — task ah untick pannu)
//                                         const lastTrip = !x.skip && trips.filter((o) => !dd(t, o).skip).length === 1;
//                                         return (
//                                           <div key={tr._id} className={`rounded-lg p-2.5 ring-1 ${x.skip ? "bg-gray-50 ring-gray-200" : "bg-white ring-gray-200"}`}>
//                                             <div className="flex items-start justify-between gap-2">
//                                               <p className={`min-w-0 text-[12.5px] leading-snug ${x.skip ? "text-gray-400" : ""}`}>
//                                                 <span className={`font-bold ${x.skip ? "text-gray-400 line-through" : "text-gray-800"}`}>{tr.old ? tr.variantName : tr.tripCode}</span>
//                                                 <span className={x.skip ? "" : "text-gray-500"}> · Trip starts {tr.tripStartDate ? fmtDay(tr.tripStartDate) : "not set"}</span>
//                                               </p>
//                                               <button
//                                                 type="button"
//                                                 disabled={lastTrip}
//                                                 onClick={() => setDd(t, tr, "skip", !x.skip)}
//                                                 title={lastTrip ? "To give this task to no trip, untick the task." : x.skip ? "Give this task for this trip" : "Don't give this task for this trip"}
//                                                 className={`shrink-0 rounded-md px-2 py-0.5 text-[11.5px] font-semibold ring-1 disabled:cursor-not-allowed disabled:opacity-40 ${x.skip ? "bg-white text-green-700 ring-green-300 hover:bg-green-50" : "bg-white text-gray-600 ring-gray-300 hover:bg-gray-50"}`}
//                                               >
//                                                 {x.skip ? "Undo" : "Skip"}
//                                               </button>
//                                             </div>
//                                             {x.skip ? (
//                                               <p className="mt-1 text-[12px] text-gray-500">Skipped. This task is not given for this trip.</p>
//                                             ) : (
//                                             <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
//                                               <label className="block">
//                                                 <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">From</span>
//                                                 <input type="date" className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={x.from} onChange={(e) => setDd(t, tr, "from", e.target.value)} />
//                                               </label>
//                                               <label className="block">
//                                                 <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">To (optional)</span>
//                                                 <input type="date" min={x.from || undefined} className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={x.to} onChange={(e) => setDd(t, tr, "to", e.target.value)} />
//                                               </label>
//                                               <label className="block sm:col-span-2">
//                                                 <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">Details (optional)</span>
//                                                 <textarea rows={2} maxLength={500} placeholder="Anything the employee should know for this trip" className="w-full min-w-0 resize-y rounded-lg border border-gray-300 px-2 py-1.5 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={x.note || ""} onChange={(e) => setDd(t, tr, "note", e.target.value)} />
//                                               </label>
//                                               {/* Ore trip ku innum dates — eg. pala entrance tickets */}
//                                               {(x.extra || []).map((e, i) => (
//                                                 <div key={i} className="grid grid-cols-1 gap-2 border-t border-dashed border-gray-200 pt-2 sm:col-span-2 sm:grid-cols-2">
//                                                   <div className="flex items-center justify-between sm:col-span-2">
//                                                     <span className="text-[12px] font-bold text-gray-700">Date {i + 2}</span>
//                                                     <button type="button" onClick={() => dropExtra(t, tr, i)} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold text-red-600 hover:bg-red-50">
//                                                       <X size={13} /> Remove
//                                                     </button>
//                                                   </div>
//                                                   <label className="block">
//                                                     <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">From</span>
//                                                     <input type="date" className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={e.from} onChange={(ev) => editExtra(t, tr, i, "from", ev.target.value)} />
//                                                   </label>
//                                                   <label className="block">
//                                                     <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">To (optional)</span>
//                                                     <input type="date" min={e.from || undefined} className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={e.to} onChange={(ev) => editExtra(t, tr, i, "to", ev.target.value)} />
//                                                   </label>
//                                                   <label className="block sm:col-span-2">
//                                                     <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">Details (optional)</span>
//                                                     <textarea rows={2} maxLength={500} placeholder="e.g. Pashupatinath entrance, 40 people" className="w-full min-w-0 resize-y rounded-lg border border-gray-300 px-2 py-1.5 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={e.note || ""} onChange={(ev) => editExtra(t, tr, i, "note", ev.target.value)} />
//                                                   </label>
//                                                 </div>
//                                               ))}
//                                               <button type="button" onClick={() => addExtra(t, tr)} className="inline-flex items-center gap-1 justify-self-start rounded-lg px-2 py-1 text-[12.5px] font-semibold text-teal-700 ring-1 ring-teal-200 hover:bg-teal-50 sm:col-span-2">
//                                                 <Plus size={14} /> Add another date for this trip
//                                               </button>
//                                             </div>
//                                             )}
//                                           </div>
//                                         );
//                                       })}
//                                     </div>
//                                     <p className="mt-1 text-[12px] text-gray-500">From and to: up to 62 days, reminds every day. Need it more than once for the same trip (for example, several entrance tickets)? Press Add another date: each date becomes its own task. If a trip start date changes later, its dates move with it. Press Skip on a trip to leave it out this time.</p>
//                                   </div>
//                                 </div>
//                               )}
//                             </li>
//                           );
//                         })}
//                       </ul>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </div>

//           {needPick.length > 0 ? (
//             <Block label="3. Employees for tasks with no employee" hint={`For: ${needPick.map((t) => t.title).join(", ")}.`}>
//               <StaffMultiSelect staff={staff} value={people} onChange={setPeople} />
//             </Block>
//           ) : (
//             effPicked.length > 0 && (
//               <div>
//                 <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">3. Employees</span>
//                 <p className="rounded-xl bg-green-50 px-3 py-2 text-[13px] text-green-800">Each ticked task goes to the employees shown on its row. Press Skip to leave someone out this time. To change the employees for good, use Edit in All created tasks or All staff tasks.</p>
//               </div>
//             )
//           )}

//           <Btn onClick={assign} disabled={saving} className="w-full">
//             {saving ? "Assigning…" : `Assign${effPicked.length ? ` ${effPicked.length} task(s)` : ""}${allWho.length ? ` to ${allWho.length} employee(s)` : ""}`}
//           </Btn>
//         </div>
//       </Card>

//       {/* Date wise preview — check pannittu Assign */}
//       <Card title="Preview" subtitle="Date-wise reminders these employees will get. Check, then press Assign.">
//         {!existing ? (
//           <Loading />
//         ) : !effPicked.length ? (
//           <Empty>{tripIds.length ? "Tick at least one task." : "Select a trip to start. To give a manual or occurrence basis task without a trip, tick it on the left."}</Empty>
//         ) : !preview.length ? (
//           <Empty>Nothing to preview.</Empty>
//         ) : (
//           <>
//             <p className="mb-1 text-[15px] font-bold text-gray-900">
//               {trip ? (
//                 <>
//                   {tripName(trip.variantName, trip.tripStartDate)} <span className="font-mono text-[13px] text-gray-500">{trip.tripCode}</span>
//                   <span className="block text-[12.5px] font-medium text-gray-500">
//                     Trip starts {fmtDay(trip.tripStartDate)} · Vendor starts {trip.vendorStartDate ? fmtDay(trip.vendorStartDate) : "not set"}
//                   </span>
//                 </>
//               ) : trips.length > 1 ? (
//                 <>
//                   {trips.length} trips
//                   <span className="block text-[12.5px] font-medium text-gray-500">{trips.map((t) => t.tripCode).join(", ")}</span>
//                 </>
//               ) : (
//                 "Manual tasks (no trip)"
//               )}
//             </p>
//             <p className="mb-3 text-[13px] text-gray-600">
//               {peopleNames.length ? (
//                 <>For <b>{peopleNames.map((p) => p.fullName).join(", ")}</b></>
//               ) : (
//                 <span className="text-amber-700">Pick employees to see who gets each reminder.</span>
//               )}
//               <span className="mx-2 text-gray-300">|</span>
//               {preview.length} reminder{preview.length === 1 ? "" : "s"}
//             </p>
//             <div className="max-h-[560px] space-y-4 overflow-y-auto pr-1">
//               {KINDS.map((k) => {
//                 const rows = preview.filter((r) => kindOf(r.task) === k.key);
//                 if (!rows.length) return null;
//                 const Icon = k.icon;
//                 return (
//                   <section key={k.key} className={`overflow-hidden rounded-xl ring-1 ${k.ring}`}>
//                     <h4 className={`flex items-center justify-between px-3 py-2 text-[13.5px] font-bold ${k.soft}`}>
//                       <span className="flex items-center gap-2"><Icon size={15} /> {k.label}</span>
//                       <span className="text-[12px] font-semibold">{rows.length}</span>
//                     </h4>
//                     <ul className="divide-y divide-gray-100 bg-white">
//                       {rows.map((r) => (
//                         <li key={r.key} className="flex flex-col gap-0.5 px-3 py-2 text-[13.5px] sm:flex-row sm:items-start sm:gap-3">
//                           <span className={`font-semibold sm:w-48 sm:shrink-0 ${r.past ? "text-red-700" : r.noVendor || r.noDate ? "text-gray-400" : "text-gray-900"}`}>
//                             <span className={fixOf(r) ? "text-gray-400 line-through" : ""}>{r.noVendor || r.noDate ? "No date yet" : fmtDayW(r.date, true)}</span>
//                             {fixOf(r) && fixOf(r) !== "skip" && <span className="block text-green-700">{fmtDayW(fixOf(r), true)}</span>}
//                             {r.end && r.end > r.date && <span className="block text-[12px] font-medium text-gray-500">to {fmtDayW(r.end, true)}</span>}
//                             {!r.noVendor && !r.noDate && <OffTag d={r.date} className="mt-1" />}
//                           </span>
//                           <span className="min-w-0 flex-1">
//                             <span className="font-semibold text-gray-800">{r.task.title}</span>
//                             {r.trip && <span className="ml-2 font-mono text-[12px] text-gray-500">{r.trip.tripCode}</span>}
//                             {r.task.type !== "manual" && !isDyn(r.task) && <span className="ml-2 text-[12px] text-gray-500">· {r.task.rule}</span>}
//                             {r.note && <span className="mt-0.5 block whitespace-pre-line rounded-md bg-teal-50 px-2 py-1 text-[12px] text-teal-900">{r.note}</span>}
//                             {r.who?.length > 0 ? <span className="block text-[12px] text-gray-600">To {nameList(r.who)}</span> : <span className="block text-[12px] font-medium text-amber-700">No employee yet. Pick one on the left.</span>}
//                             {r.noVendor && <span className="block text-[12px] font-medium text-amber-700">This trip has no vendor start date. The reminder comes once you add it in Tour Costing.</span>}
//                             {r.noDate && <span className="block text-[12px] font-medium text-amber-700">Enter the from date for this trip in Tasks (step 2).</span>}
//                             {r.past && <span className="block text-[12px] font-medium text-red-700">Date passed · will show as overdue</span>}
//                             {offDay(r.date) && !r.noVendor && !r.noDate && offFixUi(r)}
//                             {r.again?.length > 0 && (
//                               <span className="mt-0.5 block rounded-md bg-blue-50 px-2 py-1 text-[12px] text-blue-800">
//                                 <span className="block font-semibold">Already given on another date. A new task will be added for {fmtDayW(r.date, true)}.</span>
//                                 {(r.againInfo || []).map(({ sid, given }) => (
//                                   <span key={sid} className="block">
//                                     {staff.find((x) => x._id === sid)?.fullName || "Employee"}:{" "}
//                                     {given.length
//                                       ? given.map((g) => `${fmtDay(g.from)}${g.to && g.to !== g.from ? ` to ${fmtDay(g.to)}` : ""} (${g.status === "completed" ? "completed" : "pending"})`).join(", ")
//                                       : "earlier task was deleted"}
//                                   </span>
//                                 ))}
//                                 {r.again.some((id) => defsOf(r.task).includes(id)) && ownWho(r.task).some((id) => !r.again.includes(id)) && (
//                                   <button type="button" onClick={() => setSkipMap((m) => ({ ...m, [r.task._id]: [...new Set([...(m[r.task._id] || []), ...r.again.filter((id) => defsOf(r.task).includes(id))])] }))} className="ml-2 font-semibold underline underline-offset-2 hover:text-blue-900">
//                                     Skip them
//                                   </button>
//                                 )}
//                               </span>
//                             )}
//                             {r.occAddInfo?.length > 0 && (
//                               <span className="mt-0.5 block rounded-md bg-blue-50 px-2 py-1 text-[12px] text-blue-800">
//                                 {r.occAddInfo.map(({ sid, periods }) => (
//                                   <span key={sid} className="block">
//                                     <b>{staff.find((x) => x._id === sid)?.fullName || "Employee"}</b> already has it{" "}
//                                     {periods.map((p) => `${fmtDay(p.from)}${p.to ? ` to ${fmtDay(p.to)}` : " onwards"}`).join(", ")}. These new dates are added for them.
//                                   </span>
//                                 ))}
//                               </span>
//                             )}
//                             {r.already.length > 0 && (
//                               <span className="block text-[12px] font-medium text-amber-700">
//                                 Already with {staff.filter((x) => r.already.includes(x._id)).map((x) => x.fullName).join(", ")}
//                               </span>
//                             )}
//                           </span>
//                         </li>
//                       ))}
//                     </ul>
//                     {k.key === "occurrence" && [...new Set(rows.filter((r) => !r.task.manualEndDate).map((r) => r.task.title))].length > 0 && (
//                       <p className="border-t border-amber-100 bg-amber-50/60 px-3 py-2 text-[12.5px] text-amber-900">
//                         No end date for {[...new Set(rows.filter((r) => !r.task.manualEndDate).map((r) => r.task.title))].join(", ")}: only the next 3 are shown here. It keeps repeating after these.
//                       </p>
//                     )}
//                   </section>
//                 );
//               })}
//             </div>
//           </>
//         )}
//       </Card>
//       {askAssign && (() => {
//         const pickedT = active.filter((t) => effPicked.includes(t._id));
//         const n = { once: 0, repeat: 0, dynamic: 0, manual: 0, occurrence: 0 };
//         pickedT.forEach((t) => { n[kindOf(t)] += 1; });
//         const real = preview.filter((r) => !r.noVendor && !r.noDate);
//         const past = real.filter((r) => r.past).length;
//         const noVendor = preview.filter((r) => r.noVendor).length;
//         const already = real.filter((r) => r.already.length).length;
//         const offRows = real.filter((r) => offDay(r.date) && !allAlready(r)); // already kuduthadhu — inga kekka theva illa
//         const offOpen = offRows.filter((r) => !fixOf(r));
//         const offSkip = offRows.filter((r) => fixOf(r) === "skip").length;
//         const offMove = offRows.filter((r) => fixOf(r) && fixOf(r) !== "skip").length;
//         return (
//           <Modal
//             title="Assign these tasks?"
//             onClose={() => !saving && setAskAssign(false)}
//             footer={
//               <>
//                 <Btn kind="light" onClick={() => setAskAssign(false)} disabled={saving}>Check again</Btn>
//                 <Btn onClick={doAssign} disabled={saving}>{saving ? "Assigning…" : "Yes, assign"}</Btn>
//               </>
//             }
//           >
//             <div className="space-y-3 text-[14px] text-gray-700">
//               <div className="rounded-xl bg-gray-50 px-4 py-3">
//                 <p className="text-[12px] font-semibold text-gray-500">{trips.length > 1 ? `${trips.length} trips` : "Trip"}</p>
//                 {trips.length ? (
//                   trips.map((t) => <p key={t._id} className="font-semibold text-gray-900">{`${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)} · starts ${fmtDay(t.tripStartDate)}`}</p>)
//                 ) : (
//                   <p className="font-semibold text-gray-900">No trip (manual tasks only)</p>
//                 )}
//               </div>
//               <div className="rounded-xl bg-gray-50 px-4 py-3">
//                 <p className="text-[12px] font-semibold text-gray-500">{pickedT.length} task{pickedT.length === 1 ? "" : "s"}</p>
//                 <p className="text-gray-800">{[n.once && `${n.once} one time`, n.repeat && `${n.repeat} repeat`, n.manual && `${n.manual} manual`, n.occurrence && `${n.occurrence} occurrence basis`, n.dynamic && `${n.dynamic} dynamic`].filter(Boolean).join(" · ")}</p>
//                 <p className="mt-1 text-[13px] text-gray-600">{real.length} reminder date{real.length === 1 ? "" : "s"} in total</p>
//               </div>
//               <div className="rounded-xl bg-gray-50 px-4 py-3">
//                 <p className="text-[12px] font-semibold text-gray-500">{peopleNames.length} employee{peopleNames.length === 1 ? "" : "s"}</p>
//                 <p className="text-gray-800">{peopleNames.map((x) => staffName(x)).join(", ")}</p>
//               </div>
//               {offRows.length > 0 && (
//                 <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] text-red-900">
//                   <p className="font-bold">
//                     {offRows.length} reminder date{offRows.length === 1 ? " falls" : "s fall"} on a Sunday.
//                   </p>
//                   {offOpen.length > 0 && (
//                     <ul className="mt-1 space-y-0.5">
//                       {offOpen.slice(0, 8).map((r) => (
//                         <li key={r.key}>• {r.task.title}{r.trip ? ` (${r.trip.tripCode})` : ""}: {fmtDayW(r.date, true)} · {offDay(r.date).label}</li>
//                       ))}
//                       {offOpen.length > 8 && <li>• and {offOpen.length - 8} more</li>}
//                     </ul>
//                   )}
//                   <p className="mt-1">
//                     {offSkip ? `${offSkip} skipped (not given on that day). ` : ""}
//                     {offMove ? `${offMove} moved to another date. ` : ""}
//                     {offOpen.length ? `${offOpen.length} will be given on ${offOpen.length === 1 ? "that day" : "those days"}. Press Check again to change or skip ${offOpen.length === 1 ? "it" : "them"}.` : ""}
//                   </p>
//                 </div>
//               )}
//               {(past > 0 || noVendor > 0 || already > 0) && (
//                 <ul className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13.5px] text-amber-900">
//                   {past > 0 && <li>• {past} reminder date{past === 1 ? " has" : "s have"} already passed. {past === 1 ? "It" : "They"} will show as overdue for staff.</li>}
//                   {noVendor > 0 && <li>• {noVendor} task{noVendor === 1 ? "" : "s"} count from vendor start, but this trip has no vendor start date yet.</li>}
//                   {already > 0 && <li>• {already} reminder{already === 1 ? " is" : "s are"} already given to some of these employees. {already === 1 ? "It" : "They"} won't be added twice.</li>}
//                 </ul>
//               )}
//             </div>
//           </Modal>
//         );
//       })()}
//     </div>
//   );
// }

// // ════════════════════════ All staff tasks tab ════════════════════════
// // Employee wise group (per order), ulla date wise (mudhal remind date)
// const firstDate = (t) => [...(t.remindDates || [])].sort()[0] || t.dueDate || "";
// const groupByStaff = (rows) => {
//   const m = new Map();
//   rows.forEach((t) => {
//     const key = String(t.assignedTo?._id || t.assignedTo || "none");
//     if (!m.has(key)) m.set(key, { key, staff: t.assignedTo, rows: [] });
//     m.get(key).rows.push(t);
//   });
//   const list = [...m.values()];
//   list.forEach((g) => g.rows.sort((a, b) => firstDate(a).localeCompare(firstDate(b)) || String(a.tripStartDate).localeCompare(String(b.tripStartDate))));
//   return list.sort((a, b) => String(a.staff?.fullName || "").localeCompare(String(b.staff?.fullName || "")));
// };
// // Checkbox dropdown — pala option select pannalaam (All staff tasks filters)
// function MultiPick({ label, allText, options, value, onChange, align = "left" }) {
//   const [open, setOpen] = useState(false);
//   const box = useRef(null);
//   useEffect(() => {
//     if (!open) return undefined;
//     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
//     const esc = (e) => e.key === "Escape" && setOpen(false);
//     document.addEventListener("mousedown", off);
//     document.addEventListener("keydown", esc);
//     return () => {
//       document.removeEventListener("mousedown", off);
//       document.removeEventListener("keydown", esc);
//     };
//   }, [open]);
//   const picked = options.filter((o) => value.includes(o.value));
//   const text = !picked.length ? allText : picked.length === 1 ? picked[0].text : `${picked.length} ${label} selected`;
//   const toggle = (val) => onChange(value.includes(val) ? value.filter((x) => x !== val) : [...value, val]);
//   return (
//     <div className="relative" ref={box}>
//       <button
//         type="button"
//         onClick={() => setOpen(!open)}
//         aria-haspopup="listbox"
//         aria-expanded={open}
//         className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 text-left text-[14px] text-gray-800 hover:border-indigo-300 ${picked.length ? "border-indigo-300" : "border-gray-200"}`}
//       >
//         <span className={`truncate ${picked.length ? "font-semibold text-indigo-700" : ""}`}>{text}</span>
//         <ChevronDown size={16} className="shrink-0 text-gray-500" />
//       </button>
//       {open && (
//         <div role="listbox" aria-multiselectable="true" className={`absolute z-30 mt-2 max-h-80 w-full min-w-[240px] overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200 ${align === "right" ? "right-0" : "left-0"}`}>
//           {options.map((o) => (
//             <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
//               <input type="checkbox" className="h-4 w-4 shrink-0 accent-indigo-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
//               <span>
//                 {o.text}
//                 {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
//               </span>
//             </label>
//           ))}
//           {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">Nothing to pick.</p>}
//           <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
//             <button type="button" className="text-indigo-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
//             <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── All staff tasks + Cancelled trips — common ───
// const isOccT = (t) => !!t.occurrence;
// const typeOf = (t) => (isOccT(t) ? "occurrence" : t.kind); // once / repeat / manual / dynamic / occurrence
// const dateOf = (t) => t.occurrence || firstDate(t); // calendar la endha naal kku keezha
// const lastDateOf = (t) => [...(t.remindDates || [])].sort().slice(-1)[0] || t.dueDate || dateOf(t);
// const KIND_LABEL = { once: "One time", repeat: "Repeat", manual: "Manual", dynamic: "Dynamic", occurrence: "Occurrence basis" };
// const TYPE_OPTS = ["once", "repeat", "dynamic", "manual", "occurrence"].map((k) => ({ value: k, text: KIND_LABEL[k] }));
// const STATUS_OPTS = [
//   { value: "pending", text: "Pending", sub: "Overdue or reopened" },
//   { value: "uncompleted", text: "Uncompleted" },
//   { value: "completed", text: "Completed" },
//   { value: "upcoming", text: "Upcoming", sub: "Every week / month, not given yet" },
// ];
// const ymd = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
// // Period → [from, to] ("YYYY-MM-DD"), all → null
// const periodRange = (p, from, to, day) => {
//   const y = Number(day.slice(0, 4));
//   const m = Number(day.slice(5, 7));
//   const last = (yy, mm) => ymd(new Date(Date.UTC(yy, mm, 0, 12)));
//   if (p === "month") return [`${day.slice(0, 7)}-01`, last(y, m)];
//   if (p === "lastMonth") {
//     const ly = m === 1 ? y - 1 : y;
//     const lm = m === 1 ? 12 : m - 1;
//     return [`${ly}-${String(lm).padStart(2, "0")}-01`, last(ly, lm)];
//   }
//   if (p === "year") return [`${y}-01-01`, `${y}-12-31`];
//   if (p === "custom" && (from || to)) return [from || "0000-01-01", to || "9999-12-31"];
//   return null;
// };

// // Task info / status / dates — All staff tasks, Cancelled trips rendu laym
// function TaskBits({ t, stateOf, isLate }) {
//   const st = stateOf(t);
//   const status =
//     st === "upcoming" ? (
//       <Badge color="gray" dot>Upcoming</Badge>
//     ) : st === "tripCancelled" ? (
//       <span className="flex flex-col items-start gap-1">
//         <Badge color="red" dot>Trip cancelled</Badge>
//         <span className="text-[11.5px] text-gray-500">{isLate(t) ? "Was overdue" : "Was uncompleted"}</span>
//       </span>
//     ) : st === "completed" ? (
//       <Badge color="green" dot>Completed</Badge>
//     ) : st === "pending" ? (
//       <span className="flex flex-col items-start gap-1">
//         {isLate(t) && <Badge color="red" dot>Overdue</Badge>}
//         {t.reopenedAt && <Badge color="amber" dot>Reopened</Badge>}
//         {t.reopenedAt && (
//           <span className="text-[11.5px] text-gray-500" title={new Date(t.reopenedAt).toLocaleString("en-IN")}>
//             by <b className="text-gray-700">{t.reopenedBy || "—"}</b>
//           </span>
//         )}
//       </span>
//     ) : (
//       <Badge color="blue" dot>Uncompleted</Badge>
//     );
//   const remind = (
//     <>
//       {(t.remindDates || []).length > 2 ? (
//         <span className="block font-semibold text-gray-900">
//           {remindText(t.remindDates)}
//           {(() => {
//             // Endha Sunday nu date oda — admin nera poi andha date ah maathalaam
//             const suns = [...t.remindDates].sort().filter((d) => offDay(d));
//             if (!suns.length) return null;
//             return (
//               <span className="mt-1 flex flex-wrap gap-1">
//                 {suns.slice(0, 6).map((d) => (
//                   <span key={d} className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[11.5px] font-bold text-red-700">
//                     Sunday, {fmtDay(d, false)}
//                   </span>
//                 ))}
//                 {suns.length > 6 && <span className="text-[11.5px] font-bold text-red-700">+{suns.length - 6} more</span>}
//               </span>
//             );
//           })()}
//         </span>
//       ) : (
//         [...(t.remindDates || [t.occurrence])].filter(Boolean).sort().map((d) => (
//           <span key={d} className="block font-semibold text-gray-900">
//             {fmtDayW(d, true)} <OffTag d={d} className="ml-1" />
//           </span>
//         ))
//       )}
//       {t.etaChanged && <span className="mt-0.5 block"><Badge color="amber">ETA changed</Badge></span>}
//       {!t.etaChanged && t.dateChanged && <span className="mt-0.5 block"><Badge color="blue">Date changed</Badge></span>}
//       {(t.etaChanged || t.dateChanged) && t.trip && <span className="mt-0.5 block text-[11.5px] leading-snug text-gray-500">Fixed date. Won&apos;t move if the trip date changes.</span>}
//     </>
//   );
//   const task = (
//     <>
//       <span className="block font-semibold text-gray-900">{t.title}</span>
//       <span className="text-[12px] text-gray-500">
//         {isOccT(t) ? `Occurrence basis · ${t.repeatEvery === "week" ? "every week" : "every month"}` : KIND_LABEL[t.kind] || ""}
//         {t.kind !== "manual" && t.daysBefore != null && ` · ${t.daysBefore} day${t.daysBefore === 1 ? "" : "s"} before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}`}
//       </span>
//       {t.kind !== "manual" && <span className="ml-1.5"><BaseBadge t={t} /></span>}
//       {t.note && <span className="mt-1 block whitespace-pre-line rounded-md bg-teal-50 px-2 py-1 text-[12px] text-teal-900">{t.note}</span>}
//     </>
//   );
//   const emp = (
//     <span className="flex items-center gap-2">
//       <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${colorOf(t.assignedTo?._id || t.assignedTo?.fullName).chip}`}>{initials(t.assignedTo?.fullName)}</span>
//       <span className="min-w-0">
//         <span className="block font-semibold text-gray-900">{t.assignedTo?.fullName || "Unknown"}</span>
//         <span className="block font-mono text-[11.5px] text-gray-500">{t.assignedTo?.employeeId || ""}</span>
//       </span>
//     </span>
//   );
//   const trip = t.tripCode ? (
//     <>
//       <span className="font-mono font-semibold text-gray-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span>
//       <span className="block text-[12.5px] text-gray-500">{tripName(t.variantName, t.tripStartDate)}</span>
//     </>
//   ) : (
//     <span className="text-gray-500">No trip</span>
//   );
//   return { status, remind, task, emp, trip };
// }

// // Rows — 1180px keezha card, mela table. Tick box (bulk ku), upcoming ku tick illa.
// function TaskRows({ rows, cols, stateOf, isLate, sel, setSel, actions }) {
//   const ids = rows.filter((t) => !t.upcoming).map((t) => t._id);
//   const allOn = ids.length > 0 && ids.every((id) => sel.has(id));
//   const toggleAll = () => setSel((s) => { const n = new Set(s); ids.forEach((id) => (allOn ? n.delete(id) : n.add(id))); return n; });
//   const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
//   const Tick = ({ t }) =>
//     t.upcoming ? (
//       <span className="inline-block h-4 w-4" aria-hidden="true" />
//     ) : (
//       <input type="checkbox" aria-label={`Select ${t.title}`} className="h-4 w-4 shrink-0 accent-indigo-600" checked={sel.has(t._id)} onChange={() => toggle(t._id)} />
//     );
//   return (
//     <>
//       {/* Select all — phone, tab, desktop ellaathlaym */}
//       {ids.length > 0 && (
//         <div className="border-b border-gray-100 bg-gray-50/70 px-4 py-2 min-[1180px]:px-5">
//           <label className="inline-flex cursor-pointer items-center gap-3 text-[12.5px] font-semibold text-gray-600">
//             <input type="checkbox" aria-label="Select all in this list" className="h-4 w-4 accent-indigo-600" checked={allOn} onChange={toggleAll} />
//             Select all ({ids.length})
//           </label>
//         </div>
//       )}
//       <ul className="divide-y divide-gray-100 bg-white min-[1180px]:hidden">
//         {rows.map((t) => {
//           const b = TaskBits({ t, stateOf, isLate });
//           return (
//             <li key={t._id || `${t.assignment}:${t.occurrence}`} className={`flex gap-3 px-4 py-3 text-[14px] ${sel.has(t._id) ? "bg-indigo-50/60" : ""}`}>
//               <span className="pt-1"><Tick t={t} /></span>
//               <div className="min-w-0 flex-1 space-y-2">
//                 <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
//                   <div className="min-w-0 flex-1 basis-40">{b.task}</div>
//                   <div className="shrink-0">{b.status}</div>
//                 </div>
//                 {cols.date && (
//                   <div className="text-[13px]">
//                     <span className="block text-[12px] font-semibold text-gray-500">Remind on</span>
//                     {b.remind}
//                   </div>
//                 )}
//                 {!cols.date && ((t.remindDates || []).length > 1 || t.etaChanged || t.dateChanged) && <div className="text-[13px]">{b.remind}</div>}
//                 {(cols.emp || cols.trip) && (
//                   <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
//                     {cols.emp && <div>{b.emp}</div>}
//                     {cols.trip && <div>{b.trip}</div>}
//                   </div>
//                 )}
//                 <div className="[&>span]:flex [&>span]:flex-wrap [&_button]:flex-1">{actions(t)}</div>
//               </div>
//             </li>
//           );
//         })}
//       </ul>
//       <div className="hidden overflow-x-auto bg-white min-[1180px]:block">
//         <table className="w-full table-fixed text-left text-[14px]">
//           <colgroup>
//             <col className="w-11" />
//             {cols.date && <col className="w-[210px]" />}
//             <col />
//             {cols.emp && <col className="w-[200px]" />}
//             {cols.trip && <col className="w-[200px]" />}
//             <col className="w-[130px]" />
//             <col className="w-[240px]" />
//           </colgroup>
//           <thead className="sr-only">
//             <tr>
//               <th>Select</th>
//               {cols.date && <th>Remind on</th>}
//               <th>Task</th>
//               {cols.emp && <th>Employee</th>}
//               {cols.trip && <th>Trip</th>}
//               <th>Status</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-gray-100">
//             {rows.map((t) => {
//               const b = TaskBits({ t, stateOf, isLate });
//               return (
//                 <tr key={t._id || `${t.assignment}:${t.occurrence}`} className={sel.has(t._id) ? "bg-indigo-50/60" : ""}>
//                   <td className="py-3 pl-5 pr-1 align-top"><Tick t={t} /></td>
//                   {cols.date && <td className="py-3 pr-3 align-top">{b.remind}</td>}
//                   <td className="py-3 pr-3 align-top">
//                     {b.task}
//                     {!cols.date && ((t.remindDates || []).length > 1 || t.etaChanged || t.dateChanged) && <div className="mt-1 text-[13px]">{b.remind}</div>}
//                   </td>
//                   {cols.emp && <td className="py-3 pr-3 align-top">{b.emp}</td>}
//                   {cols.trip && <td className="py-3 pr-3 align-top">{b.trip}</td>}
//                   <td className="py-3 pr-3 align-top">{b.status}</td>
//                   <td className="py-3 pr-5 text-right align-top">{actions(t)}</td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </>
//   );
// }

// // Trip heading
// function TripHead({ trip, count, emps, lateN }) {
//   const c = colorOf(String(trip._id || trip.trip));
//   return (
//     <h3 className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
//       <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
//         <span className={`rounded-lg px-2.5 py-1 font-mono text-[13px] font-bold ${c.chip}`}>{trip.fromOldTour || String(trip.tripCode).startsWith("OLD-") ? "Old trip" : trip.tripCode}</span>
//         <span className="text-[16px] font-bold text-gray-900">{tripName(trip.variantName, trip.tripStartDate)}</span>
//         <span className="text-[13px] text-gray-500">
//           Trip starts {fmtDayW(trip.tripStartDate, true)}
//           {trip.vendorStartDate ? ` · Vendor starts ${fmtDayW(trip.vendorStartDate, true)}` : ""}
//         </span>
//         {trip.status === "Cancelled" && <Badge color="red" dot>Trip cancelled</Badge>}
//       </span>
//       <span className="flex gap-2 text-[12.5px] font-bold">
//         <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-700">{emps} employee{emps === 1 ? "" : "s"} · {count} task{count === 1 ? "" : "s"}</span>
//         {lateN > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{lateN} overdue</span>}
//       </span>
//     </h3>
//   );
// }

// // Employee card (trip ulla) — mela peyar, keezha tasks
// function EmpBlock({ g, children, lateN }) {
//   const ec = colorOf(g.staff?._id || g.staff?.fullName);
//   return (
//     <div className={`overflow-hidden rounded-2xl ring-1 ${ec.ring}`}>
//       <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 ${ec.head}`}>
//         <span className="flex items-center gap-3">
//           <span className={`grid h-9 w-9 place-items-center rounded-xl text-[13px] font-bold ${ec.chip}`}>{initials(g.staff?.fullName)}</span>
//           <span>
//             <span className="block text-[15px] font-bold">{g.staff?.fullName || "Unknown"}</span>
//             <span className="block font-mono text-[12px] opacity-80">{g.staff?.employeeId || ""}</span>
//           </span>
//         </span>
//         <span className="flex gap-2 text-[12.5px] font-bold">
//           <span className="rounded-full bg-white/80 px-2.5 py-0.5">{g.rows.length} task{g.rows.length === 1 ? "" : "s"}</span>
//           {lateN > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{lateN} overdue</span>}
//         </span>
//       </div>
//       {children}
//     </div>
//   );
// }

// // Tick panna tasks ku — Move / Delete bar
// function BulkBar({ count, onForward, onDelete, onClear, canForward = true, hint }) {
//   return (
//     <div className={count ? "fixed inset-x-0 bottom-4 z-50 mx-auto flex w-[min(760px,calc(100%-1.5rem))] flex-wrap items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-white shadow-2xl ring-1 ring-indigo-600" : "mb-3 px-1 text-gray-500"}>
//       {count ? (
//         <>
//           <span className="mr-auto text-[14px] font-semibold">{count} task{count === 1 ? "" : "s"} selected</span>
//           {canForward && (
//             <button type="button" onClick={onForward} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[13.5px] font-semibold text-indigo-700 hover:bg-indigo-50">
//               <Forward size={15} /> Forward to…
//             </button>
//           )}
//           <button type="button" onClick={onDelete} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[13.5px] font-semibold text-red-600 hover:bg-red-50">
//             <Trash2 size={15} /> Delete
//           </button>
//           <button type="button" onClick={onClear} className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[13.5px] font-semibold text-white/90 hover:bg-white/10">
//             <X size={15} /> Clear
//           </button>
//         </>
//       ) : (
//         <span className="text-[12.5px]">{hint}</span>
//       )}
//     </div>
//   );
// }

// function AllTasksTab({ api, staff, visit = 0, onDirty }) {
//   // Default — Uncompleted mattum (calendar maadhiri). Clear pannaa idhukke thirumbum.
//   const blankF = { tours: [], staffIds: [], types: [], statuses: ["uncompleted"], period: "all", from: "", to: "" };
//   const [f, setF] = useState(blankF);
//   const [rows, setRows] = useState(null);
//   const [editing, setEditing] = useState(null); // { task, staffId, dates: [] }
//   const [deleting, setDeleting] = useState(null); // { task }
//   const [reopening, setReopening] = useState(null); // completed task — admin reopen confirm
//   const [bulk, setBulk] = useState(null); // { action: "forward" | "delete", staffIds }
//   const [sel, setSel] = useState(() => new Set());
//   const [busy, setBusy] = useState(false);
//   const [reloadKey, setReloadKey] = useState(0);
//   const [rowsToday, setRowsToday] = useState("");
//   const [upcoming, setUpcoming] = useState([]); // occurrence — innum varaadha thadavaigal (admin ku mattum)
//   const [costings, setCostings] = useState([]); // Tour Costing la irukra ellaa trip (cancel aanadhu um)
//   // Edit / Forward / Delete popup open la irundhaa — page vittu pogumbodhu kekkum
//   useEffect(() => {
//     onDirty?.("all", !!(editing || bulk || deleting || reopening));
//   }, [editing, bulk, deleting, reopening, onDirty]);
//   const [showEarlier, setShowEarlier] = useState(false); // calendar view — inniku ku munnaadi ulla naatkal
//   useEffect(() => {
//     api.get("/costings", { withOld: "1" }).then((r) => r.success && setCostings(r.data)); // pazhaya tours link um (filter / heading ku)
//   }, [api, reloadKey, visit]);
//   const today = todayIST();

//   useEffect(() => {
//     let live = true;
//     // setRows(null) illa — edit / delete / tab maaralum list apdiye irukkum, data mattum amaidhiyaa maarum
//     api.get("/all-tasks", {}).then((r) => {
//       if (!live) return;
//       setRows(r.success ? r.data : []);
//       setUpcoming(r.success ? r.upcoming || [] : []);
//       if (r.today) setRowsToday(r.today);
//       if (!r.success) toast.error(r.message);
//     });
//     return () => {
//       live = false;
//     };
//   }, [api, reloadKey, visit]);
//   const reload = () => setReloadKey((k) => k + 1);

//   const saveEdit = async () => {
//     if (editing.range && editing.range.to && editing.range.to < editing.range.from) return toast.error("To date must be on or after the from date.");
//     // Sunday — skip / vera date (offFix: { date: "skip" | newDate })
//     const fix = editing.offFix || {};
//     const raw = editing.range ? rangeDays(editing.range.from, editing.range.to) : editing.dates.filter(Boolean);
//     const dates = [...new Set(raw.map((d) => (fix[d] === "skip" ? "" : fix[d] || d)).filter(Boolean))].sort();
//     if (!dates.length) return toast.error("Every date is skipped. Keep at least one date, or delete the task.");
//     if (!editing.staffIds.length) return toast.error("Please select the employee.");
//     setBusy(true);
//     const one = editing.staffIds.length === 1;
//     const changedStaff = !one || editing.staffIds[0] !== String(editing.task.assignedTo?._id || "");
//     const r = await api.patch(`/tasks/${editing.task._id}`, {
//       remindDates: dates,
//       staffIds: editing.staffIds,
//       ...(editing.task.kind === "dynamic" ? { note: editing.note } : {}),
//       ...(one && changedStaff && editing.task.occurrence && editing.moveFuture ? { moveFuture: true } : {}),
//     });
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setEditing(null);
//     reload();
//   };
//   const confirmReopen = async () => {
//     setBusy(true);
//     const r = await api.patch(`/tasks/${reopening._id}/reopen`, {});
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setReopening(null);
//     reload();
//   };
//   const confirmDelete = async () => {
//     setBusy(true);
//     const r = await api.del(`/tasks/${deleting.task._id}`);
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setDeleting(null);
//     reload();
//   };

//   // ════ Data ════
//   const day = rowsToday || today;
//   // Trip cancel aana tasks — "Cancelled trips" tab la (inga illa)
//   const all = (rows || []).filter((t) => t.status !== "cancelled");
//   const isLate = (t) => t.status !== "completed" && t.dueDate && t.dueDate < day && !(t.remindDates || []).includes(day);
//   // Occurrence: staff ku adutha onnu mattum theriyum — admin munnaadiye edit panna future dates um "Upcoming" dhaan
//   const nextOcc = new Map();
//   all.forEach((t) => {
//     if (!t.occurrence || t.status !== "pending" || t.occurrence < day) return;
//     const k = String(t.assignment);
//     if (!nextOcc.has(k) || t.occurrence < nextOcc.get(k)) nextOcc.set(k, t.occurrence);
//   });
//   const notYet = (t) => t.upcoming || (t.occurrence && t.status === "pending" && t.occurrence > day && t.occurrence !== nextOcc.get(String(t.assignment)));
//   const stateOf = (t) => (notYet(t) ? "upcoming" : t.status === "completed" ? "completed" : isLate(t) || t.reopenedAt ? "pending" : "uncompleted");

//   // ════ Filters ════ (ellaam pala select pannalaam; edhuvum illana = ellaam)
//   const range = periodRange(f.period, f.from, f.to, day);
//   const isDefault = !f.tours.length && !f.staffIds.length && !f.types.length && !range && f.statuses.length === 1 && f.statuses[0] === "uncompleted";
//   // Trip wise — Tour select pannaa illa One time / Repeat / Dynamic type select pannaa mattum. Matha ellaa filter um (employee, status, period) calendar maadhiri date wise.
//   const tripMode = f.tours.length > 0 || f.types.some((x) => ["once", "repeat", "dynamic"].includes(x));
//   const collapse = !tripMode && !range; // calendar la inniku ku munnaadi ulla naatkal maraichu (Show earlier)
//   const tourKey = (t) => (t.trip ? String(t.trip) : "none");
//   // Occurrence upcoming — period kuduthaa andha range la; illana adutha 3 maasam
//   const upLimit = addDaysStr(day, 92);
//   const upRows = upcoming.filter((t) => (range ? t.occurrence >= range[0] && t.occurrence <= range[1] : t.occurrence <= upLimit));
//   const shownRows = [...all, ...upRows].filter((t) => {
//     if (f.tours.length && !f.tours.includes(tourKey(t))) return false;
//     if (f.staffIds.length && !f.staffIds.includes(String(t.assignedTo?._id || ""))) return false;
//     if (f.types.length && !f.types.includes(typeOf(t))) return false;
//     if (f.statuses.length && !f.statuses.includes(stateOf(t))) return false;
//     if (range && (lastDateOf(t) < range[0] || dateOf(t) > range[1])) return false; // remind dates range la padudhaa
//     return true;
//   });

//   // Tour filter options — tasks ulla trips (cancel aana trip illa) + No trip
//   const costOpt = (c) => ({
//     value: String(c._id),
//     group: c.fromOldTour ? "Old trips (Add Tour)" : "New trips (Tour Costing)",
//     text: c.fromOldTour ? tripName(c.variantName, c.tripStartDate) : `${c.tripCode} · ${tripName(c.variantName, c.tripStartDate)}`,
//     sub: `Trip starts ${fmtDay(c.tripStartDate)}${c.vendorStartDate ? ` · Vendor starts ${fmtDay(c.vendorStartDate)}` : ""}`,
//   });
//   const byStart = (a, b) => Number(!!a.fromOldTour) - Number(!!b.fromOldTour) || String(a.tripStartDate).localeCompare(String(b.tripStartDate)) || String(a.tripCode).localeCompare(String(b.tripCode));
//   const tourOptions = [...costings.filter((c) => c.status !== "Cancelled").sort(byStart).map(costOpt), { value: "none", group: "No trip", text: "No trip", sub: "Manual and occurrence basis tasks" }];
//   const staffOptions = staff.map((x) => ({ value: String(x._id), text: x.fullName, sub: x.employeeId || "" }));

//   // ════ Views ════
//   // Filter illana → calendar maadhiri date wise (ellaa task um)
//   // Filter potta → One time / Repeat / Dynamic: trip wise (trip date order) → employee → date · Manual / Occurrence: date wise
//   const byDate = (list) => {
//     const m = new Map();
//     list.forEach((t) => {
//       const d = dateOf(t);
//       if (!m.has(d)) m.set(d, []);
//       m.get(d).push(t);
//     });
//     return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([d, rs]) => ({ day: d, rows: rs.sort((a, b) => String(a.assignedTo?.fullName || "").localeCompare(String(b.assignedTo?.fullName || "")) || String(a.title).localeCompare(String(b.title))) }));
//   };
//   const tripRows = tripMode ? shownRows.filter((t) => t.trip && ["once", "repeat", "dynamic"].includes(typeOf(t))) : [];
//   const dateRows = tripMode ? shownRows.filter((t) => !tripRows.includes(t)) : shownRows;
//   const tripSections = (() => {
//     const m = new Map();
//     tripRows.forEach((t) => {
//       const k = String(t.trip);
//       if (!m.has(k)) m.set(k, { key: k, trip: costings.find((x) => String(x._id) === k) || t, rows: [] });
//       m.get(k).rows.push(t);
//     });
//     // Select panna trip ku task illanaalum heading ("No tasks")
//     if (!f.staffIds.length) f.tours.forEach((id) => {
//       const c = costings.find((x) => String(x._id) === id);
//       if (c && !m.has(id) && (!f.types.length || f.types.some((x) => ["once", "repeat", "dynamic"].includes(x)))) m.set(id, { key: id, trip: c, rows: [] });
//     });
//     return [...m.values()].sort((a, b) => String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate)));
//   })();
//   const days = byDate(dateRows);
//   // Calendar (filter illaadha) — inniku ku munnaadi ulla naatkal mudhalla maraichu (Show earlier)
//   const pastDays = collapse && !showEarlier ? days.filter((g) => g.day < day) : [];
//   const shownDays = collapse && !showEarlier ? days.filter((g) => g.day >= day) : days;
//   const pastOverdue = pastDays.reduce((n, g) => n + g.rows.filter((t) => stateOf(t) === "pending").length, 0);
//   const pastCount = pastDays.reduce((n, g) => n + g.rows.length, 0);

//   // Tick — kaattra tasks la mattum (filter maarinaa maraindha tasks select la irundhu pogum)
//   const visibleIds = new Set([...tripSections.flatMap((x) => x.rows), ...shownDays.flatMap((g) => g.rows)].filter((t) => !t.upcoming).map((t) => t._id));
//   const selIds = [...sel].filter((id) => visibleIds.has(id));
//   useEffect(() => {
//     setSel(new Set());
//   }, [reloadKey, f]);

//   // Forward — ovvoru task kum thani ah yaarukku nu (mela "Same for all" la ellaarukkum ore aal)
//   const selTasks = selIds.map((id) => shownRows.find((t) => t._id === id) || all.find((t) => t._id === id)).filter(Boolean);
//   // Popup open pannumbodhu irundha tasks — data refresh aanaalum popup kaali aagaadhu
//   const fwdRows = bulk?.action === "forward" ? bulk.tasks.filter((t) => !bulk.removed.includes(t._id)) : [];
//   const fwdPick = (t) => bulk.per[t._id] || [];
//   // "Same for all" — ellaa row layum ore aal(gal) irundhaa mattum kaattum; vera vera na kaali
//   const sameKey = (ids) => [...(ids || [])].sort().join(",");
//   const fwdSame = fwdRows.length && fwdRows.every((t) => sameKey(fwdPick(t)) === sameKey(fwdPick(fwdRows[0]))) ? fwdPick(fwdRows[0]) : [];
//   const fwdMixed = fwdRows.length > 1 && !fwdSame.length && fwdRows.some((t) => fwdPick(t).length);
//   const doBulk = async () => {
//     if (bulk.action === "forward") {
//       if (!fwdRows.length) return toast.error("Please keep at least one task to forward.");
//       if (fwdRows.some((t) => !fwdPick(t).length)) return toast.error("Please select the employee for every task.");
//     }
//     setBusy(true);
//     const r = await api.post(
//       "/tasks/bulk",
//       bulk.action === "forward" ? { action: "forward", items: fwdRows.map((t) => ({ id: t._id, staffIds: fwdPick(t) })) } : { action: bulk.action, ids: bulk.ids },
//     );
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setBulk(null);
//     reload();
//   };

//   // Upcoming date — Edit / Delete pannumbodhu andha date ku task create aagum
//   const openUpcoming = async (t, then) => {
//     setBusy(true);
//     const r = await api.post("/tasks/upcoming", { assignmentId: t.assignment, occurrence: t.occurrence });
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     then(r.data);
//   };
//   const startEdit = (t) => {
//     const ds = [...(t.remindDates || [])].sort();
//     setEditing({ task: t, staffIds: t.assignedTo?._id ? [String(t.assignedTo._id)] : [], note: t.note || "", dates: ds, range: (t.kind === "manual" || t.kind === "dynamic") && ds.every((x, i) => i === 0 || addDaysStr(ds[i - 1], 1) === x) ? { from: ds[0] || "", to: ds.length > 1 ? ds[ds.length - 1] : "" } : null });
//   };
//   const actions = (t) => (
//     <span className="inline-flex flex-wrap justify-end gap-1.5">
//       {t.status === "completed" && (
//         <Btn kind="light" className="px-2.5 py-1 text-[12.5px]" onClick={() => setReopening(t)} title="Move back to the employee's Pending list">
//           <RotateCcw size={14} /> Reopen
//         </Btn>
//       )}
//       <Btn kind="light" className="px-2.5 py-1 text-[12.5px]" disabled={busy} onClick={() => (t.upcoming ? openUpcoming(t, startEdit) : startEdit(t))}>
//         <Pencil size={14} /> Edit
//       </Btn>
//       <Btn kind="ghostDanger" className="px-2.5 py-1 text-[12.5px]" disabled={busy} onClick={() => (t.upcoming ? openUpcoming(t, (x) => setDeleting({ task: x })) : setDeleting({ task: t }))}>
//         <Trash2 size={14} /> Delete
//       </Btn>
//     </span>
//   );
//   const rowProps = { stateOf, isLate, sel, setSel, actions };

//   const PERIODS = [
//     ["all", "All time"],
//     ["month", "This month"],
//     ["lastMonth", "Last month"],
//     ["year", "This year"],
//   ];
//   const dateCls = "h-11 w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 text-[14px] text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

//   const DayBlock = ({ g }) => {
//     const isToday = g.day === day;
//     const late = g.rows.filter(isLate).length;
//     const d = new Date(`${g.day}T00:00:00`);
//     return (
//       <section className="overflow-hidden rounded-2xl ring-1 ring-gray-200">
//         <div className={`flex flex-wrap items-center gap-3 px-4 py-2.5 sm:px-5 ${isToday ? "bg-indigo-50" : offDay(g.day) ? "bg-red-50/70" : g.day < day ? "bg-gray-50" : "bg-white"} border-b border-gray-100`}>
//           <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-center leading-none ${isToday ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-800"}`}>
//             <span>
//               <span className="block text-[17px] font-bold">{d.getDate()}</span>
//               <span className="block text-[10.5px] font-semibold uppercase">{d.toLocaleDateString("en-IN", { month: "short" })}</span>
//             </span>
//           </span>
//           <span className="mr-auto">
//             <span className="block text-[15px] font-bold text-gray-900">{d.toLocaleDateString("en-IN", { weekday: "long" })}{isToday ? " · Today" : ""}</span>
//             <span className="block text-[12.5px] text-gray-500">{fmtDay(g.day)}</span>
//             {offDay(g.day) && <OffTag d={g.day} className="mt-1" />}
//           </span>
//           <span className="flex gap-2 text-[12.5px] font-bold">
//             <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-700">{g.rows.length} task{g.rows.length === 1 ? "" : "s"}</span>
//             {late > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{late} overdue</span>}
//           </span>
//         </div>
//         <TaskRows rows={g.rows} cols={{ emp: true, trip: true }} {...rowProps} />
//       </section>
//     );
//   };

//   return (
//     <Card>
//       {/* ═══ Filters — Tour · Employee · Type · Status · Period · Clear ═══ */}
//       <div className="mb-5 space-y-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
//         <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 min-[1180px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
//           <SearchPick className="!min-w-0 sm:col-span-3 min-[1180px]:col-span-1" placeholder="Tour: type code or name" options={tourOptions} value={f.tours} onChange={(list) => setF({ ...f, tours: list })} />
//           <MultiPick label="employees" allText="All employees" options={staffOptions} value={f.staffIds} onChange={(x) => setF({ ...f, staffIds: x })} />
//           <MultiPick label="types" allText="All types" options={TYPE_OPTS} value={f.types} onChange={(x) => setF({ ...f, types: x })} />
//           <MultiPick label="statuses" allText="All status" options={STATUS_OPTS} value={f.statuses} onChange={(x) => setF({ ...f, statuses: x })} align="right" />
//         </div>
//         <div className="flex flex-wrap items-end gap-2.5">
//           <div className="min-w-0">
//             <span className="mb-1 block text-[12.5px] font-semibold text-gray-500">Period</span>
//             <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 min-[420px]:flex" role="radiogroup" aria-label="Period">
//               {PERIODS.map(([k, label]) => (
//                 <button
//                   key={k}
//                   type="button"
//                   role="radio"
//                   aria-checked={f.period === k}
//                   onClick={() => setF({ ...f, period: k, from: "", to: "" })}
//                   className={`h-9 whitespace-nowrap rounded-lg px-3 text-[13px] font-semibold ${f.period === k ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
//                 >
//                   {label}
//                 </button>
//               ))}
//             </div>
//           </div>
//           <label className="w-[calc(50%-5px)] sm:w-40">
//             <span className="mb-1 block text-[12.5px] font-semibold text-gray-500">From</span>
//             <input type="date" className={dateCls} value={f.from} max={f.to || undefined} onChange={(e) => setF({ ...f, period: "custom", from: e.target.value })} />
//           </label>
//           <label className="w-[calc(50%-5px)] sm:w-40">
//             <span className="mb-1 block text-[12.5px] font-semibold text-gray-500">To</span>
//             <input type="date" className={dateCls} value={f.to} min={f.from || undefined} onChange={(e) => setF({ ...f, period: "custom", to: e.target.value })} />
//           </label>
//           <button
//             type="button"
//             disabled={isDefault}
//             onClick={() => setF(blankF)}
//             className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto sm:w-auto"
//           >
//             <X size={15} /> Clear
//           </button>
//         </div>
//         {f.tours.length > 0 && (
//           <div className="flex flex-wrap items-center gap-1.5">
//             <PickChips options={tourOptions} value={f.tours} onChange={(list) => setF({ ...f, tours: list })} allText="All tours" />
//           </div>
//         )}
//       </div>

//       <BulkBar
//         count={selIds.length}
//         hint={tripMode ? "One time, repeat and dynamic tasks are shown trip wise. Tick tasks to forward or delete them together." : "Showing tasks by date, like a calendar. Pick a tour, or One time / Repeat / Dynamic in types, to see them trip wise. Tick tasks to forward or delete them together."}
//         onForward={() => setBulk({ action: "forward", tasks: selTasks, per: {}, removed: [] })}
//         onDelete={() => setBulk({ action: "delete", ids: selIds })}
//         onClear={() => setSel(new Set())}
//       />

//       {!rows ? (
//         <Loading />
//       ) : !tripSections.length && !days.length ? (
//         <Empty>{all.length ? "No tasks for these filters." : "No tasks assigned yet."}</Empty>
//       ) : (
//         <div className={`space-y-8 ${selIds.length ? "pb-24" : ""}`}>
//           {/* Trip wise — One time / Repeat / Dynamic */}
//           {tripSections.map((sec) => {
//             const emps = groupByStaff(sec.rows);
//             return (
//               <section key={sec.key} className="space-y-3">
//                 <TripHead trip={sec.trip} count={sec.rows.length} emps={emps.length} lateN={sec.rows.filter(isLate).length} />
//                 {!sec.rows.length && <p className="rounded-xl border border-dashed border-gray-300 px-4 py-4 text-[13.5px] text-gray-500">No tasks for this trip with these filters.</p>}
//                 {emps.map((g) => (
//                   <EmpBlock key={g.key} g={g} lateN={g.rows.filter(isLate).length}>
//                     <TaskRows rows={g.rows} cols={{ date: true }} {...rowProps} />
//                   </EmpBlock>
//                 ))}
//               </section>
//             );
//           })}

//           {/* Date wise — calendar maadhiri (filter illana ellaam; filter potta Manual / Occurrence) */}
//           {days.length > 0 && (
//             <section className="space-y-3">
//               {tripMode && tripSections.length > 0 && (
//                 <h3 className="border-b border-gray-200 pb-2 text-[16px] font-bold text-gray-900">Manual and occurrence basis tasks · by date</h3>
//               )}
//               {collapse && pastDays.length > 0 && (
//                 <button type="button" onClick={() => setShowEarlier(true)} className="flex w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-300 px-4 py-3 text-[13.5px] font-semibold text-gray-700 hover:bg-gray-50">
//                   <ChevronDown size={16} className="rotate-180" /> Show earlier dates
//                   <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[12px] text-gray-700">{pastCount} task{pastCount === 1 ? "" : "s"}</span>
//                   {pastOverdue > 0 && <span className="rounded-full bg-red-600 px-2 py-0.5 text-[12px] text-white">{pastOverdue} pending</span>}
//                 </button>
//               )}
//               {collapse && showEarlier && (
//                 <button type="button" onClick={() => setShowEarlier(false)} className="text-[13px] font-semibold text-indigo-700 hover:underline">
//                   Hide earlier dates
//                 </button>
//               )}
//               {shownDays.map((g) => <DayBlock key={g.day} g={g} />)}
//               {!shownDays.length && <Empty>No tasks from today onwards.</Empty>}
//             </section>
//           )}
//         </div>
//       )}

//       {bulk && (
//         <Modal
//           title={bulk.action === "forward" ? `Forward ${fwdRows.length} task${fwdRows.length === 1 ? "" : "s"}` : `Delete ${bulk.ids.length} task${bulk.ids.length === 1 ? "" : "s"}?`}
//           wide={bulk.action === "forward"}
//           onClose={() => !busy && setBulk(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setBulk(null)} disabled={busy}>Cancel</Btn>
//               {bulk.action === "forward" ? (
//                 <Btn onClick={doBulk} disabled={busy || !fwdRows.length || fwdRows.some((t) => !fwdPick(t).length)}>{busy ? "Forwarding…" : "Yes, forward"}</Btn>
//               ) : (
//                 <Btn kind="danger" onClick={doBulk} disabled={busy}>{busy ? "Deleting…" : "Yes, delete"}</Btn>
//               )}
//             </>
//           }
//         >
//           {bulk.action === "forward" ? (
//             <>
//               {fwdRows.length > 1 && (
//                 <div className="rounded-xl bg-indigo-50 p-3">
//                   <Field label="Same for all (optional)">
//                     <StaffMultiSelect
//                       staff={staff.filter((x) => !fwdRows.every((t) => String(t.assignedTo?._id || "") === String(x._id)))}
//                       value={fwdSame}
//                       onChange={(v) => setBulk({ ...bulk, per: Object.fromEntries(fwdRows.map((t) => [t._id, v.filter((id) => id !== String(t.assignedTo?._id || ""))])) })}
//                       placeholder={fwdMixed ? "Different for each task (pick here to make all the same)" : "Pick once to fill every task below"}
//                     />
//                   </Field>
//                 </div>
//               )}
//               <ul className="divide-y divide-gray-100 rounded-xl ring-1 ring-gray-200">
//                 {fwdRows.map((t) => {
//                   const st = stateOf(t);
//                   return (
//                     <li key={t._id} className={`grid grid-cols-1 gap-2 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_260px_auto] sm:items-center ${fwdPick(t).length ? "" : "bg-red-50"}`}>
//                       <div className="min-w-0 text-[13.5px]">
//                         <span className="block font-semibold text-gray-900">{t.title}</span>
//                         <span className="block text-gray-600">
//                           {fmtDayW(dateOf(t), true)}
//                           {t.tripCode ? ` · ${String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}` : " · No trip"}
//                         </span>
//                         <span className="block text-[12.5px] text-gray-500">
//                           Now with <b className="text-gray-700">{t.assignedTo?.fullName || "—"}</b>
//                           {st === "completed" ? " · Completed, will be skipped" : ""}
//                         </span>
//                       </div>
//                       {/* Aal select pannaadha row — sivappu (Yes, forward ku munnaadi theriyanum) */}
//                       <div className={fwdPick(t).length ? "" : "rounded-xl ring-2 ring-red-400"}>
//                         <StaffMultiSelect staff={staff.filter((x) => String(x._id) !== String(t.assignedTo?._id || ""))} value={fwdPick(t)} onChange={(v) => setBulk({ ...bulk, per: { ...bulk.per, [t._id]: v } })} placeholder="Pick an employee" />
//                       </div>
//                       <button
//                         type="button"
//                         onClick={() => setBulk({ ...bulk, removed: [...bulk.removed, t._id] })}
//                         className="inline-flex items-center gap-1 justify-self-start rounded-lg p-1.5 text-[12.5px] font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-800 sm:justify-self-end"
//                         aria-label={`Don't forward ${t.title}`}
//                         title="Don't forward this one"
//                       >
//                         <X size={16} />
//                         <span className="sm:hidden">Don&apos;t forward this one</span>
//                       </button>
//                     </li>
//                   );
//                 })}
//               </ul>
//               <p className="text-[13px] text-gray-600">
//                 {fwdRows.some((t) => !fwdPick(t).length) && (
//                   <b className="mb-1 block text-red-600">
//                     {fwdRows.filter((t) => !fwdPick(t).length).length} task{fwdRows.filter((t) => !fwdPick(t).length).length === 1 ? " still needs" : "s still need"} an employee (marked in red). Pick one, or press ✕ to leave it out.
//                   </b>
//                 )}
//                 The task leaves its current employee and goes to the employee you pick. If you pick more than one, each of them gets it. Completed tasks are skipped. Pending ETA or forward requests on moved tasks are closed.
//               </p>
//             </>
//           ) : (
//             <p className="text-[14px] text-gray-700">The ticked tasks will be removed from the employees&apos; My Tasks and their alarms stop. This can&apos;t be undone.</p>
//           )}
//         </Modal>
//       )}

//       {editing && (
//         <Modal
//           title={`Edit task · ${editing.task.title}`}
//           onClose={() => setEditing(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setEditing(null)}>Cancel</Btn>
//               <Btn onClick={saveEdit} disabled={busy}>{busy ? "Saving…" : "Save changes"}</Btn>
//             </>
//           }
//         >
//           <p className="text-[13.5px] text-gray-600">
//             {editing.task.tripCode ? `${editing.task.tripCode} · ${tripName(editing.task.variantName, editing.task.tripStartDate)} · trip starts ${fmtDay(editing.task.tripStartDate)}${editing.task.vendorStartDate ? ` · vendor starts ${fmtDay(editing.task.vendorStartDate)}` : ""}${editing.task.kind !== "manual" ? ` · counted from ${editing.task.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}` : editing.task.variantName}
//           </p>
//           <Field label="Employees">
//             <StaffMultiSelect staff={staff} value={editing.staffIds} onChange={(v) => setEditing({ ...editing, staffIds: v })} placeholder="Select employees" />
//           </Field>
//           {editing.staffIds.length > 1 && (
//             <p className="-mt-2 text-[12.5px] text-gray-500">
//               Each selected employee gets this task. {editing.staffIds.includes(String(editing.task.assignedTo?._id || "")) ? `${editing.task.assignedTo?.fullName || "The current employee"} keeps it.` : `It leaves ${editing.task.assignedTo?.fullName || "the current employee"}.`}
//               {editing.task.occurrence ? " The others get it for this date only." : ""}
//             </p>
//           )}
//           {editing.task.occurrence && editing.staffIds.length === 1 && editing.staffIds[0] !== String(editing.task.assignedTo?._id || "") && (() => {
//             const newName = staff.find((s) => String(s._id) === editing.staffIds[0])?.fullName || "the new employee";
//             const oldName = editing.task.assignedTo?.fullName || "the current employee";
//             const opt = (on, title, sub, val) => (
//               <button type="button" role="radio" aria-checked={on} onClick={() => setEditing({ ...editing, moveFuture: val })}
//                 className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition ${on ? "border-amber-500 bg-amber-50" : "border-gray-200 bg-white hover:border-amber-300"}`}>
//                 <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${on ? "border-amber-600" : "border-gray-300"}`}>{on && <span className="h-2 w-2 rounded-full bg-amber-600" />}</span>
//                 <span>
//                   <span className="block text-[14px] font-semibold text-gray-900">{title}</span>
//                   <span className="block text-[12.5px] text-gray-600">{sub}</span>
//                 </span>
//               </button>
//             );
//             return (
//               <div role="radiogroup" aria-label="Which times to give" className="space-y-2">
//                 <p className="text-[13px] font-semibold text-gray-700">This task repeats {editing.task.repeatEvery === "week" ? "every week" : "every month"}. Give {newName}:</p>
//                 {opt(!editing.moveFuture, "Only this time", `Next time it goes back to ${oldName}.`, false)}
//                 {opt(!!editing.moveFuture, "This and every time after", `${oldName} stops getting it. Use this when the work moves for good, for example when someone leaves.`, true)}
//               </div>
//             );
//           })()}
//           {editing.range ? (
//             <div className="grid gap-4 sm:grid-cols-2">
//               <Field label="From date">
//                 <input type="date" className={inputCls} value={editing.range.from} onChange={(e) => setEditing({ ...editing, range: { ...editing.range, from: e.target.value } })} />
//               </Field>
//               <Field label="To date (optional)">
//                 <input type="date" min={editing.range.from} className={inputCls} value={editing.range.to} onChange={(e) => setEditing({ ...editing, range: { ...editing.range, to: e.target.value } })} />
//               </Field>
//             </div>
//           ) : (
//             <div className={`grid gap-4 ${editing.dates.length > 1 ? "sm:grid-cols-2" : ""}`}>
//               {editing.dates.map((d, i) => (
//                 <Field key={i} label={editing.dates.length > 1 ? `Remind date ${i + 1}` : "Remind date"}>
//                   <input type="date" className={inputCls} value={d} onChange={(e) => setEditing({ ...editing, dates: editing.dates.map((x, k) => (k === i ? e.target.value : x)) })} />
//                 </Field>
//               ))}
//             </div>
//           )}
//           {(() => {
//             const ds = editing.range ? rangeDays(editing.range.from, editing.range.to || editing.range.from) : editing.dates.filter(Boolean);
//             const offs = ds.filter((d) => offDay(d));
//             const fix = editing.offFix || {};
//             const setFix = (d, v) => {
//               const n = { ...fix };
//               if (v) n[d] = v;
//               else delete n[d];
//               setEditing({ ...editing, offFix: n });
//             };
//             // Ovvoru Sunday kum — Skip / Change to (range la oru naal mattum maathalaam)
//             return offs.length ? (
//               <div className="rounded-xl bg-red-50 px-3 py-2.5 text-[13px] text-red-800">
//                 <p className="mb-1.5 font-semibold">{offs.length === 1 ? "1 day falls on a Sunday" : `${offs.length} days fall on a Sunday`}</p>
//                 <ul className="space-y-1.5">
//                   {offs.map((d) => (
//                     <li key={d} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[12.5px] text-gray-800">
//                       <span className={`w-44 font-semibold ${fix[d] ? "text-gray-400 line-through" : ""}`}>{fmtDayW(d, true)}</span>
//                       {fix[d] === "skip" ? (
//                         <>
//                           <b className="text-gray-600">Skipped. No task on this day.</b>
//                           <button type="button" className="font-semibold text-red-700 underline" onClick={() => setFix(d, "")}>Undo</button>
//                         </>
//                       ) : (
//                         <>
//                           <label className="inline-flex items-center gap-1">
//                             {fix[d] ? "Moved to" : "Change to"}
//                             <input type="date" value={fix[d] || d} onChange={(e) => setFix(d, e.target.value && e.target.value !== d ? e.target.value : "")} title="Opens on this date. Pick the new date." className="rounded-md border border-gray-300 px-1.5 py-0.5 text-[12px]" />
//                           </label>
//                           {fix[d] && <OffTag d={fix[d]} />}
//                           {fix[d] ? (
//                             <button type="button" className="font-semibold text-red-700 underline" onClick={() => setFix(d, "")}>Undo</button>
//                           ) : (
//                             <button type="button" className="font-semibold text-red-700 underline" onClick={() => setFix(d, "skip")}>Skip this day</button>
//                           )}
//                         </>
//                       )}
//                     </li>
//                   ))}
//                 </ul>
//                 <p className="mt-1.5 text-[12px]">Only this day changes. The other days stay as they are.</p>
//               </div>
//             ) : null;
//           })()}
//           {editing.task.kind === "dynamic" && (
//             <Field label="Details (optional)">
//               <textarea rows={3} className={`${inputCls} resize-y`} value={editing.note} maxLength={500} onChange={(e) => setEditing({ ...editing, note: e.target.value })} placeholder="Anything the employee should know for this trip" />
//             </Field>
//           )}
//           <p className="text-[12.5px] text-gray-500">If you change the date, it stays fixed even if the trip date changes later.</p>
//         </Modal>
//       )}

//       {reopening && (
//         <Modal
//           title="Reopen this task?"
//           onClose={() => !busy && setReopening(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setReopening(null)} disabled={busy}>Cancel</Btn>
//               <Btn onClick={confirmReopen} disabled={busy}>{busy ? "Please wait…" : "Yes, reopen"}</Btn>
//             </>
//           }
//         >
//           <p className="text-[14px] text-gray-700">
//             <b>{reopening.title}</b>
//             {reopening.tripCode ? ` (${reopening.tripCode})` : ""} will move back to <b>{reopening.assignedTo?.fullName}</b>&apos;s Pending list, even if they cleared it from their Completed tab. Their alarm starts again.
//           </p>
//         </Modal>
//       )}

//       {deleting && (
//         <Modal
//           title="Delete this task?"
//           onClose={() => setDeleting(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setDeleting(null)}>Cancel</Btn>
//               <Btn kind="danger" onClick={confirmDelete} disabled={busy}>{busy ? "Deleting…" : "Delete task"}</Btn>
//             </>
//           }
//         >
//           <p className="text-[14px] text-gray-700">
//             <b>{deleting.task.title}</b>
//             {deleting.task.tripCode ? ` (${deleting.task.tripCode})` : ""}
//             {deleting.task.occurrence ? <> on <b>{fmtDayW(deleting.task.occurrence, true)}</b> only</> : ""} will be removed from <b>{deleting.task.assignedTo?.fullName}</b>&apos;s My Tasks. Their alarm for it stops.
//           </p>
//           {deleting.task.occurrence && <p className="mt-2 text-[13px] text-gray-500">Other dates of this {deleting.task.repeatEvery === "week" ? "weekly" : "monthly"} task stay as they are. Use this for a holiday or office leave.</p>}
//         </Modal>
//       )}
//     </Card>
//   );
// }

// // ════════════════════════ Cancelled trips tab ════════════════════════
// // Trip cancel aana tasks — trip wise → employee wise. Tick panni bulk delete.
// function CancelledTab({ api, visit = 0, onCount }) {
//   const [rows, setRows] = useState(null);
//   const [costings, setCostings] = useState([]);
//   const [sel, setSel] = useState(() => new Set());
//   const [ask, setAsk] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [reloadKey, setReloadKey] = useState(0);
//   const [tours, setTours] = useState([]);
//   const [staffIds, setStaffIds] = useState([]);
//   const [statuses, setStatuses] = useState([]);
//   const [day, setDay] = useState(todayIST());
//   useEffect(() => {
//     let live = true;
//     api.get("/all-tasks", {}).then((r) => {
//       if (r.today) setDay(r.today);
//       if (!live) return;
//       const list = r.success ? r.data.filter((t) => t.status === "cancelled" && t.cancelReason === "trip") : [];
//       setRows(list);
//       onCount?.(list.length);
//       if (!r.success) toast.error(r.message);
//     });
//     api.get("/costings", { withOld: "1" }).then((r) => r.success && setCostings(r.data));
//     return () => {
//       live = false;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [api, reloadKey, visit]);
//   useEffect(() => setSel(new Set()), [reloadKey, tours, staffIds, statuses]);
//   // Trip cancel aagumbodhu task endha nilaiyila irundhuchu — date thaandi pochaa (Overdue) illa innum varala (Uncompleted)
//   const wasOf = (t) => (t.dueDate && t.dueDate < day ? "overdue" : "uncompleted");
//   const list = (rows || []).filter(
//     (t) => (!tours.length || tours.includes(String(t.trip))) && (!staffIds.length || staffIds.includes(String(t.assignedTo?._id || ""))) && (!statuses.length || statuses.includes(wasOf(t))),
//   );
//   const empOptions = [...new Map((rows || []).filter((t) => t.assignedTo?._id).map((t) => [String(t.assignedTo._id), t.assignedTo])).values()]
//     .sort((a, b) => String(a.fullName).localeCompare(String(b.fullName)))
//     .map((x) => ({ value: String(x._id), text: x.fullName, sub: x.employeeId || "" }));
//   const CANCEL_STATUS = [
//     { value: "overdue", text: "Overdue", sub: "Date already passed" },
//     { value: "uncompleted", text: "Uncompleted", sub: "Date not reached yet" },
//   ];
//   const m = new Map();
//   list.forEach((t) => {
//     const k = String(t.trip);
//     if (!m.has(k)) m.set(k, { key: k, trip: costings.find((x) => String(x._id) === k) || t, rows: [] });
//     m.get(k).rows.push(t);
//   });
//   const sections = [...m.values()].sort((a, b) => String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate)));
//   const tourOptions = [...new Map((rows || []).map((t) => [String(t.trip), t])).values()].map((t) => {
//     const c = costings.find((x) => String(x._id) === String(t.trip)) || t;
//     return { value: String(t.trip), text: `${String(c.tripCode).startsWith("OLD-") || c.fromOldTour ? "Old trip" : c.tripCode} · ${tripName(c.variantName, c.tripStartDate)}`, sub: `Trip started ${fmtDay(c.tripStartDate)}` };
//   });
//   const visible = new Set(list.map((t) => t._id));
//   const selIds = [...sel].filter((id) => visible.has(id));
//   const stateOf = () => "tripCancelled";
//   const isLate = (t) => wasOf(t) === "overdue";
//   const actions = () => null;
//   const doDelete = async () => {
//     setBusy(true);
//     const r = await api.post("/tasks/bulk", { action: "delete", ids: selIds });
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setAsk(false);
//     setReloadKey((k) => k + 1);
//   };
//   const selectAll = () => setSel(new Set(list.map((t) => t._id)));
//   return (
//     <Card>
//       <p className="mb-4 text-[14px] text-gray-600">Tasks of trips that were cancelled. Staff no longer see them. Tick the ones you want to clear and press Delete.</p>
//       {(rows || []).length > 0 && (
//         <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 min-[1180px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]">
//           <div className="min-w-0 sm:col-span-2 min-[1180px]:col-span-1">
//             <MultiPick label="trips" allText="All cancelled trips" options={tourOptions} value={tours} onChange={setTours} />
//           </div>
//           <MultiPick label="employees" allText="All employees" options={empOptions} value={staffIds} onChange={setStaffIds} />
//           <MultiPick label="statuses" allText="All status" options={CANCEL_STATUS} value={statuses} onChange={setStatuses} align="right" />
//           <button
//             type="button"
//             disabled={!tours.length && !staffIds.length && !statuses.length}
//             onClick={() => {
//               setTours([]);
//               setStaffIds([]);
//               setStatuses([]);
//             }}
//             className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
//           >
//             <X size={15} /> Clear
//           </button>
//           <Btn kind="light" onClick={selectAll} disabled={!list.length}>Select all ({list.length})</Btn>
//         </div>
//       )}
//       <BulkBar count={selIds.length} canForward={false} hint="Tick tasks, or use Select all, then press Delete." onDelete={() => setAsk(true)} onClear={() => setSel(new Set())} />
//       {!rows ? (
//         <Loading />
//       ) : !sections.length ? (
//         <Empty>{(rows || []).length ? "No tasks for these filters." : "No tasks from cancelled trips."}</Empty>
//       ) : (
//         <div className={`space-y-8 ${selIds.length ? "pb-24" : ""}`}>
//           {sections.map((sec) => {
//             const emps = groupByStaff(sec.rows);
//             return (
//               <section key={sec.key} className="space-y-3">
//                 <TripHead trip={{ ...sec.trip, status: "Cancelled" }} count={sec.rows.length} emps={emps.length} lateN={0} />
//                 {emps.map((g) => (
//                   <EmpBlock key={g.key} g={g} lateN={0}>
//                     <TaskRows rows={g.rows} cols={{ date: true }} stateOf={stateOf} isLate={isLate} sel={sel} setSel={setSel} actions={actions} />
//                   </EmpBlock>
//                 ))}
//               </section>
//             );
//           })}
//         </div>
//       )}
//       {ask && (
//         <Modal
//           title={`Delete ${selIds.length} task${selIds.length === 1 ? "" : "s"}?`}
//           onClose={() => !busy && setAsk(false)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setAsk(false)} disabled={busy}>Cancel</Btn>
//               <Btn kind="danger" onClick={doDelete} disabled={busy}>{busy ? "Deleting…" : "Yes, delete"}</Btn>
//             </>
//           }
//         >
//           <p className="text-[14px] text-gray-700">These tasks of cancelled trips will be removed from this list. If a trip is opened again later, deleted tasks will not come back.</p>
//         </Modal>
//       )}
//     </Card>
//   );
// }

// // ════════════════════════ Page ════════════════════════
// export default function TaskScheduler() {
//   const api = useTpApi();
//   const [tab, setTabRaw] = useState("new");
//   // Tab maarinaalum component unmount aagaadhu (filter / scroll / select apdiye irukkum) — mudhal thadava open pannum podhu dhaan mount
//   const [mounted, setMounted] = useState({ new: true });
//   const [visit, setVisit] = useState({}); // tab wise — andha tab ku thirumba vandhaa mattum amaidhiyaa data refresh
//   const setTab = (k) => {
//     setTabRaw(k);
//     setMounted((m) => (m[k] ? m : { ...m, [k]: true }));
//     setVisit((v) => ({ ...v, [k]: (v[k] || 0) + 1 }));
//   };
//   const [editing, setEditing] = useState(null);
//   const [templates, setTemplates] = useState(null);
//   const [variants, setVariants] = useState([]);
//   const [staff, setStaff] = useState([]);
//   const [cancelCount, setCancelCount] = useState(undefined); // Cancelled trips tab la evvalavu tasks
//   // Save / Assign pannaadha maatram — endha tab la irundhaalum (New task form, Assign selection, Edit popup)
//   const [dirty, setDirty] = useState({});
//   const markDirty = useCallback((k, v) => setDirty((m) => (!!m[k] === !!v ? m : { ...m, [k]: !!v })), []);
//   const { leaveModal, guardTab } = useLeaveGuard(Object.values(dirty).some(Boolean), "Task Scheduler");

//   const loadTemplates = useCallback(async () => {
//     const r = await api.get("/templates", { all: "1" });
//     setTemplates(r.success ? r.data : []);
//     if (!r.success) toast.error(r.message);
//   }, [api]);

//   useEffect(() => {
//     loadTemplates();
//     api.get("/variants").then((r) => r.success && setVariants(r.data));
//     api.get("/staff-options").then((r) => r.success && setStaff(r.data));
//   }, [api, loadTemplates]);

//   return (
//     <Page icon={CalendarClock} accent="sky" title="Task Scheduler" subtitle="Create tasks, then assign them to employees for each trip.">
//       <PageToasts />
//       <Tabs
//         value={tab}
//         onChange={(k) => guardTab(() => setTab(k), !!dirty[tab])}
//         tabs={[
//           { key: "new", label: editing ? "Edit task" : "New task", icon: editing ? Pencil : Plus },
//           { key: "created", label: "All created tasks", icon: ListChecks, count: templates ? templates.length : undefined },
//           { key: "assign", label: "Assign", icon: UserPlus },
//           { key: "all", label: "All staff tasks", icon: Users },
//           { key: "cancelled", label: "Cancelled trips", icon: Ban, count: cancelCount || undefined },
//         ]}
//       />
//       {tab === "new" && (
//         <NewTaskTab
//           api={api}
//           editing={editing}
//           staff={staff}
//           onDirty={markDirty}
//           onDone={() => {
//             const wasEditing = !!editing;
//             setEditing(null);
//             loadTemplates();
//             if (wasEditing) setTab("created");
//           }}
//         />
//       )}
//       {tab === "created" && (
//         <CreatedTasksTab
//           api={api}
//           templates={templates}
//           reload={loadTemplates}
//           onEdit={(t) => {
//             setEditing(t);
//             setTab("new");
//             window.scrollTo({ top: 0, behavior: "smooth" });
//           }}
//         />
//       )}
//       {mounted.assign && (
//         <div hidden={tab !== "assign"}>
//           <AssignTab api={api} templates={templates} staff={staff} visit={visit.assign || 0} onDirty={markDirty} />
//         </div>
//       )}
//       {mounted.all && (
//         <div hidden={tab !== "all"}>
//           <AllTasksTab api={api} staff={staff} visit={visit.all || 0} onDirty={markDirty} />
//         </div>
//       )}
//       {mounted.cancelled && (
//         <div hidden={tab !== "cancelled"}>
//           <CancelledTab api={api} visit={visit.cancelled || 0} onCount={setCancelCount} />
//         </div>
//       )}
//       {leaveModal}
//     </Page>
//   );
// }

// pages/TaskPlanner/TaskScheduler.jsx — /task-scheduler
// Tabs: New task · All created tasks · Assign · All staff tasks
//   Automatic: One time (X days before trip) / Repeat (X & X-1 days before)
//   Manual: fixed date
// Created tasks + Assign checkbox list — One time / Repeat / Manual thani thaniyaa
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Pencil, Check, X, CalendarClock, Plus, ListChecks, UserPlus, Users, Repeat, CalendarDays, Clock, Trash2, Search, ChevronLeft, ChevronRight, ChevronDown, RotateCcw, Ban, Forward } from "lucide-react";
import { colorOf, initials, useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, StaffMultiSelect, fmtDay, fmtDayW, staffName, todayIST, tripName, SearchPick, PickChips, offDay, OffTag, useLeaveGuard } from "./tpShared";

const blankTask = { title: "", description: "", type: "auto", mode: "once", baseOn: "trip", daysBefore: "", manualDate: "", manualEndDate: "", manualWeekdays: [], repeatEvery: "week", repeatWeekdays: [], repeatMonthDays: [], occSkip: [], occMove: [], defaultStaff: [] };
// Kizhamai — Mon first (0 = Sun … 6 = Sat)
const WEEK = [[1, "Mon"], [2, "Tue"], [3, "Wed"], [4, "Thu"], [5, "Fri"], [6, "Sat"], [0, "Sun"]];
const WD_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const weekdayOf = (day) => new Date(`${day}T00:00:00Z`).getUTCDay();
const wdText = (wd = []) => WEEK.filter(([n]) => wd.includes(n)).map(([n]) => (wd.length === 1 ? WD_LONG[n] : WEEK.find((w) => w[0] === n)[1])).join(", ");
// Manual: from–to la (kizhamai kuduthaa andha naal mattum) remind dates
const manualDates = (from, to, wd = []) => {
  if (!from) return [];
  const end = to && to > from ? to : from;
  const out = [];
  for (let d = from; d <= end && out.length < 62; d = addDaysStr(d, 1)) if (!wd.length || wd.includes(weekdayOf(d))) out.push(d);
  return out;
};

// ─── Occurrence basis: ovvoru vaaram (kizhamai) / ovvoru maasam (date). manualDate = start, manualEndDate = end ("" = mudivu illa)
const isOcc = (t) => t?.type === "manual" && (t.repeatEvery === "week" || t.repeatEvery === "month");
const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"}`;
const monthDaysText = (days = []) => [...days].sort((a, b) => a - b).map(ordinal).join(", ");
const occursOn = (t, day) => {
  // Sunday — skip pannadhu / vera date ku maathunadhu
  if ((t.occSkip || []).includes(day)) return false;
  if ((t.occMove || []).some((m) => m.to === day)) return true;
  if ((t.occMove || []).some((m) => m.from === day)) return false;
  if (t.manualDate && day < t.manualDate) return false;
  if (t.manualEndDate && day > t.manualEndDate) return false;
  if (t.repeatEvery === "week") return (t.repeatWeekdays || []).includes(weekdayOf(day));
  const [y, m, d] = day.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return (t.repeatMonthDays || []).some((n) => Math.min(n, last) === d);
};
// from la irundhu adutha "count" occurrence dates (max 400 naal paakkum)
const nextOccurrences = (t, from, count = 3) => {
  const out = [];
  // End date irundhaa adhu varaikkum (max 5 varusham), illana 400 naal
  const maxDays = t.manualEndDate ? 1830 : 400;
  for (let d = from, i = 0; i < maxDays && out.length < count; d = addDaysStr(d, 1), i += 1) {
    if (t.manualEndDate && d > t.manualEndDate) break;
    if (occursOn(t, d)) out.push(d);
  }
  return out;
};
const occText = (t) =>
  `${t.repeatEvery === "week" ? `Every ${wdText(t.repeatWeekdays || [])}` : `Every month on the ${monthDaysText(t.repeatMonthDays || [])}`}, from ${fmtDayW(t.manualDate, true)}${t.manualEndDate ? ` to ${fmtDayW(t.manualEndDate, true)}` : ""}`;

// Manual range: "From 10 Dec to 15 Dec" / "On 10 Dec" / "Every Friday, 4 Dec to 25 Dec"
const rangeText = (from, to, wd = []) =>
  to && to > from ? (wd.length ? `Every ${wdText(wd)}, ${fmtDayW(from, true)} to ${fmtDayW(to, true)}` : `From ${fmtDayW(from, true)} to ${fmtDayW(to, true)}`) : `On ${fmtDayW(from, true)}`;
// Remind dates list → 3+ naal na range aa kaattu
const remindText = (dates) => {
  const d = [...(dates || [])].sort();
  const daily = d.every((x, i) => i === 0 || addDaysStr(d[i - 1], 1) === x);
  if (d.length > 2 && daily) return `${fmtDayW(d[0], true)} to ${fmtDayW(d[d.length - 1], true)} (daily)`;
  // Idaiyila naal vittadhu (eg. Sunday skip) — 8 varaikkum ellaa date um kaattu, theliva theriyanum
  if (d.length > 2 && d.length <= 8) return d.map((x) => fmtDay(x, x === d[d.length - 1])).join(", ");
  if (d.length > 2) return `${fmtDayW(d[0], true)} to ${fmtDayW(d[d.length - 1], true)} (${d.length} days)`;
  return d.map((x) => fmtDayW(x, true)).join(" and ");
};
const rangeDays = (from, to) => {
  if (!from) return [];
  const out = [];
  for (let d = from; d <= (to && to > from ? to : from) && out.length < 62; d = addDaysStr(d, 1)) out.push(d);
  return out;
};

// Moonu vagai — colour + label
const KINDS = [
  { key: "once", label: "One time", hint: "Reminds once, X days before trip or vendor start", icon: Clock, bar: "bg-emerald-500", soft: "bg-emerald-50 text-emerald-800", ring: "ring-emerald-200", badge: "green" },
  { key: "repeat", label: "Repeat", hint: "Reminds on 2 days: X and X-1 days before trip or vendor start", icon: Repeat, bar: "bg-blue-500", soft: "bg-blue-50 text-blue-800", ring: "ring-blue-200", badge: "blue" },
  { key: "manual", label: "Manual", hint: "Reminds on a fixed date, or every day in a date range", icon: CalendarDays, bar: "bg-violet-500", soft: "bg-violet-50 text-violet-800", ring: "ring-violet-200", badge: "violet" },
  { key: "occurrence", label: "Occurrence basis", hint: "Every week or every month on picked days. Each time is a separate task.", icon: Repeat, bar: "bg-amber-500", soft: "bg-amber-50 text-amber-800", ring: "ring-amber-200", badge: "amber" },
  { key: "dynamic", label: "Dynamic", hint: "Dates are picked for each trip when you assign it", icon: CalendarClock, bar: "bg-teal-500", soft: "bg-teal-50 text-teal-800", ring: "ring-teal-200", badge: "teal" },
];
const addDaysStr = (day, n) => {
  const [y, m, d] = String(day).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
};
// Endha date vechu count — "Trip start" / "Vendor start"
const baseLabel = (t) => (t.baseOn === "vendor" ? "Vendor start" : "Trip start");
const BaseBadge = ({ t }) => (t.type === "manual" || t.kind === "manual" || t.type === "dynamic" || t.kind === "dynamic" ? null : <Badge color={t.baseOn === "vendor" ? "violet" : "blue"}>{baseLabel(t)}</Badge>);
const isDyn = (t) => t?.type === "dynamic";
const kindOf = (t) => (isOcc(t) ? "occurrence" : isDyn(t) ? "dynamic" : t.type === "manual" ? "manual" : t.mode === "repeat" ? "repeat" : "once");
const KIND = Object.fromEntries(KINDS.map((k) => [k.key, k]));

const rulePreview = (f) => {
  if (f.type === "dynamic") return "No date here. When you assign it, select one or more trips and enter the from and to dates for each trip. If the trip start date changes later, the dates move with it.";
  if (f.type === "occurrence") {
    const days = f.repeatEvery === "week" ? f.repeatWeekdays || [] : f.repeatMonthDays || [];
    if (!days.length) return f.repeatEvery === "week" ? "Pick the day(s) of the week." : "Pick the date(s) of the month.";
    if (!f.manualDate) return "Pick the start date.";
    if (f.manualEndDate && f.manualEndDate < f.manualDate) return "End date must be on or after the start date.";
    const t = { ...f, type: "manual" };
    // End date irundhaa — end date varaikkum ellaa thadavaiyum (count sariyaa varanum; max 10 varusham)
    const next = f.manualEndDate
      ? (() => {
          const out = [];
          const till = f.manualEndDate < addDaysStr(f.manualDate, 3653) ? f.manualEndDate : addDaysStr(f.manualDate, 3653);
          for (let d = f.manualDate; d <= till; d = addDaysStr(d, 1)) if (occursOn(t, d)) out.push(d);
          return out;
        })()
      : nextOccurrences(t, f.manualDate, 3);
    if (!next.length) return "None of the picked days fall between the start and end dates.";
    const what = f.repeatEvery === "week" ? `every ${wdText(f.repeatWeekdays)}` : `every month on the ${monthDaysText(f.repeatMonthDays)}`;
    const list = (ds) => ds.map((d) => fmtDayW(d, true)).join(", ");
    if (f.manualEndDate) {
      const shown = next.length > 12 ? `${list(next.slice(0, 12))} and ${next.length - 12} more` : list(next);
      return `Reminds ${what} until ${fmtDay(f.manualEndDate)}: ${next.length} time${next.length === 1 ? "" : "s"}, each a separate task. ${shown}.`;
    }
    return `Reminds ${what}, with no end date. Each time is a separate task. Next: ${list(next)}, and so on.`;
  }
  if (f.type === "manual") {
    if (!f.manualDate) return "Pick the from date. The to date is optional.";
    if (f.manualEndDate && f.manualEndDate < f.manualDate) return "To date must be on or after the from date.";
    if (f.manualEndDate && f.manualEndDate > f.manualDate && f.manualWeekdays?.length) {
      const ds = manualDates(f.manualDate, f.manualEndDate, f.manualWeekdays);
      if (!ds.length) return `No ${wdText(f.manualWeekdays)} between these dates. Pick other days or dates.`;
      return `Reminds every ${wdText(f.manualWeekdays)} from ${fmtDay(f.manualDate)} to ${fmtDay(f.manualEndDate)}: ${ds.length} day${ds.length === 1 ? "" : "s"}, first on ${fmtDayW(ds[0], true)}.`;
    }
    return f.manualEndDate && f.manualEndDate > f.manualDate
      ? `Reminds every day from ${fmtDay(f.manualDate)} to ${fmtDay(f.manualEndDate)}.`
      : `Reminds on ${fmtDay(f.manualDate)}.`;
  }
  const n = Number(f.daysBefore);
  const base = f.baseOn === "vendor" ? "vendor start date" : "trip start date";
  if (f.daysBefore === "" || !Number.isInteger(n) || n < 0) return `Type how many days before the ${base}.`;
  if (f.mode === "repeat") return n === 0 ? `Reminds on the ${base} only.` : `Reminds ${n} and ${n - 1} days before the ${base} of every trip.`;
  return n === 0 ? `Reminds on the ${base}.` : `Reminds ${n} day${n === 1 ? "" : "s"} before the ${base} of every trip.`;
};

const Segmented = ({ value, onChange, options, label }) => (
  <div className="flex w-full flex-col gap-1 rounded-xl border border-gray-300 bg-white p-1 sm:inline-flex sm:w-auto sm:flex-row sm:gap-0" role="radiogroup" aria-label={label}>
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="radio"
        aria-checked={value === o.value}
        onClick={() => onChange(o.value)}
        className={`flex-1 rounded-lg px-2 py-2 text-[13.5px] font-semibold sm:flex-initial sm:px-4 sm:py-1.5 ${value === o.value ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const typeBadge = (t) => {
  const k = KIND[kindOf(t)];
  return <Badge color={k.badge}>{isOcc(t) ? "Occurrence basis" : isDyn(t) ? "Dynamic" : t.type === "manual" ? "Manual" : `Automatic · ${k.label.toLowerCase()}`}</Badge>;
};
// "20 days before trip · next 18 Dec 2026 (NEP03)"
const whenText = (t) => (isOcc(t) ? occText(t) : isDyn(t) ? "Dates are picked when you assign it to a trip" : t.type === "manual" ? rangeText(t.manualDate, t.manualEndDate, t.manualWeekdays || []) : t.rule);

// ════════════════════════ New task (create / edit) ════════════════════════
function NewTaskTab({ api, editing, staff = [], onDone, onDirty }) {
  const [f, setF] = useState(blankTask);
  const base = useRef(JSON.stringify(blankTask)); // form open pannumbodhu irundha maadhiri — idhula irundhu maarinaa "save pannala"
  const [saving, setSaving] = useState(false);
  const [askOff, setAskOff] = useState(null); // Sunday — save ku munnaadi confirm (list)
  useEffect(() => {
    const init =
      editing
        ? {
            title: editing.title, description: editing.description || "", type: isOcc(editing) ? "occurrence" : editing.type, mode: editing.mode || "once", baseOn: editing.baseOn || "trip", daysBefore: editing.daysBefore ?? "",
            manualDate: editing.manualDate || "", manualEndDate: editing.manualEndDate || "", manualWeekdays: editing.manualWeekdays || [],
            repeatEvery: editing.repeatEvery || "week", repeatWeekdays: editing.repeatWeekdays || [], repeatMonthDays: editing.repeatMonthDays || [],
            occSkip: editing.occSkip || [], occMove: editing.occMove || [],
            defaultStaff: editing.defaultStaff || [],
          }
        : blankTask;
    base.current = JSON.stringify(init);
    setF(init);
  }, [editing]);
  useEffect(() => {
    onDirty?.("new", JSON.stringify(f) !== base.current);
  }, [f, onDirty]);
  useEffect(() => () => onDirty?.("new", false), [onDirty]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));
  // Occurrence ku start date default inniku
  const setType = (v) => {
    if (v !== "dynamic") lastStatic.current = v;
    setF((x) => ({ ...x, type: v, ...(v === "occurrence" && !x.manualDate ? { manualDate: todayIST() } : {}) }));
  };
  // Static ku thirumba vandhaa — munnaadi select panna type (Automatic / Manual / Occurrence)
  const lastStatic = useRef("auto");
  const toggleIn = (k, n) => setF((x) => ({ ...x, [k]: (x[k] || []).includes(n) ? x[k].filter((y) => y !== n) : [...(x[k] || []), n] }));

  // ─── Sunday ───
  // Occurrence — varappogum thadavaigal la (end date varaikkum, illana adutha 1 varusham) Sunday — skip / vera date
  //   End date irundhaa adhu varaikkum (max 5 varusham), illana adutha 1 varusham
  const occFrom = f.manualDate > todayIST() ? f.manualDate : todayIST();
  const occTill = f.manualEndDate ? (f.manualEndDate < addDaysStr(occFrom, 1826) ? f.manualEndDate : addDaysStr(occFrom, 1826)) : addDaysStr(occFrom, 365);
  const occRaw = (() => {
    if (!(f.type === "occurrence" && f.manualDate && (f.repeatEvery === "week" ? f.repeatWeekdays?.length : f.repeatMonthDays?.length))) return [];
    const t = { ...f, type: "manual", occSkip: [], occMove: [] };
    const out = [];
    for (let d = occFrom; d <= occTill; d = addDaysStr(d, 1)) if (occursOn(t, d)) out.push(d);
    return out;
  })();
  const occOffs = occRaw.filter((d) => offDay(d));
  const moveOf = (d) => (f.occMove || []).find((m) => m.from === d)?.to || "";
  const occOpen = occOffs.filter((d) => !(f.occSkip || []).includes(d) && !moveOf(d));
  const setOcc = (d, v) =>
    setF((x) => ({
      ...x,
      occSkip: v === "skip" ? [...new Set([...(x.occSkip || []), d])] : (x.occSkip || []).filter((y) => y !== d),
      occMove: [...(x.occMove || []).filter((m) => m.from !== d), ...(v && v !== "skip" ? [{ from: d, to: v }] : [])],
    }));
  // Manual / One date — Sunday la irundhaa
  const manualOffs = f.type === "manual" && f.manualDate ? manualDates(f.manualDate, f.manualEndDate, []).filter((d) => offDay(d)) : [];
  const offsToAsk = f.type === "occurrence" ? occOpen : manualOffs;

  const save = async (e, sure = false) => {
    e?.preventDefault?.();
    if (!f.title.trim()) return toast.error("Please enter the task title.");
    if (!sure && offsToAsk.length) return setAskOff(offsToAsk);
    setAskOff(null);
    setSaving(true);
    const body =
      f.type === "occurrence"
        ? { ...f, daysBefore: undefined, manualWeekdays: [], defaultStaff: [], repeatWeekdays: f.repeatEvery === "week" ? f.repeatWeekdays : [], repeatMonthDays: f.repeatEvery === "month" ? f.repeatMonthDays : [] }
        : f.type === "dynamic"
          ? { title: f.title, description: f.description, type: "dynamic", defaultStaff: f.defaultStaff || [] } // Dynamic — date Assign la
          : { ...f, daysBefore: f.type === "auto" ? Number(f.daysBefore) : undefined, manualWeekdays: [], repeatEvery: "", repeatWeekdays: [], repeatMonthDays: [] }; // Manual = every day (kizhamai ku Occurrence basis)
    const r = editing ? await api.put(`/templates/${editing._id}`, body) : await api.post("/templates", body);
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    toast.success(editing ? "Task updated." : "Task created.");
    base.current = JSON.stringify(blankTask);
    setF(blankTask);
    onDone();
  };

  return (
    <Card title={editing ? `Edit task · ${editing.title}` : "New task"} className="max-w-2xl">
      <form onSubmit={save} className="space-y-5">
        <Field label="Task title">
          <input className={inputCls} value={f.title} onChange={set("title")} placeholder="e.g. Book hotel rooms" maxLength={150} />
        </Field>
        <Field label="Details (optional)">
          <textarea className={inputCls} rows={2} value={f.description} onChange={set("description")} maxLength={1000} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Static (Automatic / Manual / Occurrence basis — date task laye) · Dynamic (date Assign la, trip ku) */}
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Static or dynamic</span>
            <Segmented
              label="Static or dynamic"
              value={f.type === "dynamic" ? "dynamic" : "static"}
              onChange={(g) => setType(g === "dynamic" ? "dynamic" : lastStatic.current || "auto")}
              options={[
                { value: "static", label: "Static" },
                { value: "dynamic", label: "Dynamic" },
              ]}
            />
            <p className="mt-1 text-[12.5px] text-gray-500">
              {f.type === "dynamic"
                ? "Only the title and employees here. You pick the dates for each trip when you assign it."
                : "The dates are set here: counted from the trip, a fixed date, or every week or month."}
            </p>
          </div>
          {f.type !== "dynamic" && (
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Type</span>
            <Segmented
              label="Task type"
              value={f.type}
              onChange={setType}
              options={[
                { value: "auto", label: "Automatic" },
                { value: "manual", label: "Manual" },
                { value: "occurrence", label: "Occurrence basis" },
              ]}
            />
            <p className="mt-1 text-[12.5px] text-gray-500">
              {f.type === "auto"
                ? "Counts back from the trip start date or the vendor start date."
                : f.type === "occurrence"
                  ? "Repeats every week or every month, like salary on the 5th or a Friday review."
                  : "Fixed date or date range, not counted from the trip date."}
            </p>
          </div>
          )}
          {f.type === "occurrence" && (
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Repeats</span>
              <Segmented
                label="Repeats"
                value={f.repeatEvery}
                onChange={set("repeatEvery")}
                options={[
                  { value: "week", label: "Every week" },
                  { value: "month", label: "Every month" },
                ]}
              />
            </div>
          )}
          {f.type === "auto" && (
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Remind</span>
              <Segmented
                label="Remind"
                value={f.mode}
                onChange={set("mode")}
                options={[
                  { value: "once", label: "One time" },
                  { value: "repeat", label: "Repeat (2 days)" },
                ]}
              />
            </div>
          )}
        </div>
        {f.type === "occurrence" ? (
          <div className="space-y-4">
            {f.repeatEvery === "week" ? (
              <div>
                <p className="mb-1.5 text-[13px] font-semibold text-gray-700">On these days</p>
                <div className="flex flex-wrap gap-1.5">
                  {WEEK.map(([n, l]) => {
                    const on = (f.repeatWeekdays || []).includes(n);
                    return (
                      <button key={n} type="button" aria-pressed={on} onClick={() => toggleIn("repeatWeekdays", n)}
                        className={`w-12 rounded-lg border py-1.5 text-[13px] font-semibold transition ${on ? "border-amber-500 bg-amber-50 text-amber-900" : "border-gray-300 bg-white text-gray-700 hover:border-amber-400"}`}>
                        {l}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-[12.5px] text-gray-500">Pick one or more days. Example: Fri for a weekly room allocation review.</p>
              </div>
            ) : (
              <div>
                <p className="mb-1.5 text-[13px] font-semibold text-gray-700">On these dates</p>
                <div className="grid max-w-sm grid-cols-7 gap-1.5" role="group" aria-label="Dates of the month">
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => {
                    const on = (f.repeatMonthDays || []).includes(n);
                    return (
                      <button key={n} type="button" aria-pressed={on} onClick={() => toggleIn("repeatMonthDays", n)}
                        className={`h-9 rounded-lg border text-[13px] font-semibold tabular-nums transition ${on ? "border-amber-500 bg-amber-50 text-amber-900" : "border-gray-300 bg-white text-gray-700 hover:border-amber-400"}`}>
                        {n}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-[12.5px] text-gray-500">Example: 5 for salary on the 5th of every month. If a month is shorter (29, 30, 31), the last day of that month is used.</p>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Start date">
                <input type="date" className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
              </Field>
              <Field label="End date (optional)" hint="Leave empty to keep repeating.">
                <input type="date" min={f.manualDate || todayIST()} className={inputCls} value={f.manualEndDate} onChange={set("manualEndDate")} />
              </Field>
            </div>
            {occOffs.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13.5px] font-bold text-red-800">
                    {occOffs.length} date{occOffs.length === 1 ? " falls" : "s fall"} on a Sunday {f.manualEndDate ? `till ${fmtDay(occTill)}` : "in the next year"}
                  </p>
                  {occOpen.length > 1 && (
                    <button type="button" className="text-[12.5px] font-semibold text-red-700 underline" onClick={() => setF((x) => ({ ...x, occSkip: [...new Set([...(x.occSkip || []), ...occOpen])] }))}>
                      Skip all {occOpen.length}
                    </button>
                  )}
                </div>
                <ul className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                  {occOffs.map((d) => {
                    const skip = (f.occSkip || []).includes(d);
                    const to = moveOf(d);
                    return (
                      <li key={d} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[12.5px] text-gray-800">
                        <span className={`w-40 font-semibold ${skip || to ? "text-gray-400 line-through" : ""}`}>{fmtDayW(d, true)}</span>
                        <OffTag d={d} />
                        {skip ? (
                          <>
                            <b className="text-gray-600">Skipped. No task on this day.</b>
                            <button type="button" className="font-semibold text-red-700 underline" onClick={() => setOcc(d, "")}>Undo</button>
                          </>
                        ) : (
                          <>
                            <label className="inline-flex items-center gap-1">
                              {to ? "Moved to" : "Change to"}
                              <input type="date" value={to || d} onChange={(e) => setOcc(d, e.target.value && e.target.value !== d ? e.target.value : "")} title="Opens on this date. Pick the new date." className="rounded-md border border-gray-300 px-1.5 py-0.5 text-[12px]" />
                            </label>
                            {to && offDay(to) && <OffTag d={to} />}
                            {to ? (
                              <button type="button" className="font-semibold text-red-700 underline" onClick={() => setOcc(d, "")}>Undo</button>
                            ) : (
                              <button type="button" className="font-semibold text-red-700 underline" onClick={() => setOcc(d, "skip")}>Skip this day</button>
                            )}
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {f.manualEndDate && f.manualEndDate > occTill && (
                  <p className="mt-2 text-[12px] text-red-800">Checked for the next 5 years (till {fmtDay(occTill)}).</p>
                )}
              </div>
            )}
          </div>
        ) : f.type === "dynamic" ? null : f.type === "auto" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Count from</span>
              <Segmented
                label="Count from"
                value={f.baseOn}
                onChange={set("baseOn")}
                options={[
                  { value: "trip", label: "Trip start date" },
                  { value: "vendor", label: "Vendor start date" },
                ]}
              />
              <p className="mt-1 text-[12.5px] text-gray-500">Both dates come from Tour Costing.</p>
            </div>
            <Field label={f.baseOn === "vendor" ? "Days before vendor start" : "Days before trip start"}>
              <input type="number" inputMode="numeric" min="0" max="365" className={`${inputCls} !w-40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`} value={f.daysBefore} onChange={set("daysBefore")} onWheel={(e) => e.currentTarget.blur()} placeholder="30" />
            </Field>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="From date">
              <input type="date" min={todayIST()} className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
            </Field>
            <Field label="To date (optional)" hint="Leave empty for one day only. Up to 62 days. For every week or every month, use Occurrence basis.">
              <input type="date" min={f.manualDate || todayIST()} className={inputCls} value={f.manualEndDate} onChange={set("manualEndDate")} />
            </Field>
            {manualOffs.length > 0 && (
              <p className="flex flex-wrap items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-[13px] font-medium text-red-800 sm:col-span-2">
                {manualOffs.length === 1 && !(f.manualEndDate && f.manualEndDate > f.manualDate) ? "This date falls on" : `${manualOffs.length} of these days fall on a Sunday:`}
                {manualOffs.slice(0, 6).map((d) => (
                  <span key={d} className="inline-flex items-center gap-1">
                    {manualOffs.length > 1 || (f.manualEndDate && f.manualEndDate > f.manualDate) ? <b>{fmtDayW(d, true)}</b> : null}
                    <OffTag d={d} />
                  </span>
                ))}
                {manualOffs.length > 6 && <span>and {manualOffs.length - 6} more</span>}
              </p>
            )}
          </div>
        )}
        {f.type !== "occurrence" && (
          <Block
            label="Assign to (optional)"
            hint={
              f.type === "auto"
                ? "When you assign a trip, this task goes to these employees. You can change it for one assign in the Assign tab."
                : f.type === "dynamic"
                  ? "When you assign it to a trip, these employees are filled in. You can change them in the Assign tab."
                : "When you assign it (with or without a trip), this task goes to these employees. You can change it for one assign in the Assign tab."
            }
          >
            <StaffMultiSelect staff={staff} value={f.defaultStaff || []} onChange={(v) => setF((x) => ({ ...x, defaultStaff: v }))} placeholder="Select employees" />
          </Block>
        )}
        <p className="rounded-xl bg-blue-50 px-3 py-2 text-[13.5px] font-medium text-blue-800">{rulePreview(f)}</p>
        {editing && (
          <p className="text-[12.5px] text-gray-500">
            {f.type === "occurrence"
              ? "Start and end date changes apply to employees you give it to from now on; employees who already have it keep their dates. Day changes apply to everyone from today: upcoming tasks on days you removed are taken off, completed ones stay."
              : f.type === "dynamic"
                ? "Employee changes apply to trips you assign from now on. Tasks already given to staff stay as they are."
              : "Date and employee changes apply to trips you assign from now on. Tasks already given to staff keep their dates and employees."}
          </p>
        )}
        <div className="flex gap-2">
          <Btn type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save task" : "Create task"}</Btn>
          {editing && (
            <Btn kind="light" onClick={() => onDone()}>Cancel</Btn>
          )}
        </div>
      </form>
      {askOff && (
        <Modal
          title="Some dates fall on a Sunday"
          onClose={() => setAskOff(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setAskOff(null)}>Go back</Btn>
              <Btn onClick={() => save(null, true)} disabled={saving}>{saving ? "Saving…" : "Save anyway"}</Btn>
            </>
          }
        >
          <ul className="space-y-1 text-[14px] text-gray-800">
            {askOff.slice(0, 10).map((d) => (
              <li key={d} className="flex flex-wrap items-center gap-2">
                <b>{fmtDayW(d, true)}</b> <OffTag d={d} />
              </li>
            ))}
            {askOff.length > 10 && <li className="text-gray-500">and {askOff.length - 10} more</li>}
          </ul>
          <p className="text-[13.5px] text-gray-600">
            {f.type === "occurrence" ? "Go back to skip these dates or move them to another day, or save to keep them." : "Go back to pick another date, or save to keep it."}
          </p>
        </Modal>
      )}
    </Card>
  );
}

// Field maadhiri, aanaa <div> — ulla dropdown / checkbox list irundhaa <label> click ah kozhappum
const Block = ({ label, hint, children }) => (
  <div>
    <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
  </div>
);

// "Assigned to: Ravi, Priya" — automatic / manual = default employees; occurrence = ippo yaarukku pogudhu
const nameOf = (x) => `${x.fullName}${x.inactive ? " (inactive)" : ""}`;
const AssignedCol = ({ t }) => {
  const occ = isOcc(t);
  const list = occ ? t.givenTo || [] : t.defaultStaffList || [];
  return (
    <div className="w-full min-[1180px]:w-60 min-[1180px]:shrink-0">
      <p className="text-[12px] font-semibold text-gray-500">{occ ? "Given to" : "Assigned to"}</p>
      {list.length && occ ? (
        // Occurrence — ovvoruthar ku avanga from – to (task la ippo ulla date la irundhu vera na kaattum)
        <ul className="space-y-0.5">
          {list.map((x) => {
            const more = (x.more || []).filter((p) => p?.from);
            const own = more.length > 0 || (x.from || "") !== (t.manualDate || "") || (x.to || "") !== (t.manualEndDate || "");
            const span = (p) => `${fmtDay(p.from)}${p.to ? ` to ${fmtDay(p.to)}` : " onwards"}`;
            return (
              <li key={x._id} className="text-[13.5px] leading-snug">
                <span className="font-semibold text-gray-900">{nameOf(x)}</span>
                {own && x.from && <span className="block text-[12px] text-gray-500">{span(x)}</span>}
                {more.map((p) => (
                  <span key={p.from} className="block text-[12px] text-gray-500">and {span(p)}</span>
                ))}
              </li>
            );
          })}
        </ul>
      ) : list.length ? (
        <p className="text-[13.5px] font-semibold text-gray-900">{list.map(nameOf).join(", ")}</p>
      ) : (
        <p className="text-[13px] text-amber-700" title={occ ? "Give it in the Assign tab." : "Set it in Edit, or pick employees in the Assign tab."}>
          {occ ? "Not given yet" : "Not set"}
        </p>
      )}
    </div>
  );
};

// ════════════════════════ All created tasks ════════════════════════
function CreatedTasksTab({ api, templates, reload, onEdit }) {
  const [offing, setOffing] = useState(null); // Turn off — confirm kettu dhaan
  const [switching, setSwitching] = useState(false);
  const doToggle = async (t) => {
    setSwitching(true);
    const r = await api.put(`/templates/${t._id}`, { active: !t.active });
    setSwitching(false);
    if (!r.success) return toast.error(r.message);
    toast.success(t.active ? "Task turned off. It won't be added to new trips." : "Task turned on.");
    setOffing(null);
    reload();
  };
  const toggle = (t) => (t.active ? setOffing(t) : doToggle(t));
  // Delete — mudhalla evlo staff tasks irukku nu kaatti confirm
  const [del, setDel] = useState(null); // { t, pending, completed, trips }
  const [deleting, setDeleting] = useState(false);
  const askDelete = async (t) => {
    const r = await api.get(`/templates/${t._id}/usage`);
    if (!r.success) return toast.error(r.message);
    setDel({ t, ...r.data });
  };
  const doDelete = async () => {
    setDeleting(true);
    const r = await api.del(`/templates/${del.t._id}`);
    setDeleting(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setDel(null);
    reload();
  };
  if (!templates) return <Loading />;
  if (!templates.length) return <Empty>No tasks yet. Create one in the New task tab.</Empty>;

  return (
    <div className="space-y-6">
      {KINDS.map((k) => {
        const rows = templates.filter((t) => kindOf(t) === k.key);
        const Icon = k.icon;
        return (
          <section key={k.key} className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
            <span className={`absolute inset-y-0 left-0 w-1.5 ${k.bar}`} aria-hidden="true" />
            <h3 className={`flex items-start justify-between gap-3 px-5 py-3 sm:items-center sm:px-6 ${k.soft}`}>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[16px] font-bold">
                <Icon size={18} /> {k.label}
                <span className="basis-full text-[12.5px] font-medium opacity-80 sm:basis-auto sm:text-[13px]"><span className="hidden sm:inline">· </span>{k.hint}</span>
              </span>
              <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[12.5px] font-bold">{rows.length}</span>
            </h3>
            {!rows.length ? (
              <p className="px-5 py-5 text-[13.5px] text-gray-500 sm:px-6">No {k.label.toLowerCase()} tasks.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {rows.map((t) => (
                  <li key={t._id} className={`flex flex-wrap items-center gap-2 py-4 pl-5 pr-4 sm:gap-3 sm:pl-6 sm:pr-5 ${t.active ? "" : "opacity-60"}`}>
                    {/* Tablet (1180px keezha) — task info mela full width; Assigned to + buttons keezha (idikkaama) */}
                    <div className="min-w-0 flex-1 basis-full min-[1180px]:basis-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold text-gray-900">{t.title}</span>
                        {typeBadge(t)}
                        <BaseBadge t={t} />
                        {!t.active && <Badge>Off</Badge>}
                      </div>
                      <p className="text-[13.5px] text-gray-600">{whenText(t)}</p>
                      {t.description && <p className="mt-0.5 text-[13px] text-gray-500">{t.description}</p>}
                    </div>
                    <AssignedCol t={t} />
                    <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => onEdit(t)}><Pencil size={14} /> Edit</Btn>
                    <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => toggle(t)}>{t.active ? "Turn off" : "Turn on"}</Btn>
                    <Btn kind="light" className="px-3 py-1.5 text-[13px] text-red-600 hover:bg-red-50" onClick={() => askDelete(t)} title="Delete this task"><Trash2 size={14} /> Delete</Btn>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {offing && (
        <Modal
          title="Turn off this task?"
          onClose={() => !switching && setOffing(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setOffing(null)} disabled={switching}>Cancel</Btn>
              <Btn kind="danger" onClick={() => doToggle(offing)} disabled={switching}>{switching ? "Turning off…" : "Yes, turn off"}</Btn>
            </>
          }
        >
          <div className="rounded-xl bg-gray-50 px-4 py-3">
            <p className="text-[15px] font-bold text-gray-900">{offing.title}</p>
            <p className="text-[13px] text-gray-600">{whenText(offing)}</p>
          </div>
          <ul className="mt-3 space-y-1.5 text-[14px] text-gray-700">
            <li>• It won&apos;t be added to new trips, and you can&apos;t assign it until you turn it on again.</li>
            {isOcc(offing) && <li>• No new dates will be given to staff while it is off.</li>}
            <li>• Tasks already given to staff stay as they are.</li>
          </ul>
          <p className="mt-3 text-[13px] text-gray-500">You can turn it on again anytime.</p>
        </Modal>
      )}

      {del && (
        <Modal
          title="Delete this task?"
          onClose={() => !deleting && setDel(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setDel(null)} disabled={deleting}>Cancel</Btn>
              <Btn kind="danger" onClick={doDelete} disabled={deleting}><Trash2 size={15} /> {deleting ? "Deleting…" : "Yes, delete"}</Btn>
            </>
          }
        >
          <div className="rounded-xl bg-gray-50 px-4 py-3">
            <p className="text-[15px] font-bold text-gray-900">{del.t.title}</p>
            <p className="text-[13px] text-gray-600">{whenText(del.t)}</p>
          </div>
          <ul className="mt-3 space-y-1.5 text-[14px] text-gray-700">
            <li>• It won't be added to any trip from now on{del.trips ? ` (it's assigned to ${del.trips} trip${del.trips === 1 ? "" : "s"} now)` : ""}.</li>
            {del.pending > 0 && <li>• <b className="text-red-700">{del.pending} task{del.pending === 1 ? "" : "s"} not yet completed by staff</b> will be removed from their My Tasks page.</li>}
            {del.completed > 0 && <li>• {del.completed} task{del.completed === 1 ? "" : "s"} already completed by staff will stay in Employee Performance.</li>}
          </ul>
          <p className="mt-3 text-[13px] text-gray-500">This can't be undone. To stop it only for a while, use Turn off instead.</p>
        </Modal>
      )}
    </div>
  );
}

// ════════════════════════ Assign tab ════════════════════════
// Trip — box laye type panni search (combobox). Default "No trip (manual tasks only)".
function TripSearchSelect({ value, onChange, options, emptyLabel }) {
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState("");
  const [hi, setHi] = useState(0); // keyboard highlight
  const box = useRef(null);
  const inp = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const f = find.trim().toLowerCase();
  const all = [{ value: "", label: emptyLabel, search: emptyLabel.toLowerCase() }, ...options];
  const shown = f ? options.filter((o) => o.search.includes(f)) : all;
  const cur = options.find((o) => o.value === value);
  const pick = (v) => { onChange(v); setOpen(false); setFind(""); inp.current?.blur(); };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, shown.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (open && shown[hi]) pick(shown[hi].value); }
    else if (e.key === "Escape") { setOpen(false); setFind(""); inp.current?.blur(); }
  };
  return (
    <div ref={box} className="relative">
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        ref={inp}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        className={`${inputCls} pl-10 pr-16 ${!open && !cur ? "placeholder:text-gray-800" : ""}`}
        value={open ? find : cur ? cur.label : ""}
        placeholder={open ? "Type trip code, tour name or month" : emptyLabel}
        onFocus={() => { setOpen(true); setFind(""); setHi(0); }}
        onChange={(e) => { setFind(e.target.value); setOpen(true); setHi(0); }}
        onKeyDown={onKey}
      />
      {value && !open && (
        <button type="button" onClick={() => onChange("")} title="Back to no trip (manual tasks only)" aria-label="Clear trip"
          className="absolute right-9 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
          <X size={15} />
        </button>
      )}
      <ChevronDown size={16} className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 transition ${open ? "rotate-180" : ""}`} />
      {open && (
        <ul className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-gray-200 bg-white py-1 shadow-lg" role="listbox">
          {shown.map((o, i) => (
            <li key={o.value || "none"}>
              <button type="button" role="option" aria-selected={o.value === value} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o.value)} onMouseEnter={() => setHi(i)}
                className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] ${i === hi ? "bg-gray-50" : ""} ${o.value === value ? "font-semibold text-green-800" : o.value ? "text-gray-800" : "text-gray-600"}`}>
                {o.value === value ? <Check size={15} className="shrink-0" /> : <span className="w-[15px] shrink-0" />}
                <span className="min-w-0 flex-1 truncate" title={o.label}>{o.label}</span>
              </button>
            </li>
          ))}
          {f && !shown.length && <li className="px-3 py-3 text-[13px] text-gray-500">No trip matches “{find.trim()}”.</li>}
        </ul>
      )}
    </div>
  );
}

function AssignTab({ api, templates, staff, visit = 0, onDirty }) {
  // Sunday date — skip illa vera date: { "tplId|tripKey|date": "skip" | "YYYY-MM-DD" }
  const [dateFix, setDateFix] = useState({});
  const [tripIds, setTripIds] = useState([]); // pala trips select pannalaam — [] = trip illaama (manual / occurrence)
  const tripId = tripIds.join(","); // "" = trip illa (flag + key)
  const [allTrips, setAllTrips] = useState([]);
  useEffect(() => {
    api.get("/costings").then((r) => r.success && setAllTrips(r.data));
  }, [api]);
  // Pazhaya tours (Tour Costing ku munnaadi Add Tour la create pannadhu) — Available / Booking Closed mattum
  const [oldTours, setOldTours] = useState([]);
  const [oldKey, setOldKey] = useState(0);
  useEffect(() => {
    api.get("/old-tours").then((r) => r.success && setOldTours(r.data));
  }, [api, oldKey, visit]);
  // Pazhaya tours — Tour Costing trips ku apram (date paakkaadhu; Available / Booking Closed mattum)
  // (tripPickOptions keezha — tripOptions apram)
  // Dropdown: cancel aagaadha, inniku / apram start aagura trips (date order)
  const tripOptions = useMemo(() => {
    const from = addDaysStr(todayIST(), -1);
    return allTrips.filter((t) => t.status !== "Cancelled" && t.tripStartDate >= from).sort((a, b) => a.tripStartDate.localeCompare(b.tripStartDate));
  }, [allTrips]);
  const tripPickOptions = useMemo(
    () => [
      // "New trip" = Tour Costing la create pannadhu · "Old trip" = Tour Costing ku munnaadi Add Tour la create pannadhu
      ...tripOptions.map((t) => ({ value: t._id, group: "New trips (Tour Costing)", text: `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`, sub: `Starts ${fmtDay(t.tripStartDate)}` })),
      ...oldTours.map((o) => ({ value: `old:${o._id}`, group: "Old trips (Add Tour)", text: o.title, sub: `Starts ${fmtDay(o.tripStartDate)} · ${o.soldOut ? "Sold out" : o.bookingClosed ? "Booking closed" : "Available"}` })),
    ],
    [tripOptions, oldTours],
  );
  // tripIds la "old:<tourId>" = pazhaya tour
  const isOldId = (id) => String(id).startsWith("old:");
  const realTripIds = tripIds.filter((id) => !isOldId(id));
  const oldPicked = tripIds.filter(isOldId).map((id) => oldTours.find((o) => `old:${o._id}` === id)).filter(Boolean);
  const trips = useMemo(
    () => [
      ...realTripIds.map((id) => allTrips.find((t) => t._id === id)).filter(Boolean),
      ...oldPicked.map((o) => ({ _id: o.linkId || `old:${o._id}`, tripCode: o.tripCode || "Old tour", variantName: o.title, tripStartDate: o.tripStartDate, vendorStartDate: "", old: true })),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tripIds.join(","), allTrips, oldTours],
  );
  const trip = trips.length === 1 ? trips[0] : null;
  const [picked, setPicked] = useState([]);
  const [people, setPeople] = useState([]);
  const [saving, setSaving] = useState(false);
  const active = useMemo(() => (templates || []).filter((t) => t.active), [templates]);
  // Default — trip select pannaa ellaa task um tick (Dynamic thavira — adhukku date kudukkanum). Venaam-na untick pannikalaam.
  //   Trip illaama um (No trip) — manual + occurrence ellaam default tick. Venaam na untick.
  const allIds = active.filter((t) => !isDyn(t)).map((t) => t._id).join(",");
  const hasTrip = tripIds.length > 0;
  useEffect(() => {
    setPicked(allIds ? allIds.split(",") : []);
  }, [allIds, hasTrip]);
  const togglePick = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  // Yaarukku: ovvoru task row la right side la task la set panna employee name mattum (inga maatha mudiyaadhu — All created tasks / All staff tasks la Edit).
  //   Employee set pannaadha task ku — keezha "3." la select panna employees.
  // Trip illana — manual + occurrence mattum (automatic ku trip date venum). Trip irundhaa — occurrence illa.
  const activeIds = useMemo(() => new Set(staff.map((x) => String(x._id))), [staff]);
  const defsOf = (t) => (isOcc(t) ? [] : (t.defaultStaff || []).map(String).filter((id) => activeIds.has(id)));
  // Skip — indha assign ku mattum andha employee venaam (task la set pannadhu maaraadhu)
  const [skipMap, setSkipMap] = useState({}); // { taskId: [staffIds] }
  const skippedOf = (t) => skipMap[t._id] || [];
  // Dynamic — row la employees maathalaam (default task la set pannadhu)
  const [dynWho, setDynWho] = useState({}); // { taskId: [staffIds] }
  // Trip / employees / dates select pannirundhaa — Assign pannaama page vittu pogumbodhu kekkum
  useEffect(() => {
    onDirty?.("assign", tripIds.length > 0 || people.length > 0 || Object.keys(skipMap).length > 0 || Object.keys(dynWho).length > 0);
  }, [tripIds, people, skipMap, dynWho, onDirty]);
  const ownWho = (t) => (isDyn(t) ? (dynWho[t._id] ?? defsOf(t)).filter((id) => activeIds.has(id)) : defsOf(t).filter((id) => !skippedOf(t).includes(id))); // indha assign ku pogum
  // Dynamic — ovvoru trip ku from / to. { taskId: { tripKey: { from, to } } }
  const [dynDates, setDynDates] = useState({});
  const dd = (t, tr) => dynDates[t._id]?.[String(tr._id)] || { from: "", to: "" };
  const setDd = (t, tr, k, val) =>
    setDynDates((m) => {
      const cur = { ...(m[t._id]?.[String(tr._id)] || { from: "", to: "" }), [k]: val };
      if (k === "from" && cur.to && val && cur.to < val) cur.to = ""; // to < from na clear
      return { ...m, [t._id]: { ...(m[t._id] || {}), [String(tr._id)]: cur } };
    });
  // Ore trip ku innum dates (eg. Nepal — pala entrance tickets): extra = [{ from, to, note }]
  const setExtra = (t, tr, fn) =>
    setDynDates((m) => {
      const cur = { ...(m[t._id]?.[String(tr._id)] || { from: "", to: "" }) };
      cur.extra = fn([...(cur.extra || [])]);
      return { ...m, [t._id]: { ...(m[t._id] || {}), [String(tr._id)]: cur } };
    });
  const addExtra = (t, tr) => setExtra(t, tr, (l) => [...l, { from: "", to: "", note: "" }]);
  const editExtra = (t, tr, i, k, val) =>
    setExtra(t, tr, (l) =>
      l.map((e, n) => {
        if (n !== i) return e;
        const c = { ...e, [k]: val };
        if (k === "from" && c.to && val && c.to < val) c.to = "";
        return c;
      }),
    );
  const dropExtra = (t, tr, i) => setExtra(t, tr, (l) => l.filter((_, n) => n !== i));
  const entriesOf = (x) => [x, ...(x.extra || [])]; // ore trip la ellaa dates
  const toggleSkip = (t, id) => setSkipMap((m) => {
    const cur = m[t._id] || [];
    return { ...m, [t._id]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
  });
  const usable = (t) => (isOcc(t) ? !tripId : tripId ? true : t.type === "manual");
  const effPicked = active.filter((t) => usable(t) && picked.includes(t._id)).map((t) => t._id);
  const pickedT = active.filter((t) => effPicked.includes(t._id));
  const needPick = pickedT.filter((t) => !ownWho(t).length); // employee illaadha ticked tasks — keezha "3." la select
  const whoFor = (t) => (ownWho(t).length ? ownWho(t) : people);
  const allWho = [...new Set(pickedT.flatMap((t) => whoFor(t)))];
  const nameList = (ids) => staff.filter((x) => ids.includes(String(x._id))).map((x) => x.fullName).join(", ");

  // ── Preview: indha variant oda trips + already assigned ──
  const [existing, setExisting] = useState(null);
  const lastTripRef = useRef(undefined);
  const [previewKey, setPreviewKey] = useState(0);
  useEffect(() => {
    let live = true;
    // Trip maarinaa mattum loading; assign / tab thirumba vandhaa — pazhaya list kaatti amaidhiyaa update
    if (lastTripRef.current !== tripId) setExisting(null);
    lastTripRef.current = tripId;
    // Trip select pannaa — ellaa active assignments eduthu, select panna trips mattum (pala trips)
    const keyIds = trips.map((t) => String(t._id)).filter((id) => !isOldId(id)); // pazhaya tour — link irundhaa adhu
    api.get("/assignments", tripIds.length ? {} : { tripId: "none" }).then((a) => {
      if (!live) return;
      const list = a.success ? a.data : [];
      setExisting(tripIds.length ? list.filter((x) => keyIds.includes(String(x.trip))) : list);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, tripId, previewKey, visit, oldTours]);

  const preview = useMemo(() => {
    if (!existing) return [];
    const today = todayIST();
    const liveTrips = trips;
    const has = new Set(existing.map((a) => `${a.template?._id}:${a.staff?._id}:${a.trip || "none"}`));
    // Manual task: ennenna date la already kuduthirukku — adhe date na "Already", vera date na pudhu task
    const startsOf = new Map(existing.map((a) => [`${a.template?._id}:${a.staff?._id}:${a.trip || "none"}`, a.starts || []]));
    const givenOf = new Map(existing.map((a) => [`${a.template?._id}:${a.staff?._id}:${a.trip || "none"}`, a.given || []]));
    // Occurrence — aal oda from – to periods; task oda ippo ulla range overlap aagala na pudhu period ah serum (Already illa)
    const periodsOf = new Map(existing.filter((a) => a.periods).map((a) => [`${a.template?._id}:${a.staff?._id}:none`, a.periods]));
    const overlap = (a, b) => (!b.to || a.from <= b.to) && (!a.to || b.from <= a.to);
    const addShown = new Set();
    const pickedT = active.filter((t) => effPicked.includes(t._id));
    const rows = [];
    pickedT.forEach((tp) => {
      const dates = isOcc(tp)
        ? // End date irundhaa ellaa thadavaiyum; illana adutha 3 (apram um thodarum)
          nextOccurrences(tp, tp.manualDate > today ? tp.manualDate : today, tp.manualEndDate ? 400 : 3).map((d) => ({ date: d, trip: null, end: "" }))
        : isDyn(tp)
          ? // Dynamic — ovvoru trip ku Assign la kudutha date
            liveTrips.flatMap((tr) => {
              const x = dd(tp, tr);
              if (x.skip) return []; // indha trip ku skip
              return entriesOf(x).map((e, n) => (e.from ? { date: e.from, trip: tr, end: e.to && e.to > e.from ? e.to : "", note: (e.note || "").trim(), part: n } : { date: "", trip: tr, noDate: true, part: n }));
            })
        : tp.type === "manual"
          ? // Trip select pannirundhaa — manual task um ovvoru trip ku thani (already check trip wise)
            (liveTrips.length ? liveTrips : [null]).flatMap((tr) =>
              tp.manualWeekdays?.length
                ? manualDates(tp.manualDate, tp.manualEndDate, tp.manualWeekdays).map((d) => ({ date: d, trip: tr, end: "" }))
                : [{ date: tp.manualDate, trip: tr, end: tp.manualEndDate }],
            )
          : liveTrips.flatMap((tr) => {
              const n = Number(tp.daysBefore) || 0;
              const start = tp.baseOn === "vendor" ? tr.vendorStartDate : tr.tripStartDate;
              if (!start) return [{ date: "", trip: tr, noVendor: true }]; // vendor date illa
              const ds = tp.mode === "repeat" && n > 0 ? [addDaysStr(start, -n), addDaysStr(start, -(n - 1))] : [addDaysStr(start, -n)];
              return ds.map((d) => ({ date: d, trip: tr }));
            });
      dates.forEach(({ date, trip, end, noVendor, noDate, note, part = 0 }) => {
        if (noVendor || noDate) {
          rows.push({ key: `${tp._id}:${trip._id}:nv:${part}`, date: "9999", end: "", task: tp, trip, already: [], past: false, noVendor, noDate, who: whoFor(tp) });
          return;
        }
        if (!date) return;
        const keyOf = (sid) => `${tp._id}:${sid}:${trip?._id || "none"}`;
        const manualOne = (tp.type === "manual" && !isOcc(tp)) || isDyn(tp); // date paarthu "Already" / pudhu task
        const first = isDyn(tp) ? date : manualOne ? (tp.manualWeekdays?.length ? manualDates(tp.manualDate, tp.manualEndDate, tp.manualWeekdays)[0] : tp.manualDate) : "";
        const occAdd = isOcc(tp)
          ? whoFor(tp).filter((sid) => has.has(keyOf(sid)) && periodsOf.has(keyOf(sid)) && !periodsOf.get(keyOf(sid)).some((p) => overlap(p, { from: tp.manualDate, to: tp.manualEndDate || "" })))
          : [];
        // Blue note — task oda mudhal date la mattum (ovvoru row laiyum repeat aagaama)
        const occAddInfo = occAdd.length && !addShown.has(tp._id) ? (addShown.add(tp._id), occAdd.map((sid) => ({ sid, periods: periodsOf.get(keyOf(sid)) }))) : [];
        const already = whoFor(tp).filter((sid) => has.has(keyOf(sid)) && !occAdd.includes(sid) && (!manualOne || (startsOf.get(keyOf(sid)) || []).includes(first)));
        // Munnaadi vera date la kuduthadhu — indha pudhu date ku thani task varum
        const again = manualOne ? whoFor(tp).filter((sid) => has.has(keyOf(sid)) && !already.includes(sid)) : [];
        // Yaarukku endha date la munnaadi kuduthadhu (pazhaiyadhu mudhal)
        const againInfo = again.map((sid) => ({ sid, given: [...(givenOf.get(keyOf(sid)) || [])].sort((a, b) => a.from.localeCompare(b.from)) }));
        rows.push({ key: `${tp._id}:${trip?._id || "m"}:${date}:${part}`, date, end, task: tp, trip, already, again, againInfo, occAddInfo, who: whoFor(tp), past: (end || date) < today, note: note || "" });
      });
    });
    return rows.sort((a, b) => a.date.localeCompare(b.date) || a.task.title.localeCompare(b.task.title));
  }, [trips, existing, active, picked, people, tripId, activeIds, skipMap, dynWho, dynDates]);
  const peopleNames = staff.filter((s) => allWho.includes(String(s._id)));

  // Sunday — indha row ku skip / vera date (One time, Repeat, Manual — ore date). Occurrence: New task la; Dynamic: date neenga dhaan podureenga
  const fixKey = (r) => `${r.task._id}|${r.trip ? String(r.trip._id) : "none"}|${r.date}`;
  const fixOf = (r) => dateFix[fixKey(r)] || "";
  const canFix = (r) => !isOcc(r.task) && !isDyn(r.task) && !(r.end && r.end > r.date);
  const setFix = (r, v) =>
    setDateFix((m) => {
      const n = { ...m };
      if (v) n[fixKey(r)] = v;
      else delete n[fixKey(r)];
      return n;
    });
  // Already kudutha aal ku preview la maathunaa maaraadhu — pudhusaa pogura aal ku mattum
  const allAlready = (r) => (r.who || []).length > 0 && r.who.every((id) => (r.already || []).includes(id));
  // Skip pannaa enna aagum — theliva sollanum (Repeat la matha naal la varum; ore naal task na indha trip ku task ae illa)
  const skipText = (r) => {
    const others = preview.filter((x) => x.task._id === r.task._id && String(x.trip?._id || "") === String(r.trip?._id || "") && x.date !== r.date && fixOf(x) !== "skip");
    return others.length
      ? `Skipped. Reminder only on ${others.map((x) => fmtDayW(fixOf(x) || x.date, true)).join(" and ")}.`
      : `Skipped. ${r.task.title} won't be given${r.trip ? ` for ${r.trip.tripCode}` : ""}.`;
  };
  const offFixUi = (r) => {
    const o = offDay(r.date);
    const v = fixOf(r);
    if (allAlready(r))
      return (
        <span className="mt-1 block rounded-md bg-red-50 px-2 py-1 text-[12px] text-red-800">
          Falls on {o.label}. Already given, so it can&apos;t be changed here. To change it, go to All staff tasks → Edit.
        </span>
      );
    const oldOnes = (r.already || []).filter((id) => (r.who || []).includes(id));
    const oldNote = oldOnes.length ? (
      <span className="block w-full space-y-0.5 text-[12px] leading-snug">
        {/* Line 1: yaarukku indha maatram. Line 2: munnaadiye irukravanga — avanga ku enga maathanum */}
        <span className="inline-block rounded-md bg-blue-100 px-2 py-0.5 font-semibold text-blue-800">
          This change is for {nameList((r.who || []).filter((id) => !oldOnes.includes(id)))} only.
        </span>
        <span className="block text-red-700">
          {nameList(oldOnes)} already {oldOnes.length === 1 ? "has" : "have"} it on {fmtDayW(r.date, true)}. To change {oldOnes.length === 1 ? "theirs" : "those"}, go to All staff tasks → Edit.
        </span>
      </span>
    ) : null;
    if (!canFix(r))
      return (
        <span className="mt-1 block rounded-md bg-red-50 px-2 py-1 text-[12px] text-red-800">
          {o.label}. {isOcc(r.task) ? "To skip or move it, edit the task in All created tasks." : "Pick another date in step 2 if needed."}
        </span>
      );
    return (
      <span className="mt-1 flex flex-wrap items-center gap-2 rounded-md bg-red-50 px-2 py-1.5 text-[12px] text-red-800">
        {v === "skip" ? (
          <>
            <b>{skipText(r)}</b>
            <button type="button" className="font-semibold underline" onClick={() => setFix(r, "")}>Undo</button>
          </>
        ) : (
          <>
            <b>{v ? `Moved from ${o.label}` : `Falls on ${o.label}.`}</b>
            <label className="inline-flex items-center gap-1">
              {v ? "New date" : "Change to"}
              <input type="date" value={v || r.date} min={todayIST()} onChange={(e) => setFix(r, e.target.value && e.target.value !== r.date ? e.target.value : "")} title="Opens on this date. Pick the new date." className="rounded-md border border-red-200 bg-white px-1.5 py-0.5 text-[12px] text-gray-800" />
            </label>
            {v && offDay(v) && <OffTag d={v} />}
            {v ? (
              <button type="button" className="font-semibold underline" onClick={() => setFix(r, "")}>Undo</button>
            ) : (
              <button type="button" className="font-semibold underline" onClick={() => setFix(r, "skip")}>Skip this day</button>
            )}
          </>
        )}
        {oldNote}
      </span>
    );
  };

  // Assign — mudhalla preview summary kaatti confirm vaangitu dhaan save
  const [askAssign, setAskAssign] = useState(false);
  const assign = () => {
    if (!effPicked.length) return toast.error(tripId ? "Please tick at least one task." : "Without a trip, only manual and occurrence basis tasks can be given. Tick one of them or select a trip.");
    if (needPick.length && !people.length) return toast.error(`Please select the employee for: ${needPick.map((t) => t.title).join(", ")}.`);
    // Dynamic — ovvoru trip ku from date venum
    for (const t of pickedT.filter(isDyn)) {
      for (const tr of trips) {
        const x = dd(t, tr);
        if (x.skip) continue; // indha trip ku venaam
        const name = tr.old ? tr.variantName : tr.tripCode;
        const es = entriesOf(x);
        for (const [n, e] of es.entries()) {
          const which = es.length > 1 ? ` (date ${n + 1})` : "";
          if (!e.from) return toast.error(`Please select the from date for ${t.title} (${name})${which}.`);
          if (e.to && e.to < e.from) return toast.error(`To date must be on or after the from date for ${t.title} (${name})${which}.`);
          if (e.to && addDaysStr(e.from, 61) < e.to) return toast.error(`From and to dates can be at most 62 days apart for ${t.title} (${name})${which}.`);
        }
        if (new Set(es.map((e) => e.from)).size < es.length) return toast.error(`Two dates for ${t.title} (${name}) start on the same day. Pick different from dates.`);
      }
    }
    return setAskAssign(true);
  };
  // Sunday fix — backend ku { tplId: { tripKey: { date: "skip" | newDate } } }
  const fixBody = () => {
    const out = {};
    const done = new Set(preview.filter((r) => allAlready(r)).map((r) => fixKey(r))); // already kuduthadhu — maathaadhu
    Object.entries(dateFix).forEach(([k, v]) => {
      const [tpl, trip, date] = k.split("|");
      if (!effPicked.includes(tpl) || done.has(k)) return;
      ((out[tpl] ||= {})[trip] ||= {})[date] = v;
    });
    return out;
  };
  const doAssign = async () => {
    setSaving(true);
    const r = await api.post("/assignments", {
      ...(realTripIds.length ? { tripIds: realTripIds } : {}),
      ...(oldPicked.length ? { oldTourIds: oldPicked.map((o) => o._id) } : {}),
      templateIds: effPicked,
      staffIds: [],
      perTask: Object.fromEntries(pickedT.map((t) => [t._id, whoFor(t)])), // ovvoru task um yaarukku
      // Dynamic — ovvoru trip ku date (pazhaya tour link illana "old:<tourId>")
      dynDates: Object.fromEntries(pickedT.filter(isDyn).map((t) => [t._id, Object.fromEntries(trips.map((tr) => [String(tr._id), dd(t, tr)]))])),
      dateFix: fixBody(), // Sunday — skip / vera date
    });
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    setAskAssign(false);
    toast.success(r.message);
    // Assign aanadhum — form muzhusum pazhaya maadhiri empty (trips, ticks, skip, dynamic ellaam)
    setTripIds([]);
    setPicked(allIds ? allIds.split(",") : []); // thirumba default — ellaam tick
    setPeople([]);
    setSkipMap({});
    setDynWho({});
    setDynDates({});
    setDateFix({});
    setPreviewKey((k) => k + 1);
    setOldKey((k) => k + 1);
  };

  return (
    <div className="grid grid-cols-1 gap-6 min-[1180px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Card className="self-start" title="Assign tasks" subtitle="Pick one or more trips. All tasks except dynamic ones get ticked; untick the ones you don't want. With no trip, tick only the manual or occurrence basis tasks you want to give.">
        <div className="space-y-5">
          <Block
            label="1. Trips (Tour Costing and old tours)"
            hint={tripIds.length > 1 ? `${tripIds.length} trips selected. Each trip gets its own tasks.` : tripId ? "Tasks are given for this trip only." : "No trip selected: only manual and occurrence basis tasks can be given."}
          >
<div className="space-y-2">
              <SearchPick
                placeholder="Type trip code, tour name, month, new or old"
                options={tripPickOptions}
                value={tripIds}
                onChange={setTripIds}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <PickChips allText="No trip (manual and occurrence basis tasks)" options={tripPickOptions} value={tripIds} onChange={setTripIds} />
              </div>
            </div>
          </Block>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-gray-700">2. Tasks</span>
              {active.length > 0 && (
                <button type="button" className="text-[12.5px] font-semibold text-green-700" onClick={() => setPicked(picked.length === active.length ? [] : active.map((t) => t._id))}>
                  {picked.length === active.length ? "Clear all" : "Select all"}
                </button>
              )}
            </div>
            {!active.length ? (
              <Empty>No tasks yet. Create tasks in the New task tab.</Empty>
            ) : (
              <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-xl border border-gray-200 p-2">
                {KINDS.map((k) => {
                  const rows = active.filter((t) => kindOf(t) === k.key);
                  if (!rows.length) return null;
                  const off = k.key === "occurrence" ? !!tripId : k.key !== "manual" && !tripId; // trip illana automatic tasks illa; trip irundhaa occurrence illa
                  const allOn = rows.every((t) => picked.includes(t._id));
                  const Icon = k.icon;
                  return (
                    <div key={k.key} className={`overflow-hidden rounded-xl ring-1 ${k.ring} ${off ? "opacity-50" : ""}`}>
                      <div className={`flex items-center justify-between px-3 py-2 ${k.soft}`}>
                        <span className="flex items-center gap-2 text-[13.5px] font-bold">
                          <Icon size={15} /> {k.label}
                          {off && <span className="text-[12px] font-medium">· {k.key === "occurrence" ? "choose No trip to give these" : "select a trip to give these"}</span>}
                        </span>
                        {!off && <button
                          type="button"
                          className="text-[12.5px] font-semibold underline-offset-2 hover:underline"
                          onClick={() =>
                            setPicked((p) => (allOn ? p.filter((id) => !rows.some((t) => t._id === id)) : [...new Set([...p, ...rows.map((t) => t._id)])]))
                          }
                        >
                          {allOn ? "Clear" : "Select all"}
                        </button>}
                      </div>
                      <ul className="space-y-0.5 bg-white p-1">
                        {rows.map((t) => {
                          const on = !off && picked.includes(t._id);
                          const own = ownWho(t);
                          const defs = defsOf(t);
                          return (
                            <li key={t._id} className={`flex flex-wrap items-start gap-x-2 rounded-lg pr-2 ${on ? "bg-green-50" : "hover:bg-gray-50"}`}>
                              <button type="button" disabled={off} onClick={() => togglePick(t._id)} aria-pressed={on} className="flex min-w-0 flex-1 items-start gap-3 px-3 py-2 text-left disabled:cursor-not-allowed">
                                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${on ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>{on && <Check size={14} />}</span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-[14px] font-semibold text-gray-800">{t.title}</span>
                                  <span className="block text-[12.5px] text-gray-500">{whenText(t)}</span>
                                </span>
                              </button>
                              {/* Yaarukku — task la set panna employee name mattum (maathanum-na Edit la) */}
                              {!off && (
                                <div className="w-full pb-2 pl-11 text-left sm:w-52 sm:max-w-[15rem] sm:shrink-0 sm:pb-2 sm:pl-0 sm:pt-2 sm:text-right">
                                  <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-500">Assigned to</span>
                                  {isDyn(t) ? (
                                    // Dynamic — keezha select panna employees
                                    <span className={`block text-[12.5px] leading-snug ${own.length ? "font-semibold uppercase text-gray-800" : on ? "font-semibold text-amber-700" : "text-gray-400"}`}>
                                      {own.length ? nameList(own) : on && people.length ? `${nameList(people)} (below)` : "Not set"}
                                    </span>
                                  ) : defs.length ? (
                                    on ? (
                                      // Tick pannirundhaa — ovvoru name kum Skip (indha assign ku mattum). Kadaisi aal ah skip panna mudiyaadhu — task ah untick pannu.
                                      <span className="flex flex-col items-start gap-1 sm:items-end">
                                        {defs.map((id) => {
                                          const skipped = skippedOf(t).includes(id);
                                          const last = !skipped && own.length === 1;
                                          return (
                                            <span key={id} className="flex items-center justify-start gap-1.5 sm:justify-end">
                                              <span className={`text-[12.5px] font-semibold uppercase leading-snug ${skipped ? "text-gray-400 line-through" : "text-gray-800"}`}>{nameList([id])}</span>
                                              <button
                                                type="button"
                                                disabled={last}
                                                onClick={() => toggleSkip(t, id)}
                                                title={last ? "To give this task to no one, untick the task." : skipped ? "Give to this employee" : "Don't give to this employee this time"}
                                                className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ring-1 disabled:cursor-not-allowed disabled:opacity-40 ${skipped ? "bg-white text-green-700 ring-green-300 hover:bg-green-50" : "bg-white text-gray-600 ring-gray-300 hover:bg-gray-50"}`}
                                              >
                                                {skipped ? "Undo" : "Skip"}
                                              </button>
                                            </span>
                                          );
                                        })}
                                      </span>
                                    ) : (
                                      <span className="block text-[12.5px] font-semibold uppercase leading-snug text-gray-800">{nameList(defs)}</span>
                                    )
                                  ) : (
                                    <span className={`block text-[12.5px] ${on ? "font-semibold text-amber-700" : "text-gray-400"}`}>{on && people.length ? `${nameList(people)} (below)` : "Not set"}</span>
                                  )}
                                </div>
                              )}
                              {/* Dynamic — tick pannaa: employees + ovvoru trip ku from / to */}
                              {isDyn(t) && on && (
                                <div className="min-w-0 basis-full space-y-3 pb-3 pl-3 pr-1 sm:pl-11">
                                  <div>
                                    <span className="mb-1 block text-[12px] font-semibold text-gray-600">Employees</span>
                                    <StaffMultiSelect staff={staff} value={own} onChange={(v) => setDynWho((m) => ({ ...m, [t._id]: v }))} placeholder="Select employees" />
                                  </div>
                                  <div>
                                    <span className="mb-1 block text-[12px] font-semibold text-gray-600">Dates for each trip</span>
                                    <div className="space-y-1.5">
                                      {trips.map((tr) => {
                                        const x = dd(t, tr);
                                        // Skip — indha trip ku indha task venaam (kadaisi trip ah skip panna mudiyaadhu — task ah untick pannu)
                                        const lastTrip = !x.skip && trips.filter((o) => !dd(t, o).skip).length === 1;
                                        return (
                                          <div key={tr._id} className={`rounded-lg p-2.5 ring-1 ${x.skip ? "bg-gray-50 ring-gray-200" : "bg-white ring-gray-200"}`}>
                                            <div className="flex items-start justify-between gap-2">
                                              <p className={`min-w-0 text-[12.5px] leading-snug ${x.skip ? "text-gray-400" : ""}`}>
                                                <span className={`font-bold ${x.skip ? "text-gray-400 line-through" : "text-gray-800"}`}>{tr.old ? tr.variantName : tr.tripCode}</span>
                                                <span className={x.skip ? "" : "text-gray-500"}> · Trip starts {tr.tripStartDate ? fmtDay(tr.tripStartDate) : "not set"}</span>
                                              </p>
                                              <button
                                                type="button"
                                                disabled={lastTrip}
                                                onClick={() => setDd(t, tr, "skip", !x.skip)}
                                                title={lastTrip ? "To give this task to no trip, untick the task." : x.skip ? "Give this task for this trip" : "Don't give this task for this trip"}
                                                className={`shrink-0 rounded-md px-2 py-0.5 text-[11.5px] font-semibold ring-1 disabled:cursor-not-allowed disabled:opacity-40 ${x.skip ? "bg-white text-green-700 ring-green-300 hover:bg-green-50" : "bg-white text-gray-600 ring-gray-300 hover:bg-gray-50"}`}
                                              >
                                                {x.skip ? "Undo" : "Skip"}
                                              </button>
                                            </div>
                                            {x.skip ? (
                                              <p className="mt-1 text-[12px] text-gray-500">Skipped. This task is not given for this trip.</p>
                                            ) : (
                                            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                              <label className="block">
                                                <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">From</span>
                                                <input type="date" className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={x.from} onChange={(e) => setDd(t, tr, "from", e.target.value)} />
                                              </label>
                                              <label className="block">
                                                <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">To (optional)</span>
                                                <input type="date" min={x.from || undefined} className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={x.to} onChange={(e) => setDd(t, tr, "to", e.target.value)} />
                                              </label>
                                              <label className="block sm:col-span-2">
                                                <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">Details (optional)</span>
                                                <textarea rows={2} maxLength={500} placeholder="Anything the employee should know for this trip" className="w-full min-w-0 resize-y rounded-lg border border-gray-300 px-2 py-1.5 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={x.note || ""} onChange={(e) => setDd(t, tr, "note", e.target.value)} />
                                              </label>
                                              {/* Ore trip ku innum dates — eg. pala entrance tickets */}
                                              {(x.extra || []).map((e, i) => (
                                                <div key={i} className="grid grid-cols-1 gap-2 border-t border-dashed border-gray-200 pt-2 sm:col-span-2 sm:grid-cols-2">
                                                  <div className="flex items-center justify-between sm:col-span-2">
                                                    <span className="text-[12px] font-bold text-gray-700">Date {i + 2}</span>
                                                    <button type="button" onClick={() => dropExtra(t, tr, i)} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold text-red-600 hover:bg-red-50">
                                                      <X size={13} /> Remove
                                                    </button>
                                                  </div>
                                                  <label className="block">
                                                    <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">From</span>
                                                    <input type="date" className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={e.from} onChange={(ev) => editExtra(t, tr, i, "from", ev.target.value)} />
                                                  </label>
                                                  <label className="block">
                                                    <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">To (optional)</span>
                                                    <input type="date" min={e.from || undefined} className="h-9 w-full min-w-0 rounded-lg border border-gray-300 px-2 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={e.to} onChange={(ev) => editExtra(t, tr, i, "to", ev.target.value)} />
                                                  </label>
                                                  <label className="block sm:col-span-2">
                                                    <span className="mb-0.5 block text-[11.5px] font-semibold text-gray-600">Details (optional)</span>
                                                    <textarea rows={2} maxLength={500} placeholder="e.g. Pashupatinath entrance, 40 people" className="w-full min-w-0 resize-y rounded-lg border border-gray-300 px-2 py-1.5 text-[13px] text-gray-800 outline-none focus:border-indigo-400" value={e.note || ""} onChange={(ev) => editExtra(t, tr, i, "note", ev.target.value)} />
                                                  </label>
                                                </div>
                                              ))}
                                              <button type="button" onClick={() => addExtra(t, tr)} className="inline-flex items-center gap-1 justify-self-start rounded-lg px-2 py-1 text-[12.5px] font-semibold text-teal-700 ring-1 ring-teal-200 hover:bg-teal-50 sm:col-span-2">
                                                <Plus size={14} /> Add another date for this trip
                                              </button>
                                            </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                    <p className="mt-1 text-[12px] text-gray-500">From and to: up to 62 days, reminds every day. Need it more than once for the same trip (for example, several entrance tickets)? Press Add another date: each date becomes its own task. If a trip start date changes later, its dates move with it. Press Skip on a trip to leave it out this time.</p>
                                  </div>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {needPick.length > 0 ? (
            <Block label="3. Employees for tasks with no employee" hint={`For: ${needPick.map((t) => t.title).join(", ")}.`}>
              <StaffMultiSelect staff={staff} value={people} onChange={setPeople} />
            </Block>
          ) : (
            effPicked.length > 0 && (
              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">3. Employees</span>
                <p className="rounded-xl bg-green-50 px-3 py-2 text-[13px] text-green-800">Each ticked task goes to the employees shown on its row. Press Skip to leave someone out this time. To change the employees for good, use Edit in All created tasks or All staff tasks.</p>
              </div>
            )
          )}

          <Btn onClick={assign} disabled={saving} className="w-full">
            {saving ? "Assigning…" : `Assign${effPicked.length ? ` ${effPicked.length} task(s)` : ""}${allWho.length ? ` to ${allWho.length} employee(s)` : ""}`}
          </Btn>
        </div>
      </Card>

      {/* Date wise preview — check pannittu Assign */}
      <Card title="Preview" subtitle="Date-wise reminders these employees will get. Check, then press Assign.">
        {!existing ? (
          <Loading />
        ) : !effPicked.length ? (
          <Empty>{tripIds.length ? "Tick at least one task." : "Select a trip to start. To give a manual or occurrence basis task without a trip, tick it on the left."}</Empty>
        ) : !preview.length ? (
          <Empty>Nothing to preview.</Empty>
        ) : (
          <>
            <p className="mb-1 text-[15px] font-bold text-gray-900">
              {trip ? (
                <>
                  {tripName(trip.variantName, trip.tripStartDate)} <span className="font-mono text-[13px] text-gray-500">{trip.tripCode}</span>
                  <span className="block text-[12.5px] font-medium text-gray-500">
                    Trip starts {fmtDay(trip.tripStartDate)} · Vendor starts {trip.vendorStartDate ? fmtDay(trip.vendorStartDate) : "not set"}
                  </span>
                </>
              ) : trips.length > 1 ? (
                <>
                  {trips.length} trips
                  <span className="block text-[12.5px] font-medium text-gray-500">{trips.map((t) => t.tripCode).join(", ")}</span>
                </>
              ) : (
                "Manual tasks (no trip)"
              )}
            </p>
            <p className="mb-3 text-[13px] text-gray-600">
              {peopleNames.length ? (
                <>For <b>{peopleNames.map((p) => p.fullName).join(", ")}</b></>
              ) : (
                <span className="text-amber-700">Pick employees to see who gets each reminder.</span>
              )}
              <span className="mx-2 text-gray-300">|</span>
              {preview.length} reminder{preview.length === 1 ? "" : "s"}
            </p>
            <div className="max-h-[560px] space-y-4 overflow-y-auto pr-1">
              {KINDS.map((k) => {
                const rows = preview.filter((r) => kindOf(r.task) === k.key);
                if (!rows.length) return null;
                const Icon = k.icon;
                return (
                  <section key={k.key} className={`overflow-hidden rounded-xl ring-1 ${k.ring}`}>
                    <h4 className={`flex items-center justify-between px-3 py-2 text-[13.5px] font-bold ${k.soft}`}>
                      <span className="flex items-center gap-2"><Icon size={15} /> {k.label}</span>
                      <span className="text-[12px] font-semibold">{rows.length}</span>
                    </h4>
                    <ul className="divide-y divide-gray-100 bg-white">
                      {rows.map((r) => (
                        <li key={r.key} className="flex flex-col gap-0.5 px-3 py-2 text-[13.5px] sm:flex-row sm:items-start sm:gap-3">
                          <span className={`font-semibold sm:w-48 sm:shrink-0 ${r.past ? "text-red-700" : r.noVendor || r.noDate ? "text-gray-400" : "text-gray-900"}`}>
                            <span className={fixOf(r) ? "text-gray-400 line-through" : ""}>{r.noVendor || r.noDate ? "No date yet" : fmtDayW(r.date, true)}</span>
                            {fixOf(r) && fixOf(r) !== "skip" && <span className="block text-green-700">{fmtDayW(fixOf(r), true)}</span>}
                            {r.end && r.end > r.date && <span className="block text-[12px] font-medium text-gray-500">to {fmtDayW(r.end, true)}</span>}
                            {!r.noVendor && !r.noDate && <OffTag d={r.date} className="mt-1" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="font-semibold text-gray-800">{r.task.title}</span>
                            {r.trip && <span className="ml-2 font-mono text-[12px] text-gray-500">{r.trip.tripCode}</span>}
                            {r.task.type !== "manual" && !isDyn(r.task) && <span className="ml-2 text-[12px] text-gray-500">· {r.task.rule}</span>}
                            {r.note && <span className="mt-0.5 block whitespace-pre-line rounded-md bg-teal-50 px-2 py-1 text-[12px] text-teal-900">{r.note}</span>}
                            {r.who?.length > 0 ? <span className="block text-[12px] text-gray-600">To {nameList(r.who)}</span> : <span className="block text-[12px] font-medium text-amber-700">No employee yet. Pick one on the left.</span>}
                            {r.noVendor && <span className="block text-[12px] font-medium text-amber-700">This trip has no vendor start date. The reminder comes once you add it in Tour Costing.</span>}
                            {r.noDate && <span className="block text-[12px] font-medium text-amber-700">Enter the from date for this trip in Tasks (step 2).</span>}
                            {r.past && <span className="block text-[12px] font-medium text-red-700">Date passed · will show as overdue</span>}
                            {offDay(r.date) && !r.noVendor && !r.noDate && offFixUi(r)}
                            {r.again?.length > 0 && (
                              <span className="mt-0.5 block rounded-md bg-blue-50 px-2 py-1 text-[12px] text-blue-800">
                                <span className="block font-semibold">Already given on another date. A new task will be added for {fmtDayW(r.date, true)}.</span>
                                {(r.againInfo || []).map(({ sid, given }) => (
                                  <span key={sid} className="block">
                                    {staff.find((x) => x._id === sid)?.fullName || "Employee"}:{" "}
                                    {given.length
                                      ? given.map((g) => `${fmtDay(g.from)}${g.to && g.to !== g.from ? ` to ${fmtDay(g.to)}` : ""} (${g.status === "completed" ? "completed" : "pending"})`).join(", ")
                                      : "earlier task was deleted"}
                                  </span>
                                ))}
                                {r.again.some((id) => defsOf(r.task).includes(id)) && ownWho(r.task).some((id) => !r.again.includes(id)) && (
                                  <button type="button" onClick={() => setSkipMap((m) => ({ ...m, [r.task._id]: [...new Set([...(m[r.task._id] || []), ...r.again.filter((id) => defsOf(r.task).includes(id))])] }))} className="ml-2 font-semibold underline underline-offset-2 hover:text-blue-900">
                                    Skip them
                                  </button>
                                )}
                              </span>
                            )}
                            {r.occAddInfo?.length > 0 && (
                              <span className="mt-0.5 block rounded-md bg-blue-50 px-2 py-1 text-[12px] text-blue-800">
                                {r.occAddInfo.map(({ sid, periods }) => (
                                  <span key={sid} className="block">
                                    <b>{staff.find((x) => x._id === sid)?.fullName || "Employee"}</b> already has it{" "}
                                    {periods.map((p) => `${fmtDay(p.from)}${p.to ? ` to ${fmtDay(p.to)}` : " onwards"}`).join(", ")}. These new dates are added for them.
                                  </span>
                                ))}
                              </span>
                            )}
                            {r.already.length > 0 && (
                              <span className="block text-[12px] font-medium text-amber-700">
                                Already with {staff.filter((x) => r.already.includes(x._id)).map((x) => x.fullName).join(", ")}
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {k.key === "occurrence" && [...new Set(rows.filter((r) => !r.task.manualEndDate).map((r) => r.task.title))].length > 0 && (
                      <p className="border-t border-amber-100 bg-amber-50/60 px-3 py-2 text-[12.5px] text-amber-900">
                        No end date for {[...new Set(rows.filter((r) => !r.task.manualEndDate).map((r) => r.task.title))].join(", ")}: only the next 3 are shown here. It keeps repeating after these.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </Card>
      {askAssign && (() => {
        const pickedT = active.filter((t) => effPicked.includes(t._id));
        const n = { once: 0, repeat: 0, dynamic: 0, manual: 0, occurrence: 0 };
        pickedT.forEach((t) => { n[kindOf(t)] += 1; });
        const real = preview.filter((r) => !r.noVendor && !r.noDate);
        const past = real.filter((r) => r.past).length;
        const noVendor = preview.filter((r) => r.noVendor).length;
        const already = real.filter((r) => r.already.length).length;
        const offRows = real.filter((r) => offDay(r.date) && !allAlready(r)); // already kuduthadhu — inga kekka theva illa
        const offOpen = offRows.filter((r) => !fixOf(r));
        const offSkip = offRows.filter((r) => fixOf(r) === "skip").length;
        const offMove = offRows.filter((r) => fixOf(r) && fixOf(r) !== "skip").length;
        return (
          <Modal
            title="Assign these tasks?"
            onClose={() => !saving && setAskAssign(false)}
            footer={
              <>
                <Btn kind="light" onClick={() => setAskAssign(false)} disabled={saving}>Check again</Btn>
                <Btn onClick={doAssign} disabled={saving}>{saving ? "Assigning…" : "Yes, assign"}</Btn>
              </>
            }
          >
            <div className="space-y-3 text-[14px] text-gray-700">
              <div className="rounded-xl bg-gray-50 px-4 py-3">
                <p className="text-[12px] font-semibold text-gray-500">{trips.length > 1 ? `${trips.length} trips` : "Trip"}</p>
                {trips.length ? (
                  trips.map((t) => <p key={t._id} className="font-semibold text-gray-900">{`${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)} · starts ${fmtDay(t.tripStartDate)}`}</p>)
                ) : (
                  <p className="font-semibold text-gray-900">No trip (manual tasks only)</p>
                )}
              </div>
              <div className="rounded-xl bg-gray-50 px-4 py-3">
                <p className="text-[12px] font-semibold text-gray-500">{pickedT.length} task{pickedT.length === 1 ? "" : "s"}</p>
                <p className="text-gray-800">{[n.once && `${n.once} one time`, n.repeat && `${n.repeat} repeat`, n.manual && `${n.manual} manual`, n.occurrence && `${n.occurrence} occurrence basis`, n.dynamic && `${n.dynamic} dynamic`].filter(Boolean).join(" · ")}</p>
                <p className="mt-1 text-[13px] text-gray-600">{real.length} reminder date{real.length === 1 ? "" : "s"} in total</p>
              </div>
              <div className="rounded-xl bg-gray-50 px-4 py-3">
                <p className="text-[12px] font-semibold text-gray-500">{peopleNames.length} employee{peopleNames.length === 1 ? "" : "s"}</p>
                <p className="text-gray-800">{peopleNames.map((x) => staffName(x)).join(", ")}</p>
              </div>
              {offRows.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] text-red-900">
                  <p className="font-bold">
                    {offRows.length} reminder date{offRows.length === 1 ? " falls" : "s fall"} on a Sunday.
                  </p>
                  {offOpen.length > 0 && (
                    <ul className="mt-1 space-y-0.5">
                      {offOpen.slice(0, 8).map((r) => (
                        <li key={r.key}>• {r.task.title}{r.trip ? ` (${r.trip.tripCode})` : ""}: {fmtDayW(r.date, true)} · {offDay(r.date).label}</li>
                      ))}
                      {offOpen.length > 8 && <li>• and {offOpen.length - 8} more</li>}
                    </ul>
                  )}
                  <p className="mt-1">
                    {offSkip ? `${offSkip} skipped (not given on that day). ` : ""}
                    {offMove ? `${offMove} moved to another date. ` : ""}
                    {offOpen.length ? `${offOpen.length} will be given on ${offOpen.length === 1 ? "that day" : "those days"}. Press Check again to change or skip ${offOpen.length === 1 ? "it" : "them"}.` : ""}
                  </p>
                </div>
              )}
              {(past > 0 || noVendor > 0 || already > 0) && (
                <ul className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13.5px] text-amber-900">
                  {past > 0 && <li>• {past} reminder date{past === 1 ? " has" : "s have"} already passed. {past === 1 ? "It" : "They"} will show as overdue for staff.</li>}
                  {noVendor > 0 && <li>• {noVendor} task{noVendor === 1 ? "" : "s"} count from vendor start, but this trip has no vendor start date yet.</li>}
                  {already > 0 && <li>• {already} reminder{already === 1 ? " is" : "s are"} already given to some of these employees. {already === 1 ? "It" : "They"} won't be added twice.</li>}
                </ul>
              )}
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}

// ════════════════════════ All staff tasks tab ════════════════════════
// Employee wise group (per order), ulla date wise (mudhal remind date)
const firstDate = (t) => [...(t.remindDates || [])].sort()[0] || t.dueDate || "";
const groupByStaff = (rows) => {
  const m = new Map();
  rows.forEach((t) => {
    const key = String(t.assignedTo?._id || t.assignedTo || "none");
    if (!m.has(key)) m.set(key, { key, staff: t.assignedTo, rows: [] });
    m.get(key).rows.push(t);
  });
  const list = [...m.values()];
  list.forEach((g) => g.rows.sort((a, b) => firstDate(a).localeCompare(firstDate(b)) || String(a.tripStartDate).localeCompare(String(b.tripStartDate))));
  return list.sort((a, b) => String(a.staff?.fullName || "").localeCompare(String(b.staff?.fullName || "")));
};
// Checkbox dropdown — pala option select pannalaam (All staff tasks filters)
function MultiPick({ label, allText, options, value, onChange, align = "left" }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const picked = options.filter((o) => value.includes(o.value));
  const text = !picked.length ? allText : picked.length === 1 ? picked[0].text : `${picked.length} ${label} selected`;
  const toggle = (val) => onChange(value.includes(val) ? value.filter((x) => x !== val) : [...value, val]);
  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 text-left text-[14px] text-gray-800 hover:border-indigo-300 ${picked.length ? "border-indigo-300" : "border-gray-200"}`}
      >
        <span className={`truncate ${picked.length ? "font-semibold text-indigo-700" : ""}`}>{text}</span>
        <ChevronDown size={16} className="shrink-0 text-gray-500" />
      </button>
      {open && (
        <div role="listbox" aria-multiselectable="true" className={`absolute z-30 mt-2 max-h-80 w-full min-w-[290px] overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200 ${align === "right" ? "right-0" : "left-0"}`}>
          {options.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-indigo-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
              <span>
                {o.text}
                {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
              </span>
            </label>
          ))}
          {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">Nothing to pick.</p>}
          {/* Keezha — Select all · Clear | evvalavu select · Done (employee picker maadhiriye) */}
          <div className="mt-1 flex items-center justify-between gap-3 whitespace-nowrap border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
            <span className="flex gap-3">
              <button type="button" className="text-indigo-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
              <button type="button" className="text-gray-600 hover:underline" onClick={() => (value.length ? onChange([]) : setOpen(false))}>Clear</button>
            </span>
            <span className="flex items-center gap-3">
              <span className="font-normal text-gray-500">{value.length} selected</span>
              <button type="button" className="text-green-700 hover:underline" onClick={() => setOpen(false)}>Done</button>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── All staff tasks + Cancelled trips — common ───
const isOccT = (t) => !!t.occurrence;
const typeOf = (t) => (isOccT(t) ? "occurrence" : t.kind); // once / repeat / manual / dynamic / occurrence
const dateOf = (t) => t.occurrence || firstDate(t); // calendar la endha naal kku keezha
// Kizhamai filter — value = weekdayOf (0 = Sunday … 6 = Saturday), weekdayOf mela irukku
const DAY_OPTS = [
  ["1", "Monday"],
  ["2", "Tuesday"],
  ["3", "Wednesday"],
  ["4", "Thursday"],
  ["5", "Friday"],
  ["6", "Saturday"],
  ["0", "Sunday"],
].map(([value, text]) => ({ value, text }));
const lastDateOf = (t) => [...(t.remindDates || [])].sort().slice(-1)[0] || t.dueDate || dateOf(t);
const KIND_LABEL = { once: "One time", repeat: "Repeat", manual: "Manual", dynamic: "Dynamic", occurrence: "Occurrence basis" };
const TYPE_OPTS = ["once", "repeat", "dynamic", "manual", "occurrence"].map((k) => ({ value: k, text: KIND_LABEL[k] }));
const STATUS_OPTS = [
  { value: "pending", text: "Pending", sub: "Overdue or reopened" },
  { value: "uncompleted", text: "Uncompleted" },
  { value: "completed", text: "Completed" },
  { value: "upcoming", text: "Upcoming", sub: "Every week / month, not given yet" },
];
const ymd = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
// Period → [from, to] ("YYYY-MM-DD"), all → null
const periodRange = (p, from, to, day) => {
  const y = Number(day.slice(0, 4));
  const m = Number(day.slice(5, 7));
  const last = (yy, mm) => ymd(new Date(Date.UTC(yy, mm, 0, 12)));
  if (p === "month") return [`${day.slice(0, 7)}-01`, last(y, m)];
  if (p === "lastMonth") {
    const ly = m === 1 ? y - 1 : y;
    const lm = m === 1 ? 12 : m - 1;
    return [`${ly}-${String(lm).padStart(2, "0")}-01`, last(ly, lm)];
  }
  if (p === "year") return [`${y}-01-01`, `${y}-12-31`];
  if (p === "custom" && (from || to)) return [from || "0000-01-01", to || "9999-12-31"];
  return null;
};

// Task info / status / dates — All staff tasks, Cancelled trips rendu laym
function TaskBits({ t, stateOf, isLate }) {
  const st = stateOf(t);
  const status =
    st === "upcoming" ? (
      <Badge color="gray" dot>Upcoming</Badge>
    ) : st === "tripCancelled" ? (
      <span className="flex flex-col items-start gap-1">
        <Badge color="red" dot>Trip cancelled</Badge>
        <span className="text-[11.5px] text-gray-500">{isLate(t) ? "Was overdue" : "Was uncompleted"}</span>
      </span>
    ) : st === "completed" ? (
      <Badge color="green" dot>Completed</Badge>
    ) : st === "pending" ? (
      <span className="flex flex-col items-start gap-1">
        {isLate(t) && <Badge color="red" dot>Overdue</Badge>}
        {t.reopenedAt && <Badge color="amber" dot>Reopened</Badge>}
        {t.reopenedAt && (
          <span className="text-[11.5px] text-gray-500" title={new Date(t.reopenedAt).toLocaleString("en-IN")}>
            by <b className="text-gray-700">{t.reopenedBy || "—"}</b>
          </span>
        )}
      </span>
    ) : (
      <Badge color="blue" dot>Uncompleted</Badge>
    );
  const remind = (
    <>
      {(t.remindDates || []).length > 2 ? (
        <span className="block font-semibold text-gray-900">
          {remindText(t.remindDates)}
          {(() => {
            // Endha Sunday nu date oda — admin nera poi andha date ah maathalaam
            const suns = [...t.remindDates].sort().filter((d) => offDay(d));
            if (!suns.length) return null;
            return (
              <span className="mt-1 flex flex-wrap gap-1">
                {suns.slice(0, 6).map((d) => (
                  <span key={d} className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[11.5px] font-bold text-red-700">
                    Sunday, {fmtDay(d, false)}
                  </span>
                ))}
                {suns.length > 6 && <span className="text-[11.5px] font-bold text-red-700">+{suns.length - 6} more</span>}
              </span>
            );
          })()}
        </span>
      ) : (
        [...(t.remindDates || [t.occurrence])].filter(Boolean).sort().map((d) => (
          <span key={d} className="block font-semibold text-gray-900">
            {fmtDayW(d, true)} <OffTag d={d} className="ml-1" />
          </span>
        ))
      )}
      {t.etaChanged && <span className="mt-0.5 block"><Badge color="amber">ETA changed</Badge></span>}
      {!t.etaChanged && t.dateChanged && <span className="mt-0.5 block"><Badge color="blue">Date changed</Badge></span>}
      {(t.etaChanged || t.dateChanged) && t.trip && <span className="mt-0.5 block text-[11.5px] leading-snug text-gray-500">Fixed date. Won&apos;t move if the trip date changes.</span>}
    </>
  );
  const task = (
    <>
      <span className="block font-semibold text-gray-900">{t.title}</span>
      <span className="text-[12px] text-gray-500">
        {isOccT(t) ? `Occurrence basis · ${t.repeatEvery === "week" ? "every week" : "every month"}` : KIND_LABEL[t.kind] || ""}
        {t.kind !== "manual" && t.daysBefore != null && ` · ${t.daysBefore} day${t.daysBefore === 1 ? "" : "s"} before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}`}
      </span>
      {t.kind !== "manual" && <span className="ml-1.5"><BaseBadge t={t} /></span>}
      {t.note && <span className="mt-1 block whitespace-pre-line rounded-md bg-teal-50 px-2 py-1 text-[12px] text-teal-900">{t.note}</span>}
    </>
  );
  const emp = (
    <span className="flex items-center gap-2">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${colorOf(t.assignedTo?._id || t.assignedTo?.fullName).chip}`}>{initials(t.assignedTo?.fullName)}</span>
      <span className="min-w-0">
        <span className="block font-semibold text-gray-900">{t.assignedTo?.fullName || "Unknown"}</span>
        <span className="block font-mono text-[11.5px] text-gray-500">{t.assignedTo?.employeeId || ""}</span>
      </span>
    </span>
  );
  const trip = t.tripCode ? (
    <>
      <span className="font-mono font-semibold text-gray-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span>
      <span className="block text-[12.5px] text-gray-500">{tripName(t.variantName, t.tripStartDate)}</span>
    </>
  ) : (
    <span className="text-gray-500">No trip</span>
  );
  return { status, remind, task, emp, trip };
}

// Rows — 1180px keezha card, mela table. Tick box (bulk ku), upcoming ku tick illa.
function TaskRows({ rows, cols, stateOf, isLate, sel, setSel, actions }) {
  const ids = rows.filter((t) => !t.upcoming).map((t) => t._id);
  const allOn = ids.length > 0 && ids.every((id) => sel.has(id));
  const toggleAll = () => setSel((s) => { const n = new Set(s); ids.forEach((id) => (allOn ? n.delete(id) : n.add(id))); return n; });
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const Tick = ({ t }) =>
    t.upcoming ? (
      <span className="inline-block h-4 w-4" aria-hidden="true" />
    ) : (
      <input type="checkbox" aria-label={`Select ${t.title}`} className="h-4 w-4 shrink-0 accent-indigo-600" checked={sel.has(t._id)} onChange={() => toggle(t._id)} />
    );
  return (
    <>
      {/* Select all — phone, tab, desktop ellaathlaym */}
      {ids.length > 0 && (
        <div className="border-b border-gray-100 bg-gray-50/70 px-4 py-2 min-[1180px]:px-5">
          <label className="inline-flex cursor-pointer items-center gap-3 text-[12.5px] font-semibold text-gray-600">
            <input type="checkbox" aria-label="Select all in this list" className="h-4 w-4 accent-indigo-600" checked={allOn} onChange={toggleAll} />
            Select all ({ids.length})
          </label>
        </div>
      )}
      <ul className="divide-y divide-gray-100 bg-white min-[1180px]:hidden">
        {rows.map((t) => {
          const b = TaskBits({ t, stateOf, isLate });
          return (
            <li key={t._id || `${t.assignment}:${t.occurrence}`} className={`flex gap-3 px-4 py-3 text-[14px] ${sel.has(t._id) ? "bg-indigo-50/60" : ""}`}>
              <span className="pt-1"><Tick t={t} /></span>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                  <div className="min-w-0 flex-1 basis-40">{b.task}</div>
                  <div className="shrink-0">{b.status}</div>
                </div>
                {cols.date && (
                  <div className="text-[13px]">
                    <span className="block text-[12px] font-semibold text-gray-500">Remind on</span>
                    {b.remind}
                  </div>
                )}
                {!cols.date && ((t.remindDates || []).length > 1 || t.etaChanged || t.dateChanged) && <div className="text-[13px]">{b.remind}</div>}
                {(cols.emp || cols.trip) && (
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
                    {cols.emp && <div>{b.emp}</div>}
                    {cols.trip && <div>{b.trip}</div>}
                  </div>
                )}
                <div className="[&>span]:flex [&>span]:flex-wrap [&_button]:flex-1">{actions(t)}</div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="hidden overflow-x-auto bg-white min-[1180px]:block">
        <table className="w-full table-fixed text-left text-[14px]">
          <colgroup>
            <col className="w-11" />
            {cols.date && <col className="w-[210px]" />}
            <col />
            {cols.emp && <col className="w-[200px]" />}
            {cols.trip && <col className="w-[200px]" />}
            <col className="w-[130px]" />
            <col className="w-[240px]" />
          </colgroup>
          <thead className="sr-only">
            <tr>
              <th>Select</th>
              {cols.date && <th>Remind on</th>}
              <th>Task</th>
              {cols.emp && <th>Employee</th>}
              {cols.trip && <th>Trip</th>}
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((t) => {
              const b = TaskBits({ t, stateOf, isLate });
              return (
                <tr key={t._id || `${t.assignment}:${t.occurrence}`} className={sel.has(t._id) ? "bg-indigo-50/60" : ""}>
                  <td className="py-3 pl-5 pr-1 align-top"><Tick t={t} /></td>
                  {cols.date && <td className="py-3 pr-3 align-top">{b.remind}</td>}
                  <td className="py-3 pr-3 align-top">
                    {b.task}
                    {!cols.date && ((t.remindDates || []).length > 1 || t.etaChanged || t.dateChanged) && <div className="mt-1 text-[13px]">{b.remind}</div>}
                  </td>
                  {cols.emp && <td className="py-3 pr-3 align-top">{b.emp}</td>}
                  {cols.trip && <td className="py-3 pr-3 align-top">{b.trip}</td>}
                  <td className="py-3 pr-3 align-top">{b.status}</td>
                  <td className="py-3 pr-5 text-right align-top">{actions(t)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

// Trip heading
function TripHead({ trip, count, emps, lateN }) {
  const c = colorOf(String(trip._id || trip.trip));
  return (
    <h3 className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className={`rounded-lg px-2.5 py-1 font-mono text-[13px] font-bold ${c.chip}`}>{trip.fromOldTour || String(trip.tripCode).startsWith("OLD-") ? "Old trip" : trip.tripCode}</span>
        <span className="text-[16px] font-bold text-gray-900">{tripName(trip.variantName, trip.tripStartDate)}</span>
        <span className="text-[13px] text-gray-500">
          Trip starts {fmtDayW(trip.tripStartDate, true)}
          {trip.vendorStartDate ? ` · Vendor starts ${fmtDayW(trip.vendorStartDate, true)}` : ""}
        </span>
        {trip.status === "Cancelled" && <Badge color="red" dot>Trip cancelled</Badge>}
      </span>
      <span className="flex gap-2 text-[12.5px] font-bold">
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-700">{emps} employee{emps === 1 ? "" : "s"} · {count} task{count === 1 ? "" : "s"}</span>
        {lateN > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{lateN} overdue</span>}
      </span>
    </h3>
  );
}

// Employee card (trip ulla) — mela peyar, keezha tasks
function EmpBlock({ g, children, lateN }) {
  const ec = colorOf(g.staff?._id || g.staff?.fullName);
  return (
    <div className={`overflow-hidden rounded-2xl ring-1 ${ec.ring}`}>
      <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 ${ec.head}`}>
        <span className="flex items-center gap-3">
          <span className={`grid h-9 w-9 place-items-center rounded-xl text-[13px] font-bold ${ec.chip}`}>{initials(g.staff?.fullName)}</span>
          <span>
            <span className="block text-[15px] font-bold">{g.staff?.fullName || "Unknown"}</span>
            <span className="block font-mono text-[12px] opacity-80">{g.staff?.employeeId || ""}</span>
          </span>
        </span>
        <span className="flex gap-2 text-[12.5px] font-bold">
          <span className="rounded-full bg-white/80 px-2.5 py-0.5">{g.rows.length} task{g.rows.length === 1 ? "" : "s"}</span>
          {lateN > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{lateN} overdue</span>}
        </span>
      </div>
      {children}
    </div>
  );
}

// Tick panna tasks ku — Move / Delete bar
function BulkBar({ count, onForward, onDelete, onClear, canForward = true, hint }) {
  return (
    <div className={count ? "fixed inset-x-0 bottom-4 z-50 mx-auto flex w-[min(760px,calc(100%-1.5rem))] flex-wrap items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-white shadow-2xl ring-1 ring-indigo-600" : "mb-3 px-1 text-gray-500"}>
      {count ? (
        <>
          <span className="mr-auto text-[14px] font-semibold">{count} task{count === 1 ? "" : "s"} selected</span>
          {canForward && (
            <button type="button" onClick={onForward} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[13.5px] font-semibold text-indigo-700 hover:bg-indigo-50">
              <Forward size={15} /> Forward to…
            </button>
          )}
          <button type="button" onClick={onDelete} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[13.5px] font-semibold text-red-600 hover:bg-red-50">
            <Trash2 size={15} /> Delete
          </button>
          <button type="button" onClick={onClear} className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[13.5px] font-semibold text-white/90 hover:bg-white/10">
            <X size={15} /> Clear
          </button>
        </>
      ) : (
        <span className="text-[12.5px]">{hint}</span>
      )}
    </div>
  );
}

function AllTasksTab({ api, staff, visit = 0, onDirty }) {
  // Default — Uncompleted mattum (calendar maadhiri). Clear pannaa idhukke thirumbum.
  const blankF = { tours: [], staffIds: [], types: [], statuses: ["uncompleted"], period: "all", from: "", to: "", days: [] };
  const [f, setF] = useState(blankF);
  const [rows, setRows] = useState(null);
  const [editing, setEditing] = useState(null); // { task, staffId, dates: [] }
  const [deleting, setDeleting] = useState(null); // { task }
  const [reopening, setReopening] = useState(null); // completed task — admin reopen confirm
  const [bulk, setBulk] = useState(null); // { action: "forward" | "delete", staffIds }
  const [sel, setSel] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [rowsToday, setRowsToday] = useState("");
  const [upcoming, setUpcoming] = useState([]); // occurrence — innum varaadha thadavaigal (admin ku mattum)
  const [costings, setCostings] = useState([]); // Tour Costing la irukra ellaa trip (cancel aanadhu um)
  // Edit / Forward / Delete popup open la irundhaa — page vittu pogumbodhu kekkum
  useEffect(() => {
    onDirty?.("all", !!(editing || bulk || deleting || reopening));
  }, [editing, bulk, deleting, reopening, onDirty]);
  const [showEarlier, setShowEarlier] = useState(false); // calendar view — inniku ku munnaadi ulla naatkal
  useEffect(() => {
    api.get("/costings", { withOld: "1" }).then((r) => r.success && setCostings(r.data)); // pazhaya tours link um (filter / heading ku)
  }, [api, reloadKey, visit]);
  const today = todayIST();

  useEffect(() => {
    let live = true;
    // setRows(null) illa — edit / delete / tab maaralum list apdiye irukkum, data mattum amaidhiyaa maarum
    api.get("/all-tasks", {}).then((r) => {
      if (!live) return;
      setRows(r.success ? r.data : []);
      setUpcoming(r.success ? r.upcoming || [] : []);
      if (r.today) setRowsToday(r.today);
      if (!r.success) toast.error(r.message);
    });
    return () => {
      live = false;
    };
  }, [api, reloadKey, visit]);
  const reload = () => setReloadKey((k) => k + 1);

  const saveEdit = async () => {
    if (editing.range && editing.range.to && editing.range.to < editing.range.from) return toast.error("To date must be on or after the from date.");
    // Sunday — skip / vera date (offFix: { date: "skip" | newDate })
    const fix = editing.offFix || {};
    const raw = editing.range ? rangeDays(editing.range.from, editing.range.to) : editing.dates.filter(Boolean);
    const dates = [...new Set(raw.map((d) => (fix[d] === "skip" ? "" : fix[d] || d)).filter(Boolean))].sort();
    if (!dates.length) return toast.error("Every date is skipped. Keep at least one date, or delete the task.");
    if (!editing.staffIds.length) return toast.error("Please select the employee.");
    setBusy(true);
    const one = editing.staffIds.length === 1;
    const changedStaff = !one || editing.staffIds[0] !== String(editing.task.assignedTo?._id || "");
    const r = await api.patch(`/tasks/${editing.task._id}`, {
      remindDates: dates,
      staffIds: editing.staffIds,
      ...(editing.task.kind === "dynamic" ? { note: editing.note } : {}),
      ...(one && changedStaff && editing.task.occurrence && editing.moveFuture ? { moveFuture: true } : {}),
    });
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setEditing(null);
    reload();
  };
  const confirmReopen = async () => {
    setBusy(true);
    const r = await api.patch(`/tasks/${reopening._id}/reopen`, {});
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setReopening(null);
    reload();
  };
  const confirmDelete = async () => {
    setBusy(true);
    const r = await api.del(`/tasks/${deleting.task._id}`);
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setDeleting(null);
    reload();
  };

  // ════ Data ════
  const day = rowsToday || today;
  // Trip cancel aana tasks — "Cancelled trips" tab la (inga illa)
  const all = (rows || []).filter((t) => t.status !== "cancelled");
  const isLate = (t) => t.status !== "completed" && t.dueDate && t.dueDate < day && !(t.remindDates || []).includes(day);
  // Occurrence: staff ku adutha onnu mattum theriyum — admin munnaadiye edit panna future dates um "Upcoming" dhaan
  const nextOcc = new Map();
  all.forEach((t) => {
    if (!t.occurrence || t.status !== "pending" || t.occurrence < day) return;
    const k = String(t.assignment);
    if (!nextOcc.has(k) || t.occurrence < nextOcc.get(k)) nextOcc.set(k, t.occurrence);
  });
  const notYet = (t) => t.upcoming || (t.occurrence && t.status === "pending" && t.occurrence > day && t.occurrence !== nextOcc.get(String(t.assignment)));
  const stateOf = (t) => (notYet(t) ? "upcoming" : t.status === "completed" ? "completed" : isLate(t) || t.reopenedAt ? "pending" : "uncompleted");

  // ════ Filters ════ (ellaam pala select pannalaam; edhuvum illana = ellaam)
  const range = periodRange(f.period, f.from, f.to, day);
  const fDays = f.days || [];
  const isDefault = !f.tours.length && !f.staffIds.length && !f.types.length && !range && !fDays.length && f.statuses.length === 1 && f.statuses[0] === "uncompleted";
  // Trip wise — Tour select pannaa illa One time / Repeat / Dynamic type select pannaa mattum. Matha ellaa filter um (employee, status, period) calendar maadhiri date wise.
  const tripMode = f.tours.length > 0 || f.types.some((x) => ["once", "repeat", "dynamic"].includes(x));
  const collapse = !tripMode && !range; // calendar la inniku ku munnaadi ulla naatkal maraichu (Show earlier)
  const tourKey = (t) => (t.trip ? String(t.trip) : "none");
  // Occurrence upcoming — period kuduthaa andha range la; illana adutha 3 maasam
  const upLimit = addDaysStr(day, 92);
  const upRows = upcoming.filter((t) => (range ? t.occurrence >= range[0] && t.occurrence <= range[1] : t.occurrence <= upLimit));
  const shownRows = [...all, ...upRows].filter((t) => {
    if (f.tours.length && !f.tours.includes(tourKey(t))) return false;
    if (f.staffIds.length && !f.staffIds.includes(String(t.assignedTo?._id || ""))) return false;
    if (f.types.length && !f.types.includes(typeOf(t))) return false;
    if (f.statuses.length && !f.statuses.includes(stateOf(t))) return false;
    if (range && (lastDateOf(t) < range[0] || dateOf(t) > range[1])) return false; // remind dates range la padudhaa
    if (fDays.length && !fDays.includes(String(weekdayOf(dateOf(t))))) return false; // Monday maadhiri kizhamai select pannaa andha naal tasks mattum
    return true;
  });

  // Tour filter options — tasks ulla trips (cancel aana trip illa) + No trip
  const costOpt = (c) => ({
    value: String(c._id),
    group: c.fromOldTour ? "Old trips (Add Tour)" : "New trips (Tour Costing)",
    text: c.fromOldTour ? tripName(c.variantName, c.tripStartDate) : `${c.tripCode} · ${tripName(c.variantName, c.tripStartDate)}`,
    sub: `Trip starts ${fmtDay(c.tripStartDate)}${c.vendorStartDate ? ` · Vendor starts ${fmtDay(c.vendorStartDate)}` : ""}`,
  });
  const byStart = (a, b) => Number(!!a.fromOldTour) - Number(!!b.fromOldTour) || String(a.tripStartDate).localeCompare(String(b.tripStartDate)) || String(a.tripCode).localeCompare(String(b.tripCode));
  const tourOptions = [...costings.filter((c) => c.status !== "Cancelled").sort(byStart).map(costOpt), { value: "none", group: "No trip", text: "No trip", sub: "Manual and occurrence basis tasks" }];
  const staffOptions = staff.map((x) => ({ value: String(x._id), text: x.fullName, sub: x.employeeId || "" }));

  // ════ Views ════
  // Filter illana → calendar maadhiri date wise (ellaa task um)
  // Filter potta → One time / Repeat / Dynamic: trip wise (trip date order) → employee → date · Manual / Occurrence: date wise
  const byDate = (list) => {
    const m = new Map();
    list.forEach((t) => {
      const d = dateOf(t);
      if (!m.has(d)) m.set(d, []);
      m.get(d).push(t);
    });
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([d, rs]) => ({ day: d, rows: rs.sort((a, b) => String(a.assignedTo?.fullName || "").localeCompare(String(b.assignedTo?.fullName || "")) || String(a.title).localeCompare(String(b.title))) }));
  };
  const tripRows = tripMode ? shownRows.filter((t) => t.trip && ["once", "repeat", "dynamic"].includes(typeOf(t))) : [];
  const dateRows = tripMode ? shownRows.filter((t) => !tripRows.includes(t)) : shownRows;
  const tripSections = (() => {
    const m = new Map();
    tripRows.forEach((t) => {
      const k = String(t.trip);
      if (!m.has(k)) m.set(k, { key: k, trip: costings.find((x) => String(x._id) === k) || t, rows: [] });
      m.get(k).rows.push(t);
    });
    // Select panna trip ku task illanaalum heading ("No tasks")
    if (!f.staffIds.length) f.tours.forEach((id) => {
      const c = costings.find((x) => String(x._id) === id);
      if (c && !m.has(id) && (!f.types.length || f.types.some((x) => ["once", "repeat", "dynamic"].includes(x)))) m.set(id, { key: id, trip: c, rows: [] });
    });
    return [...m.values()].sort((a, b) => String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate)));
  })();
  const days = byDate(dateRows);
  // Calendar (filter illaadha) — inniku ku munnaadi ulla naatkal mudhalla maraichu (Show earlier)
  const pastDays = collapse && !showEarlier ? days.filter((g) => g.day < day) : [];
  const shownDays = collapse && !showEarlier ? days.filter((g) => g.day >= day) : days;
  const pastOverdue = pastDays.reduce((n, g) => n + g.rows.filter((t) => stateOf(t) === "pending").length, 0);
  const pastCount = pastDays.reduce((n, g) => n + g.rows.length, 0);

  // Tick — kaattra tasks la mattum (filter maarinaa maraindha tasks select la irundhu pogum)
  const visibleIds = new Set([...tripSections.flatMap((x) => x.rows), ...shownDays.flatMap((g) => g.rows)].filter((t) => !t.upcoming).map((t) => t._id));
  const selIds = [...sel].filter((id) => visibleIds.has(id));
  useEffect(() => {
    setSel(new Set());
  }, [reloadKey, f]);

  // Forward — ovvoru task kum thani ah yaarukku nu (mela "Same for all" la ellaarukkum ore aal)
  const selTasks = selIds.map((id) => shownRows.find((t) => t._id === id) || all.find((t) => t._id === id)).filter(Boolean);
  // Popup open pannumbodhu irundha tasks — data refresh aanaalum popup kaali aagaadhu
  const fwdRows = bulk?.action === "forward" ? bulk.tasks.filter((t) => !bulk.removed.includes(t._id)) : [];
  const fwdPick = (t) => bulk.per[t._id] || [];
  // "Same for all" — ellaa row layum ore aal(gal) irundhaa mattum kaattum; vera vera na kaali
  const sameKey = (ids) => [...(ids || [])].sort().join(",");
  const fwdSame = fwdRows.length && fwdRows.every((t) => sameKey(fwdPick(t)) === sameKey(fwdPick(fwdRows[0]))) ? fwdPick(fwdRows[0]) : [];
  const fwdMixed = fwdRows.length > 1 && !fwdSame.length && fwdRows.some((t) => fwdPick(t).length);
  const doBulk = async () => {
    if (bulk.action === "forward") {
      if (!fwdRows.length) return toast.error("Please keep at least one task to forward.");
      if (fwdRows.some((t) => !fwdPick(t).length)) return toast.error("Please select the employee for every task.");
    }
    setBusy(true);
    const r = await api.post(
      "/tasks/bulk",
      bulk.action === "forward" ? { action: "forward", items: fwdRows.map((t) => ({ id: t._id, staffIds: fwdPick(t) })) } : { action: bulk.action, ids: bulk.ids },
    );
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setBulk(null);
    reload();
  };

  // Upcoming date — Edit / Delete pannumbodhu andha date ku task create aagum
  const openUpcoming = async (t, then) => {
    setBusy(true);
    const r = await api.post("/tasks/upcoming", { assignmentId: t.assignment, occurrence: t.occurrence });
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    then(r.data);
  };
  const startEdit = (t) => {
    const ds = [...(t.remindDates || [])].sort();
    setEditing({ task: t, staffIds: t.assignedTo?._id ? [String(t.assignedTo._id)] : [], note: t.note || "", dates: ds, range: (t.kind === "manual" || t.kind === "dynamic") && ds.every((x, i) => i === 0 || addDaysStr(ds[i - 1], 1) === x) ? { from: ds[0] || "", to: ds.length > 1 ? ds[ds.length - 1] : "" } : null });
  };
  const actions = (t) => (
    <span className="inline-flex flex-wrap justify-end gap-1.5">
      {t.status === "completed" && (
        <Btn kind="light" className="px-2.5 py-1 text-[12.5px]" onClick={() => setReopening(t)} title="Move back to the employee's Pending list">
          <RotateCcw size={14} /> Reopen
        </Btn>
      )}
      <Btn kind="light" className="px-2.5 py-1 text-[12.5px]" disabled={busy} onClick={() => (t.upcoming ? openUpcoming(t, startEdit) : startEdit(t))}>
        <Pencil size={14} /> Edit
      </Btn>
      <Btn kind="ghostDanger" className="px-2.5 py-1 text-[12.5px]" disabled={busy} onClick={() => (t.upcoming ? openUpcoming(t, (x) => setDeleting({ task: x })) : setDeleting({ task: t }))}>
        <Trash2 size={14} /> Delete
      </Btn>
    </span>
  );
  const rowProps = { stateOf, isLate, sel, setSel, actions };

  const PERIODS = [
    ["all", "All time"],
    ["month", "This month"],
    ["lastMonth", "Last month"],
    ["year", "This year"],
  ];
  const dateCls = "h-11 w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 text-[14px] text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

  const DayBlock = ({ g }) => {
    const isToday = g.day === day;
    const late = g.rows.filter(isLate).length;
    const d = new Date(`${g.day}T00:00:00`);
    return (
      <section className="overflow-hidden rounded-2xl ring-1 ring-gray-200">
        <div className={`flex flex-wrap items-center gap-3 px-4 py-2.5 sm:px-5 ${isToday ? "bg-indigo-50" : offDay(g.day) ? "bg-red-50/70" : g.day < day ? "bg-gray-50" : "bg-white"} border-b border-gray-100`}>
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-center leading-none ${isToday ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-800"}`}>
            <span>
              <span className="block text-[17px] font-bold">{d.getDate()}</span>
              <span className="block text-[10.5px] font-semibold uppercase">{d.toLocaleDateString("en-IN", { month: "short" })}</span>
            </span>
          </span>
          <span className="mr-auto">
            <span className="block text-[15px] font-bold text-gray-900">{d.toLocaleDateString("en-IN", { weekday: "long" })}{isToday ? " · Today" : ""}</span>
            <span className="block text-[12.5px] text-gray-500">{fmtDay(g.day)}</span>
            {offDay(g.day) && <OffTag d={g.day} className="mt-1" />}
          </span>
          <span className="flex gap-2 text-[12.5px] font-bold">
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-700">{g.rows.length} task{g.rows.length === 1 ? "" : "s"}</span>
            {late > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{late} overdue</span>}
          </span>
        </div>
        <TaskRows rows={g.rows} cols={{ emp: true, trip: true }} {...rowProps} />
      </section>
    );
  };

  return (
    <Card>
      {/* ═══ Filters — Tour · Employee · Type · Status · Period · Clear ═══ */}
      <div className="mb-5 space-y-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 min-[1180px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <SearchPick className="!min-w-0 sm:col-span-2 min-[1180px]:col-span-1" placeholder="Tour: type code or name" options={tourOptions} value={f.tours} onChange={(list) => setF({ ...f, tours: list })} />
          <MultiPick label="employees" allText="All employees" options={staffOptions} value={f.staffIds} onChange={(x) => setF({ ...f, staffIds: x })} />
          <MultiPick label="types" allText="All types" options={TYPE_OPTS} value={f.types} onChange={(x) => setF({ ...f, types: x })} />
          <MultiPick label="statuses" allText="All status" options={STATUS_OPTS} value={f.statuses} onChange={(x) => setF({ ...f, statuses: x })} align="right" />
          {/* Kizhamai — Monday mattum kuduthaa ellaa Monday tasks um (pala naal select pannalaam) */}
          <MultiPick label="days" allText="All days" options={DAY_OPTS} value={fDays} onChange={(x) => setF({ ...f, days: x })} align="right" />
        </div>
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="min-w-0">
            <span className="mb-1 block text-[12.5px] font-semibold text-gray-500">Period</span>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 min-[420px]:flex" role="radiogroup" aria-label="Period">
              {PERIODS.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={f.period === k}
                  onClick={() => setF({ ...f, period: k, from: "", to: "" })}
                  className={`h-9 whitespace-nowrap rounded-lg px-3 text-[13px] font-semibold ${f.period === k ? "bg-white text-indigo-700 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {/* From / To — onna serndhe wrap aagum */}
          <div className="flex w-full gap-2.5 sm:w-auto">
          <label className="w-[calc(50%-5px)] sm:w-40">
            <span className="mb-1 block text-[12.5px] font-semibold text-gray-500">From</span>
            <input type="date" className={dateCls} value={f.from} max={f.to || undefined} onChange={(e) => setF({ ...f, period: "custom", from: e.target.value })} />
          </label>
          <label className="w-[calc(50%-5px)] sm:w-40">
            <span className="mb-1 block text-[12.5px] font-semibold text-gray-500">To</span>
            <input type="date" className={dateCls} value={f.to} min={f.from || undefined} onChange={(e) => setF({ ...f, period: "custom", to: e.target.value })} />
          </label>
          </div>
          <button
            type="button"
            disabled={isDefault}
            onClick={() => setF(blankF)}
            className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto sm:w-auto"
          >
            <X size={15} /> Clear
          </button>
        </div>
        {f.tours.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <PickChips options={tourOptions} value={f.tours} onChange={(list) => setF({ ...f, tours: list })} allText="All tours" />
          </div>
        )}
      </div>

      <BulkBar
        count={selIds.length}
        hint={tripMode ? "One time, repeat and dynamic tasks are shown trip wise. Tick tasks to forward or delete them together." : "Showing tasks by date, like a calendar. Pick a tour, or One time / Repeat / Dynamic in types, to see them trip wise. Tick tasks to forward or delete them together."}
        onForward={() => setBulk({ action: "forward", tasks: selTasks, per: {}, removed: [] })}
        onDelete={() => setBulk({ action: "delete", ids: selIds })}
        onClear={() => setSel(new Set())}
      />

      {!rows ? (
        <Loading />
      ) : !tripSections.length && !days.length ? (
        <Empty>{all.length ? "No tasks for these filters." : "No tasks assigned yet."}</Empty>
      ) : (
        <div className={`space-y-8 ${selIds.length ? "pb-24" : ""}`}>
          {/* Trip wise — One time / Repeat / Dynamic */}
          {tripSections.map((sec) => {
            const emps = groupByStaff(sec.rows);
            return (
              <section key={sec.key} className="space-y-3">
                <TripHead trip={sec.trip} count={sec.rows.length} emps={emps.length} lateN={sec.rows.filter(isLate).length} />
                {!sec.rows.length && <p className="rounded-xl border border-dashed border-gray-300 px-4 py-4 text-[13.5px] text-gray-500">No tasks for this trip with these filters.</p>}
                {emps.map((g) => (
                  <EmpBlock key={g.key} g={g} lateN={g.rows.filter(isLate).length}>
                    <TaskRows rows={g.rows} cols={{ date: true }} {...rowProps} />
                  </EmpBlock>
                ))}
              </section>
            );
          })}

          {/* Date wise — calendar maadhiri (filter illana ellaam; filter potta Manual / Occurrence) */}
          {days.length > 0 && (
            <section className="space-y-3">
              {tripMode && tripSections.length > 0 && (
                <h3 className="border-b border-gray-200 pb-2 text-[16px] font-bold text-gray-900">Manual and occurrence basis tasks · by date</h3>
              )}
              {collapse && pastDays.length > 0 && (
                <button type="button" onClick={() => setShowEarlier(true)} className="flex w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-300 px-4 py-3 text-[13.5px] font-semibold text-gray-700 hover:bg-gray-50">
                  <ChevronDown size={16} className="rotate-180" /> Show earlier dates
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[12px] text-gray-700">{pastCount} task{pastCount === 1 ? "" : "s"}</span>
                  {pastOverdue > 0 && <span className="rounded-full bg-red-600 px-2 py-0.5 text-[12px] text-white">{pastOverdue} pending</span>}
                </button>
              )}
              {collapse && showEarlier && (
                <button type="button" onClick={() => setShowEarlier(false)} className="text-[13px] font-semibold text-indigo-700 hover:underline">
                  Hide earlier dates
                </button>
              )}
              {shownDays.map((g) => <DayBlock key={g.day} g={g} />)}
              {!shownDays.length && <Empty>No tasks from today onwards.</Empty>}
            </section>
          )}
        </div>
      )}

      {bulk && (
        <Modal
          title={bulk.action === "forward" ? `Forward ${fwdRows.length} task${fwdRows.length === 1 ? "" : "s"}` : `Delete ${bulk.ids.length} task${bulk.ids.length === 1 ? "" : "s"}?`}
          wide={bulk.action === "forward"}
          onClose={() => !busy && setBulk(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setBulk(null)} disabled={busy}>Cancel</Btn>
              {bulk.action === "forward" ? (
                <Btn onClick={doBulk} disabled={busy || !fwdRows.length || fwdRows.some((t) => !fwdPick(t).length)}>{busy ? "Forwarding…" : "Yes, forward"}</Btn>
              ) : (
                <Btn kind="danger" onClick={doBulk} disabled={busy}>{busy ? "Deleting…" : "Yes, delete"}</Btn>
              )}
            </>
          }
        >
          {bulk.action === "forward" ? (
            <>
              {fwdRows.length > 1 && (
                <div className="rounded-xl bg-indigo-50 p-3">
                  <Field label="Same for all (optional)">
                    <StaffMultiSelect
                      staff={staff.filter((x) => !fwdRows.every((t) => String(t.assignedTo?._id || "") === String(x._id)))}
                      value={fwdSame}
                      onChange={(v) => setBulk({ ...bulk, per: Object.fromEntries(fwdRows.map((t) => [t._id, v.filter((id) => id !== String(t.assignedTo?._id || ""))])) })}
                      placeholder={fwdMixed ? "Different for each task (pick here to make all the same)" : "Pick once to fill every task below"}
                    />
                  </Field>
                </div>
              )}
              <ul className="divide-y divide-gray-100 rounded-xl ring-1 ring-gray-200">
                {fwdRows.map((t) => {
                  const st = stateOf(t);
                  return (
                    <li key={t._id} className={`grid grid-cols-1 gap-2 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_260px_auto] sm:items-center ${fwdPick(t).length ? "" : "bg-red-50"}`}>
                      <div className="min-w-0 text-[13.5px]">
                        <span className="block font-semibold text-gray-900">{t.title}</span>
                        <span className="block text-gray-600">
                          {fmtDayW(dateOf(t), true)}
                          {t.tripCode ? ` · ${String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}` : " · No trip"}
                        </span>
                        <span className="block text-[12.5px] text-gray-500">
                          Now with <b className="text-gray-700">{t.assignedTo?.fullName || "—"}</b>
                          {st === "completed" ? " · Completed, will be skipped" : ""}
                        </span>
                      </div>
                      {/* Aal select pannaadha row — sivappu (Yes, forward ku munnaadi theriyanum) */}
                      <div className={fwdPick(t).length ? "" : "rounded-xl ring-2 ring-red-400"}>
                        <StaffMultiSelect staff={staff.filter((x) => String(x._id) !== String(t.assignedTo?._id || ""))} value={fwdPick(t)} onChange={(v) => setBulk({ ...bulk, per: { ...bulk.per, [t._id]: v } })} placeholder="Pick an employee" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setBulk({ ...bulk, removed: [...bulk.removed, t._id] })}
                        className="inline-flex items-center gap-1 justify-self-start rounded-lg p-1.5 text-[12.5px] font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-800 sm:justify-self-end"
                        aria-label={`Don't forward ${t.title}`}
                        title="Don't forward this one"
                      >
                        <X size={16} />
                        <span className="sm:hidden">Don&apos;t forward this one</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="text-[13px] text-gray-600">
                {fwdRows.some((t) => !fwdPick(t).length) && (
                  <b className="mb-1 block text-red-600">
                    {fwdRows.filter((t) => !fwdPick(t).length).length} task{fwdRows.filter((t) => !fwdPick(t).length).length === 1 ? " still needs" : "s still need"} an employee (marked in red). Pick one, or press ✕ to leave it out.
                  </b>
                )}
                The task leaves its current employee and goes to the employee you pick. If you pick more than one, each of them gets it. Completed tasks are skipped. Pending ETA or forward requests on moved tasks are closed.
              </p>
            </>
          ) : (
            <p className="text-[14px] text-gray-700">The ticked tasks will be removed from the employees&apos; My Tasks and their alarms stop. This can&apos;t be undone.</p>
          )}
        </Modal>
      )}

      {editing && (
        <Modal
          title={`Edit task · ${editing.task.title}`}
          onClose={() => setEditing(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setEditing(null)}>Cancel</Btn>
              <Btn onClick={saveEdit} disabled={busy}>{busy ? "Saving…" : "Save changes"}</Btn>
            </>
          }
        >
          <p className="text-[13.5px] text-gray-600">
            {editing.task.tripCode ? `${editing.task.tripCode} · ${tripName(editing.task.variantName, editing.task.tripStartDate)} · trip starts ${fmtDay(editing.task.tripStartDate)}${editing.task.vendorStartDate ? ` · vendor starts ${fmtDay(editing.task.vendorStartDate)}` : ""}${editing.task.kind !== "manual" ? ` · counted from ${editing.task.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}` : editing.task.variantName}
          </p>
          <Field label="Employees">
            <StaffMultiSelect staff={staff} value={editing.staffIds} onChange={(v) => setEditing({ ...editing, staffIds: v })} placeholder="Select employees" />
          </Field>
          {editing.staffIds.length > 1 && (
            <p className="-mt-2 text-[12.5px] text-gray-500">
              Each selected employee gets this task. {editing.staffIds.includes(String(editing.task.assignedTo?._id || "")) ? `${editing.task.assignedTo?.fullName || "The current employee"} keeps it.` : `It leaves ${editing.task.assignedTo?.fullName || "the current employee"}.`}
              {editing.task.occurrence ? " The others get it for this date only." : ""}
            </p>
          )}
          {editing.task.occurrence && editing.staffIds.length === 1 && editing.staffIds[0] !== String(editing.task.assignedTo?._id || "") && (() => {
            const newName = staff.find((s) => String(s._id) === editing.staffIds[0])?.fullName || "the new employee";
            const oldName = editing.task.assignedTo?.fullName || "the current employee";
            const opt = (on, title, sub, val) => (
              <button type="button" role="radio" aria-checked={on} onClick={() => setEditing({ ...editing, moveFuture: val })}
                className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition ${on ? "border-amber-500 bg-amber-50" : "border-gray-200 bg-white hover:border-amber-300"}`}>
                <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${on ? "border-amber-600" : "border-gray-300"}`}>{on && <span className="h-2 w-2 rounded-full bg-amber-600" />}</span>
                <span>
                  <span className="block text-[14px] font-semibold text-gray-900">{title}</span>
                  <span className="block text-[12.5px] text-gray-600">{sub}</span>
                </span>
              </button>
            );
            return (
              <div role="radiogroup" aria-label="Which times to give" className="space-y-2">
                <p className="text-[13px] font-semibold text-gray-700">This task repeats {editing.task.repeatEvery === "week" ? "every week" : "every month"}. Give {newName}:</p>
                {opt(!editing.moveFuture, "Only this time", `Next time it goes back to ${oldName}.`, false)}
                {opt(!!editing.moveFuture, "This and every time after", `${oldName} stops getting it. Use this when the work moves for good, for example when someone leaves.`, true)}
              </div>
            );
          })()}
          {editing.range ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="From date">
                <input type="date" className={inputCls} value={editing.range.from} onChange={(e) => setEditing({ ...editing, range: { ...editing.range, from: e.target.value } })} />
              </Field>
              <Field label="To date (optional)">
                <input type="date" min={editing.range.from} className={inputCls} value={editing.range.to} onChange={(e) => setEditing({ ...editing, range: { ...editing.range, to: e.target.value } })} />
              </Field>
            </div>
          ) : (
            <div className={`grid gap-4 ${editing.dates.length > 1 ? "sm:grid-cols-2" : ""}`}>
              {editing.dates.map((d, i) => (
                <Field key={i} label={editing.dates.length > 1 ? `Remind date ${i + 1}` : "Remind date"}>
                  <input type="date" className={inputCls} value={d} onChange={(e) => setEditing({ ...editing, dates: editing.dates.map((x, k) => (k === i ? e.target.value : x)) })} />
                </Field>
              ))}
            </div>
          )}
          {(() => {
            const ds = editing.range ? rangeDays(editing.range.from, editing.range.to || editing.range.from) : editing.dates.filter(Boolean);
            const offs = ds.filter((d) => offDay(d));
            const fix = editing.offFix || {};
            const setFix = (d, v) => {
              const n = { ...fix };
              if (v) n[d] = v;
              else delete n[d];
              setEditing({ ...editing, offFix: n });
            };
            // Ovvoru Sunday kum — Skip / Change to (range la oru naal mattum maathalaam)
            return offs.length ? (
              <div className="rounded-xl bg-red-50 px-3 py-2.5 text-[13px] text-red-800">
                <p className="mb-1.5 font-semibold">{offs.length === 1 ? "1 day falls on a Sunday" : `${offs.length} days fall on a Sunday`}</p>
                <ul className="space-y-1.5">
                  {offs.map((d) => (
                    <li key={d} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[12.5px] text-gray-800">
                      <span className={`w-44 font-semibold ${fix[d] ? "text-gray-400 line-through" : ""}`}>{fmtDayW(d, true)}</span>
                      {fix[d] === "skip" ? (
                        <>
                          <b className="text-gray-600">Skipped. No task on this day.</b>
                          <button type="button" className="font-semibold text-red-700 underline" onClick={() => setFix(d, "")}>Undo</button>
                        </>
                      ) : (
                        <>
                          <label className="inline-flex items-center gap-1">
                            {fix[d] ? "Moved to" : "Change to"}
                            <input type="date" value={fix[d] || d} onChange={(e) => setFix(d, e.target.value && e.target.value !== d ? e.target.value : "")} title="Opens on this date. Pick the new date." className="rounded-md border border-gray-300 px-1.5 py-0.5 text-[12px]" />
                          </label>
                          {fix[d] && <OffTag d={fix[d]} />}
                          {fix[d] ? (
                            <button type="button" className="font-semibold text-red-700 underline" onClick={() => setFix(d, "")}>Undo</button>
                          ) : (
                            <button type="button" className="font-semibold text-red-700 underline" onClick={() => setFix(d, "skip")}>Skip this day</button>
                          )}
                        </>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-1.5 text-[12px]">Only this day changes. The other days stay as they are.</p>
              </div>
            ) : null;
          })()}
          {editing.task.kind === "dynamic" && (
            <Field label="Details (optional)">
              <textarea rows={3} className={`${inputCls} resize-y`} value={editing.note} maxLength={500} onChange={(e) => setEditing({ ...editing, note: e.target.value })} placeholder="Anything the employee should know for this trip" />
            </Field>
          )}
          <p className="text-[12.5px] text-gray-500">If you change the date, it stays fixed even if the trip date changes later.</p>
        </Modal>
      )}

      {reopening && (
        <Modal
          title="Reopen this task?"
          onClose={() => !busy && setReopening(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setReopening(null)} disabled={busy}>Cancel</Btn>
              <Btn onClick={confirmReopen} disabled={busy}>{busy ? "Please wait…" : "Yes, reopen"}</Btn>
            </>
          }
        >
          <p className="text-[14px] text-gray-700">
            <b>{reopening.title}</b>
            {reopening.tripCode ? ` (${reopening.tripCode})` : ""} will move back to <b>{reopening.assignedTo?.fullName}</b>&apos;s Pending list, even if they cleared it from their Completed tab. Their alarm starts again.
          </p>
        </Modal>
      )}

      {deleting && (
        <Modal
          title="Delete this task?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setDeleting(null)}>Cancel</Btn>
              <Btn kind="danger" onClick={confirmDelete} disabled={busy}>{busy ? "Deleting…" : "Delete task"}</Btn>
            </>
          }
        >
          <p className="text-[14px] text-gray-700">
            <b>{deleting.task.title}</b>
            {deleting.task.tripCode ? ` (${deleting.task.tripCode})` : ""}
            {deleting.task.occurrence ? <> on <b>{fmtDayW(deleting.task.occurrence, true)}</b> only</> : ""} will be removed from <b>{deleting.task.assignedTo?.fullName}</b>&apos;s My Tasks. Their alarm for it stops.
          </p>
          {deleting.task.occurrence && <p className="mt-2 text-[13px] text-gray-500">Other dates of this {deleting.task.repeatEvery === "week" ? "weekly" : "monthly"} task stay as they are. Use this for a holiday or office leave.</p>}
        </Modal>
      )}
    </Card>
  );
}

// ════════════════════════ Cancelled trips tab ════════════════════════
// Trip cancel aana tasks — trip wise → employee wise. Tick panni bulk delete.
function CancelledTab({ api, visit = 0, onCount }) {
  const [rows, setRows] = useState(null);
  const [costings, setCostings] = useState([]);
  const [sel, setSel] = useState(() => new Set());
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [tours, setTours] = useState([]);
  const [staffIds, setStaffIds] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [day, setDay] = useState(todayIST());
  useEffect(() => {
    let live = true;
    api.get("/all-tasks", {}).then((r) => {
      if (r.today) setDay(r.today);
      if (!live) return;
      const list = r.success ? r.data.filter((t) => t.status === "cancelled" && t.cancelReason === "trip") : [];
      setRows(list);
      onCount?.(list.length);
      if (!r.success) toast.error(r.message);
    });
    api.get("/costings", { withOld: "1" }).then((r) => r.success && setCostings(r.data));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, reloadKey, visit]);
  useEffect(() => setSel(new Set()), [reloadKey, tours, staffIds, statuses]);
  // Trip cancel aagumbodhu task endha nilaiyila irundhuchu — date thaandi pochaa (Overdue) illa innum varala (Uncompleted)
  const wasOf = (t) => (t.dueDate && t.dueDate < day ? "overdue" : "uncompleted");
  const list = (rows || []).filter(
    (t) => (!tours.length || tours.includes(String(t.trip))) && (!staffIds.length || staffIds.includes(String(t.assignedTo?._id || ""))) && (!statuses.length || statuses.includes(wasOf(t))),
  );
  const empOptions = [...new Map((rows || []).filter((t) => t.assignedTo?._id).map((t) => [String(t.assignedTo._id), t.assignedTo])).values()]
    .sort((a, b) => String(a.fullName).localeCompare(String(b.fullName)))
    .map((x) => ({ value: String(x._id), text: x.fullName, sub: x.employeeId || "" }));
  const CANCEL_STATUS = [
    { value: "overdue", text: "Overdue", sub: "Date already passed" },
    { value: "uncompleted", text: "Uncompleted", sub: "Date not reached yet" },
  ];
  const m = new Map();
  list.forEach((t) => {
    const k = String(t.trip);
    if (!m.has(k)) m.set(k, { key: k, trip: costings.find((x) => String(x._id) === k) || t, rows: [] });
    m.get(k).rows.push(t);
  });
  const sections = [...m.values()].sort((a, b) => String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate)));
  const tourOptions = [...new Map((rows || []).map((t) => [String(t.trip), t])).values()].map((t) => {
    const c = costings.find((x) => String(x._id) === String(t.trip)) || t;
    return { value: String(t.trip), text: `${String(c.tripCode).startsWith("OLD-") || c.fromOldTour ? "Old trip" : c.tripCode} · ${tripName(c.variantName, c.tripStartDate)}`, sub: `Trip started ${fmtDay(c.tripStartDate)}` };
  });
  const visible = new Set(list.map((t) => t._id));
  const selIds = [...sel].filter((id) => visible.has(id));
  const stateOf = () => "tripCancelled";
  const isLate = (t) => wasOf(t) === "overdue";
  const actions = () => null;
  const doDelete = async () => {
    setBusy(true);
    const r = await api.post("/tasks/bulk", { action: "delete", ids: selIds });
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setAsk(false);
    setReloadKey((k) => k + 1);
  };
  const selectAll = () => setSel(new Set(list.map((t) => t._id)));
  return (
    <Card>
      <p className="mb-4 text-[14px] text-gray-600">Tasks of trips that were cancelled. Staff no longer see them. Tick the ones you want to clear and press Delete.</p>
      {(rows || []).length > 0 && (
        <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 min-[1180px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]">
          <div className="min-w-0 sm:col-span-2 min-[1180px]:col-span-1">
            <MultiPick label="trips" allText="All cancelled trips" options={tourOptions} value={tours} onChange={setTours} />
          </div>
          <MultiPick label="employees" allText="All employees" options={empOptions} value={staffIds} onChange={setStaffIds} />
          <MultiPick label="statuses" allText="All status" options={CANCEL_STATUS} value={statuses} onChange={setStatuses} align="right" />
          <button
            type="button"
            disabled={!tours.length && !staffIds.length && !statuses.length}
            onClick={() => {
              setTours([]);
              setStaffIds([]);
              setStatuses([]);
            }}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X size={15} /> Clear
          </button>
          <Btn kind="light" onClick={selectAll} disabled={!list.length}>Select all ({list.length})</Btn>
        </div>
      )}
      <BulkBar count={selIds.length} canForward={false} hint="Tick tasks, or use Select all, then press Delete." onDelete={() => setAsk(true)} onClear={() => setSel(new Set())} />
      {!rows ? (
        <Loading />
      ) : !sections.length ? (
        <Empty>{(rows || []).length ? "No tasks for these filters." : "No tasks from cancelled trips."}</Empty>
      ) : (
        <div className={`space-y-8 ${selIds.length ? "pb-24" : ""}`}>
          {sections.map((sec) => {
            const emps = groupByStaff(sec.rows);
            return (
              <section key={sec.key} className="space-y-3">
                <TripHead trip={{ ...sec.trip, status: "Cancelled" }} count={sec.rows.length} emps={emps.length} lateN={0} />
                {emps.map((g) => (
                  <EmpBlock key={g.key} g={g} lateN={0}>
                    <TaskRows rows={g.rows} cols={{ date: true }} stateOf={stateOf} isLate={isLate} sel={sel} setSel={setSel} actions={actions} />
                  </EmpBlock>
                ))}
              </section>
            );
          })}
        </div>
      )}
      {ask && (
        <Modal
          title={`Delete ${selIds.length} task${selIds.length === 1 ? "" : "s"}?`}
          onClose={() => !busy && setAsk(false)}
          footer={
            <>
              <Btn kind="light" onClick={() => setAsk(false)} disabled={busy}>Cancel</Btn>
              <Btn kind="danger" onClick={doDelete} disabled={busy}>{busy ? "Deleting…" : "Yes, delete"}</Btn>
            </>
          }
        >
          <p className="text-[14px] text-gray-700">These tasks of cancelled trips will be removed from this list. If a trip is opened again later, deleted tasks will not come back.</p>
        </Modal>
      )}
    </Card>
  );
}

// ════════════════════════ Page ════════════════════════
export default function TaskScheduler() {
  const api = useTpApi();
  const [tab, setTabRaw] = useState("new");
  // Tab maarinaalum component unmount aagaadhu (filter / scroll / select apdiye irukkum) — mudhal thadava open pannum podhu dhaan mount
  const [mounted, setMounted] = useState({ new: true });
  const [visit, setVisit] = useState({}); // tab wise — andha tab ku thirumba vandhaa mattum amaidhiyaa data refresh
  const setTab = (k) => {
    setTabRaw(k);
    setMounted((m) => (m[k] ? m : { ...m, [k]: true }));
    setVisit((v) => ({ ...v, [k]: (v[k] || 0) + 1 }));
  };
  const [editing, setEditing] = useState(null);
  const [templates, setTemplates] = useState(null);
  const [variants, setVariants] = useState([]);
  const [staff, setStaff] = useState([]);
  const [cancelCount, setCancelCount] = useState(undefined); // Cancelled trips tab la evvalavu tasks
  // Save / Assign pannaadha maatram — endha tab la irundhaalum (New task form, Assign selection, Edit popup)
  const [dirty, setDirty] = useState({});
  const markDirty = useCallback((k, v) => setDirty((m) => (!!m[k] === !!v ? m : { ...m, [k]: !!v })), []);
  const { leaveModal, guardTab } = useLeaveGuard(Object.values(dirty).some(Boolean), "Task Scheduler");

  const loadTemplates = useCallback(async () => {
    const r = await api.get("/templates", { all: "1" });
    setTemplates(r.success ? r.data : []);
    if (!r.success) toast.error(r.message);
  }, [api]);

  useEffect(() => {
    loadTemplates();
    api.get("/variants").then((r) => r.success && setVariants(r.data));
    api.get("/staff-options").then((r) => r.success && setStaff(r.data));
  }, [api, loadTemplates]);

  return (
    <Page icon={CalendarClock} accent="sky" title="Task Scheduler" subtitle="Create tasks, then assign them to employees for each trip.">
      <PageToasts />
      <Tabs
        value={tab}
        onChange={(k) => guardTab(() => setTab(k), !!dirty[tab])}
        tabs={[
          { key: "new", label: editing ? "Edit task" : "New task", icon: editing ? Pencil : Plus },
          { key: "created", label: "All created tasks", icon: ListChecks, count: templates ? templates.length : undefined },
          { key: "assign", label: "Assign", icon: UserPlus },
          { key: "all", label: "All staff tasks", icon: Users },
          { key: "cancelled", label: "Cancelled trips", icon: Ban, count: cancelCount || undefined },
        ]}
      />
      {tab === "new" && (
        <NewTaskTab
          api={api}
          editing={editing}
          staff={staff}
          onDirty={markDirty}
          onDone={() => {
            const wasEditing = !!editing;
            setEditing(null);
            loadTemplates();
            if (wasEditing) setTab("created");
          }}
        />
      )}
      {tab === "created" && (
        <CreatedTasksTab
          api={api}
          templates={templates}
          reload={loadTemplates}
          onEdit={(t) => {
            setEditing(t);
            setTab("new");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
      {mounted.assign && (
        <div hidden={tab !== "assign"}>
          <AssignTab api={api} templates={templates} staff={staff} visit={visit.assign || 0} onDirty={markDirty} />
        </div>
      )}
      {mounted.all && (
        <div hidden={tab !== "all"}>
          <AllTasksTab api={api} staff={staff} visit={visit.all || 0} onDirty={markDirty} />
        </div>
      )}
      {mounted.cancelled && (
        <div hidden={tab !== "cancelled"}>
          <CancelledTab api={api} visit={visit.cancelled || 0} onCount={setCancelCount} />
        </div>
      )}
      {leaveModal}
    </Page>
  );
}
