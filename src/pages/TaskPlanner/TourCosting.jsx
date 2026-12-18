// // // pages/TaskPlanner/TourCosting.jsx — /tour-costing
// // // Variant + trip start date + vendor start date → trip code (mudhal manual, apram auto).
// // // Inga create aana trip, Add Tour page la dropdown la varum.
// // import { useCallback, useEffect, useState } from "react";
// // import { toast } from "react-toastify";
// // import { Pencil, Search, SkipForward, Calculator, Plus, CalendarDays, X, RefreshCw } from "lucide-react";
// // import { useTpApi, Page, Card, Tabs, Field, inputCls, Btn, TripStatus, TRIP_STATUS, Empty, Loading, Modal, PageToasts, fmtDay, todayIST, Stat, PALETTE, SearchPick, PickChips } from "./tpShared";

// // // "AGRA VARANASI FEB 2027" — tour name + trip start month & year
// // const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// // const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// // const tripName = (variantName, day) => {
// //   const m = /^(\d{4})-(\d{2})/.exec(day || "");
// //   return m ? `${variantName} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : variantName;
// // };

// // export default function TourCosting() {
// //   const api = useTpApi();
// //   const [variants, setVariants] = useState([]);
// //   const [form, setForm] = useState({ variantId: "", tripStartDate: "", vendorStartDate: "", manualCode: "" });
// //   const [skip, setSkip] = useState(false);
// //   const [next, setNext] = useState(null); // next-code response
// //   const [saving, setSaving] = useState(false);
// //   const [trips, setTrips] = useState(null);
// //   // Sales dashboard maadhiri: Use range → From/To year + From/To month · Variant (checkbox, pala) · Status · Search
// //   const EMPTY_F = { year: "", month: "", range: false, fromYear: "", toYear: "", fromMonth: "", toMonth: "", variants: [], status: "", q: "" };
// //   const [filter, setFilter] = useState(EMPTY_F);
// //   const [edit, setEdit] = useState(null);
// //   const [tab, setTab] = useState("new"); // "new" = New costing (first), "list" = All costings

// //   const loadVariants = useCallback(async () => {
// //     const r = await api.get("/variants");
// //     if (r.success) setVariants(r.data);
// //     else toast.error(r.message);
// //   }, [api]);

// //   const loadTrips = useCallback(async () => {
// //     const r = await api.get("/costings");
// //     if (r.success) setTrips(r.data);
// //     else {
// //       setTrips([]);
// //       toast.error(r.message);
// //     }
// //   }, [api]);

// //   const loadNext = useCallback(
// //     async (variantId) => {
// //       if (!variantId) return setNext(null);
// //       const r = await api.get("/costings/next-code", { variantId });
// //       setNext(r.success ? r.data : null);
// //       if (!r.success) toast.error(r.message);
// //     },
// //     [api],
// //   );

// //   useEffect(() => {
// //     loadVariants();
// //   }, [loadVariants]);
// //   useEffect(() => {
// //     loadTrips();
// //     // Auto update — 1 nimishathukku oru thadava + indha tab ku thirumba vandhaa (Add Tour la tour create pannadhu thaanaa varum)
// //     const back = () => document.visibilityState === "visible" && (loadTrips(), loadVariants());
// //     const tick = setInterval(back, 60 * 1000);
// //     window.addEventListener("focus", back);
// //     document.addEventListener("visibilitychange", back);
// //     return () => {
// //       clearInterval(tick);
// //       window.removeEventListener("focus", back);
// //       document.removeEventListener("visibilitychange", back);
// //     };
// //   }, [loadTrips, loadVariants]);
// //   useEffect(() => {
// //     setSkip(false);
// //     loadNext(form.variantId);
// //   }, [form.variantId, loadNext]);

// //   // Refresh — page reload illaama pudhu data (tour create / cancel aanadhu ellaam update aagum). Filter apdiye irukkum.
// //   const [refreshing, setRefreshing] = useState(false);
// //   const refresh = async () => {
// //     setRefreshing(true);
// //     await Promise.all([loadVariants(), loadTrips(), form.variantId ? loadNext(form.variantId) : null]);
// //     setRefreshing(false);
// //     toast.success("Updated with the latest data.");
// //   };

// //   const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
// //   const blocked = next?.blockedBy || ""; // kadaisi trip ku tour illa → adutha code illa
// //   const canSkip = next && !next.needsManual && !blocked && next.skipCode !== next.normalCode;
// //   const code = next && !blocked ? (next.needsManual ? form.manualCode.trim().toUpperCase() : skip && canSkip ? next.skipCode : next.normalCode) : "";

// //   const create = async (e) => {
// //     e.preventDefault();
// //     if (!form.variantId) return toast.error("Please select a variant.");
// //     if (blocked) return toast.error(`Create the tour for ${blocked} in Add Tour first. Then you can create the next costing.`);
// //     if (!form.tripStartDate) return toast.error("Please select the trip start date.");
// //     if (next?.needsManual && !form.manualCode.trim()) return toast.error("Please enter the first trip code, e.g. AV001.");
// //     setSaving(true);
// //     const r = await api.post("/costings", { ...form, skipSerial: skip && canSkip });
// //     setSaving(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(r.message);
// //     setForm((f) => ({ ...f, tripStartDate: "", vendorStartDate: "", manualCode: "" }));
// //     loadNext(form.variantId);
// //     loadTrips();
// //     loadVariants();

// //     setTab("list");
// //   };

// //   const saveEdit = async () => {
// //     const r = await api.patch(`/costings/${edit._id}`, { tripStartDate: edit.tripStartDate, vendorStartDate: edit.vendorStartDate || "" });
// //     if (!r.success) return toast.error(r.message);
// //     toast.success("Costing updated.");
// //     setEdit(null);
// //     loadTrips();
// //   };

// //   const activeVariants = variants.filter((v) => v.active);
// //   // Year filter: default — indha varusham (illana trips irukura mudhal varusham)
// //   const years = [...new Set((trips || []).map((t) => String(t.tripStartDate || "").slice(0, 4)).filter(Boolean))].sort();
// //   const thisYear = todayIST().slice(0, 4);
// //   const year = filter.year || "all"; // default: ellaa year um
// //   // Date filter: range mode → year from..to + month from..to (ovvoru year kullaiyum; Nov → Feb maadhiri wrap aagum)
// //   const inDate = (t) => {
// //     const y = String(t.tripStartDate).slice(0, 4);
// //     const m = Number(String(t.tripStartDate).slice(5, 7));
// //     if (!filter.range) return (year === "all" || y === year) && (!filter.month || m === Number(filter.month));
// //     if (filter.fromYear && y < filter.fromYear) return false;
// //     if (filter.toYear && y > filter.toYear) return false;
// //     const fm = Number(filter.fromMonth) || 0;
// //     const tm = Number(filter.toMonth) || 0;
// //     if (fm && tm) return fm <= tm ? m >= fm && m <= tm : m >= fm || m <= tm;
// //     if (fm) return m >= fm;
// //     if (tm) return m <= tm;
// //     return true;
// //   };
// //   const dateRows = (trips || []).filter(inDate).filter((t) => !filter.variants.length || filter.variants.includes(String(t._id)));
// //   const shown = dateRows
// //     .filter((t) => !filter.status || t.status === filter.status)
// //     .filter((t) => `${t.tripCode} ${tripName(t.variantName, t.tripStartDate)}`.toLowerCase().includes(filter.q.trim().toLowerCase()));
// //   // Year → month group
// //   const groups = [];
// //   shown.forEach((t) => {
// //     const key = String(t.tripStartDate).slice(0, 7);
// //     let g = groups[groups.length - 1];
// //     if (!g || g.key !== key) groups.push((g = { key, rows: [] }));
// //     g.rows.push(t);
// //   });
// //   const monthLabel = (key) => `${MONTH_NAMES[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;

