// // pages/TaskPlanner/TaskScheduler.jsx — /task-scheduler
// // Tabs: New task · All created tasks · Assign · All staff tasks
// //   Automatic: One time (X days before trip) / Repeat (X & X-1 days before)
// //   Manual: fixed date
// // Created tasks + Assign checkbox list — One time / Repeat / Manual thani thaniyaa
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { toast } from "react-toastify";
// import { Pencil, Check, X, CalendarClock, Plus, ListChecks, UserPlus, Users, Repeat, CalendarDays, Clock, Trash2, Search, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
// import { colorOf, initials, useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, StaffMultiSelect, fmtDay, fmtDayW, staffName, todayIST, tripName, SearchPick } from "./tpShared";

// const blankTask = { title: "", description: "", type: "auto", mode: "once", baseOn: "trip", daysBefore: "", manualDate: "", manualEndDate: "" };

// // Manual range: "From 10 Dec to 15 Dec" / "On 10 Dec"
// const rangeText = (from, to) => (to && to > from ? `From ${fmtDayW(from)} to ${fmtDayW(to)}` : `On ${fmtDayW(from)}`);
// // Remind dates list → 3+ naal na range aa kaattu
// const remindText = (dates) => {
//   const d = [...(dates || [])].sort();
//   if (d.length > 2) return `${fmtDayW(d[0])} to ${fmtDayW(d[d.length - 1])} (daily)`;
//   return d.map((x) => fmtDayW(x)).join(" and ");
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
//   { key: "manual", label: "Manual", hint: "Reminds on one fixed date", icon: CalendarDays, bar: "bg-violet-500", soft: "bg-violet-50 text-violet-800", ring: "ring-violet-200", badge: "violet" },
// ];
// const addDaysStr = (day, n) => {
//   const [y, m, d] = String(day).split("-").map(Number);
//   const dt = new Date(Date.UTC(y, m - 1, d + n));
//   return dt.toISOString().slice(0, 10);
// };
// // Endha date vechu count — "Trip start" / "Vendor start"
// const baseLabel = (t) => (t.baseOn === "vendor" ? "Vendor start" : "Trip start");
// const BaseBadge = ({ t }) => (t.type === "manual" || t.kind === "manual" ? null : <Badge color={t.baseOn === "vendor" ? "violet" : "blue"}>{baseLabel(t)}</Badge>);
// const kindOf = (t) => (t.type === "manual" ? "manual" : t.mode === "repeat" ? "repeat" : "once");
// const KIND = Object.fromEntries(KINDS.map((k) => [k.key, k]));

// const rulePreview = (f) => {
//   if (f.type === "manual") {
//     if (!f.manualDate) return "Pick the from date. The to date is optional.";
//     if (f.manualEndDate && f.manualEndDate < f.manualDate) return "To date must be on or after the from date.";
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
//   <div className="inline-flex rounded-xl border border-gray-300 bg-white p-1" role="radiogroup" aria-label={label}>
//     {options.map((o) => (
//       <button
//         key={o.value}
//         type="button"
//         role="radio"
//         aria-checked={value === o.value}
//         onClick={() => onChange(o.value)}
//         className={`rounded-lg px-4 py-1.5 text-[13.5px] font-semibold ${value === o.value ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
//       >
//         {o.label}
//       </button>
//     ))}
//   </div>
// );

// const typeBadge = (t) => {
//   const k = KIND[kindOf(t)];
//   return <Badge color={k.badge}>{t.type === "manual" ? "Manual" : `Automatic · ${k.label.toLowerCase()}`}</Badge>;
// };
// // "20 days before trip · next 18 Dec 2026 (NEP03)"
// const whenText = (t) => (t.type === "manual" ? rangeText(t.manualDate, t.manualEndDate) : t.rule);

// // ════════════════════════ New task (create / edit) ════════════════════════
// function NewTaskTab({ api, editing, onDone }) {
//   const [f, setF] = useState(blankTask);
//   const [saving, setSaving] = useState(false);
//   useEffect(() => {
//     setF(
//       editing
//         ? { title: editing.title, description: editing.description || "", type: editing.type, mode: editing.mode || "once", baseOn: editing.baseOn || "trip", daysBefore: editing.daysBefore ?? "", manualDate: editing.manualDate || "", manualEndDate: editing.manualEndDate || "" }
//         : blankTask,
//     );
//   }, [editing]);
//   const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));

//   const save = async (e) => {
//     e.preventDefault();
//     if (!f.title.trim()) return toast.error("Please enter the task title.");
//     setSaving(true);
//     const body = { ...f, daysBefore: f.type === "auto" ? Number(f.daysBefore) : undefined };
//     const r = editing ? await api.put(`/templates/${editing._id}`, body) : await api.post("/templates", body);
//     setSaving(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(editing ? "Task updated." : "Task created.");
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
//           <div>
//             <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Type</span>
//             <Segmented
//               label="Task type"
//               value={f.type}
//               onChange={set("type")}
//               options={[
//                 { value: "auto", label: "Automatic" },
//                 { value: "manual", label: "Manual" },
//               ]}
//             />
//             <p className="mt-1 text-[12.5px] text-gray-500">{f.type === "auto" ? "Counts back from the trip start date or the vendor start date." : "Fixed date or date range, not counted from the trip date."}</p>
//           </div>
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
//         {f.type === "auto" ? (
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
//               <input type="number" min="0" max="365" className={`${inputCls} !w-40`} value={f.daysBefore} onChange={set("daysBefore")} placeholder="30" />
//             </Field>
//           </div>
//         ) : (
//           <div className="grid gap-4 sm:grid-cols-2">
//             <Field label="From date">
//               <input type="date" min={todayIST()} className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
//             </Field>
//             <Field label="To date (optional)" hint="Leave empty for one day only.">
//               <input type="date" min={f.manualDate || todayIST()} className={inputCls} value={f.manualEndDate} onChange={set("manualEndDate")} />
//             </Field>
//           </div>
//         )}
//         <p className="rounded-xl bg-blue-50 px-3 py-2 text-[13.5px] font-medium text-blue-800">{rulePreview(f)}</p>
//         {editing && <p className="text-[12.5px] text-gray-500">Date changes apply to new trips. Tasks already given to staff keep their dates.</p>}
//         <div className="flex gap-2">
//           <Btn type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save task" : "Create task"}</Btn>
//           {editing && (
//             <Btn kind="light" onClick={() => onDone()}>Cancel</Btn>
//           )}
//         </div>
//       </form>
//     </Card>
//   );
// }

// // ════════════════════════ All created tasks ════════════════════════
// function CreatedTasksTab({ api, templates, reload, onEdit }) {
//   const toggle = async (t) => {
//     const r = await api.put(`/templates/${t._id}`, { active: !t.active });
//     if (!r.success) return toast.error(r.message);
//     toast.success(t.active ? "Task turned off. It won't be added to new trips." : "Task turned on.");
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
//             <h3 className={`flex items-center justify-between gap-3 px-6 py-3 ${k.soft}`}>
//               <span className="flex items-center gap-2 text-[16px] font-bold">
//                 <Icon size={18} /> {k.label}
//                 <span className="text-[13px] font-medium opacity-80">· {k.hint}</span>
//               </span>
//               <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[12.5px] font-bold">{rows.length}</span>
//             </h3>
//             {!rows.length ? (
//               <p className="px-6 py-5 text-[13.5px] text-gray-500">No {k.label.toLowerCase()} tasks.</p>
//             ) : (
//               <ul className="divide-y divide-gray-100">
//                 {rows.map((t) => (
//                   <li key={t._id} className={`flex flex-wrap items-center gap-3 py-4 pl-6 pr-5 ${t.active ? "" : "opacity-60"}`}>
//                     <div className="min-w-0 flex-1">
//                       <div className="flex flex-wrap items-center gap-2">
//                         <span className="text-[15px] font-semibold text-gray-900">{t.title}</span>
//                         {typeBadge(t)}
//                         <BaseBadge t={t} />
//                         {!t.active && <Badge>Off</Badge>}
//                       </div>
//                       <p className="text-[13.5px] text-gray-600">{whenText(t)}</p>
//                       {t.description && <p className="mt-0.5 text-[13px] text-gray-500">{t.description}</p>}
//                     </div>
//                     <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => onEdit(t)}><Pencil size={14} /> Edit</Btn>
//                     <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => toggle(t)}>{t.active ? "Turn off" : "Turn on"}</Btn>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </section>
//         );
//       })}
//     </div>
//   );
// }

// // ════════════════════════ Assign tab ════════════════════════
// function AssignTab({ api, templates, staff, visit = 0 }) {
//   const [tripId, setTripId] = useState("");
//   const [allTrips, setAllTrips] = useState([]);
//   useEffect(() => {
//     api.get("/costings").then((r) => r.success && setAllTrips(r.data));
//   }, [api]);
//   // Dropdown: cancel aagaadha, inniku / apram start aagura trips (date order)
//   const tripOptions = useMemo(() => {
//     const from = addDaysStr(todayIST(), -1);
//     return allTrips.filter((t) => t.status !== "Cancelled" && t.tripStartDate >= from).sort((a, b) => a.tripStartDate.localeCompare(b.tripStartDate));
//   }, [allTrips]);
//   const trip = allTrips.find((t) => t._id === tripId) || null;
//   const [picked, setPicked] = useState([]);
//   const [people, setPeople] = useState([]);
//   const [saving, setSaving] = useState(false);
//   const active = useMemo(() => (templates || []).filter((t) => t.active), [templates]);
//   // Default — ellaa task um tick. Venaam-na untick pannikalaam.
//   const allIds = active.map((t) => t._id).join(",");
//   useEffect(() => {
//     setPicked(allIds ? allIds.split(",") : []);
//   }, [allIds]);
//   const togglePick = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
//   // Trip illana — manual tasks mattum assign aagum (automatic ku trip date venum)
//   const usable = (t) => !!tripId || t.type === "manual";
//   const effPicked = active.filter((t) => usable(t) && picked.includes(t._id)).map((t) => t._id);

//   // ── Preview: indha variant oda trips + already assigned ──
//   const [existing, setExisting] = useState(null);
//   const lastTripRef = useRef(undefined);
//   const [previewKey, setPreviewKey] = useState(0);
//   useEffect(() => {
//     let live = true;
//     // Trip maarinaa mattum loading; assign / tab thirumba vandhaa — pazhaya list kaatti amaidhiyaa update
//     if (lastTripRef.current !== tripId) setExisting(null);
//     lastTripRef.current = tripId;
//     api.get("/assignments", { tripId: tripId || "none" }).then((a) => live && setExisting(a.success ? a.data : []));
//     return () => {
//       live = false;
//     };
//   }, [api, tripId, previewKey, visit]);

//   const preview = useMemo(() => {
//     if (!existing) return [];
//     const today = todayIST();
//     const liveTrips = trip ? [trip] : [];
//     const has = new Set(existing.map((a) => `${a.template?._id}:${a.staff?._id}`));
//     const pickedT = active.filter((t) => effPicked.includes(t._id));
//     const rows = [];
//     pickedT.forEach((tp) => {
//       const dates =
//         tp.type === "manual"
//           ? [{ date: tp.manualDate, trip: null, end: tp.manualEndDate }]
//           : liveTrips.flatMap((tr) => {
//               const n = Number(tp.daysBefore) || 0;
//               const start = tp.baseOn === "vendor" ? tr.vendorStartDate : tr.tripStartDate;
//               if (!start) return [{ date: "", trip: tr, noVendor: true }]; // vendor date illa
//               const ds = tp.mode === "repeat" && n > 0 ? [addDaysStr(start, -n), addDaysStr(start, -(n - 1))] : [addDaysStr(start, -n)];
//               return ds.map((d) => ({ date: d, trip: tr }));
//             });
//       dates.forEach(({ date, trip, end, noVendor }) => {
//         if (noVendor) {
//           rows.push({ key: `${tp._id}:${trip._id}:nv`, date: "9999", end: "", task: tp, trip, already: [], past: false, noVendor: true });
//           return;
//         }
//         if (!date) return;
//         const already = people.filter((sid) => has.has(`${tp._id}:${sid}`));
//         rows.push({ key: `${tp._id}:${trip?._id || "m"}:${date}`, date, end, task: tp, trip, already, past: (end || date) < today });
//       });
//     });
//     return rows.sort((a, b) => a.date.localeCompare(b.date) || a.task.title.localeCompare(b.task.title));
//   }, [trip, existing, active, picked, people, tripId]);
//   const peopleNames = staff.filter((s) => people.includes(s._id));