// //   const selVariant = variants.find((v) => v._id === form.variantId);
// //   const previewName = selVariant ? tripName(selVariant.name, form.tripStartDate) : "";
// //   const yearRows = dateRows;
// //   // Search tour list — ovvoru trip (costing) um thani: "NEP01 · NEPAL ANMEEGA YATRA DEC 2026" (Task Scheduler maadhiri)
// //   const variantOpts = (trips || [])
// //     .filter(inDate)
// //     .sort((a, b) => String(a.tripStartDate).localeCompare(String(b.tripStartDate)) || String(a.tripCode).localeCompare(String(b.tripCode)))
// //     .map((t) => ({
// //       value: String(t._id),
// //       text: `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`,
// //       sub: `Trip starts ${fmtDay(t.tripStartDate)}${t.vendorStartDate ? ` · Vendor starts ${fmtDay(t.vendorStartDate)}` : ""}${t.status === "Cancelled" ? " · Cancelled" : ""}`,
// //     }));
// //   const rangeLabel = filter.range
// //     ? [
// //       filter.fromYear || filter.toYear ? `${filter.fromYear || "…"}–${filter.toYear || "…"}` : "all years",
// //       filter.fromMonth || filter.toMonth ? `${MONTH_NAMES[(Number(filter.fromMonth) || 1) - 1].slice(0, 3)}–${MONTH_NAMES[(Number(filter.toMonth) || 12) - 1].slice(0, 3)}` : "",
// //     ].filter(Boolean).join(" · ")
// //     : `${year === "all" ? "all years" : year}${filter.month ? ` · ${MONTH_NAMES[Number(filter.month) - 1].slice(0, 3)}` : ""}`;
// //   const isFiltered = JSON.stringify({ ...filter, year: filter.year }) !== JSON.stringify(EMPTY_F);
// //   const countBy = (st) => yearRows.filter((t) => st.includes(t.status)).length;

// //   return (
// //     <Page icon={Calculator} accent="emerald" title="Tour Costing" subtitle="Create a trip for a variant. Its trip code and start date are used when you add the tour.">
// //       <PageToasts />
// //       <Tabs
// //         value={tab}
// //         onChange={setTab}
// //         tabs={[
// //           { key: "new", label: "New costing", icon: Plus },
// //           { key: "list", label: "All costings", icon: CalendarDays, count: trips ? trips.length : undefined },
// //         ]}
// //       />

// //       {tab === "new" && (
// //         <form onSubmit={create} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
// //           <Card title="Trip details" subtitle="Pick the tour and its dates.">
// //             <div className="space-y-5">
// //               <Field label="Variant (tour name)">
// //                 <select className={inputCls} value={form.variantId} onChange={set("variantId")}>
// //                   <option value="">Select variant</option>
// //                   {activeVariants.map((v) => (
// //                     <option key={v._id} value={v._id}>
// //                       {v.name}
// //                       {v.code ? ` (${v.code})` : ""}
// //                     </option>
// //                   ))}
// //                 </select>
// //               </Field>
// //               <div className="grid gap-5 sm:grid-cols-2">
// //                 <Field label="Trip start date" hint="Task reminders count back from this date.">
// //                   <input type="date" className={inputCls} value={form.tripStartDate} onChange={set("tripStartDate")} />
// //                 </Field>
// //                 <Field label="Vendor start date" hint="Optional.">
// //                   <input type="date" className={inputCls} value={form.vendorStartDate} onChange={set("vendorStartDate")} />
// //                 </Field>
// //               </div>
// //               {next?.needsManual && (
// //                 <Field label="First trip code" hint="First trip for this variant. Type the letters and the number the way you want it, e.g. NEP01 or AV012. Next trips keep the same digits (NEP02, NEP03… after NEP99 comes NEP100).">
// //                   <input className={`${inputCls} font-mono uppercase tracking-wider`} value={form.manualCode} onChange={set("manualCode")} placeholder="NEP01" maxLength={10} />
// //                 </Field>
// //               )}
// //             </div>
// //           </Card>

// //           {/* Trip ticket — the code that will be created */}
// //           <div className="flex flex-col gap-4">
// //             <div className="overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_rgba(13,148,136,0.18)] ring-1 ring-teal-100">
// //               <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 px-5 py-5 text-white">
// //                 <p className="text-[12.5px] font-medium text-white/85">Trip code</p>
// //                 <p className="mt-1 font-mono text-[40px] font-bold leading-none tracking-wider">
// //                   {code || <span className="text-white/50">— — —</span>}
// //                 </p>
// //               </div>
// //               <div className="relative border-t-2 border-dashed border-gray-200">
// //                 <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-gray-50 ring-1 ring-gray-200" aria-hidden="true" />
// //                 <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-gray-50 ring-1 ring-gray-200" aria-hidden="true" />
// //               </div>
// //               <dl className="space-y-3 px-5 py-4 text-[14px]">
// //                 <div>
// //                   <dt className="text-[12.5px] text-gray-500">Tour name</dt>
// //                   <dd className="font-semibold text-gray-900">{previewName || <span className="font-normal text-gray-400">Select a variant</span>}</dd>
// //                 </div>
// //                 <div className="grid grid-cols-2 gap-3">
// //                   <div>
// //                     <dt className="text-[12.5px] text-gray-500">Trip starts</dt>
// //                     <dd className="font-semibold text-gray-900">{form.tripStartDate ? fmtDay(form.tripStartDate) : <span className="font-normal text-gray-400">—</span>}</dd>
// //                   </div>
// //                   <div>
// //                     <dt className="text-[12.5px] text-gray-500">Vendor starts</dt>
// //                     <dd className="font-semibold text-gray-900">{form.vendorStartDate ? fmtDay(form.vendorStartDate) : <span className="font-normal text-gray-400">—</span>}</dd>
// //                   </div>
// //                 </div>
// //                 {next && !next.needsManual && (
// //                   <div>
// //                     <dt className="text-[12.5px] text-gray-500">Last trip</dt>
// //                     <dd className="flex flex-wrap items-center gap-2 text-gray-800">
// //                       {next.lastTrip ? (
// //                         <>
// //                           <span className="font-mono font-semibold">{next.lastTrip.tripCode}</span>
// //                           <TripStatus status={next.lastTrip.status} />
// //                         </>
// //                       ) : (
// //                         "—"
// //                       )}
// //                     </dd>
// //                   </div>
// //                 )}
// //               </dl>
// //               {blocked && (
// //                 <div className="mx-5 mb-4 rounded-xl bg-red-50 px-3 py-2.5 text-[13.5px] text-red-800 ring-1 ring-red-200">
// //                   <b>{blocked}</b> has no tour yet. Create its tour in <b>Add Tour</b> first. Then the next trip code will be ready.
// //                 </div>
// //               )}
// //               {canSkip && (
// //                 <div className="px-5 pb-4">
// //                   <button
// //                     type="button"
// //                     onClick={() => setSkip((v) => !v)}
// //                     aria-pressed={skip}
// //                     className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-[13.5px] font-semibold transition-colors ${skip ? "border-amber-300 bg-amber-50 text-amber-800" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
// //                       }`}
// //                   >
// //                     <SkipForward size={15} />
// //                     {skip ? `Skipping serial. Use ${next.normalCode} instead` : `Skip serial and use ${next.skipCode}`}
// //                   </button>
// //                 </div>
// //               )}
// //             </div>
// //             <Btn type="submit" className="w-full py-3 text-[15px]" disabled={saving || !form.variantId || !!blocked}>
// //               {saving ? "Creating…" : code ? `Create costing ${code}` : "Create costing"}
// //             </Btn>
// //           </div>
// //         </form>
// //       )}