//   const assign = async () => {
//     if (!effPicked.length) return toast.error(tripId ? "Please tick at least one task." : "Without a trip, only manual tasks can be given. Tick a manual task or select a trip.");
//     if (!people.length) return toast.error("Please select at least one employee.");
//     setSaving(true);
//     const r = await api.post("/assignments", { ...(tripId ? { tripId } : {}), templateIds: effPicked, staffIds: people });
//     setSaving(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setPicked(active.map((t) => t._id));
//     setPeople([]);
//     setPreviewKey((k) => k + 1);
//   };

//   return (
//     <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
//       <Card className="self-start" title="Assign tasks" subtitle="Pick the trip. All tasks are ticked. Untick the ones you don't want, then pick employees.">
//         <div className="space-y-5">
//           <Field
//             label="1. Trip (from Tour Costing)"
//             hint={tripId ? "Tasks are given for this trip only." : "No trip selected: only manual tasks (fixed dates) can be given."}
//           >
//             <select className={inputCls} value={tripId} onChange={(e) => setTripId(e.target.value)}>
//               <option value="">No trip (manual tasks only)</option>
//               {tripOptions.map((t) => (
//                 <option key={t._id} value={t._id}>
//                   {t.tripCode} · {tripName(t.variantName, t.tripStartDate)} · starts {fmtDay(t.tripStartDate)}
//                 </option>
//               ))}
//             </select>
//           </Field>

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
//                   const off = k.key !== "manual" && !tripId; // trip illana automatic tasks illa
//                   const allOn = rows.every((t) => picked.includes(t._id));
//                   const Icon = k.icon;
//                   return (
//                     <div key={k.key} className={`overflow-hidden rounded-xl ring-1 ${k.ring} ${off ? "opacity-50" : ""}`}>
//                       <div className={`flex items-center justify-between px-3 py-2 ${k.soft}`}>
//                         <span className="flex items-center gap-2 text-[13.5px] font-bold">
//                           <Icon size={15} /> {k.label}
//                           {off && <span className="text-[12px] font-medium">· select a trip to give these</span>}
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
//                           return (
//                             <li key={t._id}>
//                               <button type="button" disabled={off} onClick={() => togglePick(t._id)} aria-pressed={on} className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left disabled:cursor-not-allowed ${on ? "bg-green-50" : "hover:bg-gray-50"}`}>
//                                 <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${on ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>{on && <Check size={14} />}</span>
//                                 <span className="min-w-0">
//                                   <span className="block text-[14px] font-semibold text-gray-800">{t.title}</span>
//                                   <span className="block text-[12.5px] text-gray-500">{whenText(t)}</span>
//                                 </span>
//                               </button>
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

//           <Field label="3. Employees">
//             <StaffMultiSelect staff={staff} value={people} onChange={setPeople} />
//           </Field>

//           <Btn onClick={assign} disabled={saving} className="w-full">
//             {saving ? "Assigning…" : `Assign${effPicked.length ? ` ${effPicked.length} task(s)` : ""}${people.length ? ` to ${people.length} employee(s)` : ""}`}
//           </Btn>
//         </div>
//       </Card>

//       {/* Date wise preview — check pannittu Assign */}
//       <Card title="Preview" subtitle="Date-wise reminders these employees will get. Check, then press Assign.">
//         {!existing ? (
//           <Loading />
//         ) : !effPicked.length ? (
//           <Empty>{tripId ? "Tick at least one task." : "No trip selected. Tick a manual task, or select a trip for automatic tasks."}</Empty>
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
//                         <li key={r.key} className="flex items-start gap-3 px-3 py-2 text-[13.5px]">
//                           <span className={`w-36 shrink-0 font-semibold ${r.past ? "text-red-700" : r.noVendor ? "text-gray-400" : "text-gray-900"}`}>
//                             {r.noVendor ? "No date yet" : fmtDayW(r.date)}
//                             {r.end && r.end > r.date && <span className="block text-[12px] font-medium text-gray-500">to {fmtDayW(r.end)}</span>}
//                           </span>
//                           <span className="min-w-0 flex-1">
//                             <span className="font-semibold text-gray-800">{r.task.title}</span>
//                             {r.trip && <span className="ml-2 font-mono text-[12px] text-gray-500">{r.trip.tripCode}</span>}
//                             {r.task.type !== "manual" && <span className="ml-2 text-[12px] text-gray-500">· {r.task.rule}</span>}
//                             {r.noVendor && <span className="block text-[12px] font-medium text-amber-700">This trip has no vendor start date. The reminder comes once you add it in Tour Costing.</span>}
//                             {r.past && <span className="block text-[12px] font-medium text-red-700">Date passed · will show as overdue</span>}
//                             {r.already.length > 0 && (
//                               <span className="block text-[12px] font-medium text-amber-700">
//                                 Already with {staff.filter((x) => r.already.includes(x._id)).map((x) => x.fullName).join(", ")}
//                               </span>
//                             )}
//                           </span>
//                         </li>
//                       ))}
//                     </ul>
//                   </section>
//                 );
//               })}
//             </div>
//           </>
//         )}
//       </Card>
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
// // Calendar maadhiri picker — "From" / "To" thani thani box. Click pannaa popup:
// //   mode "month": mela ‹ 2026 ›, keela 12 month · mode "year": 12 years grid
// const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// const ymLabel = (ym) => `${MON3[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
// // value "" = ellaam (anyText kaattum)
// function PickOne({ mode, prefix, value, min = "", anyText = "All", disabled, onChange }) {
//   const [open, setOpen] = useState(false);
//   const [page, setPage] = useState(Number(String(value).slice(0, 4)) || new Date().getFullYear());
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
//   const cells =
//     mode === "month"
//       ? MON3.map((n, i) => ({ key: `${page}-${String(i + 1).padStart(2, "0")}`, text: n }))
//       : Array.from({ length: 12 }, (_, i) => String(page - 7 + i)).map((y) => ({ key: y, text: y }));
//   return (
//     <div className="relative" ref={box}>
//       <button
//         type="button"
//         disabled={disabled}
//         onClick={() => (setOpen(!open), setPage(Number(String(value || min).slice(0, 4)) || new Date().getFullYear()))}
//         aria-haspopup="dialog"
//         aria-expanded={open}
//         className="flex h-11 w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-left text-[14px] text-gray-800 hover:border-indigo-300 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
//       >
//         <CalendarDays size={16} className="shrink-0 text-indigo-500" />
//         <span className="text-gray-500">{prefix}</span>
//         <span className={`truncate font-semibold ${value ? "" : "text-gray-500"}`}>{!value ? anyText : mode === "month" ? ymLabel(value) : value}</span>
//         <ChevronDown size={16} className="ml-auto shrink-0 text-gray-500" />
//       </button>
//       {open && (
//         <div role="dialog" aria-label={`${prefix} ${mode}`} className={`absolute z-30 mt-2 w-[280px] rounded-2xl ${prefix === "To" ? "right-0" : "left-0"} bg-white p-3 shadow-xl ring-1 ring-gray-200`}>
//           <div className="mb-2 flex items-center justify-between">
//             <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-gray-100" aria-label="Previous" onClick={() => setPage(page - (mode === "month" ? 1 : 12))}>
//               <ChevronLeft size={16} />
//             </button>
//             <span className="text-[14px] font-bold text-gray-900">{mode === "month" ? page : `${cells[0].text} – ${cells[11].text}`}</span>
//             <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-gray-100" aria-label="Next" onClick={() => setPage(page + (mode === "month" ? 1 : 12))}>
//               <ChevronRight size={16} />
//             </button>
//           </div>
//           <div className="grid grid-cols-3 gap-1.5">
//             {cells.map((c) => {
//               const off = min && c.key < min;
//               return (
//                 <button
//                   key={c.key}
//                   type="button"
//                   disabled={off}
//                   onClick={() => (onChange(c.key), setOpen(false))}
//                   className={`h-10 rounded-lg text-[13.5px] font-semibold ${c.key === value ? "bg-indigo-600 text-white" : off ? "cursor-not-allowed text-gray-300" : "text-gray-700 hover:bg-indigo-50"}`}
//                 >
//                   {c.text}
//                 </button>
//               );
//             })}
//           </div>
//           {value && (
//             <button type="button" className="mt-2.5 w-full border-t border-gray-100 pt-2 text-[13px] font-semibold text-indigo-700 hover:underline" onClick={() => (onChange(""), setOpen(false))}>
//               Show {anyText.toLowerCase()}
//             </button>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// // Sales dashboard maadhiri — "Search tour..." type pannaa list, click pannaa select (chip aa varum)
// function TourSearch({ options, value, disabled, onChange }) {
//   const [q, setQ] = useState("");
//   const [open, setOpen] = useState(false);
//   const box = useRef(null);
//   useEffect(() => {
//     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
//     document.addEventListener("mousedown", off);
//     return () => document.removeEventListener("mousedown", off);
//   }, []);
//   const term = q.trim().toLowerCase();
//   const res = options.filter((o) => !term || `${o.text} ${o.sub}`.toLowerCase().includes(term));
//   const add = (list) => onChange([...new Set([...value, ...list])]);
//   return (
//     <div className="relative min-w-[220px] flex-1" ref={box}>
//       <Search size={17} className="pointer-events-none absolute left-4 top-[22px] -translate-y-1/2 text-gray-400" />
//       <input
//         className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-[14px] text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50"
//         placeholder="Search tour..."
//         value={q}
//         disabled={disabled}
//         onChange={(e) => (setQ(e.target.value), setOpen(true))}
//         onFocus={() => setOpen(true)}
//         onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
//       />
//       {open && !disabled && (
//         <div role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-200">
//           {!res.length ? (
//             <p className="px-4 py-3 text-[13px] text-gray-500">No tours match.</p>
//           ) : (
//             <>
//               <button type="button" className="w-full border-b border-gray-100 px-4 py-2 text-left text-[13px] font-semibold text-indigo-700 hover:bg-indigo-50" onMouseDown={(e) => (e.preventDefault(), add(res.map((o) => o.value)), setQ(""), setOpen(false))}>
//                 ✓ Select all ({res.length})
//               </button>
//               {res.map((o) => {
//                 const on = value.includes(o.value);
//                 return (
//                   <button key={o.value} type="button" className={`w-full px-4 py-2 text-left hover:bg-gray-50 ${on ? "bg-indigo-50" : ""}`} onMouseDown={(e) => (e.preventDefault(), add([o.value]), setQ(""), setOpen(false))}>
//                     <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
//                     {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
//                   </button>
//                 );
//               })}
//             </>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// // Checkbox dropdown — pala option select pannalaam
// function MultiPick({ label, allText, options, value, disabled, onChange }) {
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
//         disabled={disabled}
//         onClick={() => setOpen(!open)}
//         aria-haspopup="listbox"
//         aria-expanded={open}
//         className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-4 text-left text-[14px] text-gray-800 hover:border-indigo-300 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
//       >
//         <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
//         <ChevronDown size={16} className="shrink-0 text-gray-500" />
//       </button>
//       {open && (
//         <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[340px] right-0 left-auto overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
//           {options.map((o) => (
//             <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
//               <input type="checkbox" className="h-4 w-4 shrink-0 accent-indigo-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
//               <span>
//                 {o.text}
//                 {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
//               </span>
//             </label>
//           ))}
//           {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">No tours in these dates.</p>}
//           <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
//             <button type="button" className="text-indigo-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
//             <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function AllTasksTab({ api, variants, staff, visit = 0 }) {
//   const [v, setV] = useState({}); // { type, autoFrom, autoTo, trip, manFrom, manTo, fromM, toM, status, staffId, q } — illana default
//   const [rows, setRows] = useState(null);
//   const [editing, setEditing] = useState(null); // { task, staffId, dates: [] }
//   const [deleting, setDeleting] = useState(null); // { task, stopFuture }
//   const [busy, setBusy] = useState(false);
//   const [reloadKey, setReloadKey] = useState(0);
//   const [rowsToday, setRowsToday] = useState("");
//   const [costings, setCostings] = useState([]); // Tour Costing la irukra ellaa trip (cancel aanadhu um)
//   useEffect(() => {
//     api.get("/costings").then((r) => r.success && setCostings(r.data));
//   }, [api, reloadKey, visit]);
//   const today = todayIST();