// //       {tab === "list" && (
// //         <div className="space-y-5">
// //           <div className="grid gap-2.5 rounded-2xl border border-gray-200 bg-white p-3 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:grid-cols-2 lg:grid-cols-[150px_1.4fr_1.4fr_1fr]">
// //             <button
// //               type="button"
// //               onClick={() => setFilter((f) => ({ ...f, range: !f.range }))}
// //               aria-pressed={filter.range}
// //               className={`flex h-[46px] items-center justify-center gap-2 rounded-xl border text-[14px] font-semibold ${filter.range ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}
// //             >
// //               <CalendarDays size={16} /> {filter.range ? "Range on" : "Use range"}
// //             </button>
// //             {!filter.range ? (
// //               <>
// //                 <select className={inputCls} value={year} onChange={(e) => setFilter((f) => ({ ...f, year: e.target.value }))} aria-label="Year">
// //                   <option value="all">All years</option>
// //                   {years.map((y) => (
// //                     <option key={y} value={y}>{y}</option>
// //                   ))}
// //                 </select>
// //                 <select className={inputCls} value={filter.month} onChange={(e) => setFilter((f) => ({ ...f, month: e.target.value }))} aria-label="Month">
// //                   <option value="">All months</option>
// //                   {MONTH_NAMES.map((m, i) => (
// //                     <option key={m} value={i + 1}>{m}</option>
// //                   ))}
// //                 </select>
// //               </>
// //             ) : (
// //               <>
// //                 <div className="grid grid-cols-2 gap-2">
// //                   <select className={`${inputCls} !px-2.5`} value={filter.fromYear} onChange={(e) => setFilter((f) => ({ ...f, fromYear: e.target.value }))} aria-label="Year from">
// //                     <option value="">Year from</option>
// //                     {years.map((y) => <option key={y} value={y}>{y}</option>)}
// //                   </select>
// //                   <select className={`${inputCls} !px-2.5`} value={filter.toYear} onChange={(e) => setFilter((f) => ({ ...f, toYear: e.target.value }))} aria-label="Year to">
// //                     <option value="">Year to</option>
// //                     {years.filter((y) => !filter.fromYear || y >= filter.fromYear).map((y) => <option key={y} value={y}>{y}</option>)}
// //                   </select>
// //                 </div>
// //                 <div className="grid grid-cols-2 gap-2">
// //                   <select className={`${inputCls} !px-2.5`} value={filter.fromMonth} onChange={(e) => setFilter((f) => ({ ...f, fromMonth: e.target.value }))} aria-label="Month from">
// //                     <option value="">Month from</option>
// //                     {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}
// //                   </select>
// //                   <select className={`${inputCls} !px-2.5`} value={filter.toMonth} onChange={(e) => setFilter((f) => ({ ...f, toMonth: e.target.value }))} aria-label="Month to">
// //                     <option value="">Month to</option>
// //                     {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}
// //                   </select>
// //                 </div>
// //               </>
// //             )}
// //             <select className={inputCls} value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))} aria-label="Status">
// //               <option value="">All status</option>
// //               {Object.entries(TRIP_STATUS).map(([k, v]) => (
// //                 <option key={k} value={k}>{v.label}</option>
// //               ))}
// //             </select>
// //             {/* Line 2 — Search tour (Task Scheduler maadhiri: type → list → click → chip) · Clear */}
// //             <div className="flex flex-wrap gap-2.5 sm:col-span-2 lg:col-span-4">
// //               <SearchPick
// //                 className="basis-full sm:basis-auto"
// //                 placeholder="Search tour..."
// //                 options={variantOpts}
// //                 value={filter.variants}
// //                 onChange={(list) => setFilter((f) => ({ ...f, variants: list }))}
// //               />
// //               <Btn kind="light" className="flex-1 sm:flex-none" disabled={!isFiltered} onClick={() => setFilter(EMPTY_F)}>
// //                 <X size={15} /> Clear
// //               </Btn>
// //               <Btn kind="light" className="flex-1 sm:flex-none" disabled={refreshing} onClick={refresh} title="Load the latest costings">
// //                 <RefreshCw size={15} className={refreshing ? "animate-spin motion-reduce:animate-none" : ""} /> {refreshing ? "Refreshing…" : "Refresh"}
// //               </Btn>
// //             </div>
// //             <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2 lg:col-span-4">
// //               <PickChips allText="All trips" options={variantOpts} value={filter.variants} onChange={(list) => setFilter((f) => ({ ...f, variants: list }))} />
// //             </div>
// //           </div>

// //           {trips && yearRows.length > 0 && (
// //             <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
// //               <Stat tone="sky" value={yearRows.length} label={`Trips · ${rangeLabel}`} />
// //               <Stat tone="green" value={countBy(["Available", "Booking Closed", "Unavailable"])} label="Tour created" />
// //               <Stat tone="amber" value={countBy(["Not linked", "Tour deleted"])} label="No tour yet" />
// //               <Stat tone="red" value={countBy(["Cancelled"])} label="Cancelled" />
// //             </div>
// //           )}

// //           {!trips ? (
// //             <Loading />
// //           ) : !groups.length ? (
// //             <Empty>{trips.length ? "No costings match these filters." : "No costings yet. Create one in the New costing tab."}</Empty>
// //           ) : (
// //             groups.map((g) => {
// //               const mc = PALETTE[(Number(g.key.slice(5, 7)) - 1) % PALETTE.length];
// //               return (
// //                 <section key={g.key} aria-label={monthLabel(g.key)} className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
// //                   <span className={`absolute inset-y-0 left-0 w-1.5 ${mc.bar}`} aria-hidden="true" />
// //                   <h3 className={`flex items-center justify-between px-5 py-3 sm:px-6 ${mc.head}`}>
// //                     <span className="text-[16px] font-bold">{monthLabel(g.key)}</span>
// //                     <span className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-bold ${mc.chip}`}>
// //                       {g.rows.length} trip{g.rows.length === 1 ? "" : "s"}
// //                     </span>
// //                   </h3>
// //                   <ul className="divide-y divide-gray-100">
// //                     {g.rows.map((t) => {
// //                       return (
// //                         <li key={t._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 pl-5 pr-4 hover:bg-gray-50/60 sm:gap-x-5 sm:pl-6 sm:pr-5">
// //                           <div className={`w-24 shrink-0 sm:w-28 rounded-xl px-2 py-2 text-center ring-1 ${mc.ring} ${mc.head}`}>
// //                             <p className="font-mono text-[16px] font-bold leading-tight">{t.tripCode}</p>
// //                             {(t.manualCode || t.skippedSerial) && (
// //                               <p className="mt-0.5 text-[11px] font-semibold opacity-80">{t.manualCode ? "First trip" : "Serial skipped"}</p>
// //                             )}
// //                           </div>
// //                           <div className="min-w-[8rem] flex-1 basis-[calc(100%-8rem)] lg:basis-0">
// //                             <p className="break-words text-[15px] font-semibold text-gray-900 lg:truncate">{tripName(t.variantName, t.tripStartDate)}</p>
// //                           </div>
// //                           <div className="w-full text-[13px] text-gray-500 sm:w-[calc(25%-1rem)] lg:w-36">
// //                             Trip starts
// //                             <p className={`font-bold ${mc.text}`}>{fmtDay(t.tripStartDate)}</p>
// //                           </div>
// //                           <div className="w-full text-[13px] text-gray-500 sm:w-[calc(25%-1rem)] lg:w-36">
// //                             Vendor starts
// //                             <p className="font-semibold text-gray-800">{fmtDay(t.vendorStartDate)}</p>
// //                           </div>
// //                           <div className="flex-1 lg:w-36 lg:flex-none"><TripStatus status={t.status} /></div>
// //                           <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setEdit({ _id: t._id, tripCode: t.tripCode, tripStartDate: t.tripStartDate, vendorStartDate: t.vendorStartDate || "" })}>
// //                             <Pencil size={14} /> Dates
// //                           </Btn>
// //                         </li>
// //                       );
// //                     })}
// //                   </ul>
// //                 </section>
// //               );
// //             })
// //           )}
// //         </div>
// //       )}

// //       {edit && (
// //         <Modal
// //           title={`Change dates · ${edit.tripCode}`}
// //           onClose={() => setEdit(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setEdit(null)}>Cancel</Btn>
// //               <Btn onClick={saveEdit}>Save dates</Btn>
// //             </>
// //           }
// //         >
// //           <Field label="Trip start date" hint="The tour's Trip Start Date and staff reminder dates change too.">
// //             <input type="date" className={inputCls} value={edit.tripStartDate} onChange={(e) => setEdit({ ...edit, tripStartDate: e.target.value })} />
// //           </Field>
// //           <Field label="Vendor start date">
// //             <input type="date" className={inputCls} value={edit.vendorStartDate} onChange={(e) => setEdit({ ...edit, vendorStartDate: e.target.value })} />
// //           </Field>
// //         </Modal>
// //       )}
// //     </Page>
// //   );
// // }


// // pages/TaskPlanner/TourCosting.jsx — /tour-costing
// // Variant + trip start date + vendor start date → trip code (mudhal manual, apram auto).
// // Inga create aana trip, Add Tour page la dropdown la varum.
// import { useCallback, useEffect, useState } from "react";
// import { toast } from "react-toastify";
// import { Pencil, Search, SkipForward, Calculator, Plus, CalendarDays, X, RefreshCw } from "lucide-react";
// import { useTpApi, Page, Card, Tabs, Field, inputCls, Btn, TripStatus, TRIP_STATUS, Empty, Loading, Modal, PageToasts, fmtDay, todayIST, Stat, PALETTE, SearchPick, PickChips, useLeaveGuard } from "./tpShared";

// // "AGRA VARANASI FEB 2027" — tour name + trip start month & year
// const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// const tripName = (variantName, day) => {
//   const m = /^(\d{4})-(\d{2})/.exec(day || "");
//   return m ? `${variantName} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : variantName;
// };

// export default function TourCosting() {
//   const api = useTpApi();
//   const [variants, setVariants] = useState([]);
//   const [form, setForm] = useState({ variantId: "", tripStartDate: "", vendorStartDate: "", manualCode: "" });
//   const [skip, setSkip] = useState(false);
//   const [next, setNext] = useState(null); // next-code response
//   const [saving, setSaving] = useState(false);
//   const [trips, setTrips] = useState(null);
//   // Sales dashboard maadhiri: Use range → From/To year + From/To month · Variant (checkbox, pala) · Status · Search
//   const EMPTY_F = { year: "", month: "", range: false, fromYear: "", toYear: "", fromMonth: "", toMonth: "", variants: [], status: "", q: "" };
//   const [filter, setFilter] = useState(EMPTY_F);
//   const [edit, setEdit] = useState(null);
//   const [tab, setTab] = useState("new"); // "new" = New costing (first), "list" = All costings

//   const loadVariants = useCallback(async () => {
//     const r = await api.get("/variants");
//     if (r.success) setVariants(r.data);
//     else toast.error(r.message);
//   }, [api]);

//   const loadTrips = useCallback(async () => {
//     const r = await api.get("/costings");
//     if (r.success) setTrips(r.data);
//     else {
//       setTrips([]);
//       toast.error(r.message);
//     }
//   }, [api]);

//   const loadNext = useCallback(
//     async (variantId) => {
//       if (!variantId) return setNext(null);
//       const r = await api.get("/costings/next-code", { variantId });
//       setNext(r.success ? r.data : null);
//       if (!r.success) toast.error(r.message);
//     },
//     [api],
//   );

//   useEffect(() => {
//     loadVariants();
//   }, [loadVariants]);
//   useEffect(() => {
//     loadTrips();
//     // Auto update — 1 nimishathukku oru thadava + indha tab ku thirumba vandhaa (Add Tour la tour create pannadhu thaanaa varum)
//     const back = () => document.visibilityState === "visible" && (loadTrips(), loadVariants());
//     const tick = setInterval(back, 60 * 1000);
//     window.addEventListener("focus", back);
//     document.addEventListener("visibilitychange", back);
//     return () => {
//       clearInterval(tick);
//       window.removeEventListener("focus", back);
//       document.removeEventListener("visibilitychange", back);
//     };
//   }, [loadTrips, loadVariants]);
//   useEffect(() => {
//     setSkip(false);
//     loadNext(form.variantId);
//   }, [form.variantId, loadNext]);

//   // Refresh — page reload illaama pudhu data (tour create / cancel aanadhu ellaam update aagum). Filter apdiye irukkum.
//   const [refreshing, setRefreshing] = useState(false);
//   const refresh = async () => {
//     setRefreshing(true);
//     await Promise.all([loadVariants(), loadTrips(), form.variantId ? loadNext(form.variantId) : null]);
//     setRefreshing(false);
//     toast.success("Updated with the latest data.");
//   };

//   const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
//   const blocked = next?.blockedBy || ""; // kadaisi trip ku tour illa → adutha code illa
//   const canSkip = next && !next.needsManual && !blocked && next.skipCode !== next.normalCode;
//   const code = next && !blocked ? (next.needsManual ? form.manualCode.trim().toUpperCase() : skip && canSkip ? next.skipCode : next.normalCode) : "";

//   const create = async (e) => {
//     e.preventDefault();
//     if (!form.variantId) return toast.error("Please select a variant.");
//     if (blocked) return toast.error(`Create the tour for ${blocked} in Add Tour first. Then you can create the next costing.`);
//     if (!form.tripStartDate) return toast.error("Please select the trip start date.");
//     if (next?.needsManual && !form.manualCode.trim()) return toast.error("Please enter the first trip code, e.g. AV001.");
//     setSaving(true);
//     const r = await api.post("/costings", { ...form, skipSerial: skip && canSkip });
//     setSaving(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setForm((f) => ({ ...f, tripStartDate: "", vendorStartDate: "", manualCode: "" }));
//     loadNext(form.variantId);
//     loadTrips();
//     loadVariants();

//     setTab("list");
//   };

//   const saveEdit = async () => {
//     const r = await api.patch(`/costings/${edit._id}`, { tripStartDate: edit.tripStartDate, vendorStartDate: edit.vendorStartDate || "" });
//     if (!r.success) return toast.error(r.message);
//     toast.success("Costing updated.");
//     setEdit(null);
//     loadTrips();
//   };

//   const activeVariants = variants.filter((v) => v.active);
//   // Year filter: default — indha varusham (illana trips irukura mudhal varusham)
//   const years = [...new Set((trips || []).map((t) => String(t.tripStartDate || "").slice(0, 4)).filter(Boolean))].sort();
//   const thisYear = todayIST().slice(0, 4);
//   const year = filter.year || "all"; // default: ellaa year um
//   // Date filter: range mode → year from..to + month from..to (ovvoru year kullaiyum; Nov → Feb maadhiri wrap aagum)
//   const inDate = (t) => {
//     const y = String(t.tripStartDate).slice(0, 4);
//     const m = Number(String(t.tripStartDate).slice(5, 7));
//     if (!filter.range) return (year === "all" || y === year) && (!filter.month || m === Number(filter.month));
//     if (filter.fromYear && y < filter.fromYear) return false;
//     if (filter.toYear && y > filter.toYear) return false;
//     const fm = Number(filter.fromMonth) || 0;
//     const tm = Number(filter.toMonth) || 0;
//     if (fm && tm) return fm <= tm ? m >= fm && m <= tm : m >= fm || m <= tm;
//     if (fm) return m >= fm;
//     if (tm) return m <= tm;
//     return true;
//   };
//   const dateRows = (trips || []).filter(inDate).filter((t) => !filter.variants.length || filter.variants.includes(String(t._id)));
//   const shown = dateRows
//     .filter((t) => !filter.status || t.status === filter.status)
//     .filter((t) => `${t.tripCode} ${tripName(t.variantName, t.tripStartDate)}`.toLowerCase().includes(filter.q.trim().toLowerCase()));
//   // Year → month group
//   const groups = [];
//   shown.forEach((t) => {
//     const key = String(t.tripStartDate).slice(0, 7);
//     let g = groups[groups.length - 1];
//     if (!g || g.key !== key) groups.push((g = { key, rows: [] }));
//     g.rows.push(t);
//   });
//   const monthLabel = (key) => `${MONTH_NAMES[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;

//   const selVariant = variants.find((v) => v._id === form.variantId);
//   const previewName = selVariant ? tripName(selVariant.name, form.tripStartDate) : "";
//   const yearRows = dateRows;
//   // Search tour list — ovvoru trip (costing) um thani: "NEP01 · NEPAL ANMEEGA YATRA DEC 2026" (Task Scheduler maadhiri)
//   const variantOpts = (trips || [])
//     .filter(inDate)
//     .sort((a, b) => String(a.tripStartDate).localeCompare(String(b.tripStartDate)) || String(a.tripCode).localeCompare(String(b.tripCode)))
//     .map((t) => ({
//       value: String(t._id),
//       text: `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`,
//       sub: `Trip starts ${fmtDay(t.tripStartDate)}${t.vendorStartDate ? ` · Vendor starts ${fmtDay(t.vendorStartDate)}` : ""}${t.status === "Cancelled" ? " · Cancelled" : ""}`,
//     }));
//   const rangeLabel = filter.range
//     ? [
//         filter.fromYear || filter.toYear ? `${filter.fromYear || "…"}–${filter.toYear || "…"}` : "all years",
//         filter.fromMonth || filter.toMonth ? `${MONTH_NAMES[(Number(filter.fromMonth) || 1) - 1].slice(0, 3)}–${MONTH_NAMES[(Number(filter.toMonth) || 12) - 1].slice(0, 3)}` : "",
//       ].filter(Boolean).join(" · ")
//     : `${year === "all" ? "all years" : year}${filter.month ? ` · ${MONTH_NAMES[Number(filter.month) - 1].slice(0, 3)}` : ""}`;
//   const isFiltered = JSON.stringify({ ...filter, year: filter.year }) !== JSON.stringify(EMPTY_F);
//   const countBy = (st) => yearRows.filter((t) => st.includes(t.status)).length;
//   // New costing form la edhavadhu pottirundhaa / Edit open la irundhaa — page vittu pogumbodhu kekkum
//   const formDirty = !!(form.variantId || form.tripStartDate || form.vendorStartDate || form.manualCode);
//   const { leaveModal, guardTab } = useLeaveGuard(formDirty || !!edit, "Tour Costing");

//   return (
//     <Page icon={Calculator} accent="emerald" title="Tour Costing" subtitle="Create a trip for a variant. Its trip code and start date are used when you add the tour.">
//       <PageToasts />
//       <Tabs
//         value={tab}
//         onChange={(k) => guardTab(() => setTab(k), tab === "new" && formDirty)}
//         tabs={[
//           { key: "new", label: "New costing", icon: Plus },
//           { key: "list", label: "All costings", icon: CalendarDays, count: trips ? trips.length : undefined },
//         ]}
//       />