//   useEffect(() => {
//     let live = true;
//     // setRows(null) illa — edit / delete / tab maaralum list apdiye irukkum, data mattum amaidhiyaa maarum
//     api.get("/all-tasks", {}).then((r) => {
//       if (!live) return;
//       setRows(r.success ? r.data : []);
//       if (r.today) setRowsToday(r.today);
//       if (!r.success) toast.error(r.message);
//     });
//     return () => {
//       live = false;
//     };
//   }, [api, reloadKey, visit]);

//   const saveEdit = async () => {
//     if (editing.range && editing.range.to && editing.range.to < editing.range.from) return toast.error("To date must be on or after the from date.");
//     const dates = editing.range ? rangeDays(editing.range.from, editing.range.to) : editing.dates.filter(Boolean);
//     if (!dates.length) return toast.error("Please select the remind date.");
//     if (!editing.staffId) return toast.error("Please select the employee.");
//     setBusy(true);
//     const r = await api.patch(`/tasks/${editing.task._id}`, { remindDates: dates, assignedTo: editing.staffId });
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setEditing(null);
//     setReloadKey((k) => k + 1);
//   };
//   const confirmDelete = async () => {
//     setBusy(true);
//     const r = await api.del(`/tasks/${deleting.task._id}`);
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setDeleting(null);
//     setReloadKey((k) => k + 1);
//   };

//   // ════ Filter ════
//   // Type: "One time & Repeat" → Year + Trip (trip wise) · "Manual" → Year + Month (month wise)
//   // Employee select pannaa → andha employee oda ELLAA tasks (type / trip / month paakkaadhu)
//   // Status: Pending (Overdue / Reopened) · Uncompleted · Completed
//   const day = rowsToday || today;
//   const all = rows || [];
//   const isLate = (t) => t.status !== "completed" && t.dueDate && t.dueDate < day && !(t.remindDates || []).includes(day);
//   // Trip cancel aana tasks um indha 3 status kulla dhaan (Pending / Uncompleted / Completed)
//   const stateOf = (t) => (t.status === "completed" ? "completed" : isLate(t) || t.reopenedAt ? "pending" : "uncompleted");
//   const latestOf = (list) => list.reduce((a, t) => (!a || String(t.createdAt) > String(a.createdAt) ? t : a), null);
//   const autoRows = all.filter((t) => t.kind !== "manual" && t.trip);
//   const manRows = all.filter((t) => t.kind === "manual");
//   const latestAll = latestOf(all);
//   const type = v.type ?? (latestAll?.kind === "manual" ? "manual" : "auto");

//   const latestAuto = latestOf(autoRows);
//   const defAutoY = latestAuto ? String(latestAuto.tripStartDate).slice(0, 4) : day.slice(0, 4);
//   // Default: ELLAA year um (From / To set pannala na limit illa)
//   const autoFrom = v.autoFrom || "0000";
//   const autoTo = v.autoTo || "9999";
//   const inYears = (d, a, b) => { const y = String(d || "").slice(0, 4); return y >= a && y <= b; };

//   const latestMan = latestOf(manRows);
//   const manYm = latestMan ? firstDate(latestMan).slice(0, 7) : day.slice(0, 7);
//   // Default: ELLAA month um
//   const manStart = v.mFrom || "0000-00"; // "YYYY-MM"
//   const manEnd = v.mTo || "9999-99";
//   const ymText = (ym) => `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
//   const manRangeText = !v.mFrom && !v.mTo ? "All months" : v.mFrom && v.mTo ? (v.mFrom === v.mTo ? ymText(v.mFrom) : `${ymText(v.mFrom)} – ${ymText(v.mTo)}`) : v.mFrom ? `From ${ymText(v.mFrom)}` : `Up to ${ymText(v.mTo)}`;
//   const yearRangeText = !v.autoFrom && !v.autoTo ? "" : v.autoFrom && v.autoTo ? (v.autoFrom === v.autoTo ? ` in ${v.autoFrom}` : ` in ${v.autoFrom} – ${v.autoTo}`) : v.autoFrom ? ` from ${v.autoFrom}` : ` up to ${v.autoTo}`;
//   const [manFrom, fromM] = manStart.split("-");
//   const [manTo, toM] = manEnd.split("-");
//   const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

//   // Trips — Tour Costing la irundhu, ovvoru costing um thani (NEP01, NEP03 thani thani). Cancel aana trip um varum.
//   const tourKey = (t) => (t.trip ? String(t.trip) : "none");
//   const costOpt = (c) => ({
//     value: String(c._id),
//     text: `${c.tripCode} · ${tripName(c.variantName, c.tripStartDate)}`,
//     sub: `Trip starts ${fmtDay(c.tripStartDate)}${c.vendorStartDate ? ` · Vendor starts ${fmtDay(c.vendorStartDate)}` : ""}${c.status === "Cancelled" ? " · Cancelled" : ""}`,
//   });
//   const byStart = (a, b) => String(a.tripStartDate).localeCompare(String(b.tripStartDate)) || String(a.tripCode).localeCompare(String(b.tripCode));
//   const autoCostings = costings.filter((c) => inYears(c.tripStartDate, autoFrom, autoTo)).sort(byStart);
//   const manTripIds = new Set(manRows.filter((t) => t.trip && firstDate(t).slice(0, 7) >= manStart && firstDate(t).slice(0, 7) <= manEnd).map((t) => String(t.trip)));
//   const manCostings = costings.filter((c) => (String(c.tripStartDate).slice(0, 7) >= manStart && String(c.tripStartDate).slice(0, 7) <= manEnd) || manTripIds.has(String(c._id))).sort(byStart);
//   const tourOptions = type === "manual" ? [...manCostings.map(costOpt), { value: "none", text: "No trip (manual only)", sub: "" }] : autoCostings.map(costOpt);
//   const autoTours = v.autoTours ?? []; // default: ellaa trip
//   const manTours = v.manTours ?? [];
//   const tours = type === "manual" ? manTours : autoTours;
//   const tourOk = (t) => !tours.length || tours.includes(tourKey(t));

//   const status = v.status ?? "";
//   const staffId = v.staffId || "";
//   const q = ""; // tour search ippo dropdown la select (sales dashboard maadhiri)
//   const byEmp = !!staffId;
//   const filtered = Object.keys(v).some((k) => v[k] !== undefined && v[k] !== "" && !(Array.isArray(v[k]) && !v[k].length));

//   const shownRows = all.filter((t) => {
//     if (status && stateOf(t) !== status) return false;
//     if (byEmp) return String(t.assignedTo?._id || "") === staffId;
//     if (type === "manual") {
//       if (t.kind !== "manual") return false;
//       const d = firstDate(t);
//       return d.slice(0, 7) >= manStart && d.slice(0, 7) <= manEnd && tourOk(t);
//     }
//     if (t.kind === "manual" || !t.trip) return false;
//     return inYears(t.tripStartDate, autoFrom, autoTo) && tourOk(t);
//   });

//   // Sections: trip wise (auto) / ore section (manual / employee)
//   // Section ulla employee wise (ore employee ku rowSpan), appuram date wise
//   const empKey = (t) => String(t.assignedTo?._id || "none");
//   const sortTask = (a, b) => String(a.assignedTo?.fullName || "").localeCompare(String(b.assignedTo?.fullName || "")) || empKey(a).localeCompare(empKey(b)) || firstDate(a).localeCompare(firstDate(b)) || String(a.title).localeCompare(String(b.title));
//   let sections = [];
//   if (byEmp) {
//     // Employee select pannaalum trip wise — ovvoru trip ku thani heading, trip illaadha manual tasks kadaisila
//     const m = new Map();
//     shownRows.forEach((t) => {
//       const k = t.trip ? String(t.trip) : "none";
//       if (!m.has(k)) m.set(k, k === "none" ? { key: "none", kind: "man", noTrip: true, rows: [] } : { key: k, kind: "trip", trip: costings.find((x) => String(x._id) === k) || t, rows: [] });
//       m.get(k).rows.push(t);
//     });
//     sections = [...m.values()].sort((a, b) => (a.noTrip ? 1 : b.noTrip ? -1 : String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate))));
//     sections.forEach((x) => x.rows.sort(sortTask));
//   } else if (type === "manual") {
//     sections = shownRows.length ? [{ key: "man", kind: "man", rows: [...shownRows].sort(sortTask) }] : [];
//   } else {
//     const m = new Map();
//     shownRows.forEach((t) => {
//       const k = String(t.trip);
//       if (!m.has(k)) m.set(k, { key: k, kind: "trip", trip: t, rows: [] });
//       m.get(k).rows.push(t);
//     });
//     // Select panna trip ku task illanaalum heading kaattu ("No tasks")
//     if (!q && !status) autoTours.forEach((id) => {
//       const c = costings.find((x) => String(x._id) === id);
//       if (c && !m.has(id)) m.set(id, { key: id, kind: "trip", trip: c, rows: [] });
//     });
//     // Heading ku costing details (vendor date / cancel status) — task la irukradhu pazhasaa irukkalaam
//     m.forEach((sec) => {
//       const c = costings.find((x) => String(x._id) === sec.key);
//       if (c) sec.trip = c;
//     });
//     sections = [...m.values()].sort((a, b) => String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate)));
//     sections.forEach((s) => s.rows.sort(sortTask));
//   }

//   const KIND_LABEL = { once: "One time", repeat: "Repeat", manual: "Manual" };
//   const fCls = "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-[14px] text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50 disabled:text-gray-400";
//   const seg = (on) => `flex-1 whitespace-nowrap rounded-lg px-2 text-[12.5px] font-semibold ${on ? "bg-white text-indigo-700 shadow-sm ring-1 ring-indigo-200" : "text-gray-600 hover:text-gray-900"}`;

//   const StatusCell = ({ t }) => {
//     const st = stateOf(t);
//     if (st === "completed") return <Badge color="green" dot>Completed</Badge>;
//     if (st === "pending")
//       return (
//         <span className="flex flex-col items-start gap-1">
//           {isLate(t) && <Badge color="red" dot>Overdue</Badge>}
//           {t.reopenedAt && <Badge color="amber" dot>Reopened</Badge>}
//         </span>
//       );
//     return <Badge color="blue" dot>Uncompleted</Badge>;
//   };
//   const RemindCell = ({ t }) => (
//     <>
//       {(t.remindDates || []).length > 2 ? (
//         <span className="block font-semibold text-gray-900">{remindText(t.remindDates)}</span>
//       ) : (
//         [...(t.remindDates || [])].sort().map((d) => <span key={d} className="block font-semibold text-gray-900">{fmtDayW(d)}</span>)
//       )}
//       {t.etaChanged && <span className="mt-0.5 block"><Badge color="amber">ETA changed</Badge></span>}
//     </>
//   );
//   const Actions = ({ t }) => t.status === "cancelled" ? null : (
//     <span className="inline-flex gap-2">
//       <Btn
//         kind="light"
//         className="px-3 py-1.5 text-[13px]"
//         onClick={() => {
//           const ds = [...(t.remindDates || [])].sort();
//           setEditing({ task: t, staffId: String(t.assignedTo?._id || ""), dates: ds, range: t.kind === "manual" ? { from: ds[0] || "", to: ds.length > 1 ? ds[ds.length - 1] : "" } : null });
//         }}
//       >
//         <Pencil size={14} /> Edit
//       </Btn>
//       <Btn kind="ghostDanger" className="px-3 py-1.5 text-[13px]" onClick={() => setDeleting({ task: t, stopFuture: false })}>
//         <Trash2 size={14} /> Delete
//       </Btn>
//     </span>
//   );
//   const EmpCell = ({ t }) => (
//     <span className="flex items-center gap-2">
//       <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${colorOf(t.assignedTo?._id || t.assignedTo?.fullName).chip}`}>{initials(t.assignedTo?.fullName)}</span>
//       <span>
//         <span className="block font-semibold text-gray-900">{t.assignedTo?.fullName || "Unknown"}</span>
//         <span className="block font-mono text-[11.5px] text-gray-500">{t.assignedTo?.employeeId || ""}</span>
//       </span>
//     </span>
//   );
//   const TaskCell = ({ t }) => (
//     <>
//       <span className="block font-semibold text-gray-900">{t.title}</span>
//       <span className="text-[12px] text-gray-500">
//         {KIND_LABEL[t.kind] || ""}
//         {t.kind !== "manual" && t.daysBefore != null && ` · ${t.daysBefore} day${t.daysBefore === 1 ? "" : "s"} before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}`}
//       </span>
//       {t.kind !== "manual" && <span className="ml-1.5"><BaseBadge t={t} /></span>}
//     </>
//   );