//       {tab === "new" && (
//         <form onSubmit={create} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
//           <Card title="Trip details" subtitle="Pick the tour and its dates.">
//             <div className="space-y-5">
//               <Field label="Variant (tour name)">
//                 <select className={inputCls} value={form.variantId} onChange={set("variantId")}>
//                   <option value="">Select variant</option>
//                   {activeVariants.map((v) => (
//                     <option key={v._id} value={v._id}>
//                       {v.name}
//                       {v.code ? ` (${v.code})` : ""}
//                     </option>
//                   ))}
//                 </select>
//               </Field>
//               <div className="grid gap-5 sm:grid-cols-2">
//                 <Field label="Trip start date" hint="Task reminders count back from this date.">
//                   <input type="date" className={inputCls} value={form.tripStartDate} onChange={set("tripStartDate")} />
//                 </Field>
//                 <Field label="Vendor start date" hint="Optional.">
//                   <input type="date" className={inputCls} value={form.vendorStartDate} onChange={set("vendorStartDate")} />
//                 </Field>
//               </div>
//               {next?.needsManual && (
//                 <Field label="First trip code" hint="First trip for this variant. Type the letters and the number the way you want it, e.g. NEP01 or AV012. Next trips keep the same digits (NEP02, NEP03… after NEP99 comes NEP100).">
//                   <input className={`${inputCls} font-mono uppercase tracking-wider`} value={form.manualCode} onChange={set("manualCode")} placeholder="NEP01" maxLength={10} />
//                 </Field>
//               )}
//             </div>
//           </Card>

//           {/* Trip ticket — the code that will be created */}
//           <div className="flex flex-col gap-4">
//             <div className="overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_rgba(13,148,136,0.18)] ring-1 ring-teal-100">
//               <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 px-5 py-5 text-white">
//                 <p className="text-[12.5px] font-medium text-white/85">Trip code</p>
//                 <p className="mt-1 font-mono text-[40px] font-bold leading-none tracking-wider">
//                   {code || <span className="text-white/50">— — —</span>}
//                 </p>
//               </div>
//               <div className="relative border-t-2 border-dashed border-gray-200">
//                 <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-gray-50 ring-1 ring-gray-200" aria-hidden="true" />
//                 <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-gray-50 ring-1 ring-gray-200" aria-hidden="true" />
//               </div>
//               <dl className="space-y-3 px-5 py-4 text-[14px]">
//                 <div>
//                   <dt className="text-[12.5px] text-gray-500">Tour name</dt>
//                   <dd className="font-semibold text-gray-900">{previewName || <span className="font-normal text-gray-400">Select a variant</span>}</dd>
//                 </div>
//                 <div className="grid grid-cols-2 gap-3">
//                   <div>
//                     <dt className="text-[12.5px] text-gray-500">Trip starts</dt>
//                     <dd className="font-semibold text-gray-900">{form.tripStartDate ? fmtDay(form.tripStartDate) : <span className="font-normal text-gray-400">—</span>}</dd>
//                   </div>
//                   <div>
//                     <dt className="text-[12.5px] text-gray-500">Vendor starts</dt>
//                     <dd className="font-semibold text-gray-900">{form.vendorStartDate ? fmtDay(form.vendorStartDate) : <span className="font-normal text-gray-400">—</span>}</dd>
//                   </div>
//                 </div>
//                 {next && !next.needsManual && (
//                   <div>
//                     <dt className="text-[12.5px] text-gray-500">Last trip</dt>
//                     <dd className="flex flex-wrap items-center gap-2 text-gray-800">
//                       {next.lastTrip ? (
//                         <>
//                           <span className="font-mono font-semibold">{next.lastTrip.tripCode}</span>
//                           <TripStatus status={next.lastTrip.status} />
//                         </>
//                       ) : (
//                         "—"
//                       )}
//                     </dd>
//                   </div>
//                 )}
//               </dl>
//               {blocked && (
//                 <div className="mx-5 mb-4 rounded-xl bg-red-50 px-3 py-2.5 text-[13.5px] text-red-800 ring-1 ring-red-200">
//                   <b>{blocked}</b> has no tour yet. Create its tour in <b>Add Tour</b> first. Then the next trip code will be ready.
//                 </div>
//               )}
//               {canSkip && (
//                 <div className="px-5 pb-4">
//                   <button
//                     type="button"
//                     onClick={() => setSkip((v) => !v)}
//                     aria-pressed={skip}
//                     className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-[13.5px] font-semibold transition-colors ${
//                       skip ? "border-amber-300 bg-amber-50 text-amber-800" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
//                     }`}
//                   >
//                     <SkipForward size={15} />
//                     {skip ? `Skipping serial. Use ${next.normalCode} instead` : `Skip serial and use ${next.skipCode}`}
//                   </button>
//                 </div>
//               )}
//             </div>
//             <Btn type="submit" className="w-full py-3 text-[15px]" disabled={saving || !form.variantId || !!blocked}>
//               {saving ? "Creating…" : code ? `Create costing ${code}` : "Create costing"}
//             </Btn>
//           </div>
//         </form>
//       )}

//       {tab === "list" && (
//         <div className="space-y-5">
//           <div className="grid gap-2.5 rounded-2xl border border-gray-200 bg-white p-3 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:grid-cols-2 lg:grid-cols-[150px_1.4fr_1.4fr_1fr]">
//             <button
//               type="button"
//               onClick={() => setFilter((f) => ({ ...f, range: !f.range }))}
//               aria-pressed={filter.range}
//               className={`flex h-[46px] items-center justify-center gap-2 rounded-xl border text-[14px] font-semibold ${filter.range ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}
//             >
//               <CalendarDays size={16} /> {filter.range ? "Range on" : "Use range"}
//             </button>
//             {!filter.range ? (
//               <>
//                 <select className={inputCls} value={year} onChange={(e) => setFilter((f) => ({ ...f, year: e.target.value }))} aria-label="Year">
//                   <option value="all">All years</option>
//                   {years.map((y) => (
//                     <option key={y} value={y}>{y}</option>
//                   ))}
//                 </select>
//                 <select className={inputCls} value={filter.month} onChange={(e) => setFilter((f) => ({ ...f, month: e.target.value }))} aria-label="Month">
//                   <option value="">All months</option>
//                   {MONTH_NAMES.map((m, i) => (
//                     <option key={m} value={i + 1}>{m}</option>
//                   ))}
//                 </select>
//               </>
//             ) : (
//               <>
//                 <div className="grid grid-cols-2 gap-2">
//                   <select className={`${inputCls} !px-2.5`} value={filter.fromYear} onChange={(e) => setFilter((f) => ({ ...f, fromYear: e.target.value }))} aria-label="Year from">
//                     <option value="">Year from</option>
//                     {years.map((y) => <option key={y} value={y}>{y}</option>)}
//                   </select>
//                   <select className={`${inputCls} !px-2.5`} value={filter.toYear} onChange={(e) => setFilter((f) => ({ ...f, toYear: e.target.value }))} aria-label="Year to">
//                     <option value="">Year to</option>
//                     {years.filter((y) => !filter.fromYear || y >= filter.fromYear).map((y) => <option key={y} value={y}>{y}</option>)}
//                   </select>
//                 </div>
//                 <div className="grid grid-cols-2 gap-2">
//                   <select className={`${inputCls} !px-2.5`} value={filter.fromMonth} onChange={(e) => setFilter((f) => ({ ...f, fromMonth: e.target.value }))} aria-label="Month from">
//                     <option value="">Month from</option>
//                     {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}
//                   </select>
//                   <select className={`${inputCls} !px-2.5`} value={filter.toMonth} onChange={(e) => setFilter((f) => ({ ...f, toMonth: e.target.value }))} aria-label="Month to">
//                     <option value="">Month to</option>
//                     {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}
//                   </select>
//                 </div>
//               </>
//             )}
//             <select className={inputCls} value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))} aria-label="Status">
//               <option value="">All status</option>
//               {Object.entries(TRIP_STATUS).map(([k, v]) => (
//                 <option key={k} value={k}>{v.label}</option>
//               ))}
//             </select>
//             {/* Line 2 — Search tour (Task Scheduler maadhiri: type → list → click → chip) · Clear */}
//             <div className="flex flex-wrap gap-2.5 sm:col-span-2 lg:col-span-4">
//               <SearchPick
//                 className="basis-full sm:basis-auto"
//                 placeholder="Search tour..."
//                 options={variantOpts}
//                 value={filter.variants}
//                 onChange={(list) => setFilter((f) => ({ ...f, variants: list }))}
//               />
//               <Btn kind="light" className="flex-1 sm:flex-none" disabled={!isFiltered} onClick={() => setFilter(EMPTY_F)}>
//                 <X size={15} /> Clear
//               </Btn>
//               <Btn kind="light" className="flex-1 sm:flex-none" disabled={refreshing} onClick={refresh} title="Load the latest costings">
//                 <RefreshCw size={15} className={refreshing ? "animate-spin motion-reduce:animate-none" : ""} /> {refreshing ? "Refreshing…" : "Refresh"}
//               </Btn>
//             </div>
//             <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2 lg:col-span-4">
//               <PickChips allText="All trips" options={variantOpts} value={filter.variants} onChange={(list) => setFilter((f) => ({ ...f, variants: list }))} />
//             </div>
//           </div>

//           {trips && yearRows.length > 0 && (
//             <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
//               <Stat tone="sky" value={yearRows.length} label={`Trips · ${rangeLabel}`} />
//               <Stat tone="green" value={countBy(["Available", "Booking Closed", "Unavailable"])} label="Tour created" />
//               <Stat tone="amber" value={countBy(["Not linked", "Tour deleted"])} label="No tour yet" />
//               <Stat tone="red" value={countBy(["Cancelled"])} label="Cancelled" />
//             </div>
//           )}

//           {!trips ? (
//             <Loading />
//           ) : !groups.length ? (
//             <Empty>{trips.length ? "No costings match these filters." : "No costings yet. Create one in the New costing tab."}</Empty>
//           ) : (
//             groups.map((g) => {
//               const mc = PALETTE[(Number(g.key.slice(5, 7)) - 1) % PALETTE.length];
//               return (
//               <section key={g.key} aria-label={monthLabel(g.key)} className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
//                 <span className={`absolute inset-y-0 left-0 w-1.5 ${mc.bar}`} aria-hidden="true" />
//                 <h3 className={`flex items-center justify-between px-5 py-3 sm:px-6 ${mc.head}`}>
//                   <span className="text-[16px] font-bold">{monthLabel(g.key)}</span>
//                   <span className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-bold ${mc.chip}`}>
//                     {g.rows.length} trip{g.rows.length === 1 ? "" : "s"}
//                   </span>
//                 </h3>
//                 <ul className="divide-y divide-gray-100">
//                   {g.rows.map((t) => {
//                     return (
//                       <li key={t._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 pl-5 pr-4 hover:bg-gray-50/60 sm:gap-x-5 sm:pl-6 sm:pr-5">
//                         <div className={`w-24 shrink-0 sm:w-28 rounded-xl px-2 py-2 text-center ring-1 ${mc.ring} ${mc.head}`}>
//                           <p className="font-mono text-[16px] font-bold leading-tight">{t.tripCode}</p>
//                           {(t.manualCode || t.skippedSerial) && (
//                             <p className="mt-0.5 text-[11px] font-semibold opacity-80">{t.manualCode ? "First trip" : "Serial skipped"}</p>
//                           )}
//                         </div>
//                         <div className="min-w-[8rem] flex-1 basis-[calc(100%-8rem)] lg:basis-0">
//                           <p className="break-words text-[15px] font-semibold text-gray-900 lg:truncate">{tripName(t.variantName, t.tripStartDate)}</p>
//                         </div>
//                         <div className="w-full text-[13px] text-gray-500 sm:w-[calc(25%-1rem)] lg:w-36">
//                           Trip starts
//                           <p className={`font-bold ${mc.text}`}>{fmtDay(t.tripStartDate)}</p>
//                         </div>
//                         <div className="w-full text-[13px] text-gray-500 sm:w-[calc(25%-1rem)] lg:w-36">
//                           Vendor starts
//                           <p className="font-semibold text-gray-800">{fmtDay(t.vendorStartDate)}</p>
//                         </div>
//                         <div className="flex-1 lg:w-36 lg:flex-none"><TripStatus status={t.status} /></div>
//                         <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setEdit({ _id: t._id, tripCode: t.tripCode, tripStartDate: t.tripStartDate, vendorStartDate: t.vendorStartDate || "" })}>
//                           <Pencil size={14} /> Dates
//                         </Btn>
//                       </li>
//                     );
//                   })}
//                 </ul>
//               </section>
//               );
//             })
//           )}
//         </div>
//       )}

//       {edit && (
//         <Modal
//           title={`Change dates · ${edit.tripCode}`}
//           onClose={() => setEdit(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setEdit(null)}>Cancel</Btn>
//               <Btn onClick={saveEdit}>Save dates</Btn>
//             </>
//           }
//         >
//           <Field label="Trip start date" hint="The tour's Trip Start Date and staff reminder dates change too. Tasks whose date was changed by hand keep that date.">
//             <input type="date" className={inputCls} value={edit.tripStartDate} onChange={(e) => setEdit({ ...edit, tripStartDate: e.target.value })} />
//           </Field>
//           <Field label="Vendor start date">
//             <input type="date" className={inputCls} value={edit.vendorStartDate} onChange={(e) => setEdit({ ...edit, vendorStartDate: e.target.value })} />
//           </Field>
//         </Modal>
//       )}
//       {leaveModal}
//     </Page>
//   );
// }


// pages/TaskPlanner/TourCosting.jsx — /tour-costing
// Variant + trip start date + vendor start date → trip code (mudhal manual, apram auto).
// Mudhal code la letter um podalaam (NEP01A) — pazhaya tour cancel aagi irundhaa.
// Inga create aana trip, Add Tour page la dropdown la varum.
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Pencil, Search, SkipForward, Calculator, Plus, CalendarDays, X, RefreshCw } from "lucide-react";
import { useTpApi, Page, Card, Tabs, Field, inputCls, Btn, TripStatus, TRIP_STATUS, Empty, Loading, Modal, PageToasts, fmtDay, todayIST, Stat, PALETTE, SearchPick, PickChips, useLeaveGuard } from "./tpShared";