//   return (
//     <Card>
//       <div className="mb-5 grid gap-2.5 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200 sm:grid-cols-2 lg:grid-cols-4">
//         <div className={`flex h-11 gap-1 rounded-xl bg-gray-100 p-1 ${byEmp ? "opacity-40" : ""}`} role="radiogroup" aria-label="Task type">
//           <button type="button" role="radio" aria-checked={type === "auto"} disabled={byEmp} className={seg(type === "auto")} onClick={() => setV({ ...v, type: "auto" })}>
//             One time &amp; Repeat
//           </button>
//           <button type="button" role="radio" aria-checked={type === "manual"} disabled={byEmp} className={seg(type === "manual")} onClick={() => setV({ ...v, type: "manual" })}>
//             Manual
//           </button>
//         </div>
//         {type === "auto" ? (
//           <>
//             <PickOne mode="year" prefix="From" anyText="All years" value={v.autoFrom || ""} disabled={byEmp} onChange={(y) => setV({ ...v, autoFrom: y, autoTo: y && v.autoTo && v.autoTo < y ? y : v.autoTo, autoTours: [] })} />
//             <PickOne mode="year" prefix="To" anyText="All years" value={v.autoTo || ""} min={v.autoFrom || ""} disabled={byEmp} onChange={(y) => setV({ ...v, autoTo: y, autoTours: [] })} />
//           </>
//         ) : (
//           <>
//             <PickOne mode="month" prefix="From" anyText="All months" value={v.mFrom || ""} disabled={byEmp} onChange={(x) => setV({ ...v, mFrom: x, mTo: x && v.mTo && v.mTo < x ? x : v.mTo, manTours: [] })} />
//             <PickOne mode="month" prefix="To" anyText="All months" value={v.mTo || ""} min={v.mFrom || ""} disabled={byEmp} onChange={(x) => setV({ ...v, mTo: x, manTours: [] })} />
//           </>
//         )}
//         <select className={fCls} value={status} aria-label="Status" onChange={(e) => setV({ ...v, status: e.target.value })}>
//           <option value="">All status</option>
//           <option value="pending">Pending (overdue / reopened)</option>
//           <option value="uncompleted">Uncompleted</option>
//           <option value="completed">Completed</option>
//         </select>
//         {/* Line 2 — Employee · Search tour (sales dashboard maadhiri: type → list → click → chip) · Clear */}
//         <div className="flex flex-wrap gap-2.5 sm:col-span-2 lg:col-span-4">
//           <select className={`${fCls} sm:!w-60`} value={staffId} aria-label="Employee" onChange={(e) => setV({ ...v, staffId: e.target.value })}>
//             <option value="">All employees</option>
//             {staff.map((x) => <option key={x._id} value={x._id}>{staffName(x)}</option>)}
//           </select>
//           <SearchPick
//             disabled={byEmp}
//             options={tourOptions}
//             value={tours}
//             onChange={(list) => setV({ ...v, [type === "manual" ? "manTours" : "autoTours"]: list })}
//           />
//           <button
//             type="button"
//             disabled={!filtered}
//             onClick={() => setV({})}
//             className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
//           >
//             <X size={15} /> Clear
//           </button>
//         </div>
//         {/* Select panna tours — chips (× vechu edukkalaam) */}
//         <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2 lg:col-span-4">
//           {!tours.length ? (
//             <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
//               <ChevronDown size={13} /> {type === "manual" ? "All tours" : `All trips${yearRangeText}`}
//             </span>
//           ) : (
//             tours.map((id) => {
//               const o = tourOptions.find((x) => x.value === id);
//               return (
//                 <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
//                   {o ? o.text : id === "none" ? "No trip" : "Trip"}
//                   <button type="button" aria-label="Remove" disabled={byEmp} className="grid h-5 w-5 place-items-center rounded-full hover:bg-indigo-100" onClick={() => setV({ ...v, [type === "manual" ? "manTours" : "autoTours"]: tours.filter((x) => x !== id) })}>
//                     <X size={12} />
//                   </button>
//                 </span>
//               );
//             })
//           )}
//         </div>
//       </div>
//       {byEmp && <p className="-mt-2 mb-4 text-[13px] text-gray-500">Showing every task of this employee, trip wise. Clear the employee to filter by year, month or trip.</p>}

//       {!rows ? (
//         <Loading />
//       ) : !sections.length ? (
//         <Empty>{all.length ? "No tasks for these filters." : "No tasks assigned yet."}</Empty>
//       ) : (
//         <div className="space-y-8">
//           {sections.map((sec) => {
//             const lateN = sec.rows.filter(isLate).length;
//             const c = colorOf(sec.kind === "trip" ? sec.key : "manual");
//             const emps = groupByStaff(sec.rows); // employee wise, ulla date wise
//             return (
//               <section key={sec.key} className="space-y-3">
//                 {/* Trip / Manual heading (employee mode la illa) */}
//                 {sec.kind !== "emp" && (
//                   <h3 className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
//                     {sec.kind === "trip" ? (
//                       <span className="flex items-center gap-3">
//                         <span className={`rounded-lg px-2.5 py-1 font-mono text-[13px] font-bold ${c.chip}`}>{sec.trip.tripCode}</span>
//                         <span className="text-[16px] font-bold text-gray-900">{tripName(sec.trip.variantName, sec.trip.tripStartDate)}</span>
//                         <span className="text-[13px] text-gray-500">
//                           Trip starts {fmtDayW(sec.trip.tripStartDate)}
//                           {sec.trip.vendorStartDate ? ` · Vendor starts ${fmtDayW(sec.trip.vendorStartDate)}` : ""}
//                         </span>
//                         {sec.trip.status === "Cancelled" && <Badge color="red" dot>Trip cancelled</Badge>}
//                       </span>
//                     ) : (
//                       <span className="flex items-center gap-3">
//                         <span className="text-[16px] font-bold text-gray-900">{sec.noTrip ? "No trip · manual tasks" : "Manual tasks"}</span>
//                         {!sec.noTrip && <span className="text-[13px] text-gray-500">{manRangeText}</span>}
//                       </span>
//                     )}
//                     <span className="flex gap-2 text-[12.5px] font-bold">
//                       <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-700">{emps.length} employee{emps.length === 1 ? "" : "s"} · {sec.rows.length} task{sec.rows.length === 1 ? "" : "s"}</span>
//                       {lateN > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{lateN} overdue</span>}
//                     </span>
//                   </h3>
//                 )}
//                 {!sec.rows.length && <p className="rounded-xl border border-dashed border-gray-300 px-4 py-4 text-[13.5px] text-gray-500">No tasks assigned for this trip yet. Use the Assign tab to give tasks.</p>}
//                 {/* Employee card — mela peyar, keela avanga tasks */}
//                 {emps.map((g) => {
//                   const ec = colorOf(g.staff?._id || g.staff?.fullName);
//                   const eLate = g.rows.filter(isLate).length;
//                   const showTrip = sec.kind !== "trip" && !sec.noTrip;
//                   return (
//                     <div key={g.key} className={`overflow-hidden rounded-2xl ring-1 ${ec.ring}`}>
//                       <div className={`flex flex-wrap items-center justify-between gap-2 px-5 py-3 ${ec.head}`}>
//                         <span className="flex items-center gap-3">
//                           <span className={`grid h-9 w-9 place-items-center rounded-xl text-[13px] font-bold ${ec.chip}`}>{initials(g.staff?.fullName)}</span>
//                           <span>
//                             <span className="block text-[15px] font-bold">{g.staff?.fullName || "Unknown"}</span>
//                             <span className="block font-mono text-[12px] opacity-80">{g.staff?.employeeId || ""}</span>
//                           </span>
//                         </span>
//                         <span className="flex gap-2 text-[12.5px] font-bold">
//                           <span className="rounded-full bg-white/80 px-2.5 py-0.5">{g.rows.length} task{g.rows.length === 1 ? "" : "s"}</span>
//                           {eLate > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{eLate} overdue</span>}
//                         </span>
//                       </div>
//                       <div className="overflow-x-auto bg-white">
//                         <table className="w-full min-w-[680px] text-left text-[14px]">
//                           <thead className="border-b border-gray-100 text-[12.5px] text-gray-500">
//                             <tr>
//                               <th className="w-[200px] py-2 pl-5 pr-3 font-semibold">Remind on</th>
//                               <th className="py-2 pr-3 font-semibold">Task</th>
//                               {showTrip && <th className="py-2 pr-3 font-semibold">Trip</th>}
//                               <th className="w-[130px] py-2 pr-3 font-semibold">Status</th>
//                               <th className="w-[190px] py-2 pr-5 font-semibold"><span className="sr-only">Actions</span></th>
//                             </tr>
//                           </thead>
//                           <tbody className="divide-y divide-gray-100">
//                             {g.rows.map((t) => (
//                               <tr key={t._id}>
//                                 <td className="py-3 pl-5 pr-3 align-top"><RemindCell t={t} /></td>
//                                 <td className="py-3 pr-3 align-top"><TaskCell t={t} /></td>
//                                 {showTrip && (
//                                   <td className="py-3 pr-3 align-top">
//                                     {t.tripCode ? (
//                                       <>
//                                         <span className="font-mono font-semibold">{t.tripCode}</span>
//                                         <span className="block text-[12.5px] text-gray-500">{tripName(t.variantName, t.tripStartDate)}</span>
//                                       </>
//                                     ) : (
//                                       <span className="text-gray-500">No trip</span>
//                                     )}
//                                   </td>
//                                 )}
//                                 <td className="py-3 pr-3 align-top"><StatusCell t={t} /></td>
//                                 <td className="py-3 pr-5 text-right align-top"><Actions t={t} /></td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </section>
//             );
//           })}
//         </div>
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
//           <Field label="Employee">
//             <select className={inputCls} value={editing.staffId} onChange={(e) => setEditing({ ...editing, staffId: e.target.value })}>
//               {staff.map((s) => (
//                 <option key={s._id} value={s._id}>{staffName(s)}</option>
//               ))}
//             </select>
//           </Field>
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
//           <div className={`grid gap-4 ${editing.dates.length > 1 ? "sm:grid-cols-2" : ""}`}>
//             {editing.dates.map((d, i) => (
//               <Field key={i} label={editing.dates.length > 1 ? (i === 0 ? "First remind date" : "Second remind date") : "Remind date"}>
//                 <input
//                   type="date"
//                   className={inputCls}
//                   value={d}
//                   onChange={(e) => setEditing({ ...editing, dates: editing.dates.map((x, k) => (k === i ? e.target.value : x)) })}
//                 />
//               </Field>
//             ))}
//           </div>
//           )}
//           <p className="text-[12.5px] text-gray-500">If you change the date, it stays fixed even if the trip date changes later.</p>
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
//             {deleting.task.tripCode ? ` (${deleting.task.tripCode})` : ""} will be removed from <b>{deleting.task.assignedTo?.fullName}</b>&apos;s My Tasks. Their alarm for it stops.
//           </p>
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
//         onChange={setTab}
//         tabs={[
//           { key: "new", label: editing ? "Edit task" : "New task", icon: editing ? Pencil : Plus },
//           { key: "created", label: "All created tasks", icon: ListChecks, count: templates ? templates.length : undefined },
//           { key: "assign", label: "Assign", icon: UserPlus },
//           { key: "all", label: "All staff tasks", icon: Users },
//         ]}
//       />
//       {tab === "new" && (
//         <NewTaskTab
//           api={api}
//           editing={editing}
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
//           <AssignTab api={api} templates={templates} staff={staff} visit={visit.assign || 0} />
//         </div>
//       )}
//       {mounted.all && (
//         <div hidden={tab !== "all"}>
//           <AllTasksTab api={api} variants={variants} staff={staff} visit={visit.all || 0} />
//         </div>
//       )}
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
import { Pencil, Check, X, CalendarClock, Plus, ListChecks, UserPlus, Users, Repeat, CalendarDays, Clock, Trash2, Search, ChevronLeft, ChevronRight, ChevronDown, RotateCcw } from "lucide-react";
import { colorOf, initials, useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, StaffMultiSelect, fmtDay, fmtDayW, staffName, todayIST, tripName, SearchPick } from "./tpShared";