// "AGRA VARANASI FEB 2027" — tour name + trip start month & year
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const tripName = (variantName, day) => {
  const m = /^(\d{4})-(\d{2})/.exec(day || "");
  return m ? `${variantName} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : variantName;
};

export default function TourCosting() {
  const api = useTpApi();
  const [variants, setVariants] = useState([]);
  const [form, setForm] = useState({ variantId: "", tripStartDate: "", vendorStartDate: "", manualCode: "" });
  const [skip, setSkip] = useState(false);
  const [next, setNext] = useState(null); // next-code response
  const [saving, setSaving] = useState(false);
  const [trips, setTrips] = useState(null);
  // Sales dashboard maadhiri: Use range → From/To year + From/To month · Variant (checkbox, pala) · Status · Search
  const EMPTY_F = { year: "", month: "", range: false, fromYear: "", toYear: "", fromMonth: "", toMonth: "", variants: [], status: "", q: "" };
  const [filter, setFilter] = useState(EMPTY_F);
  const [edit, setEdit] = useState(null);
  const [tab, setTab] = useState("new"); // "new" = New costing (first), "list" = All costings

  const loadVariants = useCallback(async () => {
    const r = await api.get("/variants");
    if (r.success) setVariants(r.data);
    else toast.error(r.message);
  }, [api]);

  const loadTrips = useCallback(async () => {
    const r = await api.get("/costings");
    if (r.success) setTrips(r.data);
    else {
      setTrips([]);
      toast.error(r.message);
    }
  }, [api]);

  const loadNext = useCallback(
    async (variantId) => {
      if (!variantId) return setNext(null);
      const r = await api.get("/costings/next-code", { variantId });
      setNext(r.success ? r.data : null);
      if (!r.success) toast.error(r.message);
    },
    [api],
  );

  useEffect(() => {
    loadVariants();
  }, [loadVariants]);
  useEffect(() => {
    loadTrips();
    // Auto update — 1 nimishathukku oru thadava + indha tab ku thirumba vandhaa (Add Tour la tour create pannadhu thaanaa varum)
    const back = () => document.visibilityState === "visible" && (loadTrips(), loadVariants());
    const tick = setInterval(back, 60 * 1000);
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", back);
    return () => {
      clearInterval(tick);
      window.removeEventListener("focus", back);
      document.removeEventListener("visibilitychange", back);
    };
  }, [loadTrips, loadVariants]);
  useEffect(() => {
    setSkip(false);
    loadNext(form.variantId);
  }, [form.variantId, loadNext]);

  // Refresh — page reload illaama pudhu data (tour create / cancel aanadhu ellaam update aagum). Filter apdiye irukkum.
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([loadVariants(), loadTrips(), form.variantId ? loadNext(form.variantId) : null]);
    setRefreshing(false);
    toast.success("Updated with the latest data.");
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const blocked = next?.blockedBy || ""; // kadaisi trip ku tour illa → adutha code illa
  const canSkip = next && !next.needsManual && !blocked && next.skipCode !== next.normalCode;
  const code = next && !blocked ? (next.needsManual ? form.manualCode.trim().toUpperCase() : skip && canSkip ? next.skipCode : next.normalCode) : "";

  const create = async (e) => {
    e.preventDefault();
    if (!form.variantId) return toast.error("Please select a variant.");
    if (blocked) return toast.error(`Create the tour for ${blocked} in Add Tour first. Then you can create the next costing.`);
    if (!form.tripStartDate) return toast.error("Please select the trip start date.");
    if (next?.needsManual && !form.manualCode.trim()) return toast.error("Please enter the first trip code, e.g. AV001 or NEP01A.");
    setSaving(true);
    const r = await api.post("/costings", { ...form, skipSerial: skip && canSkip });
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setForm((f) => ({ ...f, tripStartDate: "", vendorStartDate: "", manualCode: "" }));
    loadNext(form.variantId);
    loadTrips();
    loadVariants();

    setTab("list");
  };

  const saveEdit = async () => {
    const r = await api.patch(`/costings/${edit._id}`, { tripStartDate: edit.tripStartDate, vendorStartDate: edit.vendorStartDate || "" });
    if (!r.success) return toast.error(r.message);
    toast.success("Costing updated.");
    setEdit(null);
    loadTrips();
  };

  const activeVariants = variants.filter((v) => v.active);
  // Year filter: default — indha varusham (illana trips irukura mudhal varusham)
  const years = [...new Set((trips || []).map((t) => String(t.tripStartDate || "").slice(0, 4)).filter(Boolean))].sort();
  const thisYear = todayIST().slice(0, 4);
  const year = filter.year || "all"; // default: ellaa year um
  // Date filter: range mode → year from..to + month from..to (ovvoru year kullaiyum; Nov → Feb maadhiri wrap aagum)
  const inDate = (t) => {
    const y = String(t.tripStartDate).slice(0, 4);
    const m = Number(String(t.tripStartDate).slice(5, 7));
    if (!filter.range) return (year === "all" || y === year) && (!filter.month || m === Number(filter.month));
    if (filter.fromYear && y < filter.fromYear) return false;
    if (filter.toYear && y > filter.toYear) return false;
    const fm = Number(filter.fromMonth) || 0;
    const tm = Number(filter.toMonth) || 0;
    if (fm && tm) return fm <= tm ? m >= fm && m <= tm : m >= fm || m <= tm;
    if (fm) return m >= fm;
    if (tm) return m <= tm;
    return true;
  };
  const dateRows = (trips || []).filter(inDate).filter((t) => !filter.variants.length || filter.variants.includes(String(t._id)));
  const shown = dateRows
    .filter((t) => !filter.status || t.status === filter.status)
    .filter((t) => `${t.tripCode} ${tripName(t.variantName, t.tripStartDate)}`.toLowerCase().includes(filter.q.trim().toLowerCase()));
  // Year → month group
  const groups = [];
  shown.forEach((t) => {
    const key = String(t.tripStartDate).slice(0, 7);
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) groups.push((g = { key, rows: [] }));
    g.rows.push(t);
  });
  const monthLabel = (key) => `${MONTH_NAMES[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;

  const selVariant = variants.find((v) => v._id === form.variantId);
  const previewName = selVariant ? tripName(selVariant.name, form.tripStartDate) : "";
  const yearRows = dateRows;
  // Search tour list — ovvoru trip (costing) um thani: "NEP01 · NEPAL ANMEEGA YATRA DEC 2026" (Task Scheduler maadhiri)
  const variantOpts = (trips || [])
    .filter(inDate)
    .sort((a, b) => String(a.tripStartDate).localeCompare(String(b.tripStartDate)) || String(a.tripCode).localeCompare(String(b.tripCode)))
    .map((t) => ({
      value: String(t._id),
      text: `${t.tripCode} · ${tripName(t.variantName, t.tripStartDate)}`,
      sub: `Trip starts ${fmtDay(t.tripStartDate)}${t.vendorStartDate ? ` · Vendor starts ${fmtDay(t.vendorStartDate)}` : ""}${t.status === "Cancelled" ? " · Cancelled" : ""}`,
    }));
  const rangeLabel = filter.range
    ? [
        filter.fromYear || filter.toYear ? `${filter.fromYear || "…"}–${filter.toYear || "…"}` : "all years",
        filter.fromMonth || filter.toMonth ? `${MONTH_NAMES[(Number(filter.fromMonth) || 1) - 1].slice(0, 3)}–${MONTH_NAMES[(Number(filter.toMonth) || 12) - 1].slice(0, 3)}` : "",
      ].filter(Boolean).join(" · ")
    : `${year === "all" ? "all years" : year}${filter.month ? ` · ${MONTH_NAMES[Number(filter.month) - 1].slice(0, 3)}` : ""}`;
  const isFiltered = JSON.stringify({ ...filter, year: filter.year }) !== JSON.stringify(EMPTY_F);
  const countBy = (st) => yearRows.filter((t) => st.includes(t.status)).length;
  // New costing form la edhavadhu pottirundhaa / Edit open la irundhaa — page vittu pogumbodhu kekkum
  const formDirty = !!(form.variantId || form.tripStartDate || form.vendorStartDate || form.manualCode);
  const { leaveModal, guardTab } = useLeaveGuard(formDirty || !!edit, "Tour Costing");

  return (
    <Page icon={Calculator} accent="emerald" title="Tour Costing" subtitle="Create a trip for a variant. Its trip code and start date are used when you add the tour.">
      <PageToasts />
      <Tabs
        value={tab}
        onChange={(k) => guardTab(() => setTab(k), tab === "new" && formDirty)}
        tabs={[
          { key: "new", label: "New costing", icon: Plus },
          { key: "list", label: "All costings", icon: CalendarDays, count: trips ? trips.length : undefined },
        ]}
      />

      {tab === "new" && (
        <form onSubmit={create} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <Card title="Trip details" subtitle="Pick the tour and its dates.">
            <div className="space-y-5">
              <Field label="Variant (tour name)">
                <select className={inputCls} value={form.variantId} onChange={set("variantId")}>
                  <option value="">Select variant</option>
                  {activeVariants.map((v) => (
                    <option key={v._id} value={v._id}>
                      {v.name}
                      {v.code ? ` (${v.code})` : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Trip start date" hint="Task reminders count back from this date.">
                  <input type="date" className={inputCls} value={form.tripStartDate} onChange={set("tripStartDate")} />
                </Field>
                <Field label="Vendor start date" hint="Optional.">
                  <input type="date" className={inputCls} value={form.vendorStartDate} onChange={set("vendorStartDate")} />
                </Field>
              </div>
              {next?.needsManual && (
                <Field label="First trip code" hint="First trip for this variant. Type the letters and the number the way you want it, e.g. NEP01 or AV012. If an old tour with that number was cancelled, add a letter at the end, e.g. NEP01A. Next trips keep the same digits (NEP02, NEP03… after NEP99 comes NEP100). If a trip is cancelled, the next one gets the next letter (NEP01A → NEP01B).">
                  <input className={`${inputCls} font-mono uppercase tracking-wider`} value={form.manualCode} onChange={set("manualCode")} placeholder="NEP01 or NEP01A" maxLength={12} />
                </Field>
              )}
            </div>
          </Card>

          {/* Trip ticket — the code that will be created */}
          <div className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_rgba(13,148,136,0.18)] ring-1 ring-teal-100">
              <div className="bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 px-5 py-5 text-white">
                <p className="text-[12.5px] font-medium text-white/85">Trip code</p>
                <p className="mt-1 font-mono text-[40px] font-bold leading-none tracking-wider">
                  {code || <span className="text-white/50">— — —</span>}
                </p>
              </div>
              <div className="relative border-t-2 border-dashed border-gray-200">
                <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-gray-50 ring-1 ring-gray-200" aria-hidden="true" />
                <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-gray-50 ring-1 ring-gray-200" aria-hidden="true" />
              </div>
              <dl className="space-y-3 px-5 py-4 text-[14px]">
                <div>
                  <dt className="text-[12.5px] text-gray-500">Tour name</dt>
                  <dd className="font-semibold text-gray-900">{previewName || <span className="font-normal text-gray-400">Select a variant</span>}</dd>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-[12.5px] text-gray-500">Trip starts</dt>
                    <dd className="font-semibold text-gray-900">{form.tripStartDate ? fmtDay(form.tripStartDate) : <span className="font-normal text-gray-400">—</span>}</dd>
                  </div>
                  <div>
                    <dt className="text-[12.5px] text-gray-500">Vendor starts</dt>
                    <dd className="font-semibold text-gray-900">{form.vendorStartDate ? fmtDay(form.vendorStartDate) : <span className="font-normal text-gray-400">—</span>}</dd>
                  </div>
                </div>
                {next && !next.needsManual && (
                  <div>
                    <dt className="text-[12.5px] text-gray-500">Last trip</dt>
                    <dd className="flex flex-wrap items-center gap-2 text-gray-800">
                      {next.lastTrip ? (
                        <>
                          <span className="font-mono font-semibold">{next.lastTrip.tripCode}</span>
                          <TripStatus status={next.lastTrip.status} />
                        </>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </div>
                )}
              </dl>
              {blocked && (
                <div className="mx-5 mb-4 rounded-xl bg-red-50 px-3 py-2.5 text-[13.5px] text-red-800 ring-1 ring-red-200">
                  <b>{blocked}</b> has no tour yet. Create its tour in <b>Add Tour</b> first. Then the next trip code will be ready.
                </div>
              )}
              {canSkip && (
                <div className="px-5 pb-4">
                  <button
                    type="button"
                    onClick={() => setSkip((v) => !v)}
                    aria-pressed={skip}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-[13.5px] font-semibold transition-colors ${
                      skip ? "border-amber-300 bg-amber-50 text-amber-800" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <SkipForward size={15} />
                    {skip ? `Skipping serial. Use ${next.normalCode} instead` : `Skip serial and use ${next.skipCode}`}
                  </button>
                </div>
              )}
            </div>
            <Btn type="submit" className="w-full py-3 text-[15px]" disabled={saving || !form.variantId || !!blocked}>
              {saving ? "Creating…" : code ? `Create costing ${code}` : "Create costing"}
            </Btn>
          </div>
        </form>
      )}

      {tab === "list" && (
        <div className="space-y-5">
          <div className="grid gap-2.5 rounded-2xl border border-gray-200 bg-white p-3 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:grid-cols-2 lg:grid-cols-[150px_1.4fr_1.4fr_1fr]">
            <button
              type="button"
              onClick={() => setFilter((f) => ({ ...f, range: !f.range }))}
              aria-pressed={filter.range}
              className={`flex h-[46px] items-center justify-center gap-2 rounded-xl border text-[14px] font-semibold ${filter.range ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}
            >
              <CalendarDays size={16} /> {filter.range ? "Range on" : "Use range"}
            </button>
            {!filter.range ? (
              <>
                <select className={inputCls} value={year} onChange={(e) => setFilter((f) => ({ ...f, year: e.target.value }))} aria-label="Year">
                  <option value="all">All years</option>
                  {years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <select className={inputCls} value={filter.month} onChange={(e) => setFilter((f) => ({ ...f, month: e.target.value }))} aria-label="Month">
                  <option value="">All months</option>
                  {MONTH_NAMES.map((m, i) => (
                    <option key={m} value={i + 1}>{m}</option>
                  ))}
                </select>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <select className={`${inputCls} !px-2.5`} value={filter.fromYear} onChange={(e) => setFilter((f) => ({ ...f, fromYear: e.target.value }))} aria-label="Year from">
                    <option value="">Year from</option>
                    {years.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <select className={`${inputCls} !px-2.5`} value={filter.toYear} onChange={(e) => setFilter((f) => ({ ...f, toYear: e.target.value }))} aria-label="Year to">
                    <option value="">Year to</option>
                    {years.filter((y) => !filter.fromYear || y >= filter.fromYear).map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select className={`${inputCls} !px-2.5`} value={filter.fromMonth} onChange={(e) => setFilter((f) => ({ ...f, fromMonth: e.target.value }))} aria-label="Month from">
                    <option value="">Month from</option>
                    {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}
                  </select>
                  <select className={`${inputCls} !px-2.5`} value={filter.toMonth} onChange={(e) => setFilter((f) => ({ ...f, toMonth: e.target.value }))} aria-label="Month to">
                    <option value="">Month to</option>
                    {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m.slice(0, 3)}</option>)}
                  </select>
                </div>
              </>
            )}
            <select className={inputCls} value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))} aria-label="Status">
              <option value="">All status</option>
              {Object.entries(TRIP_STATUS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            {/* Line 2 — Search tour (Task Scheduler maadhiri: type → list → click → chip) · Clear */}
            <div className="flex flex-wrap gap-2.5 sm:col-span-2 lg:col-span-4">
              <SearchPick
                className="basis-full sm:basis-auto"
                placeholder="Search tour..."
                options={variantOpts}
                value={filter.variants}
                onChange={(list) => setFilter((f) => ({ ...f, variants: list }))}
              />
              <Btn kind="light" className="flex-1 sm:flex-none" disabled={!isFiltered} onClick={() => setFilter(EMPTY_F)}>
                <X size={15} /> Clear
              </Btn>
              <Btn kind="light" className="flex-1 sm:flex-none" disabled={refreshing} onClick={refresh} title="Load the latest costings">
                <RefreshCw size={15} className={refreshing ? "animate-spin motion-reduce:animate-none" : ""} /> {refreshing ? "Refreshing…" : "Refresh"}
              </Btn>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2 lg:col-span-4">
              <PickChips allText="All trips" options={variantOpts} value={filter.variants} onChange={(list) => setFilter((f) => ({ ...f, variants: list }))} />
            </div>
          </div>

          {trips && yearRows.length > 0 && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat tone="sky" value={yearRows.length} label={`Trips · ${rangeLabel}`} />
              <Stat tone="green" value={countBy(["Available", "Booking Closed", "Unavailable"])} label="Tour created" />
              <Stat tone="amber" value={countBy(["Not linked", "Tour deleted"])} label="No tour yet" />
              <Stat tone="red" value={countBy(["Cancelled"])} label="Cancelled" />
            </div>
          )}

          {!trips ? (
            <Loading />
          ) : !groups.length ? (
            <Empty>{trips.length ? "No costings match these filters." : "No costings yet. Create one in the New costing tab."}</Empty>
          ) : (
            groups.map((g) => {
              const mc = PALETTE[(Number(g.key.slice(5, 7)) - 1) % PALETTE.length];
              return (
              <section key={g.key} aria-label={monthLabel(g.key)} className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
                <span className={`absolute inset-y-0 left-0 w-1.5 ${mc.bar}`} aria-hidden="true" />
                <h3 className={`flex items-center justify-between px-5 py-3 sm:px-6 ${mc.head}`}>
                  <span className="text-[16px] font-bold">{monthLabel(g.key)}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-bold ${mc.chip}`}>
                    {g.rows.length} trip{g.rows.length === 1 ? "" : "s"}
                  </span>
                </h3>
                <ul className="divide-y divide-gray-100">
                  {g.rows.map((t) => {
                    return (
                      <li key={t._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 pl-5 pr-4 hover:bg-gray-50/60 sm:gap-x-5 sm:pl-6 sm:pr-5">
                        <div className={`w-24 shrink-0 sm:w-28 rounded-xl px-2 py-2 text-center ring-1 ${mc.ring} ${mc.head}`}>
                          <p className="font-mono text-[16px] font-bold leading-tight">{t.tripCode}</p>
                          {(t.manualCode || t.skippedSerial) && (
                            <p className="mt-0.5 text-[11px] font-semibold opacity-80">{t.manualCode ? "First trip" : "Serial skipped"}</p>
                          )}
                        </div>
                        <div className="min-w-[8rem] flex-1 basis-[calc(100%-8rem)] lg:basis-0">
                          <p className="break-words text-[15px] font-semibold text-gray-900 lg:truncate">{tripName(t.variantName, t.tripStartDate)}</p>
                        </div>
                        <div className="w-full text-[13px] text-gray-500 sm:w-[calc(25%-1rem)] lg:w-36">
                          Trip starts
                          <p className={`font-bold ${mc.text}`}>{fmtDay(t.tripStartDate)}</p>
                        </div>
                        <div className="w-full text-[13px] text-gray-500 sm:w-[calc(25%-1rem)] lg:w-36">
                          Vendor starts
                          <p className="font-semibold text-gray-800">{fmtDay(t.vendorStartDate)}</p>
                        </div>
                        <div className="flex-1 lg:w-36 lg:flex-none"><TripStatus status={t.status} /></div>
                        <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setEdit({ _id: t._id, tripCode: t.tripCode, tripStartDate: t.tripStartDate, vendorStartDate: t.vendorStartDate || "" })}>
                          <Pencil size={14} /> Dates
                        </Btn>
                      </li>
                    );
                  })}
                </ul>
              </section>
              );
            })
          )}
        </div>
      )}

      {edit && (
        <Modal
          title={`Change dates · ${edit.tripCode}`}
          onClose={() => setEdit(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setEdit(null)}>Cancel</Btn>
              <Btn onClick={saveEdit}>Save dates</Btn>
            </>
          }
        >
          <Field label="Trip start date" hint="The tour's Trip Start Date and staff reminder dates change too. Tasks whose date was changed by hand keep that date.">
            <input type="date" className={inputCls} value={edit.tripStartDate} onChange={(e) => setEdit({ ...edit, tripStartDate: e.target.value })} />
          </Field>
          <Field label="Vendor start date">
            <input type="date" className={inputCls} value={edit.vendorStartDate} onChange={(e) => setEdit({ ...edit, vendorStartDate: e.target.value })} />
          </Field>
        </Modal>
      )}
      {leaveModal}
    </Page>
  );
}