const blankTask = { title: "", description: "", type: "auto", mode: "once", baseOn: "trip", daysBefore: "", manualDate: "", manualEndDate: "", manualWeekdays: [] };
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

// Manual range: "From 10 Dec to 15 Dec" / "On 10 Dec" / "Every Friday, 4 Dec to 25 Dec"
const rangeText = (from, to, wd = []) =>
  to && to > from ? (wd.length ? `Every ${wdText(wd)}, ${fmtDayW(from)} to ${fmtDayW(to)}` : `From ${fmtDayW(from)} to ${fmtDayW(to)}`) : `On ${fmtDayW(from)}`;
// Remind dates list → 3+ naal na range aa kaattu
const remindText = (dates) => {
  const d = [...(dates || [])].sort();
  const daily = d.every((x, i) => i === 0 || addDaysStr(d[i - 1], 1) === x);
  if (d.length > 2 && daily) return `${fmtDayW(d[0])} to ${fmtDayW(d[d.length - 1])} (daily)`;
  if (d.length > 2) return `${fmtDayW(d[0])} to ${fmtDayW(d[d.length - 1])} (${d.length} days)`;
  return d.map((x) => fmtDayW(x)).join(" and ");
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
  { key: "manual", label: "Manual", hint: "Reminds on fixed dates (one day, every day, or picked weekdays)", icon: CalendarDays, bar: "bg-violet-500", soft: "bg-violet-50 text-violet-800", ring: "ring-violet-200", badge: "violet" },
];
const addDaysStr = (day, n) => {
  const [y, m, d] = String(day).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
};
// Endha date vechu count — "Trip start" / "Vendor start"
const baseLabel = (t) => (t.baseOn === "vendor" ? "Vendor start" : "Trip start");
const BaseBadge = ({ t }) => (t.type === "manual" || t.kind === "manual" ? null : <Badge color={t.baseOn === "vendor" ? "violet" : "blue"}>{baseLabel(t)}</Badge>);
const kindOf = (t) => (t.type === "manual" ? "manual" : t.mode === "repeat" ? "repeat" : "once");
const KIND = Object.fromEntries(KINDS.map((k) => [k.key, k]));

const rulePreview = (f) => {
  if (f.type === "manual") {
    if (!f.manualDate) return "Pick the from date. The to date is optional.";
    if (f.manualEndDate && f.manualEndDate < f.manualDate) return "To date must be on or after the from date.";
    if (f.manualEndDate && f.manualEndDate > f.manualDate && f.manualWeekdays?.length) {
      const ds = manualDates(f.manualDate, f.manualEndDate, f.manualWeekdays);
      if (!ds.length) return `No ${wdText(f.manualWeekdays)} between these dates. Pick other days or dates.`;
      return `Reminds every ${wdText(f.manualWeekdays)} from ${fmtDay(f.manualDate)} to ${fmtDay(f.manualEndDate)}: ${ds.length} day${ds.length === 1 ? "" : "s"}, first on ${fmtDayW(ds[0])}.`;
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
  <div className="inline-flex rounded-xl border border-gray-300 bg-white p-1" role="radiogroup" aria-label={label}>
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="radio"
        aria-checked={value === o.value}
        onClick={() => onChange(o.value)}
        className={`rounded-lg px-4 py-1.5 text-[13.5px] font-semibold ${value === o.value ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const typeBadge = (t) => {
  const k = KIND[kindOf(t)];
  return <Badge color={k.badge}>{t.type === "manual" ? "Manual" : `Automatic · ${k.label.toLowerCase()}`}</Badge>;
};
// "20 days before trip · next 18 Dec 2026 (NEP03)"
const whenText = (t) => (t.type === "manual" ? rangeText(t.manualDate, t.manualEndDate, t.manualWeekdays || []) : t.rule);

// ════════════════════════ New task (create / edit) ════════════════════════
function NewTaskTab({ api, editing, onDone }) {
  const [f, setF] = useState(blankTask);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setF(
      editing
        ? { title: editing.title, description: editing.description || "", type: editing.type, mode: editing.mode || "once", baseOn: editing.baseOn || "trip", daysBefore: editing.daysBefore ?? "", manualDate: editing.manualDate || "", manualEndDate: editing.manualEndDate || "", manualWeekdays: editing.manualWeekdays || [] }
        : blankTask,
    );
  }, [editing]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));

  const save = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return toast.error("Please enter the task title.");
    setSaving(true);
    const body = { ...f, daysBefore: f.type === "auto" ? Number(f.daysBefore) : undefined, manualWeekdays: f.manualEndDate && f.manualEndDate > f.manualDate ? f.manualWeekdays || [] : [] };
    const r = editing ? await api.put(`/templates/${editing._id}`, body) : await api.post("/templates", body);
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    toast.success(editing ? "Task updated." : "Task created.");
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
          <div>
            <span className="mb-1.5 block text-[13px] font-semibold text-gray-700">Type</span>
            <Segmented
              label="Task type"
              value={f.type}
              onChange={set("type")}
              options={[
                { value: "auto", label: "Automatic" },
                { value: "manual", label: "Manual" },
              ]}
            />
            <p className="mt-1 text-[12.5px] text-gray-500">{f.type === "auto" ? "Counts back from the trip start date or the vendor start date." : "Fixed date or date range, not counted from the trip date."}</p>
          </div>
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
        {f.type === "auto" ? (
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
              <input type="number" min="0" max="365" className={`${inputCls} !w-40`} value={f.daysBefore} onChange={set("daysBefore")} placeholder="30" />
            </Field>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="From date">
              <input type="date" min={todayIST()} className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
            </Field>
            <Field label="To date (optional)" hint="Leave empty for one day only.">
              <input type="date" min={f.manualDate || todayIST()} className={inputCls} value={f.manualEndDate} onChange={set("manualEndDate")} />
            </Field>
            {f.manualDate && f.manualEndDate > f.manualDate && (
              <div className="sm:col-span-2">
                <p className="mb-1.5 text-[13px] font-semibold text-gray-700">Remind on</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => setF({ ...f, manualWeekdays: [] })}
                    className={`rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition ${!f.manualWeekdays?.length ? "border-violet-600 bg-violet-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:border-violet-400"}`}>
                    Every day
                  </button>
                  <span className="mx-1 text-[12px] text-gray-400">or only on</span>
                  {WEEK.map(([n, l]) => {
                    const on = (f.manualWeekdays || []).includes(n);
                    return (
                      <button key={n} type="button" aria-pressed={on}
                        onClick={() => setF({ ...f, manualWeekdays: on ? f.manualWeekdays.filter((x) => x !== n) : [...(f.manualWeekdays || []), n] })}
                        className={`w-12 rounded-lg border py-1.5 text-[13px] font-semibold transition ${on ? "border-violet-600 bg-violet-50 text-violet-800" : "border-gray-300 bg-white text-gray-700 hover:border-violet-400"}`}>
                        {l}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-[12.5px] text-gray-500">Example: pick Fri to remind every Friday between the two dates. Every day allows up to 62 days; picked days allow up to 1 year.</p>
              </div>
            )}
          </div>
        )}
        <p className="rounded-xl bg-blue-50 px-3 py-2 text-[13.5px] font-medium text-blue-800">{rulePreview(f)}</p>
        {editing && <p className="text-[12.5px] text-gray-500">Date changes apply to new trips. Tasks already given to staff keep their dates.</p>}
        <div className="flex gap-2">
          <Btn type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save task" : "Create task"}</Btn>
          {editing && (
            <Btn kind="light" onClick={() => onDone()}>Cancel</Btn>
          )}
        </div>
      </form>
    </Card>
  );
}

// ════════════════════════ All created tasks ════════════════════════
function CreatedTasksTab({ api, templates, reload, onEdit }) {
  const toggle = async (t) => {
    const r = await api.put(`/templates/${t._id}`, { active: !t.active });
    if (!r.success) return toast.error(r.message);
    toast.success(t.active ? "Task turned off. It won't be added to new trips." : "Task turned on.");
    reload();
  };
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
            <h3 className={`flex items-center justify-between gap-3 px-6 py-3 ${k.soft}`}>
              <span className="flex items-center gap-2 text-[16px] font-bold">
                <Icon size={18} /> {k.label}
                <span className="text-[13px] font-medium opacity-80">· {k.hint}</span>
              </span>
              <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[12.5px] font-bold">{rows.length}</span>
            </h3>
            {!rows.length ? (
              <p className="px-6 py-5 text-[13.5px] text-gray-500">No {k.label.toLowerCase()} tasks.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {rows.map((t) => (
                  <li key={t._id} className={`flex flex-wrap items-center gap-3 py-4 pl-6 pr-5 ${t.active ? "" : "opacity-60"}`}>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold text-gray-900">{t.title}</span>
                        {typeBadge(t)}
                        <BaseBadge t={t} />
                        {!t.active && <Badge>Off</Badge>}
                      </div>
                      <p className="text-[13.5px] text-gray-600">{whenText(t)}</p>
                      {t.description && <p className="mt-0.5 text-[13px] text-gray-500">{t.description}</p>}
                    </div>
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

function AssignTab({ api, templates, staff, visit = 0 }) {
  const [tripId, setTripId] = useState("");
  const [allTrips, setAllTrips] = useState([]);
  useEffect(() => {
    api.get("/costings").then((r) => r.success && setAllTrips(r.data));
  }, [api]);
  // Dropdown: cancel aagaadha, inniku / apram start aagura trips (date order)
  const tripOptions = useMemo(() => {
    const from = addDaysStr(todayIST(), -1);
    return allTrips.filter((t) => t.status !== "Cancelled" && t.tripStartDate >= from).sort((a, b) => a.tripStartDate.localeCompare(b.tripStartDate));
  }, [allTrips]);
  const trip = allTrips.find((t) => t._id === tripId) || null;
  const [picked, setPicked] = useState([]);
  const [people, setPeople] = useState([]);
  const [saving, setSaving] = useState(false);
  const active = useMemo(() => (templates || []).filter((t) => t.active), [templates]);
  // Default — ellaa task um tick. Venaam-na untick pannikalaam.
  const allIds = active.map((t) => t._id).join(",");
  useEffect(() => {
    setPicked(allIds ? allIds.split(",") : []);
  }, [allIds]);
  const togglePick = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  // Trip illana — manual tasks mattum assign aagum (automatic ku trip date venum)
  const usable = (t) => !!tripId || t.type === "manual";
  const effPicked = active.filter((t) => usable(t) && picked.includes(t._id)).map((t) => t._id);

  // ── Preview: indha variant oda trips + already assigned ──
  const [existing, setExisting] = useState(null);
  const lastTripRef = useRef(undefined);
  const [previewKey, setPreviewKey] = useState(0);
  useEffect(() => {
    let live = true;
    // Trip maarinaa mattum loading; assign / tab thirumba vandhaa — pazhaya list kaatti amaidhiyaa update
    if (lastTripRef.current !== tripId) setExisting(null);
    lastTripRef.current = tripId;
    api.get("/assignments", { tripId: tripId || "none" }).then((a) => live && setExisting(a.success ? a.data : []));
    return () => {
      live = false;
    };
  }, [api, tripId, previewKey, visit]);

  const preview = useMemo(() => {
    if (!existing) return [];
    const today = todayIST();
    const liveTrips = trip ? [trip] : [];
    const has = new Set(existing.map((a) => `${a.template?._id}:${a.staff?._id}`));
    const pickedT = active.filter((t) => effPicked.includes(t._id));
    const rows = [];
    pickedT.forEach((tp) => {
      const dates =
        tp.type === "manual"
          ? tp.manualWeekdays?.length
            ? manualDates(tp.manualDate, tp.manualEndDate, tp.manualWeekdays).map((d) => ({ date: d, trip: null, end: "" }))
            : [{ date: tp.manualDate, trip: null, end: tp.manualEndDate }]
          : liveTrips.flatMap((tr) => {
              const n = Number(tp.daysBefore) || 0;
              const start = tp.baseOn === "vendor" ? tr.vendorStartDate : tr.tripStartDate;
              if (!start) return [{ date: "", trip: tr, noVendor: true }]; // vendor date illa
              const ds = tp.mode === "repeat" && n > 0 ? [addDaysStr(start, -n), addDaysStr(start, -(n - 1))] : [addDaysStr(start, -n)];
              return ds.map((d) => ({ date: d, trip: tr }));
            });
      dates.forEach(({ date, trip, end, noVendor }) => {
        if (noVendor) {
          rows.push({ key: `${tp._id}:${trip._id}:nv`, date: "9999", end: "", task: tp, trip, already: [], past: false, noVendor: true });
          return;
        }
        if (!date) return;
        const already = people.filter((sid) => has.has(`${tp._id}:${sid}`));
        rows.push({ key: `${tp._id}:${trip?._id || "m"}:${date}`, date, end, task: tp, trip, already, past: (end || date) < today });
      });
    });
    return rows.sort((a, b) => a.date.localeCompare(b.date) || a.task.title.localeCompare(b.task.title));
  }, [trip, existing, active, picked, people, tripId]);
  const peopleNames = staff.filter((s) => people.includes(s._id));

  // Assign — mudhalla preview summary kaatti confirm vaangitu dhaan save
  const [askAssign, setAskAssign] = useState(false);
  const assign = () => {
    if (!effPicked.length) return toast.error(tripId ? "Please tick at least one task." : "Without a trip, only manual tasks can be given. Tick a manual task or select a trip.");
    if (!people.length) return toast.error("Please select at least one employee.");
    return setAskAssign(true);
  };
  const doAssign = async () => {
    setSaving(true);
    const r = await api.post("/assignments", { ...(tripId ? { tripId } : {}), templateIds: effPicked, staffIds: people });
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    setAskAssign(false);
    toast.success(r.message);
    setPicked(active.map((t) => t._id));
    setPeople([]);
    setPreviewKey((k) => k + 1);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Card className="self-start" title="Assign tasks" subtitle="Pick the trip. All tasks are ticked. Untick the ones you don't want, then pick employees.">
        <div className="space-y-5">
          <Field
            label="1. Trip (from Tour Costing)"
            hint={tripId ? "Tasks are given for this trip only." : "No trip selected: only manual tasks (fixed dates) can be given."}
          >
            <TripSearchSelect
              value={tripId}
              onChange={setTripId}
              emptyLabel="No trip (manual tasks only)"
              options={tripOptions.map((t) => {
                const label = `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)} · starts ${fmtDay(t.tripStartDate)}`;
                return { value: t._id, label, search: label.toLowerCase() };
              })}
            />
          </Field>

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
                  const off = k.key !== "manual" && !tripId; // trip illana automatic tasks illa
                  const allOn = rows.every((t) => picked.includes(t._id));
                  const Icon = k.icon;
                  return (
                    <div key={k.key} className={`overflow-hidden rounded-xl ring-1 ${k.ring} ${off ? "opacity-50" : ""}`}>
                      <div className={`flex items-center justify-between px-3 py-2 ${k.soft}`}>
                        <span className="flex items-center gap-2 text-[13.5px] font-bold">
                          <Icon size={15} /> {k.label}
                          {off && <span className="text-[12px] font-medium">· select a trip to give these</span>}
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
                          return (
                            <li key={t._id}>
                              <button type="button" disabled={off} onClick={() => togglePick(t._id)} aria-pressed={on} className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left disabled:cursor-not-allowed ${on ? "bg-green-50" : "hover:bg-gray-50"}`}>
                                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${on ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>{on && <Check size={14} />}</span>
                                <span className="min-w-0">
                                  <span className="block text-[14px] font-semibold text-gray-800">{t.title}</span>
                                  <span className="block text-[12.5px] text-gray-500">{whenText(t)}</span>
                                </span>
                              </button>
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

          <Field label="3. Employees">
            <StaffMultiSelect staff={staff} value={people} onChange={setPeople} />
          </Field>

          <Btn onClick={assign} disabled={saving} className="w-full">
            {saving ? "Assigning…" : `Assign${effPicked.length ? ` ${effPicked.length} task(s)` : ""}${people.length ? ` to ${people.length} employee(s)` : ""}`}
          </Btn>
        </div>
      </Card>

      {/* Date wise preview — check pannittu Assign */}
      <Card title="Preview" subtitle="Date-wise reminders these employees will get. Check, then press Assign.">
        {!existing ? (
          <Loading />
        ) : !effPicked.length ? (
          <Empty>{tripId ? "Tick at least one task." : "No trip selected. Tick a manual task, or select a trip for automatic tasks."}</Empty>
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
                        <li key={r.key} className="flex items-start gap-3 px-3 py-2 text-[13.5px]">
                          <span className={`w-36 shrink-0 font-semibold ${r.past ? "text-red-700" : r.noVendor ? "text-gray-400" : "text-gray-900"}`}>
                            {r.noVendor ? "No date yet" : fmtDayW(r.date)}
                            {r.end && r.end > r.date && <span className="block text-[12px] font-medium text-gray-500">to {fmtDayW(r.end)}</span>}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="font-semibold text-gray-800">{r.task.title}</span>
                            {r.trip && <span className="ml-2 font-mono text-[12px] text-gray-500">{r.trip.tripCode}</span>}
                            {r.task.type !== "manual" && <span className="ml-2 text-[12px] text-gray-500">· {r.task.rule}</span>}
                            {r.noVendor && <span className="block text-[12px] font-medium text-amber-700">This trip has no vendor start date. The reminder comes once you add it in Tour Costing.</span>}
                            {r.past && <span className="block text-[12px] font-medium text-red-700">Date passed · will show as overdue</span>}
                            {r.already.length > 0 && (
                              <span className="block text-[12px] font-medium text-amber-700">
                                Already with {staff.filter((x) => r.already.includes(x._id)).map((x) => x.fullName).join(", ")}
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </Card>
      {askAssign && (() => {
        const pickedT = active.filter((t) => effPicked.includes(t._id));
        const n = { once: 0, repeat: 0, manual: 0 };
        pickedT.forEach((t) => { n[kindOf(t)] += 1; });
        const real = preview.filter((r) => !r.noVendor);
        const past = real.filter((r) => r.past).length;
        const noVendor = preview.filter((r) => r.noVendor).length;
        const already = real.filter((r) => r.already.length).length;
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
                <p className="text-[12px] font-semibold text-gray-500">Trip</p>
                <p className="font-semibold text-gray-900">{trip ? `${trip.tripCode} · ${tripName(trip.variantName, trip.tripStartDate)} · starts ${fmtDay(trip.tripStartDate)}` : "No trip (manual tasks only)"}</p>
              </div>
              <div className="rounded-xl bg-gray-50 px-4 py-3">
                <p className="text-[12px] font-semibold text-gray-500">{pickedT.length} task{pickedT.length === 1 ? "" : "s"}</p>
                <p className="text-gray-800">{[n.once && `${n.once} one time`, n.repeat && `${n.repeat} repeat`, n.manual && `${n.manual} manual`].filter(Boolean).join(" · ")}</p>
                <p className="mt-1 text-[13px] text-gray-600">{real.length} reminder date{real.length === 1 ? "" : "s"} in total</p>
              </div>
              <div className="rounded-xl bg-gray-50 px-4 py-3">
                <p className="text-[12px] font-semibold text-gray-500">{peopleNames.length} employee{peopleNames.length === 1 ? "" : "s"}</p>
                <p className="text-gray-800">{peopleNames.map((x) => staffName(x)).join(", ")}</p>
              </div>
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
// Calendar maadhiri picker — "From" / "To" thani thani box. Click pannaa popup:
//   mode "month": mela ‹ 2026 ›, keela 12 month · mode "year": 12 years grid
const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ymLabel = (ym) => `${MON3[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
// value "" = ellaam (anyText kaattum)
function PickOne({ mode, prefix, value, min = "", anyText = "All", disabled, onChange }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(Number(String(value).slice(0, 4)) || new Date().getFullYear());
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
  const cells =
    mode === "month"
      ? MON3.map((n, i) => ({ key: `${page}-${String(i + 1).padStart(2, "0")}`, text: n }))
      : Array.from({ length: 12 }, (_, i) => String(page - 7 + i)).map((y) => ({ key: y, text: y }));
  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => (setOpen(!open), setPage(Number(String(value || min).slice(0, 4)) || new Date().getFullYear()))}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex h-11 w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-left text-[14px] text-gray-800 hover:border-indigo-300 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
      >
        <CalendarDays size={16} className="shrink-0 text-indigo-500" />
        <span className="text-gray-500">{prefix}</span>
        <span className={`truncate font-semibold ${value ? "" : "text-gray-500"}`}>{!value ? anyText : mode === "month" ? ymLabel(value) : value}</span>
        <ChevronDown size={16} className="ml-auto shrink-0 text-gray-500" />
      </button>
      {open && (
        <div role="dialog" aria-label={`${prefix} ${mode}`} className={`absolute z-30 mt-2 w-[280px] rounded-2xl ${prefix === "To" ? "right-0" : "left-0"} bg-white p-3 shadow-xl ring-1 ring-gray-200`}>
          <div className="mb-2 flex items-center justify-between">
            <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-gray-100" aria-label="Previous" onClick={() => setPage(page - (mode === "month" ? 1 : 12))}>
              <ChevronLeft size={16} />
            </button>
            <span className="text-[14px] font-bold text-gray-900">{mode === "month" ? page : `${cells[0].text} – ${cells[11].text}`}</span>
            <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-gray-100" aria-label="Next" onClick={() => setPage(page + (mode === "month" ? 1 : 12))}>
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {cells.map((c) => {
              const off = min && c.key < min;
              return (
                <button
                  key={c.key}
                  type="button"
                  disabled={off}
                  onClick={() => (onChange(c.key), setOpen(false))}
                  className={`h-10 rounded-lg text-[13.5px] font-semibold ${c.key === value ? "bg-indigo-600 text-white" : off ? "cursor-not-allowed text-gray-300" : "text-gray-700 hover:bg-indigo-50"}`}
                >
                  {c.text}
                </button>
              );
            })}
          </div>
          {value && (
            <button type="button" className="mt-2.5 w-full border-t border-gray-100 pt-2 text-[13px] font-semibold text-indigo-700 hover:underline" onClick={() => (onChange(""), setOpen(false))}>
              Show {anyText.toLowerCase()}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// Sales dashboard maadhiri — "Search tour..." type pannaa list, click pannaa select (chip aa varum)
function TourSearch({ options, value, disabled, onChange }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, []);
  const term = q.trim().toLowerCase();
  const res = options.filter((o) => !term || `${o.text} ${o.sub}`.toLowerCase().includes(term));
  const add = (list) => onChange([...new Set([...value, ...list])]);
  return (
    <div className="relative min-w-[220px] flex-1" ref={box}>
      <Search size={17} className="pointer-events-none absolute left-4 top-[22px] -translate-y-1/2 text-gray-400" />
      <input
        className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-[14px] text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50"
        placeholder="Search tour..."
        value={q}
        disabled={disabled}
        onChange={(e) => (setQ(e.target.value), setOpen(true))}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      />
      {open && !disabled && (
        <div role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-200">
          {!res.length ? (
            <p className="px-4 py-3 text-[13px] text-gray-500">No tours match.</p>
          ) : (
            <>
              <button type="button" className="w-full border-b border-gray-100 px-4 py-2 text-left text-[13px] font-semibold text-indigo-700 hover:bg-indigo-50" onMouseDown={(e) => (e.preventDefault(), add(res.map((o) => o.value)), setQ(""), setOpen(false))}>
                ✓ Select all ({res.length})
              </button>
              {res.map((o) => {
                const on = value.includes(o.value);
                return (
                  <button key={o.value} type="button" className={`w-full px-4 py-2 text-left hover:bg-gray-50 ${on ? "bg-indigo-50" : ""}`} onMouseDown={(e) => (e.preventDefault(), add([o.value]), setQ(""), setOpen(false))}>
                    <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
                    {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
                  </button>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Checkbox dropdown — pala option select pannalaam
function MultiPick({ label, allText, options, value, disabled, onChange }) {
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
        disabled={disabled}
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-4 text-left text-[14px] text-gray-800 hover:border-indigo-300 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
      >
        <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
        <ChevronDown size={16} className="shrink-0 text-gray-500" />
      </button>
      {open && (
        <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[340px] right-0 left-auto overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
          {options.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-indigo-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
              <span>
                {o.text}
                {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
              </span>
            </label>
          ))}
          {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">No tours in these dates.</p>}
          <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
            <button type="button" className="text-indigo-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
            <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
          </div>
        </div>
      )}
    </div>
  );
}

function AllTasksTab({ api, variants, staff, visit = 0 }) {
  const [v, setV] = useState({}); // { type, autoFrom, autoTo, trip, manFrom, manTo, fromM, toM, status, staffId, q } — illana default
  const [rows, setRows] = useState(null);
  const [editing, setEditing] = useState(null); // { task, staffId, dates: [] }
  const [deleting, setDeleting] = useState(null); // { task, stopFuture }
  const [reopening, setReopening] = useState(null); // completed task — admin reopen confirm
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [rowsToday, setRowsToday] = useState("");
  const [costings, setCostings] = useState([]); // Tour Costing la irukra ellaa trip (cancel aanadhu um)
  useEffect(() => {
    api.get("/costings").then((r) => r.success && setCostings(r.data));
  }, [api, reloadKey, visit]);
  const today = todayIST();

  useEffect(() => {
    let live = true;
    // setRows(null) illa — edit / delete / tab maaralum list apdiye irukkum, data mattum amaidhiyaa maarum
    api.get("/all-tasks", {}).then((r) => {
      if (!live) return;
      setRows(r.success ? r.data : []);
      if (r.today) setRowsToday(r.today);
      if (!r.success) toast.error(r.message);
    });
    return () => {
      live = false;
    };
  }, [api, reloadKey, visit]);

  const saveEdit = async () => {
    if (editing.range && editing.range.to && editing.range.to < editing.range.from) return toast.error("To date must be on or after the from date.");
    const dates = editing.range ? rangeDays(editing.range.from, editing.range.to) : editing.dates.filter(Boolean);
    if (!dates.length) return toast.error("Please select the remind date.");
    if (!editing.staffId) return toast.error("Please select the employee.");
    setBusy(true);
    const r = await api.patch(`/tasks/${editing.task._id}`, { remindDates: dates, assignedTo: editing.staffId });
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setEditing(null);
    setReloadKey((k) => k + 1);
  };
  const confirmReopen = async () => {
    setBusy(true);
    const r = await api.patch(`/tasks/${reopening._id}/reopen`, {});
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setReopening(null);
    setReloadKey((k) => k + 1);
  };
  const confirmDelete = async () => {
    setBusy(true);
    const r = await api.del(`/tasks/${deleting.task._id}`);
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setDeleting(null);
    setReloadKey((k) => k + 1);
  };

  // ════ Filter ════
  // Type: "One time & Repeat" → Year + Trip (trip wise) · "Manual" → Year + Month (month wise)
  // Employee select pannaa → andha employee oda ELLAA tasks (type / trip / month paakkaadhu)
  // Status: Pending (Overdue / Reopened) · Uncompleted · Completed
  const day = rowsToday || today;
  const all = rows || [];
  const isLate = (t) => t.status !== "completed" && t.dueDate && t.dueDate < day && !(t.remindDates || []).includes(day);
  // Trip cancel aana tasks um indha 3 status kulla dhaan (Pending / Uncompleted / Completed)
  const stateOf = (t) => (t.status === "completed" ? "completed" : isLate(t) || t.reopenedAt ? "pending" : "uncompleted");
  const latestOf = (list) => list.reduce((a, t) => (!a || String(t.createdAt) > String(a.createdAt) ? t : a), null);
  const autoRows = all.filter((t) => t.kind !== "manual" && t.trip);
  const manRows = all.filter((t) => t.kind === "manual");
  const latestAll = latestOf(all);
  const type = v.type ?? (latestAll?.kind === "manual" ? "manual" : "auto");

  const latestAuto = latestOf(autoRows);
  const defAutoY = latestAuto ? String(latestAuto.tripStartDate).slice(0, 4) : day.slice(0, 4);
  // Default: ELLAA year um (From / To set pannala na limit illa)
  const autoFrom = v.autoFrom || "0000";
  const autoTo = v.autoTo || "9999";
  const inYears = (d, a, b) => { const y = String(d || "").slice(0, 4); return y >= a && y <= b; };

  const latestMan = latestOf(manRows);
  const manYm = latestMan ? firstDate(latestMan).slice(0, 7) : day.slice(0, 7);
  // Default: ELLAA month um
  const manStart = v.mFrom || "0000-00"; // "YYYY-MM"
  const manEnd = v.mTo || "9999-99";
  const ymText = (ym) => `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
  const manRangeText = !v.mFrom && !v.mTo ? "All months" : v.mFrom && v.mTo ? (v.mFrom === v.mTo ? ymText(v.mFrom) : `${ymText(v.mFrom)} – ${ymText(v.mTo)}`) : v.mFrom ? `From ${ymText(v.mFrom)}` : `Up to ${ymText(v.mTo)}`;
  const yearRangeText = !v.autoFrom && !v.autoTo ? "" : v.autoFrom && v.autoTo ? (v.autoFrom === v.autoTo ? ` in ${v.autoFrom}` : ` in ${v.autoFrom} – ${v.autoTo}`) : v.autoFrom ? ` from ${v.autoFrom}` : ` up to ${v.autoTo}`;
  const [manFrom, fromM] = manStart.split("-");
  const [manTo, toM] = manEnd.split("-");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // Trips — Tour Costing la irundhu, ovvoru costing um thani (NEP01, NEP03 thani thani). Cancel aana trip um varum.
  const tourKey = (t) => (t.trip ? String(t.trip) : "none");
  const costOpt = (c) => ({
    value: String(c._id),
    text: `${c.tripCode} · ${tripName(c.variantName, c.tripStartDate)}`,
    sub: `Trip starts ${fmtDay(c.tripStartDate)}${c.vendorStartDate ? ` · Vendor starts ${fmtDay(c.vendorStartDate)}` : ""}${c.status === "Cancelled" ? " · Cancelled" : ""}`,
  });
  const byStart = (a, b) => String(a.tripStartDate).localeCompare(String(b.tripStartDate)) || String(a.tripCode).localeCompare(String(b.tripCode));
  const autoCostings = costings.filter((c) => inYears(c.tripStartDate, autoFrom, autoTo)).sort(byStart);
  const manTripIds = new Set(manRows.filter((t) => t.trip && firstDate(t).slice(0, 7) >= manStart && firstDate(t).slice(0, 7) <= manEnd).map((t) => String(t.trip)));
  const manCostings = costings.filter((c) => (String(c.tripStartDate).slice(0, 7) >= manStart && String(c.tripStartDate).slice(0, 7) <= manEnd) || manTripIds.has(String(c._id))).sort(byStart);
  const tourOptions = type === "manual" ? [...manCostings.map(costOpt), { value: "none", text: "No trip (manual only)", sub: "" }] : autoCostings.map(costOpt);
  const autoTours = v.autoTours ?? []; // default: ellaa trip
  const manTours = v.manTours ?? [];
  const tours = type === "manual" ? manTours : autoTours;
  const tourOk = (t) => !tours.length || tours.includes(tourKey(t));

  const status = v.status ?? "";
  const staffId = v.staffId || "";
  const q = ""; // tour search ippo dropdown la select (sales dashboard maadhiri)
  const byEmp = !!staffId;
  const filtered = Object.keys(v).some((k) => v[k] !== undefined && v[k] !== "" && !(Array.isArray(v[k]) && !v[k].length));

  const shownRows = all.filter((t) => {
    if (status && stateOf(t) !== status) return false;
    if (byEmp) return String(t.assignedTo?._id || "") === staffId;
    if (type === "manual") {
      if (t.kind !== "manual") return false;
      const d = firstDate(t);
      return d.slice(0, 7) >= manStart && d.slice(0, 7) <= manEnd && tourOk(t);
    }
    if (t.kind === "manual" || !t.trip) return false;
    return inYears(t.tripStartDate, autoFrom, autoTo) && tourOk(t);
  });

  // Sections: trip wise (auto) / ore section (manual / employee)
  // Section ulla employee wise (ore employee ku rowSpan), appuram date wise
  const empKey = (t) => String(t.assignedTo?._id || "none");
  const sortTask = (a, b) => String(a.assignedTo?.fullName || "").localeCompare(String(b.assignedTo?.fullName || "")) || empKey(a).localeCompare(empKey(b)) || firstDate(a).localeCompare(firstDate(b)) || String(a.title).localeCompare(String(b.title));
  let sections = [];
  if (byEmp) {
    // Employee select pannaalum trip wise — ovvoru trip ku thani heading, trip illaadha manual tasks kadaisila
    const m = new Map();
    shownRows.forEach((t) => {
      const k = t.trip ? String(t.trip) : "none";
      if (!m.has(k)) m.set(k, k === "none" ? { key: "none", kind: "man", noTrip: true, rows: [] } : { key: k, kind: "trip", trip: costings.find((x) => String(x._id) === k) || t, rows: [] });
      m.get(k).rows.push(t);
    });
    sections = [...m.values()].sort((a, b) => (a.noTrip ? 1 : b.noTrip ? -1 : String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate))));
    sections.forEach((x) => x.rows.sort(sortTask));
  } else if (type === "manual") {
    sections = shownRows.length ? [{ key: "man", kind: "man", rows: [...shownRows].sort(sortTask) }] : [];
  } else {
    const m = new Map();
    shownRows.forEach((t) => {
      const k = String(t.trip);
      if (!m.has(k)) m.set(k, { key: k, kind: "trip", trip: t, rows: [] });
      m.get(k).rows.push(t);
    });
    // Select panna trip ku task illanaalum heading kaattu ("No tasks")
    if (!q && !status) autoTours.forEach((id) => {
      const c = costings.find((x) => String(x._id) === id);
      if (c && !m.has(id)) m.set(id, { key: id, kind: "trip", trip: c, rows: [] });
    });
    // Heading ku costing details (vendor date / cancel status) — task la irukradhu pazhasaa irukkalaam
    m.forEach((sec) => {
      const c = costings.find((x) => String(x._id) === sec.key);
      if (c) sec.trip = c;
    });
    sections = [...m.values()].sort((a, b) => String(a.trip.tripStartDate).localeCompare(String(b.trip.tripStartDate)));
    sections.forEach((s) => s.rows.sort(sortTask));
  }

  const KIND_LABEL = { once: "One time", repeat: "Repeat", manual: "Manual" };
  const fCls = "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-[14px] text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50 disabled:text-gray-400";
  const seg = (on) => `flex-1 whitespace-nowrap rounded-lg px-2 text-[12.5px] font-semibold ${on ? "bg-white text-indigo-700 shadow-sm ring-1 ring-indigo-200" : "text-gray-600 hover:text-gray-900"}`;

  const StatusCell = ({ t }) => {
    const st = stateOf(t);
    if (st === "completed") return <Badge color="green" dot>Completed</Badge>;
    if (st === "pending")
      return (
        <span className="flex flex-col items-start gap-1">
          {isLate(t) && <Badge color="red" dot>Overdue</Badge>}
          {t.reopenedAt && <Badge color="amber" dot>Reopened</Badge>}
          {t.reopenedAt && (
            <span className="text-[11.5px] text-gray-500" title={new Date(t.reopenedAt).toLocaleString("en-IN")}>
              by <b className="text-gray-700">{t.reopenedBy || "—"}</b> · {fmtDay(String(new Date(new Date(t.reopenedAt).getTime() + 330 * 60000).toISOString()).slice(0, 10))}
            </span>
          )}
        </span>
      );
    return <Badge color="blue" dot>Uncompleted</Badge>;
  };
  const RemindCell = ({ t }) => (
    <>
      {(t.remindDates || []).length > 2 ? (
        <span className="block font-semibold text-gray-900">{remindText(t.remindDates)}</span>
      ) : (
        [...(t.remindDates || [])].sort().map((d) => <span key={d} className="block font-semibold text-gray-900">{fmtDayW(d)}</span>)
      )}
      {t.etaChanged && <span className="mt-0.5 block"><Badge color="amber">ETA changed</Badge></span>}
    </>
  );
  const Actions = ({ t }) => t.status === "cancelled" ? null : (
    <span className="inline-flex gap-2">
      {t.status === "completed" && (
        <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setReopening(t)} title="Move back to the employee's Pending list">
          <RotateCcw size={14} /> Reopen
        </Btn>
      )}
      <Btn
        kind="light"
        className="px-3 py-1.5 text-[13px]"
        onClick={() => {
          const ds = [...(t.remindDates || [])].sort();
          setEditing({ task: t, staffId: String(t.assignedTo?._id || ""), dates: ds, range: t.kind === "manual" && ds.every((x, i) => i === 0 || addDaysStr(ds[i - 1], 1) === x) ? { from: ds[0] || "", to: ds.length > 1 ? ds[ds.length - 1] : "" } : null });
        }}
      >
        <Pencil size={14} /> Edit
      </Btn>
      <Btn kind="ghostDanger" className="px-3 py-1.5 text-[13px]" onClick={() => setDeleting({ task: t, stopFuture: false })}>
        <Trash2 size={14} /> Delete
      </Btn>
    </span>
  );
  const EmpCell = ({ t }) => (
    <span className="flex items-center gap-2">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${colorOf(t.assignedTo?._id || t.assignedTo?.fullName).chip}`}>{initials(t.assignedTo?.fullName)}</span>
      <span>
        <span className="block font-semibold text-gray-900">{t.assignedTo?.fullName || "Unknown"}</span>
        <span className="block font-mono text-[11.5px] text-gray-500">{t.assignedTo?.employeeId || ""}</span>
      </span>
    </span>
  );
  const TaskCell = ({ t }) => (
    <>
      <span className="block font-semibold text-gray-900">{t.title}</span>
      <span className="text-[12px] text-gray-500">
        {KIND_LABEL[t.kind] || ""}
        {t.kind !== "manual" && t.daysBefore != null && ` · ${t.daysBefore} day${t.daysBefore === 1 ? "" : "s"} before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}`}
      </span>
      {t.kind !== "manual" && <span className="ml-1.5"><BaseBadge t={t} /></span>}
    </>
  );

  return (
    <Card>
      <div className="mb-5 grid gap-2.5 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`flex h-11 gap-1 rounded-xl bg-gray-100 p-1 ${byEmp ? "opacity-40" : ""}`} role="radiogroup" aria-label="Task type">
          <button type="button" role="radio" aria-checked={type === "auto"} disabled={byEmp} className={seg(type === "auto")} onClick={() => setV({ ...v, type: "auto" })}>
            One time &amp; Repeat
          </button>
          <button type="button" role="radio" aria-checked={type === "manual"} disabled={byEmp} className={seg(type === "manual")} onClick={() => setV({ ...v, type: "manual" })}>
            Manual
          </button>
        </div>
        {type === "auto" ? (
          <>
            <PickOne mode="year" prefix="From" anyText="All years" value={v.autoFrom || ""} disabled={byEmp} onChange={(y) => setV({ ...v, autoFrom: y, autoTo: y && v.autoTo && v.autoTo < y ? y : v.autoTo, autoTours: [] })} />
            <PickOne mode="year" prefix="To" anyText="All years" value={v.autoTo || ""} min={v.autoFrom || ""} disabled={byEmp} onChange={(y) => setV({ ...v, autoTo: y, autoTours: [] })} />
          </>
        ) : (
          <>
            <PickOne mode="month" prefix="From" anyText="All months" value={v.mFrom || ""} disabled={byEmp} onChange={(x) => setV({ ...v, mFrom: x, mTo: x && v.mTo && v.mTo < x ? x : v.mTo, manTours: [] })} />
            <PickOne mode="month" prefix="To" anyText="All months" value={v.mTo || ""} min={v.mFrom || ""} disabled={byEmp} onChange={(x) => setV({ ...v, mTo: x, manTours: [] })} />
          </>
        )}
        <select className={fCls} value={status} aria-label="Status" onChange={(e) => setV({ ...v, status: e.target.value })}>
          <option value="">All status</option>
          <option value="pending">Pending (overdue / reopened)</option>
          <option value="uncompleted">Uncompleted</option>
          <option value="completed">Completed</option>
        </select>
        {/* Line 2 — Employee · Search tour (sales dashboard maadhiri: type → list → click → chip) · Clear */}
        <div className="flex flex-wrap gap-2.5 sm:col-span-2 lg:col-span-4">
          <select className={`${fCls} sm:!w-60`} value={staffId} aria-label="Employee" onChange={(e) => setV({ ...v, staffId: e.target.value })}>
            <option value="">All employees</option>
            {staff.map((x) => <option key={x._id} value={x._id}>{staffName(x)}</option>)}
          </select>
          <SearchPick
            disabled={byEmp}
            options={tourOptions}
            value={tours}
            onChange={(list) => setV({ ...v, [type === "manual" ? "manTours" : "autoTours"]: list })}
          />
          <button
            type="button"
            disabled={!filtered}
            onClick={() => setV({})}
            className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X size={15} /> Clear
          </button>
        </div>
        {/* Select panna tours — chips (× vechu edukkalaam) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2 lg:col-span-4">
          {!tours.length ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
              <ChevronDown size={13} /> {type === "manual" ? "All tours" : `All trips${yearRangeText}`}
            </span>
          ) : (
            tours.map((id) => {
              const o = tourOptions.find((x) => x.value === id);
              return (
                <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
                  {o ? o.text : id === "none" ? "No trip" : "Trip"}
                  <button type="button" aria-label="Remove" disabled={byEmp} className="grid h-5 w-5 place-items-center rounded-full hover:bg-indigo-100" onClick={() => setV({ ...v, [type === "manual" ? "manTours" : "autoTours"]: tours.filter((x) => x !== id) })}>
                    <X size={12} />
                  </button>
                </span>
              );
            })
          )}
        </div>
      </div>
      {byEmp && <p className="-mt-2 mb-4 text-[13px] text-gray-500">Showing every task of this employee, trip wise. Clear the employee to filter by year, month or trip.</p>}

      {!rows ? (
        <Loading />
      ) : !sections.length ? (
        <Empty>{all.length ? "No tasks for these filters." : "No tasks assigned yet."}</Empty>
      ) : (
        <div className="space-y-8">
          {sections.map((sec) => {
            const lateN = sec.rows.filter(isLate).length;
            const c = colorOf(sec.kind === "trip" ? sec.key : "manual");
            const emps = groupByStaff(sec.rows); // employee wise, ulla date wise
            return (
              <section key={sec.key} className="space-y-3">
                {/* Trip / Manual heading (employee mode la illa) */}
                {sec.kind !== "emp" && (
                  <h3 className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2">
                    {sec.kind === "trip" ? (
                      <span className="flex items-center gap-3">
                        <span className={`rounded-lg px-2.5 py-1 font-mono text-[13px] font-bold ${c.chip}`}>{sec.trip.tripCode}</span>
                        <span className="text-[16px] font-bold text-gray-900">{tripName(sec.trip.variantName, sec.trip.tripStartDate)}</span>
                        <span className="text-[13px] text-gray-500">
                          Trip starts {fmtDayW(sec.trip.tripStartDate)}
                          {sec.trip.vendorStartDate ? ` · Vendor starts ${fmtDayW(sec.trip.vendorStartDate)}` : ""}
                        </span>
                        {sec.trip.status === "Cancelled" && <Badge color="red" dot>Trip cancelled</Badge>}
                      </span>
                    ) : (
                      <span className="flex items-center gap-3">
                        <span className="text-[16px] font-bold text-gray-900">{sec.noTrip ? "No trip · manual tasks" : "Manual tasks"}</span>
                        {!sec.noTrip && <span className="text-[13px] text-gray-500">{manRangeText}</span>}
                      </span>
                    )}
                    <span className="flex gap-2 text-[12.5px] font-bold">
                      <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-700">{emps.length} employee{emps.length === 1 ? "" : "s"} · {sec.rows.length} task{sec.rows.length === 1 ? "" : "s"}</span>
                      {lateN > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{lateN} overdue</span>}
                    </span>
                  </h3>
                )}
                {!sec.rows.length && <p className="rounded-xl border border-dashed border-gray-300 px-4 py-4 text-[13.5px] text-gray-500">No tasks assigned for this trip yet. Use the Assign tab to give tasks.</p>}
                {/* Employee card — mela peyar, keela avanga tasks */}
                {emps.map((g) => {
                  const ec = colorOf(g.staff?._id || g.staff?.fullName);
                  const eLate = g.rows.filter(isLate).length;
                  const showTrip = sec.kind !== "trip" && !sec.noTrip;
                  return (
                    <div key={g.key} className={`overflow-hidden rounded-2xl ring-1 ${ec.ring}`}>
                      <div className={`flex flex-wrap items-center justify-between gap-2 px-5 py-3 ${ec.head}`}>
                        <span className="flex items-center gap-3">
                          <span className={`grid h-9 w-9 place-items-center rounded-xl text-[13px] font-bold ${ec.chip}`}>{initials(g.staff?.fullName)}</span>
                          <span>
                            <span className="block text-[15px] font-bold">{g.staff?.fullName || "Unknown"}</span>
                            <span className="block font-mono text-[12px] opacity-80">{g.staff?.employeeId || ""}</span>
                          </span>
                        </span>
                        <span className="flex gap-2 text-[12.5px] font-bold">
                          <span className="rounded-full bg-white/80 px-2.5 py-0.5">{g.rows.length} task{g.rows.length === 1 ? "" : "s"}</span>
                          {eLate > 0 && <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-white">{eLate} overdue</span>}
                        </span>
                      </div>
                      <div className="overflow-x-auto bg-white">
                        <table className="w-full min-w-[680px] text-left text-[14px]">
                          <thead className="border-b border-gray-100 text-[12.5px] text-gray-500">
                            <tr>
                              <th className="w-[200px] py-2 pl-5 pr-3 font-semibold">Remind on</th>
                              <th className="py-2 pr-3 font-semibold">Task</th>
                              {showTrip && <th className="py-2 pr-3 font-semibold">Trip</th>}
                              <th className="w-[130px] py-2 pr-3 font-semibold">Status</th>
                              <th className="w-[190px] py-2 pr-5 font-semibold"><span className="sr-only">Actions</span></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {g.rows.map((t) => (
                              <tr key={t._id}>
                                <td className="py-3 pl-5 pr-3 align-top"><RemindCell t={t} /></td>
                                <td className="py-3 pr-3 align-top"><TaskCell t={t} /></td>
                                {showTrip && (
                                  <td className="py-3 pr-3 align-top">
                                    {t.tripCode ? (
                                      <>
                                        <span className="font-mono font-semibold">{t.tripCode}</span>
                                        <span className="block text-[12.5px] text-gray-500">{tripName(t.variantName, t.tripStartDate)}</span>
                                      </>
                                    ) : (
                                      <span className="text-gray-500">No trip</span>
                                    )}
                                  </td>
                                )}
                                <td className="py-3 pr-3 align-top"><StatusCell t={t} /></td>
                                <td className="py-3 pr-5 text-right align-top"><Actions t={t} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </section>
            );
          })}
        </div>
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
          <Field label="Employee">
            <select className={inputCls} value={editing.staffId} onChange={(e) => setEditing({ ...editing, staffId: e.target.value })}>
              {staff.map((s) => (
                <option key={s._id} value={s._id}>{staffName(s)}</option>
              ))}
            </select>
          </Field>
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
              <Field key={i} label={editing.dates.length > 1 ? (i === 0 ? "First remind date" : "Second remind date") : "Remind date"}>
                <input
                  type="date"
                  className={inputCls}
                  value={d}
                  onChange={(e) => setEditing({ ...editing, dates: editing.dates.map((x, k) => (k === i ? e.target.value : x)) })}
                />
              </Field>
            ))}
          </div>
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
            {deleting.task.tripCode ? ` (${deleting.task.tripCode})` : ""} will be removed from <b>{deleting.task.assignedTo?.fullName}</b>&apos;s My Tasks. Their alarm for it stops.
          </p>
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
        onChange={setTab}
        tabs={[
          { key: "new", label: editing ? "Edit task" : "New task", icon: editing ? Pencil : Plus },
          { key: "created", label: "All created tasks", icon: ListChecks, count: templates ? templates.length : undefined },
          { key: "assign", label: "Assign", icon: UserPlus },
          { key: "all", label: "All staff tasks", icon: Users },
        ]}
      />
      {tab === "new" && (
        <NewTaskTab
          api={api}
          editing={editing}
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
          <AssignTab api={api} templates={templates} staff={staff} visit={visit.assign || 0} />
        </div>
      )}
      {mounted.all && (
        <div hidden={tab !== "all"}>
          <AllTasksTab api={api} variants={variants} staff={staff} visit={visit.all || 0} />
        </div>
      )}
    </Page>
  );
}
