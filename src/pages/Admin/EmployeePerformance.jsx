// // // // // ════════════════════════════════════════════════════════════════
// // // // //  EmployeePerformance.jsx — Admin panel (CEO tab) — SIMPLE scorecard
// // // // //  Mela oru employee select → avangaludhu mattum:
// // // // //    Tickets  : Raise / View Tickets page la varra adhe status cards + tabs
// // // // //    Bookings : Tour Bookings maadhiri status + amount cards
// // // // //    FIT      : FIT Enquiries page la varra stage cards (FitPerformance.jsx la)
// // // // //  Card click pannaa keezha list andha status ku filter aagum.
// // // // //  API: GET /api/touradmin/<api>?tab=&employee=&from=&to=
// // // // // ════════════════════════════════════════════════════════════════
// // // // import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
// // // // import axios from "axios";
// // // // import { ColumnFilter } from "../../components/TicketFilters"; // ticket page la irukkura header funnel filter
// // // // import { toast } from "react-toastify";
// // // // import { TourAdminContext } from "../../context/TourAdminContext"; // ⚙️ path check pannunga

// // // // // ─── Dates ───
// // // // const pad = (n) => String(n).padStart(2, "0");
// // // // const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// // // // const PRESETS = [
// // // //   { key: "all", label: "All time", range: () => ["", ""] },
// // // //   { key: "month", label: "This month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth(), 1)), ymd(t)]; } },
// // // //   { key: "last", label: "Last month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth() - 1, 1)), ymd(new Date(t.getFullYear(), t.getMonth(), 0))]; } },
// // // //   { key: "year", label: "This year", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), 0, 1)), ymd(t)]; } },
// // // // ];
// // // // const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
// // // // const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

// // // // // ─── Status cards (ticket page / FIT page la irukkura adhe colours) ───
// // // // const TICKET_CARDS = [
// // // //   { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
// // // //   { key: "open", label: "Open", cls: "border-sky-300 text-sky-800" },
// // // //   { key: "pickup", label: "Picked up", cls: "border-violet-300 text-violet-800" },
// // // //   { key: "processing", label: "Processing", cls: "border-amber-300 text-amber-800" },
// // // //   { key: "close", label: "Closed", cls: "border-green-400 text-green-800" },
// // // //   { key: "reject", label: "Rejected", cls: "border-red-300 text-red-700" },
// // // // ];
// // // // const TICKET_VIEWS = [
// // // //   { key: "Assigned", label: "Assigned to them" },
// // // //   { key: "Raised", label: "Raised by them" },
// // // //   { key: "Forwarded", label: "Forwarded by them" },
// // // //   { key: "Edits", label: "✏️ Edit history" }, // avanga panna ticket edits (Raise Ticket → Edit History maadhiri)
// // // // ];
// // // // // All employees → Tickets / ellaa employees oda full edit history
// // // // const ALL_TICKET_VIEWS = [
// // // //   { key: "Assigned", label: "🎫 All tickets" },
// // // //   { key: "Edits", label: "✏️ Edit history (all employees)" },
// // // // ];
// // // // const BOOKING_CARDS = [
// // // //   { key: "", label: "Total bookings", cls: "border-slate-300 text-slate-900" },
// // // //   { key: "unverified", label: "Unverified", cls: "border-gray-400 text-gray-700" },
// // // //   { key: "active", label: "Active (Advance only paid)", cls: "border-green-400 text-green-800" },
// // // //   { key: "completed", label: "Completed (Booking completed)", cls: "border-yellow-400 text-yellow-800" },
// // // //   { key: "cancelled", label: "Fully cancelled", cls: "border-red-300 text-red-700" },
// // // //   { key: "tripCancelled", label: "Trip cancelled", cls: "border-rose-300 text-rose-700" },
// // // //   { key: "rejected", label: "Rejected", cls: "border-purple-300 text-purple-700" },
// // // // ];
// // // // const FIT_CARDS = [
// // // //   { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
// // // //   { key: "Pending", label: "Pending", cls: "border-orange-300 text-orange-800" },
// // // //   { key: "Picked up", label: "Pickup", cls: "border-sky-300 text-sky-800" },
// // // //   { key: "Rate shared", label: "Rate shared", cls: "border-yellow-300 text-yellow-800" },
// // // //   { key: "Accepted", label: "Accepted", cls: "border-green-400 text-green-800" },
// // // //   { key: "Closed", label: "Closed", cls: "border-slate-400 text-slate-700" },
// // // //   { key: "Cancelled", label: "Cancelled", cls: "border-rose-300 text-rose-800" },
// // // //   { key: "Rejected", label: "Rejected", cls: "border-red-300 text-red-700" },
// // // // ];
// // // // const FIT_VIEWS = [
// // // //   { key: "now", label: "Currently handling", hint: "Enquiries with this employee right now." },
// // // //   { key: "fwdBy", label: "Forwarded by them", hint: "Enquiries this employee forwarded to someone else." },
// // // //   { key: "fwdTo", label: "Forwarded to them", hint: "Enquiries someone else forwarded to this employee." },
// // // // ];
// // // // const STATUS_PILL = {
// // // //   open: ["Open", "bg-blue-50 text-blue-700"], pickup: ["Picked up", "bg-violet-50 text-violet-700"], processing: ["Processing", "bg-amber-50 text-amber-800"],
// // // //   close: ["Closed", "bg-green-50 text-green-700"], reject: ["Rejected", "bg-red-50 text-red-700"],
// // // //   active: ["Active", "bg-green-50 text-green-700"], unverified: ["Unverified", "bg-gray-100 text-gray-700"], completed: ["Completed", "bg-yellow-50 text-yellow-800"],
// // // //   cancelRequested: ["Cancellation requested", "bg-orange-50 text-orange-700"], cancelled: ["Fully cancelled", "bg-red-50 text-red-700"], tripCancelled: ["Trip cancelled", "bg-rose-50 text-rose-700"], rejected: ["Rejected", "bg-purple-50 text-purple-700"],
// // // // };
// // // // // Pax — Active (cancellation request um serthu) / Cancelled (trip cancel um) / Rejected thani thani
// // // // const paxOf = (b) => {
// // // //   const c = b.cancelledTr || 0, r = b.rejectedTr || 0;
// // // //   const a = b.activeTr != null ? (b.activeTr || 0) + (b.requestedTr || 0) : Math.max(0, (b.travellers || 0) - c - r);
// // // //   return { a, c, r };
// // // // };
// // // // const paxExtra = ({ c, r }) => [c ? `${c} cancelled` : "", r ? `${r} rejected` : ""].filter(Boolean).join(" · ");
// // // // // FIT — stage pill + "by …" (FIT Enquiries page maadhiri)
// // // // const STAGE_PILL = {
// // // //   Pending: "bg-gray-100 text-gray-700", "Picked up": "bg-sky-50 text-sky-700", "Rate shared": "bg-yellow-50 text-yellow-800",
// // // //   Accepted: "bg-green-50 text-green-700", Closed: "bg-slate-100 text-slate-700", Cancelled: "bg-rose-50 text-rose-700", Rejected: "bg-red-50 text-red-700",
// // // // };
// // // // const StagePill = ({ s }) => (
// // // //   <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${STAGE_PILL[s] || "bg-gray-100 text-gray-700"}`}>
// // // //     <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />{s}
// // // //   </span>
// // // // );
// // // // const ACTION_LABEL = { created: "Created", pickedUp: "Picked up", rateShared: "Rate shared", accepted: "Accepted", closed: "Closed", cancelled: "Cancelled", rejected: "Rejected", reopened: "Reopened", forwarded: "Forwarded" };
// // // // const duration = (e) => (e.days ? `${e.days}D${e.nights != null ? `/${e.nights}N` : ""}` : "");
// // // // const ZoneChips = ({ zones }) => (zones?.length
// // // //   ? <div className="flex flex-wrap gap-1">{zones.map((z) => <span key={z} className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">{z}</span>)}</div>
// // // //   : <span className="text-gray-400">—</span>);
// // // // // Kaasu received — Active bookings mattum
// // // // const countsMoney = (b) => b.state === "active" || b.state === "completed"; // Active + Completed mattum
// // // // // FIT sales value — Accepted + Closed mattum (mela card maadhiriye; Cancelled / Rejected sales count aagaadhu)
// // // // const isSale = (e) => e.stage === "Accepted" || e.stage === "Closed";
// // // // // ─── Ticket Priority + ETA (Raise / View Tickets page maadhiri) ───
// // // // const PRIO = { low: ["Low", "bg-slate-50 text-slate-600 ring-slate-200", "#F1F5F9", "#475569"], medium: ["Medium", "bg-amber-50 text-amber-700 ring-amber-200", "#FFFBEB", "#B45309"], high: ["High", "bg-rose-50 text-rose-700 ring-rose-200", "#FFF1F2", "#BE123C"] };
// // // // const prioOf = (t) => (PRIO[t?.priority] ? t.priority : "low");
// // // // const dayStr = (d) => { const x = new Date(d); return isNaN(x) ? "" : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
// // // // const etaOf = (t) => {
// // // //   if (!t?.etaDate) return null;
// // // //   const day = dayStr(t.etaDate); if (!day) return null;
// // // //   const d0 = new Date(`${day}T00:00:00`);
// // // //   const diff = Math.round((d0 - new Date(`${dayStr(new Date())}T00:00:00`)) / 86400000);
// // // //   const date = d0.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
// // // //   const wd = d0.toLocaleDateString("en-IN", { weekday: "short" });
// // // //   if (["close", "reject"].includes(t.status)) return { date, wd, rel: "", cls: "bg-gray-50 text-gray-500 ring-gray-200", c: ["#F9FAFB", "#6B7280"] };
// // // //   if (diff < 0) return { date, wd, rel: `${-diff}d overdue`, cls: "bg-red-600 text-white ring-red-600", c: ["#DC2626", "#FFFFFF"] };
// // // //   if (diff === 0) return { date, wd, rel: "Today", cls: "bg-orange-100 text-orange-800 ring-orange-300", c: ["#FFEDD5", "#9A3412"] };
// // // //   if (diff === 1) return { date, wd, rel: "Tomorrow", cls: "bg-amber-50 text-amber-800 ring-amber-200", c: ["#FFFBEB", "#92400E"] };
// // // //   return { date, wd, rel: `in ${diff}d`, cls: "bg-sky-50 text-sky-700 ring-sky-200", c: ["#F0F9FF", "#0369A1"] };
// // // // };
// // // // const PrioBadge = ({ t }) => {
// // // //   const [l, cls] = PRIO[prioOf(t)];
// // // //   return <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${cls}`}>⚑ {l}</span>;
// // // // };
// // // // const EtaCell = ({ t }) => {
// // // //   const e = etaOf(t);
// // // //   if (!e) return <span className="text-sm text-gray-300">—</span>;
// // // //   return (
// // // //     <div className="whitespace-nowrap">
// // // //       <p className="text-sm font-semibold text-gray-800">📅 {e.date}</p>
// // // //       <p className="mt-1 flex items-center gap-1.5"><span className="text-xs font-medium text-gray-500">{e.wd}</span>{e.rel && <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${e.cls}`}>{e.rel}</span>}</p>
// // // //     </div>
// // // //   );
// // // // };
// // // // // Mobile / tablet card — ETA ore line la: "ETA Tue, 24 Nov [1d overdue]"
// // // // const EtaInline = ({ t }) => {
// // // //   const e = etaOf(t);
// // // //   if (!e) return null;
// // // //   return (
// // // //     <span className="inline-flex flex-wrap items-center gap-1.5 whitespace-nowrap">
// // // //       <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-1.5 py-0.5 text-[11px] font-semibold text-gray-700">
// // // //         <span className="text-gray-500">ETA</span> {e.wd}, {e.date}
// // // //       </span>
// // // //       {e.rel && <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${e.cls}`}>{e.rel}</span>}
// // // //     </span>
// // // //   );
// // // // };
// // // // const Pill = ({ s }) => {
// // // //   const [t, c] = STATUS_PILL[s] || [s, "bg-gray-100 text-gray-700"];
// // // //   return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${c}`}>{t}</span>;
// // // // };

// // // // // Clickable count card
// // // // const Card = ({ c, count, active, onClick, money }) => (
// // // //   <button type="button" onClick={onClick} aria-pressed={active}
// // // //     className={`rounded-2xl border-2 bg-white p-3 text-left transition ${active ? `${c.cls} shadow-md ring-2 ring-offset-1 ring-current` : `border-gray-200 hover:-translate-y-0.5 hover:shadow ${c.cls.split(" ").filter((x) => x.startsWith("text-")).join(" ")}`}`}>
// // // //     <p className="text-2xl font-bold tabular-nums">{money ? inr(count) : count}</p>
// // // //     <p className="mt-0.5 text-xs font-semibold text-gray-600">{c.label}</p>
// // // //   </button>
// // // // );
// // // // // Advance / Balance — amount + Paid / Pending (Cancellation la adjust aanaa adhu)
// // // // const MoneyLine = ({ label, v }) => (
// // // //   <p className="flex flex-wrap items-baseline gap-x-1">
// // // //     <span className="text-gray-500">{label}</span>
// // // //     {v?.adjusted ? <span className="text-gray-500">Adjusted in cancellation</span>
// // // //       : <><span className="font-semibold tabular-nums text-gray-900">{inr(v?.amount)}</span><span className={`font-semibold ${v?.paid ? "text-green-700" : "text-gray-400"}`}>{v?.paid ? "Paid" : "Pending"}</span></>}
// // // //   </p>
// // // // );
// // // // const Kv = ({ label, v, bold }) => (
// // // //   <p className="flex flex-wrap items-baseline gap-x-1">
// // // //     <span className="text-gray-500">{label}</span>
// // // //     <span className={`tabular-nums ${bold ? "font-bold text-gray-900" : "font-semibold text-gray-800"}`}>{v ? inr(v) : "—"}</span>
// // // //   </p>
// // // // );
// // // // const Money = ({ label, value, sub, tone = "text-gray-900" }) => (
// // // //   <div className="rounded-2xl border border-gray-200 bg-white p-3">
// // // //     <p className={`text-xl font-bold tabular-nums ${tone}`}>{inr(value)}</p>
// // // //     <p className="mt-0.5 text-xs font-semibold text-gray-600">{label}</p>
// // // //     {sub && <p className="text-[11px] text-gray-500">{sub}</p>}
// // // //   </div>
// // // // );

// // // // // ─── Edit history — oru employee panna ticket edits (Admin Raise Ticket → Edit History maadhiri) ───
// // // // const EDIT_KIND = {
// // // //   query: ["Ticket edited", "bg-blue-50 text-blue-700"],
// // // //   "reply-edit": ["Reply edited", "bg-violet-50 text-violet-700"],
// // // //   "reply-delete": ["Reply deleted", "bg-red-50 text-red-700"],
// // // // };
// // // // const fmtDT = (d) =>
// // // //   d ? `${new Date(d).toLocaleDateString("en-IN")} ${new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}` : "—";
// // // // const byLabel = (e) => e.staffName || (e.by === "touradmin" ? "Tour admin" : "Admin");

// // // // const EditHistoryPanel = ({ backendUrl, aToken, staffId, all = false, from, to, refreshKey = 0 }) => {
// // // //   const [items, setItems] = useState(null);
// // // //   const [page, setPage] = useState(1);
// // // //   const [totalPages, setTotalPages] = useState(1);
// // // //   const [total, setTotal] = useState(0);
// // // //   const [search, setSearch] = useState("");
// // // //   const [term, setTerm] = useState("");
// // // //   const [hidden, setHidden] = useState({});

// // // //   useEffect(() => { setPage(1); }, [staffId, all, from, to, term]);
// // // //   useEffect(() => {
// // // //     const t = setTimeout(() => setTerm(search.trim()), 400);
// // // //     return () => clearTimeout(t);
// // // //   }, [search]);

// // // //   useEffect(() => {
// // // //     if (!staffId && !all) return;
// // // //     let alive = true;
// // // //     setItems(null);
// // // //     axios
// // // //       .get(`${backendUrl}/api/touradmin/queries/edit-history`, {
// // // //         headers: { aToken },
// // // //         params: { staff: all ? undefined : staffId, page, limit: 10, search: term || undefined, from: from || undefined, to: to || undefined },
// // // //       })
// // // //       .then(({ data }) => {
// // // //         if (!alive) return;
// // // //         if (!data?.success) throw new Error(data?.message || "Failed to load edit history");
// // // //         setItems(data.items || []);
// // // //         setTotalPages(data.totalPages || 1);
// // // //         setTotal(data.total || 0);
// // // //       })
// // // //       .catch((err) => {
// // // //         if (!alive) return;
// // // //         toast.error(err.response?.data?.message || err.message);
// // // //         setItems([]);
// // // //       });
// // // //     return () => { alive = false; };
// // // //   }, [backendUrl, aToken, staffId, all, page, term, from, to, refreshKey]);

// // // //   const edits = (items || []).reduce((n, q) => n + (q.edits?.length || 0), 0);

// // // //   return (
// // // //     <div className="space-y-4">
// // // //       <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4">
// // // //         <input
// // // //           value={search}
// // // //           onChange={(e) => setSearch(e.target.value)}
// // // //           placeholder="Search by ticket no (GVTKT001) or subject"
// // // //           className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
// // // //         />
// // // //         <span className="text-xs text-gray-500">{total} ticket{total !== 1 ? "s" : ""}{items ? ` · ${edits} edit${edits !== 1 ? "s" : ""} on this page` : ""}</span>
// // // //       </div>

// // // //       {!items ? (
// // // //         <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
// // // //       ) : items.length === 0 ? (
// // // //         <p className="rounded-2xl border border-gray-200 bg-white py-10 text-center text-sm text-gray-500">{all ? "No edits by any employee" : "No edits by this employee"}{from || to ? " in this period" : ""}.</p>
// // // //       ) : (
// // // //         items.map((q) => {
// // // //           const isHidden = hidden[q.queryId];
// // // //           return (
// // // //             <div key={q.queryId} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
// // // //               <div className="flex flex-wrap items-start justify-between gap-2 bg-blue-50/60 px-4 py-3">
// // // //                 <div className="min-w-0">
// // // //                   <div className="flex flex-wrap items-center gap-2">
// // // //                     <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold tracking-wide text-blue-800">{q.ticketNo || "—"}</span>
// // // //                     <Pill s={q.status} />
// // // //                     <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-gray-700">{q.editCount} edit{q.editCount !== 1 ? "s" : ""}</span>
// // // //                   </div>
// // // //                   <p className="mt-1.5 truncate font-semibold text-gray-900">{q.subject}</p>
// // // //                 </div>
// // // //                 <div className="flex items-center gap-3 text-xs text-gray-600">
// // // //                   <span>Last edit {fmtDT(q.lastEditedAt)}</span>
// // // //                   <button type="button" onClick={() => setHidden((h) => ({ ...h, [q.queryId]: !h[q.queryId] }))} className="font-semibold text-blue-600 hover:underline">
// // // //                     {isHidden ? "Show" : "Hide"}
// // // //                   </button>
// // // //                 </div>
// // // //               </div>
// // // //               {!isHidden && (
// // // //                 <ol className="space-y-4 px-4 py-4">
// // // //                   {q.edits.map((e) => {
// // // //                     const [kLabel, kCls] = EDIT_KIND[e.kind] || EDIT_KIND.query;
// // // //                     return (
// // // //                       <li key={e.id} className="relative pl-6">
// // // //                         <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-blue-500" aria-hidden="true" />
// // // //                         <div className="flex flex-wrap items-center gap-2 text-sm">
// // // //                           <span className="font-bold text-gray-900">Edit {e.editNo}</span>
// // // //                           <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${kCls}`}>{kLabel}</span>
// // // //                           <span className="text-gray-500">by <b className="text-gray-800">{byLabel(e)}</b></span>
// // // //                           <span className="text-xs text-gray-500">{fmtDT(e.editedAt)}</span>
// // // //                         </div>
// // // //                         <div className="mt-2 space-y-2 rounded-xl border border-gray-100 p-2">
// // // //                           {(e.changes || []).map((c, i) => (
// // // //                             <div key={i} className="grid gap-2 md:grid-cols-[10rem_1fr_1fr]">
// // // //                               <p className="px-1 py-1 text-sm font-semibold text-gray-700">{c.label}</p>
// // // //                               <div className="rounded-lg bg-red-50 px-3 py-2">
// // // //                                 <p className="text-[11px] font-bold uppercase tracking-wide text-red-700">Before</p>
// // // //                                 <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.before || "—"}</p>
// // // //                               </div>
// // // //                               <div className="rounded-lg bg-green-50 px-3 py-2">
// // // //                                 <p className="text-[11px] font-bold uppercase tracking-wide text-green-700">After</p>
// // // //                                 <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.after || "—"}</p>
// // // //                               </div>
// // // //                             </div>
// // // //                           ))}
// // // //                         </div>
// // // //                       </li>
// // // //                     );
// // // //                   })}
// // // //                 </ol>
// // // //               )}
// // // //             </div>
// // // //           );
// // // //         })
// // // //       )}

// // // //       {totalPages > 1 && (
// // // //         <div className="flex items-center justify-end gap-2 text-sm">
// // // //           <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>
// // // //           <span className="text-gray-600">Page {page} of {totalPages}</span>
// // // //           <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
// // // //         </div>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // };


// // // // // ════════════════════════════════════════════════════════════════
// // // // //  PDF — screen la theriyura list (filters / card / search apply aagi) appadiye A4 landscape la
// // // // //  Employee Performance (Tickets / Bookings) + FIT Performance rendukkum idhe
// // // // // ════════════════════════════════════════════════════════════════
// // // // const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// // // // const PDF_ROWS = { landscape: 10, portrait: 14 }; // oru page ku max rows (perusa irukkura rows na page la fit aagura alavu)
// // // // // Page la irukkura adhe pill colours
// // // // const PDF_PILL = {
// // // //   open: ["#EFF6FF", "#1D4ED8"], pickup: ["#F5F3FF", "#6D28D9"], processing: ["#FFFBEB", "#92400E"], close: ["#F0FDF4", "#15803D"], reject: ["#FEF2F2", "#B91C1C"],
// // // //   active: ["#F0FDF4", "#15803D"], unverified: ["#F3F4F6", "#374151"], completed: ["#FEFCE8", "#854D0E"], cancelRequested: ["#FFF7ED", "#C2410C"],
// // // //   cancelled: ["#FEF2F2", "#B91C1C"], tripCancelled: ["#FFF1F2", "#BE123C"], rejected: ["#FAF5FF", "#7E22CE"],
// // // //   Pending: ["#F3F4F6", "#374151"], "Picked up": ["#F0F9FF", "#0369A1"], "Rate shared": ["#FEFCE8", "#854D0E"], Accepted: ["#F0FDF4", "#15803D"],
// // // //   Closed: ["#F1F5F9", "#334155"], Cancelled: ["#FFF1F2", "#BE123C"], Rejected: ["#FEF2F2", "#B91C1C"],
// // // // };
// // // // // Page cards oda adhe number colour (Tailwind text-* → hex)
// // // // const TW_TEXT = {
// // // //   "slate-900": "#0F172A", "slate-700": "#334155", "sky-800": "#075985", "violet-800": "#5B21B6", "amber-800": "#92400E",
// // // //   "green-800": "#166534", "red-700": "#B91C1C", "gray-700": "#374151", "yellow-800": "#854D0E", "rose-700": "#BE123C",
// // // //   "rose-800": "#9F1239", "purple-700": "#7E22CE", "orange-800": "#9A3412",
// // // // };
// // // // const cardColor = (cls = "") => TW_TEXT[(cls.match(/text-([a-z]+-\d+)/) || [])[1]] || "#111827";
// // // // const pdfPill = (key, label) => {
// // // //   const [bg, fg] = PDF_PILL[key] || ["#F3F4F6", "#374151"];
// // // //   return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`;
// // // // };
// // // // const buildPerfPdfHtml = ({ title, who, period, viewText, filterText, cards, money, head, rows, foot, direct = false, orient = "landscape" }) => {
// // // //   const P = orient === "portrait";
// // // //   const [W, H] = P ? [210, 297] : [297, 210]; // A4 mm
// // // //   const now = new Date();
// // // //   const gen = `${now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} ${now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}`;
// // // //   const colgroup = `<colgroup><col style="width:58px">${head.map((h) => `<col${h[1] ? ` style="width:${h[1]}"` : ""}>`).join("")}</colgroup>`;
// // // //   const thead = `<thead><tr><th class="n">S.No</th>${head.map((h) => `<th${h[2] ? ` class="r"` : ""}>${esc(h[0])}</th>`).join("")}</tr></thead>`;
// // // //   // 2 rows: mela counts, keezha amounts
// // // //   const strip = `<div class="strip">${cards.map((c) => `<div class="card"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span></div>`).join("")}</div>`
// // // //     + (money?.length ? `<div class="strip money">${money.map((c) => `<div class="card m"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span>${c[3] ? `<em>${esc(c[3])}</em>` : ""}</div>`).join("")}</div>` : "");
// // // //   const pageTpl = `<section class="page">
// // // //       <header class="hd">
// // // //         <div><h1>${esc(title)}</h1><div class="sub">${esc(viewText)}</div></div>
// // // //         <div class="who">${esc(who)}<span>${esc(period)}</span></div>
// // // //       </header>
// // // //       <div class="first">${filterText ? `<div class="ft"><b>Filters:</b> ${esc(filterText)}</div>` : ""}${strip}</div>
// // // //       <div class="tw"><table>${colgroup}${thead}<tbody></tbody></table></div>
// // // //       <footer class="pf"><span>Generated on ${esc(gen)}</span><span class="pno"></span></footer>
// // // //     </section>`;
// // // //   // Rows <template> la — browser la alandhu page page ah pirikkum (10 rows / page la fit aagura alavu)
// // // //   return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} - ${esc(who)}</title>
// // // // <style>
// // // //   @page { size: A4 ${P ? "portrait" : "landscape"}; margin: 8mm; }
// // // //   * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
// // // //   body { margin: 0; font-family: "Segoe UI", Roboto, Arial, sans-serif; color: #111827; background: #EEF1F4; font-size: 13.5px; }
// // // //   .bar { position: sticky; top: 0; z-index: 2; display: flex; gap: 8px; justify-content: center; padding: 10px; background: #fff; border-bottom: 1px solid #E5E7EB; }
// // // //   .bar button { border: 0; border-radius: 8px; padding: 8px 18px; font-weight: 600; font-size: 13px; cursor: pointer; background: #16A34A; color: #fff; }
// // // //   .bar button.sec { background: #E5E7EB; color: #374151; }
// // // //   .bar .hint { align-self: center; padding: 8px 14px; border-radius: 8px; background: #FEF3C7; border: 2px solid #F59E0B; color: #92400E; font-size: 15px; font-weight: 700; }
// // // //   .bar .hint b { color: #B91C1C; font-weight: 800; text-decoration: underline; }
// // // //   .page { width: ${W - 16}mm; height: ${H - 17}mm; overflow: hidden; margin: 14px auto; background: #fff; display: flex; flex-direction: column; }
// // // //   @media screen { .page { width: ${W}mm; height: ${H - 1}mm; padding: 8mm; box-shadow: 0 1px 6px rgba(0,0,0,.08); } }
// // // //   ${direct ? `body.direct { background: #fff; } body.direct .page { width: ${W}mm; height: ${H}mm; margin: 0; box-shadow: none; }` : ""}
// // // //   .page > * { flex-shrink: 0; }
// // // //   .hd { display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; border-bottom: 3px solid #16A34A; padding-bottom: 6px; }
// // // //   .hd h1 { margin: 0; font-size: 20px; color: #111827; }
// // // //   .hd .sub { margin-top: 2px; font-size: 12px; color: #4B5563; }
// // // //   .hd .who { text-align: right; font-size: 15px; font-weight: 700; }
// // // //   .hd .who span { display: block; margin-top: 1px; font-size: 12px; font-weight: 600; color: #2563EB; }
// // // //   .ft { margin-top: 6px; font-size: 11px; color: #4B5563; }
// // // //   .strip { display: flex; gap: 10px; margin-top: 10px; }
// // // //   .card { flex: 1 1 0; min-width: 0; border: 1px solid #E5E7EB; border-radius: 10px; padding: 8px 8px; text-align: center; }
// // // //   .card b { display: block; font-size: 22px; line-height: 1.2; }
// // // //   .card span { display: block; margin-top: 3px; font-size: 10.5px; line-height: 1.25; color: #6B7280; font-weight: 600; }
// // // //   .strip.money { margin-top: 16px; }
// // // //   .card.m { background: #fff; border-color: #E5E7EB; } .card.m b { font-size: 20px; }
// // // //   .card.m em { display: block; margin-top: 2px; font-style: normal; font-size: 10.5px; color: #6B7280; }
// // // //   .tw { margin-top: 14px; display: flex; flex-direction: column; }
// // // //   .page.full .tw { flex: 1 1 auto; } .page.full table { flex: 1 1 auto; height: 100%; }
// // // //   table { width: 100%; border-collapse: collapse; table-layout: fixed; }
// // // //   th { background: #DBEAFE; color: #1E3A8A; font-size: 13.5px; font-weight: 700; text-align: left; padding: 9px 9px; border: 1px solid #94A3B8; }
// // // //   td { padding: 8px 9px; border: 1px solid #CBD5E1; vertical-align: middle; text-align: left; word-wrap: break-word; overflow-wrap: anywhere; line-height: 1.35; }
// // // //   tbody tr:nth-child(even) td { background: #F8FAFC; }
// // // //   th.n, td.n { text-align: center; white-space: nowrap; overflow-wrap: normal; } td.n { color: #6B7280; }
// // // //   .r { text-align: left; }
// // // //   .d { display: block; }
// // // //   .s { color: #4B5563; font-size: 12.5px; } .b { font-weight: 700; color: #111827; }
// // // //   .chip { display: inline-block; border-radius: 6px; background: #EFF6FF; color: #1E40AF; font-weight: 700; padding: 2px 8px; font-size: 13px; }
// // // //   .tnr { font-family: ui-monospace, Menlo, monospace; font-weight: 700; color: #92400E; }
// // // //   .dest { font-weight: 700; color: #6B21A8; } .pk { color: #DC2626; font-weight: 600; }
// // // //   .zone { display: inline-block; margin: 3px 3px 0 0; border-radius: 5px; background: #ECFDF5; color: #065F46; font-weight: 600; font-size: 11.5px; padding: 1px 7px; }
// // // //   .muted { color: #9CA3AF; font-weight: 600; }
// // // //   .desc { margin-top: 3px; font-size: 12.5px; color: #374151; white-space: pre-line; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
// // // //   .g { color: #15803D; font-weight: 700; } .red { color: #BE123C; font-weight: 700; } .amb { color: #B45309; } .rj { color: #DC2626; } .or { color: #C2410C; font-weight: 600; }
// // // //   .pill { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; border-radius: 999px; padding: 3px 9px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
// // // //   .pill i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
// // // //   .kv { display: block; } .kv .s { margin-right: 3px; }
// // // //   tfoot td { background: #F1F5F9; font-weight: 700; border-top: 2px solid #64748B; vertical-align: middle; }
// // // //   td.empty { text-align: center; color: #6B7280; padding: 20px; }
// // // //   .pf { margin-top: auto; padding-top: 5px; display: flex; justify-content: space-between; font-size: 10px; color: #9CA3AF; }
// // // //   .pf > span { flex: 1; } .pf > .pno { text-align: right; } .pf > .eor { text-align: center; font-weight: 800; color: #4B5563; }
// // // //   ${P ? `/* Portrait — kurugalaana page: font konjam chinna, cards 2 varisai */
// // // //   body { font-size: 12px; } th { font-size: 12px; padding: 7px 6px; } td { padding: 6px 6px; }
// // // //   .s, .desc { font-size: 11px; } .chip { font-size: 11.5px; } .pill { font-size: 11px; padding: 2px 7px; }
// // // //   .strip { flex-wrap: wrap; } .card { flex: 1 1 22%; } .card b { font-size: 19px; } .card.m b { font-size: 17px; }
// // // //   .hd h1 { font-size: 18px; }` : ""}
// // // //   @media print {
// // // //     body { background: #fff; } .bar { display: none; }
// // // //     .page { margin: 0; page-break-after: always; break-after: page; }
// // // //     .page:last-child { page-break-after: auto; break-after: auto; }
// // // //   }
// // // // </style></head><body${direct ? ' class="direct"' : ""}>
// // // //   ${direct ? "" : `<div class="bar"><button onclick="window.print()">Save as PDF</button><button class="sec" onclick="window.close()">Close</button><span class="hint">⚠️ In the print box, set <b>Orientation → Landscape</b> before saving</span></div>`}
// // // //   <div id="pages"></div>
// // // //   <template id="tpl">${pageTpl}</template>
// // // //   <template id="rows"><table><tbody>${rows.join("") || `<tr><td colspan="${head.length + 1}" class="empty">No records</td></tr>`}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ""}</table></template>
// // // //   <script>
// // // //   (function () {
// // // //     var MAX = ${PDF_ROWS[P ? "portrait" : "landscape"]};
// // // //     var holder = document.getElementById("pages");
// // // //     var src = document.getElementById("rows").content;
// // // //     var rows = Array.prototype.slice.call(src.querySelectorAll("tbody > tr"));
// // // //     var tfoot = src.querySelector("tfoot");
// // // //     var pages = [];
// // // //     function newPage() {
// // // //       var pg = document.getElementById("tpl").content.firstElementChild.cloneNode(true);
// // // //       if (pages.length) pg.querySelector(".first").remove();
// // // //       holder.appendChild(pg); pages.push(pg); return pg;
// // // //     }
// // // //     function over(pg) { return pg.scrollHeight > pg.clientHeight + 1; }
// // // //     var pg = newPage(), body = pg.querySelector("tbody"), n = 0;
// // // //     rows.forEach(function (tr) {
// // // //       if (n >= MAX) { pg = newPage(); body = pg.querySelector("tbody"); n = 0; }
// // // //       body.appendChild(tr); n++;
// // // //       if (n > 1 && over(pg)) { body.removeChild(tr); pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(tr); n = 1; }
// // // //     });
// // // //     if (tfoot) {
// // // //       // Total row kadaisi page la; idam illaatti kadaisi row + total pudhu page ku
// // // //       var t = pg.querySelector("table"); t.appendChild(tfoot);
// // // //       if (over(pg) && body.children.length > 1) {
// // // //         var lastRow = body.lastElementChild;
// // // //         t.removeChild(tfoot); body.removeChild(lastRow);
// // // //         pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(lastRow); pg.querySelector("table").appendChild(tfoot);
// // // //       }
// // // //     }
// // // //     pages.forEach(function (p, i) {
// // // //       p.querySelector(".pno").textContent = "Page " + (i + 1) + " of " + pages.length;
// // // //       // Report mudiyura page footer la naduvula "End of Report" (adhe font size, bold)
// // // //       if (i === pages.length - 1) { var e = document.createElement("span"); e.className = "eor"; e.textContent = "End of Report"; p.querySelector(".pno").before(e); }
// // // //       if (p.querySelectorAll("tbody > tr").length >= MAX) p.classList.add("full");
// // // //     });
// // // //     window.__pdfReady = true;
// // // //     ${direct ? "" : "setTimeout(function () { try { window.print(); } catch (e) {} }, 400);"}
// // // //   })();
// // // //   </script>
// // // // </body></html>`;
// // // // };

// // // // // ════════════════════════════════════════════════════════════════
// // // // const EmployeePerformance = ({
// // // //   tabs = ["tickets", "bookings"],
// // // //   api = "employee-performance",
// // // //   title = "Employee Performance",
// // // //   subtitle = "All employees together — pick one employee to see only theirs.",
// // // // }) => {
// // // //   const { aToken, backendUrl } = useContext(TourAdminContext);
// // // //   const [tab, setTab] = useState(tabs[0]);
// // // //   const [preset, setPreset] = useState("all");
// // // //   const [[from, to], setRange] = useState(["", ""]);
// // // //   const [employees, setEmployees] = useState([]);
// // // //   const [allEmps, setAllEmps] = useState(new Map()); // key → name (Tour admin / Website kooda)
// // // //   const [emp, setEmp] = useState("*"); // "*" = ellaa employees um (Tour admin page maadhiri), illa "staff:<id>"
// // // //   const [list, setList] = useState(null);
// // // //   const [loading, setLoading] = useState(false);
// // // //   const [view, setView] = useState(tabs[0] === "fit" ? "now" : "Assigned"); // ticket / FIT view
// // // //   const [card, setCard] = useState(""); // card filter
// // // //   const [q, setQ] = useState("");

// // // //   const get = useCallback(
// // // //     async (params) => {
// // // //       const { data } = await axios.get(`${backendUrl}/api/touradmin/${api}`, { headers: { aToken }, params });
// // // //       if (!data?.success) throw new Error(data?.message || "Failed to load");
// // // //       return data;
// // // //     },
// // // //     [backendUrl, aToken, api],
// // // //   );

// // // //   // Employee list (staff mattum)
// // // //   useEffect(() => {
// // // //     get({ tab: tabs[0], from: "2999-01-01" }) // list mattum venum — data illaadha date
// // // //       .then((d) => setEmployees((d.employees || []).filter((e) => e.type === "staff" && e.staffId).sort((a, b) => (a.status === "Active" ? 0 : 1) - (b.status === "Active" ? 0 : 1) || a.name.localeCompare(b.name))))
// // // //       .catch((err) => toast.error(err.response?.data?.message || err.message));
// // // //   }, [get]); // eslint-disable-line react-hooks/exhaustive-deps

// // // //   const reqId = useRef(0); // late-aa vandha pazhaya response (vera tab / employee) list-a maathakoodaadhu
// // // //   const load = useCallback(async () => {
// // // //     const id = ++reqId.current;
// // // //     if (!emp) { setList(null); return; }
// // // //     setLoading(true);
// // // //     setList(null);
// // // //     try {
// // // //       const d = await get({ tab, employee: emp, from: from || undefined, to: to || undefined });
// // // //       if (id !== reqId.current) return;
// // // //       setList(d[tab]?.details || []);
// // // //       setAllEmps(new Map((d.employees || []).map((e) => [e.key, e.name])));
// // // //     } catch (err) {
// // // //       if (id !== reqId.current) return;
// // // //       toast.error(err.response?.data?.message || err.message);
// // // //       setList([]);
// // // //     } finally {
// // // //       if (id === reqId.current) setLoading(false);
// // // //     }
// // // //   }, [get, tab, emp, from, to]);
// // // //   useEffect(() => { load(); }, [load]);
// // // //   const [cf, setCf] = useState({}); // column filters { key: value }
// // // //   const [openId, setOpenId] = useState(null); // mobile / tablet card — touch pannaa expand
// // // //   const toggleCard = (id) => setOpenId((o) => (o === id ? null : id));
// // // //   // Card mela — open / close arrow
// // // //   const Chevron = ({ open }) => (
// // // //     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 flex-shrink-0 transition ${open ? "rotate-180 text-green-600" : "text-gray-400"}`} aria-hidden="true">
// // // //       <path d="m6 9 6 6 6-6" />
// // // //     </svg>
// // // //   );
// // // //   const cardCls = (open) => `cursor-pointer px-4 py-3 transition ${open ? "bg-blue-50/40" : "active:bg-gray-50"}`;
// // // //   useEffect(() => { setCard(""); setQ(""); setCf({}); setOpenId(null); }, [tab, emp, view]);
// // // //   useEffect(() => { setView(tab === "fit" ? "now" : "Assigned"); }, [tab]);

// // // //   const me = employees.find((e) => e.key === emp);
// // // //   const ALL = emp === "*";
// // // //   const nameOf = (k) => allEmps.get(k) || (k ? k.replace(/^name:/, "") : "—");
// // // //   const L = list || [];

// // // //   // ─── Tickets ───
// // // //   const tBase = useMemo(() => (tab === "tickets" ? (ALL ? L : L.filter((t) => (t.roles || []).includes(view))) : []), [L, tab, view, ALL]);

// // // //   // ─── Bookings ───

// // // //   const sum = (arr, fn) => arr.reduce((a, x) => a + (Number(fn(x)) || 0), 0);
// // // //   // ─── FIT ───
// // // //   const fBase = useMemo(() => {
// // // //     if (tab !== "fit") return [];
// // // //     if (ALL) return L;
// // // //     if (view === "fwdBy") return L.filter((e) => e.fwdOut?.length);
// // // //     if (view === "fwdTo") return L.filter((e) => e.fwdIn?.length);
// // // //     return L.filter((e) => e.withMe);
// // // //   }, [L, tab, view, ALL]);
// // // //   const fwdNames = (arr) => [...new Set((arr || []).map((f) => (f.key ? nameOf(f.key) : f.label) || "—"))].join(", ");
// // // //   const fitExtra = ALL ? ["With"] : view === "fwdBy" ? ["Forwarded to", "Now with"] : view === "fwdTo" ? ["Forwarded by", "Now with"] : ["Now with"]; // "Handled by now" column eppavum


// // // //   // List — card + search filter
// // // //   const s = q.trim().toLowerCase();
// // // //   const has = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
// // // //   // ─── Column filters — ticket page maadhiri header la funnel (ColumnFilter) ───
// // // //   // Ovvoru field: kind multi (comma string) / text / date + get(row) → value (or array)
// // // //   const opts = (arr, fn) => [...new Set(arr.flatMap((x) => [].concat(fn(x))).map((v) => String(v ?? "").trim()).filter(Boolean))]
// // // //     .sort((x, y) => x.localeCompare(y)).map((v) => ({ value: v, label: v }));
// // // //   const fixed = (pairs) => pairs.map(([value, label]) => ({ value, label }));
// // // //   const base = tab === "tickets" ? tBase : tab === "bookings" ? L : fBase;
// // // //   const paxTags = (b) => { const p = paxOf(b); return [p.c ? "c" : "", p.r ? "r" : "", !p.c && !p.r ? "none" : ""].filter(Boolean); };
// // // //   const cancTags = (b) => { const t = [b.gvCancellation > 0 && "gv", b.irctcCancellation > 0 && "irctc", b.refund > 0 && "refund"].filter(Boolean); return t.length ? t : ["none"]; };
// // // //   const monthOf = (d) => { if (!d) return "No date"; const x = new Date(d); return isNaN(x) ? "No date" : x.toLocaleDateString("en-IN", { month: "short", year: "numeric" }); };
// // // //   const ownerName = (e) => (e.ownerKey ? nameOf(e.ownerKey) : "Not picked yet");
// // // //   const raiserName = (e) => (e.raisedByWho?.key ? nameOf(e.raisedByWho.key) : e.raisedByWho?.name || "—");
// // // //   const splitNames = (arr) => fwdNames(arr).split(", ").filter(Boolean);
// // // //   // ETA tags — Overdue / Today / Tomorrow / Next 7 days / After 7 days / No ETA
// // // //   const etaTags = (t) => {
// // // //     if (!t.etaDate) return ["none"];
// // // //     const day = dayStr(t.etaDate), today = dayStr(new Date());
// // // //     const diff = Math.round((new Date(`${day}T00:00:00`) - new Date(`${today}T00:00:00`)) / 86400000);
// // // //     const out = [];
// // // //     if (diff < 0 && !["close", "reject"].includes(t.status)) out.push("overdue");
// // // //     if (diff === 0) out.push("today");
// // // //     if (diff === 1) out.push("tomorrow");
// // // //     if (diff >= 0 && diff < 7) out.push("week");
// // // //     if (diff >= 7) out.push("later");
// // // //     return out.length ? out : ["past"];
// // // //   };
// // // //   // Tickets — ETA munnaadi irukkuradhu mudhal (Raise / View Tickets maadhiri); ore ETA na munnaadi raise aanadhu;
// // // //   // ETA illaadhadhu kadaisila (puthusu mudhal). Screen + PDF rendukkum.
// // // //   const byEta = (a, b) => {
// // // //     const ea = a.etaDate ? new Date(a.etaDate).getTime() : null, eb = b.etaDate ? new Date(b.etaDate).getTime() : null;
// // // //     if (ea !== null && eb !== null) return ea - eb || new Date(a.createdAt) - new Date(b.createdAt);
// // // //     if (ea !== null) return -1;
// // // //     if (eb !== null) return 1;
// // // //     return new Date(b.createdAt) - new Date(a.createdAt);
// // // //   };
// // // //   const COLS =
// // // //     tab === "tickets" ? {
// // // //       ticketNo: { label: "Ticket no", fields: [{ key: "c_tno", kind: "text", label: "Ticket no contains", placeholder: "e.g. GVTKT033", get: (t) => t.ticketNo }] },
// // // //       ticket: {
// // // //         label: "Ticket", fields: [
// // // //           { key: "c_subj", kind: "text", label: "Subject / TNR / description contains", placeholder: "e.g. Advance or XQ08ZT", get: (t) => `${t.subject || ""} ${t.tnr || ""} ${t.description || ""}` },
// // // //           { key: "c_type", kind: "multi", label: "Ticket type", options: opts(base, (t) => t.queryType), get: (t) => t.queryType },
// // // //         ]
// // // //       },
// // // //       raisedBy: { label: "Raised by", fields: [{ key: "c_by", kind: "multi", label: "Raised by", search: true, options: opts(base, (t) => t.raisedBy), get: (t) => t.raisedBy }] },
// // // //       raisedTo: { label: "Raised to", fields: [{ key: "c_to", kind: "multi", label: "Raised to", search: true, options: opts(base, (t) => t.raisedTo), get: (t) => t.raisedTo }] },
// // // //       date: { label: "Raised on", fields: [{ key: "date", kind: "date", label: "Raised on", get: (t) => t.createdAt }] },
// // // //       eta: { label: "ETA", fields: [
// // // //         { key: "c_etaR", kind: "range", fromKey: "c_etaFrom", toKey: "c_etaTo", label: "ETA date" },
// // // //         { key: "c_eta", kind: "multi", label: "ETA", options: fixed([["overdue", "Overdue"], ["today", "Today"], ["tomorrow", "Tomorrow"], ["week", "Within a week"], ["later", "More than a week"], ["none", "No ETA"]]), get: etaTags },
// // // //       ] },
// // // //       status: { label: "Status", fields: [
// // // //         { key: "c_st", kind: "multi", label: "Status", options: TICKET_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (t) => t.status },
// // // //         { key: "c_prio", kind: "multi", label: "Priority", options: fixed([["low", "Low"], ["medium", "Medium"], ["high", "High"]]), get: (t) => prioOf(t) },
// // // //       ] },
// // // //     }
// // // //       : tab === "bookings" ? {
// // // //         tnr: {
// // // //           label: "TNR", fields: [
// // // //             { key: "c_tnr", kind: "text", label: "TNR contains", placeholder: "e.g. UF08IX", get: (b) => b.tnr },
// // // //             { key: "date", kind: "date", label: "Booked on", get: (b) => b.bookingDate },
// // // //           ]
// // // //         },
// // // //         tour: {
// // // //           label: "Tour / Customer", fields: [
// // // //             { key: "c_tour", kind: "multi", label: "Tour", search: true, options: opts(base, (b) => b.tour), get: (b) => b.tour },
// // // //             { key: "c_cust", kind: "text", label: "Customer contains", placeholder: "Customer name", get: (b) => b.customer },
// // // //           ]
// // // //         },
// // // //         by: { label: "Booked by", fields: [{ key: "c_by", kind: "multi", label: "Booked by", search: true, options: opts(base, (b) => nameOf(b.empKey)), get: (b) => nameOf(b.empKey) }] },
// // // //         pax: { label: "Pax", fields: [{ key: "c_pax", kind: "multi", label: "Pax", options: fixed([["c", "Has cancelled pax"], ["r", "Has rejected pax"], ["none", "No cancelled / rejected"]]), get: paxTags }] },
// // // //         pay: {
// // // //           label: "Advance / Balance", fields: [
// // // //             { key: "c_adv", kind: "multi", label: "Advance", options: fixed([["paid", "Paid"], ["pending", "Pending"]]), get: (b) => (b.advance?.paid ? "paid" : "pending") },
// // // //             { key: "c_bal", kind: "multi", label: "Balance", options: fixed([["paid", "Paid"], ["pending", "Pending"], ["adjusted", "Adjusted in cancellation"]]), get: (b) => (b.balance?.adjusted ? "adjusted" : b.balance?.paid ? "paid" : "pending") },
// // // //           ]
// // // //         },
// // // //         canc: { label: "Cancellation", fields: [{ key: "c_canc", kind: "multi", label: "Cancellation", options: fixed([["gv", "Has GV"], ["irctc", "Has IRCTC"], ["refund", "Has refund"], ["none", "No cancellation"]]), get: cancTags }] },
// // // //         status: { label: "Status", fields: [{ key: "c_st", kind: "multi", label: "Status", options: BOOKING_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (b) => b.state }] },
// // // //       }
// // // //         : {
// // // //           code: {
// // // //             label: "Enquiry", fields: [
// // // //               { key: "c_code", kind: "text", label: "FIT code contains", placeholder: "e.g. GVFIT0030", get: (e) => e.fitCode },
// // // //               { key: "date", kind: "date", label: "Enquired on", get: (e) => e.createdAt },
// // // //               { key: "c_raised", kind: "multi", label: "Raised by", search: true, options: opts(base, raiserName), get: raiserName },
// // // //             ]
// // // //           },
// // // //           name: {
// // // //             label: "Customer", fields: [
// // // //               { key: "c_name", kind: "text", label: "Name / mobile contains", placeholder: "Name or mobile", get: (e) => `${e.name || ""} ${e.mobile || ""}` },
// // // //             ]
// // // //           },
// // // //           trip: {
// // // //             label: "Trip", fields: [
// // // //               { key: "c_dest", kind: "multi", label: "Destination", search: true, options: opts(base, (e) => e.destination), get: (e) => String(e.destination || "").trim() },
// // // //               { key: "c_ttype", kind: "multi", label: "Tour type", options: opts(base, (e) => e.tourType), get: (e) => e.tourType },
// // // //               { key: "c_tmonth", kind: "multi", label: "Travel month", options: opts(base, (e) => monthOf(e.travelDate)), get: (e) => monthOf(e.travelDate) },
// // // //               { key: "c_zone", kind: "multi", label: "Zone", options: opts(base, (e) => e.zones || []), get: (e) => (e.zones?.length ? e.zones : ["No zone"]) },
// // // //             ]
// // // //           },
// // // //           fto: { label: "Forwarded to", fields: [{ key: "c_fto", kind: "multi", label: "Forwarded to", search: true, options: opts(base, (e) => splitNames(e.fwdOut)), get: (e) => splitNames(e.fwdOut) }] },
// // // //           fby: { label: "Forwarded by", fields: [{ key: "c_fby", kind: "multi", label: "Forwarded by", search: true, options: opts(base, (e) => splitNames(e.fwdIn)), get: (e) => splitNames(e.fwdIn) }] },
// // // //           with: { label: "Handled by now", fields: [{ key: "c_with", kind: "multi", label: "Currently handled by", search: true, options: opts(base, ownerName), get: ownerName }] },
// // // //           value: {
// // // //             label: "Value", fields: [
// // // //               { key: "c_sales", kind: "multi", label: "Sales value", options: fixed([["yes", "Has sales value"], ["no", "No sales value"]]), get: (e) => (e.salesValue > 0 ? "yes" : "no") },
// // // //               { key: "c_canc", kind: "multi", label: "Cancellation charge", options: fixed([["yes", "Has cancellation charge"], ["no", "No cancellation charge"]]), get: (e) => (e.cancellationCharge > 0 ? "yes" : "no") },
// // // //             ]
// // // //           },
// // // //           stage: { label: "Stage", fields: [{ key: "c_st", kind: "multi", label: "Stage", options: FIT_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (e) => e.stage }] },
// // // //         };
// // // //   // Indha tab la kaattura columns mattum (filter apply aaga)
// // // //   const visibleCols =
// // // //     tab === "tickets" ? ["ticketNo", "ticket", "raisedBy", "raisedTo", "date", "eta", "status"]
// // // //       : tab === "bookings" ? ["tnr", "tour", ...(ALL ? ["by"] : []), "pax", "pay", "canc", "status"]
// // // //         : ["code", "name", "trip", ...(ALL ? ["with"] : view === "fwdBy" ? ["fto", "with"] : view === "fwdTo" ? ["fby", "with"] : ["with"]), "value", "stage"];
// // // //   const activeFields = visibleCols.flatMap((id) => COLS[id]?.fields || []);
// // // //   const localDay = (d) => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("en-CA"); };
// // // //   const passCols = (r) => activeFields.every((f) => {
// // // //     if (f.kind === "range") {
// // // //       const a = cf[f.fromKey], b = cf[f.toKey];
// // // //       if (!a && !b) return true;
// // // //       const day = r.etaDate ? dayStr(r.etaDate) : "";
// // // //       return !!day && (!a || day >= a) && (!b || day <= b);
// // // //     }
// // // //     if (f.kind === "date") {
// // // //       if (!cf.fromDate && !cf.toDate) return true;
// // // //       const day = localDay(f.get(r));
// // // //       return !!day && (!cf.fromDate || day >= cf.fromDate) && (!cf.toDate || day <= cf.toDate);
// // // //     }
// // // //     if (f.kind === "text") {
// // // //       const t = String(cf[f.key] || "").trim().toLowerCase();
// // // //       return !t || String(f.get(r) || "").toLowerCase().includes(t);
// // // //     }
// // // //     const want = String(cf[f.key] || "").split(",").map((x) => x.trim()).filter(Boolean);
// // // //     if (!want.length) return true;
// // // //     return [].concat(f.get(r)).some((v) => want.includes(String(v ?? "").trim()));
// // // //   });
// // // //   const applyCf = (o) => setCf((c) => ({ ...c, ...o }));
// // // //   const head = (id, className = "") => (
// // // //     <th key={id} className={`px-3 py-3 font-semibold ${className}`}>
// // // //       <ColumnFilter label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />
// // // //     </th>
// // // //   );
// // // //   // Mobile — header illa, adhanaala filter chips
// // // //   const mobileFilters = (hideFrom = "md") => (
// // // //     <div className={`flex flex-wrap gap-1.5 border-b border-gray-100 px-4 py-2.5 xl:hidden`}>
// // // //       {visibleCols.map((id) => <ColumnFilter key={id} variant="chip" label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />)}
// // // //     </div>
// // // //   );
// // // //   const anyCol = Object.values(cf).some((v) => String(v || "").trim());
// // // //   // Cards + money — column filter apply aagi (card click / search illaama)
// // // //   const CB = base.filter(passCols);
// // // //   const tCount = (k) => (k ? CB.filter((t) => t.status === k).length : CB.length);
// // // //   const bCount = (k) => (k ? CB.filter((b) => b.state === k).length : CB.length);
// // // //   const fCount = (k) => (k ? CB.filter((e) => e.stage === k).length : CB.length);

// // // //   const rows =
// // // //     tab === "tickets" ? tBase.filter((t) => (!card || t.status === card) && passCols(t) && has(t.ticketNo, t.subject, t.tnr, t.raisedBy, t.raisedTo, t.description)).sort(byEta)
// // // //       : tab === "bookings" ? L.filter((b) => (!card || b.state === card) && passCols(b) && has(b.tnr, b.tour, b.customer, nameOf(b.empKey)))
// // // //         : fBase.filter((e) => (!card || e.stage === card) && passCols(e) && has(e.fitCode, e.name, e.destination));


// // // //   // ─── PDF download — ippo screen la theriyura list (tab / view / card / search / column filters) ───
// // // //   const downloadPdf = () => {
// // // //     if (!rows.length) { toast.error("Nothing to download for these filters"); return; }
// // // //     const who = ALL ? "All employees" : `${me?.name || ""}${me?.employeeId ? ` (${me.employeeId})` : ""}`;
// // // //     const period = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
// // // //     const viewText = tab === "tickets"
// // // //       ? `Tickets · ${(ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS).find((v) => v.key === view)?.label || ""}`.replace(/[🎫✏️]\s?/gu, "")
// // // //       : tab === "bookings" ? "Tour bookings"
// // // //         : `FIT enquiries${ALL ? "" : ` · ${FIT_VIEWS.find((v) => v.key === view)?.label || ""}`}`;
// // // //     const cardList = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : FIT_CARDS;
// // // //     const fp = [];
// // // //     if (card) fp.push(`${tab === "fit" ? "Stage" : "Status"}: ${cardList.find((c) => c.key === card)?.label || card}`);
// // // //     if (q.trim()) fp.push(`Search: ${q.trim()}`);
// // // //     activeFields.forEach((f) => {
// // // //       if (f.kind === "date") return;
// // // //       if (f.kind === "range") { const a = cf[f.fromKey], b = cf[f.toKey]; if (a || b) fp.push(`${f.label}: ${a ? fmtDate(a) : "…"} – ${b ? fmtDate(b) : "…"}`); return; }
// // // //       const v = String(cf[f.key] || "").trim();
// // // //       if (!v) return;
// // // //       const shown = f.kind === "multi" ? v.split(",").map((x) => f.options?.find((o) => o.value === x.trim())?.label || x.trim()).join(", ") : v;
// // // //       fp.push(`${f.label}: ${shown}`);
// // // //     });
// // // //     if (cf.fromDate || cf.toDate) fp.push(`Date: ${cf.fromDate ? fmtDate(cf.fromDate) : "…"} – ${cf.toDate ? fmtDate(cf.toDate) : "…"}`);
// // // //     const count = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
// // // //     const cards = cardList.map((c) => [c.label, count(c.key), cardColor(c.cls)]);
// // // //     const statusTxt = (k) => (STATUS_PILL[k] || [k])[0];
// // // //     let head, body, foot = "", money = [];
// // // //     const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;

// // // //     if (tab === "tickets") {
// // // //       head = [["Ticket no", "10%"], ["Ticket / Description"], ["Raised by", "14%"], ["Raised to", "12%"], ["Raised on", "9%"], ["ETA", "10%"], ["Status", "12%"]];
// // // //       const etaPdf = (t) => { const e = etaOf(t); return e ? `${D(`📅 ${esc(e.date)} <span class="s">· ${esc(e.wd)}</span>`, "b")}${e.rel ? `<span class="pill" style="margin-top:3px;background:${e.c[0]};color:${e.c[1]}">${esc(e.rel)}</span>` : ""}` : `<span class="muted">—</span>`; };
// // // //       const prioPdf = (t) => { const [l, , bg, fg] = PRIO[prioOf(t)]; return `<span class="pill" style="margin-top:4px;background:${bg};color:${fg}">⚑ ${l.toUpperCase()}</span>`; };
// // // //       body = rows.map((t, i) => `<tr><td class="n">${i + 1}</td>
// // // //         <td><span class="chip">${esc(t.ticketNo || "—")}</span></td>
// // // //         <td>${D(esc(t.subject), "b")}${D(`${esc(t.queryType || "")}${t.tnr ? ` · TNR ${esc(t.tnr)}` : ""}`, "s")}${t.description?.trim() ? D(esc(t.description.trim()), "desc") : ""}</td>
// // // //         <td class="b">${esc(t.raisedBy || "—")}</td><td>${esc(t.raisedTo || "—")}</td><td>${esc(fmtDate(t.createdAt))}</td>
// // // //         <td>${etaPdf(t)}</td>
// // // //         <td>${pdfPill(t.status, statusTxt(t.status))}<br>${prioPdf(t)}</td></tr>`);
// // // //     } else if (tab === "bookings") {
// // // //       money = [
// // // //         // [label, amount, colour, keezha line] — page la irukkura adhe colour + sub line
// // // //         ["Advance received", inr(sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`],
// // // //         ["Balance received", inr(sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`],
// // // //         ["GV cancellation", inr(sum(CB, (b) => b.gvCancellation)), "#C2410C"],
// // // //         ["IRCTC cancellation", inr(sum(CB, (b) => b.irctcCancellation)), "#1D4ED8"],
// // // //         ["Refund", inr(sum(CB, (b) => b.refund)), "#7E22CE"],
// // // //       ];
// // // //       const ml = (label, v) => `<span class="kv"><span class="s">${label}</span>${v?.adjusted ? `<span class="s">Adjusted in cancellation</span>` : `<b>${inr(v?.amount)}</b> <span class="${v?.paid ? "g" : "muted"}">${v?.paid ? "Paid" : "Pending"}</span>`}</span>`;
// // // //       const kv = (label, v) => `<span class="kv"><span class="s">${label}</span><b>${v ? inr(v) : "—"}</b></span>`;
// // // //       head = [["TNR", "9%"], ["Tour / Customer"], ...(ALL ? [["Booked by", "13%"]] : []), ["Pax", "8%"], ["Advance / Balance", "18%"], ["Cancellation", "14%"], ["Status", "14%"]];
// // // //       body = rows.map((b, i) => {
// // // //         const p = paxOf(b);
// // // //         return `<tr><td class="n">${i + 1}</td>
// // // //         <td>${D(esc(b.tnr || "—"), "tnr")}${D(esc(fmtDate(b.bookingDate)), "s")}</td>
// // // //         <td>${D(esc(b.tour), "b")}${D(esc(b.customer || "—"), "s")}</td>${ALL ? `<td class="b">${esc(nameOf(b.empKey))}</td>` : ""}
// // // //         <td>${D(p.a, "b")}${p.c ? D(`${p.c} cancelled`, "s amb") : ""}${p.r ? D(`${p.r} rejected`, "s rj") : ""}</td>
// // // //         <td>${ml("Adv", b.advance)}${ml("Bal", b.balance)}</td>
// // // //         <td>${b.gvCancellation || b.irctcCancellation || b.refund ? `${kv("GV", b.gvCancellation)}${kv("IRCTC", b.irctcCancellation)}${kv("Refund", b.refund)}` : `<span class="muted">—</span>`}</td>
// // // //         <td>${pdfPill(b.state, statusTxt(b.state))}${b.requestedTr > 0 ? D(`${b.requestedTr} cancel request`, "s or") : ""}</td></tr>`;
// // // //       });
// // // //       foot = `<tr><td></td><td colspan="${ALL ? 3 : 2}">Total · ${rows.length} bookings<span class="d s">${sum(rows, (b) => paxOf(b).a)} active pax · ${sum(rows, (b) => paxOf(b).c)} cancelled · ${sum(rows, (b) => paxOf(b).r)} rejected</span></td><td>${sum(rows, (b) => paxOf(b).a)}</td>
// // // //         <td><span class="kv"><span class="s">Adv paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0)))}</span></span><span class="kv"><span class="s">Bal paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0)))}</span></span></td>
// // // //         <td><span class="kv"><span class="s">GV</span>${inr(sum(rows, (b) => b.gvCancellation))}</span><span class="kv"><span class="s">IRCTC</span>${inr(sum(rows, (b) => b.irctcCancellation))}</span><span class="kv"><span class="s">Refund</span>${inr(sum(rows, (b) => b.refund))}</span></td><td></td></tr>`;
// // // //     } else {
// // // //       money = [
// // // //         ["Sales value (accepted)", inr(sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)), "#15803D"],
// // // //         ["Cancellation charge", inr(sum(CB, (e) => e.cancellationCharge)), "#BE123C", `${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`],
// // // //         ...(CB.some((e) => "gvVinoth" in e) ? [
// // // //           ["Vinoth share (GVEMP008)", inr(sum(CB, (e) => e.gvVinoth)), "#4338CA", `${CB.filter((e) => e.gvVinoth > 0).length} enquiries`],
// // // //           ["Giridharan share (GVEMP009)", inr(sum(CB, (e) => e.gvGiridhar)), "#4338CA", `${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`],
// // // //         ] : []),
// // // //       ];
// // // //       const fwdCol = !ALL && view === "fwdBy" ? ["Forwarded to", (e) => fwdNames(e.fwdOut)] : !ALL && view === "fwdTo" ? ["Forwarded by", (e) => fwdNames(e.fwdIn)] : null;
// // // //       head = [["Enquiry", "14%"], ["Customer", "14%"], ["Trip"], ...(fwdCol ? [[fwdCol[0], "11%"]] : []), ["Handled by now", "12%"], ["Value", "10%"], ["Stage", "18%"]];
// // // //       body = rows.map((e, i) => `<tr><td class="n">${i + 1}</td>
// // // //         <td><span class="chip">${esc(e.fitCode || "—")}</span>${D(esc(fmtDate(e.createdAt)), "s")}${D(`by <b class="b">${esc(raiserName(e))}</b>`, "s")}</td>
// // // //         <td>${D(esc(e.name || "—"), "b")}${D(esc([e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")), "s")}</td>
// // // //         <td>${D(`<span class="dest">${esc(e.destination || "—")}</span>${duration(e) ? ` <span class="s">· ${esc(duration(e))}</span>` : ""}`)}${D(`✈️ ${esc(e.travelDate ? fmtDate(e.travelDate) : "No date")}${e.pickupDate ? ` · <span class="pk">🚌 ${esc(fmtDate(e.pickupDate))}</span>` : ""}`)}${e.zones?.length ? `<span class="d">${e.zones.map((z) => `<span class="zone">${esc(z)}</span>`).join("")}</span>` : ""}</td>
// // // //         ${fwdCol ? `<td class="b">${esc(fwdCol[1](e))}</td>` : ""}
// // // //         <td>${e.ownerKey ? `<span class="b">${esc(ownerName(e))}</span>` : `<span class="muted">${esc(ownerName(e))}</span>`}</td>
// // // //         <td>${e.salesValue || e.cancellationCharge ? `${e.salesValue > 0 ? D(inr(e.salesValue), "g") : ""}${e.cancellationCharge > 0 ? D(`−${inr(e.cancellationCharge)} <span class="s">cancel</span>`, "red") : ""}` : `<span class="muted">—</span>`}</td>
// // // //         <td>${pdfPill(e.stage, e.stage)}${e.lastBy ? D(`${esc(ACTION_LABEL[e.lastBy.action] || "Updated")} by <b class="b">${esc(e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—")}</b> · ${esc(fmtDate(e.lastBy.at))}`, "s") : ""}</td></tr>`);
// // // //       foot = `<tr><td></td><td colspan="${fwdCol ? 5 : 4}">Total · ${rows.length} enquiries</td>
// // // //         <td>${D(inr(sum(rows.filter(isSale), (e) => e.salesValue)), "g")}${D(`−${inr(sum(rows, (e) => e.cancellationCharge))}`, "red")}</td><td></td></tr>`;
// // // //     }

// // // //     const html = buildPerfPdfHtml({ title, who, period, viewText, filterText: fp.join(" · "), cards, money, head, rows: body, foot });
// // // //     savePdf(html);
// // // //   };

// // // //   // Browser print — A4 landscape, page la theriyura adhe design
// // // //   const savePdf = (html) => {
// // // //     // Blob URL la open — about:blank illaama, Chrome oda print preview (orientation sariyaa) varum
// // // //     const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
// // // //     const w = window.open(url, "_blank");
// // // //     if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
// // // //     setTimeout(() => URL.revokeObjectURL(url), 60000);
// // // //   };

// // // //   // ─── Clear filters / Refresh ───
// // // //   const [refreshKey, setRefreshKey] = useState(0);
// // // //   const filtersOn = emp !== "*" || preset !== "all" || !!from || !!to || !!card || !!q.trim() || Object.values(cf).some((v) => String(v || "").trim());
// // // //   const clearFilters = () => {
// // // //     setEmp("*");
// // // //     setPreset("all");
// // // //     setRange(["", ""]);
// // // //     setCard("");
// // // //     setQ("");
// // // //     setCf({});
// // // //   };
// // // //   const refreshAll = () => {
// // // //     load();
// // // //     setRefreshKey((k) => k + 1); // Edit history um reload
// // // //   };

// // // //   const inputCls = "rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100";
// // // //   const pill = (on) => `rounded-xl px-4 py-2 text-sm font-semibold ${on ? "bg-white text-green-700 shadow" : "text-gray-600 hover:text-gray-900"}`;

// // // //   return (
// // // //     <div className="w-full min-w-0 max-w-7xl flex-1 p-3 pt-16 sm:p-5 sm:pt-16 lg:pt-5">
// // // //       <div className="mb-5 text-center">
// // // //         <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h1>
// // // //         <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
// // // //         <span className="mx-auto mt-3 block h-1 w-14 rounded-full bg-green-500" aria-hidden="true" />
// // // //       </div>

// // // //       {/* ── Employee + dates ── */}
// // // //       <div className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-gray-200 bg-white p-4">
// // // //         <label className="w-full text-xs font-semibold text-gray-600 sm:w-auto sm:min-w-[16rem] sm:flex-1">Employee
// // // //           <select value={emp} onChange={(e) => setEmp(e.target.value)} className={`mt-1 block w-full ${inputCls}`}>
// // // //             <option value="*">All employees</option>
// // // //             {employees.map((e) => (
// // // //               <option key={e.key} value={e.key}>{e.name}{e.employeeId ? ` (${e.employeeId})` : ""}{e.role ? ` · ${e.role}` : ""}{e.status !== "Active" ? ` · ${e.status}` : ""}</option>
// // // //             ))}
// // // //           </select>
// // // //         </label>
// // // //         <div className="flex flex-wrap gap-1.5">
// // // //           {PRESETS.map((p) => (
// // // //             <button key={p.key} type="button" onClick={() => { setPreset(p.key); setRange(p.range()); }}
// // // //               className={`rounded-full px-3 py-2 text-xs font-semibold ${preset === p.key ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
// // // //               {p.label}
// // // //             </button>
// // // //           ))}
// // // //         </div>
// // // //         {/* From + To — eppovume ore row la */}
// // // //         <div className="flex w-full gap-3 sm:w-auto">
// // // //           <label className="min-w-0 flex-1 text-xs font-semibold text-gray-600 sm:w-40 sm:flex-none">From
// // // //             <input type="date" value={from} max={to || undefined} onChange={(e) => { setPreset(""); setRange([e.target.value, to]); }} className={`mt-1 block w-full ${inputCls}`} />
// // // //           </label>
// // // //           <label className="min-w-0 flex-1 text-xs font-semibold text-gray-600 sm:w-40 sm:flex-none">To
// // // //             <input type="date" value={to} min={from || undefined} onChange={(e) => { setPreset(""); setRange([from, e.target.value]); }} className={`mt-1 block w-full ${inputCls}`} />
// // // //           </label>
// // // //         </div>
// // // //         {/* Clear filters + Refresh */}
// // // //         <div className="flex w-full gap-2 sm:ml-auto sm:w-auto">
// // // //           <button
// // // //             type="button"
// // // //             onClick={clearFilters}
// // // //             disabled={!filtersOn}
// // // //             className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
// // // //           >
// // // //             <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
// // // //             Clear filters
// // // //           </button>
// // // //           <button
// // // //             type="button"
// // // //             onClick={refreshAll}
// // // //             disabled={loading}
// // // //             className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
// // // //           >
// // // //             <svg viewBox="0 0 24 24" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" /></svg>
// // // //             {loading ? "Refreshing…" : "Refresh"}
// // // //           </button>
// // // //         </div>
// // // //       </div>

// // // //       {!emp ? null : (
// // // //         <>
// // // //           {/* ── Who ── */}
// // // //           <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
// // // //             <div>
// // // //               <p className="text-lg font-bold text-gray-900">{ALL ? "All employees" : me?.name}{!ALL && me?.employeeId ? <span className="font-medium text-gray-500"> · {me.employeeId}</span> : null}</p>
// // // //               <p className="text-xs text-gray-500">{ALL ? "Pick an employee above to see only theirs" : `${me?.role || ""}${me?.status && me.status !== "Active" ? ` · ${me.status}` : ""}`} · {from ? fmtDate(from) : "All time"}{to ? ` – ${fmtDate(to)}` : ""}</p>
// // // //             </div>
// // // //             {tabs.length > 1 && (
// // // //               <div className="flex w-full gap-1 rounded-2xl bg-gray-100 p-1 sm:w-auto" role="tablist">
// // // //                 {tabs.map((k) => (
// // // //                   <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`flex-1 sm:flex-none ${pill(tab === k)}`}>
// // // //                     {k === "tickets" ? "🎫 Tickets" : k === "bookings" ? "🧳 Tour bookings" : "✈️ FIT"}
// // // //                   </button>
// // // //                 ))}
// // // //               </div>
// // // //             )}
// // // //           </div>

// // // //           {/* ── Views (ticket page / FIT page maadhiri) ── */}
// // // //           {((!ALL && (tab === "tickets" || tab === "fit")) || (ALL && tab === "tickets")) && (
// // // //             <div className="mb-3 flex flex-wrap gap-1 rounded-2xl bg-gray-100 p-1 sm:inline-flex">
// // // //               {(tab === "tickets" ? (ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS) : FIT_VIEWS).map((v) => (
// // // //                 <button key={v.key} type="button" onClick={() => setView(v.key)} className={pill(view === v.key)}>{v.label}</button>
// // // //               ))}
// // // //             </div>
// // // //           )}
// // // //           {!ALL && tab === "fit" && (
// // // //             <p className="-mt-1 mb-3 text-xs text-gray-500">{FIT_VIEWS.find((v) => v.key === view)?.hint}</p>
// // // //           )}

// // // //           {/* ── Edit history (oru employee) ── */}
// // // //           {tab === "tickets" && view === "Edits" ? (
// // // //             <EditHistoryPanel backendUrl={backendUrl} aToken={aToken} staffId={ALL ? "" : me?.staffId} all={ALL} from={from} to={to} refreshKey={refreshKey} />
// // // //           ) : loading || !list ? (
// // // //             <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
// // // //           ) : (
// // // //             <>
// // // //               {tab === "tickets" && (
// // // //                 <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
// // // //                   {TICKET_CARDS.map((c) => <Card key={c.label} c={c} count={tCount(c.key)} active={card === c.key} onClick={() => setCard(c.key)} />)}
// // // //                 </div>
// // // //               )}
// // // //               {tab === "bookings" && (
// // // //                 <>
// // // //                   <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
// // // //                     {BOOKING_CARDS.map((c) => <Card key={c.label} c={c} count={bCount(c.key)} active={card === c.key} onClick={() => setCard(c.key)} />)}
// // // //                   </div>
// // // //                   <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
// // // //                     <Money label="Advance received" value={sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`} tone="text-green-700" />
// // // //                     <Money label="Balance received" value={sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`} tone="text-green-700" />
// // // //                     <Money label="GV cancellation" value={sum(CB, (b) => b.gvCancellation)} />
// // // //                     <Money label="IRCTC cancellation" value={sum(CB, (b) => b.irctcCancellation)} />
// // // //                     <Money label="Refund" value={sum(CB, (b) => b.refund)} />
// // // //                   </div>
// // // //                 </>
// // // //               )}
// // // //               {tab === "fit" && (
// // // //                 <>
// // // //                   <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
// // // //                     {FIT_CARDS.map((c) => <Card key={c.label} c={c} count={fCount(c.key)} active={card === c.key} onClick={() => setCard(c.key)} />)}
// // // //                   </div>
// // // //                   <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
// // // //                     <Money label="Sales value (accepted)" value={sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)} tone="text-green-700" />
// // // //                     <Money label="Cancellation charge" value={sum(CB, (e) => e.cancellationCharge)} sub={`${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`} tone="text-rose-700" />
// // // //                     {CB.some((e) => "gvVinoth" in e) && (
// // // //                       <>
// // // //                         <Money label="Vinoth share (GVEMP008)" value={sum(CB, (e) => e.gvVinoth)} sub={`${CB.filter((e) => e.gvVinoth > 0).length} enquiries`} tone="text-indigo-700" />
// // // //                         <Money label="Giridharan share (GVEMP009)" value={sum(CB, (e) => e.gvGiridhar)} sub={`${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`} tone="text-indigo-700" />
// // // //                       </>
// // // //                     )}
// // // //                   </div>
// // // //                 </>
// // // //               )}

// // // //               {/* ── List ── */}
// // // //               <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
// // // //                 <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 px-4 py-3">
// // // //                   <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "tickets" ? "Search ticket no, subject, TNR, description" : tab === "bookings" ? "Search TNR, tour, customer" : "Search FIT code, name, place"} className={`w-full min-w-0 flex-1 sm:min-w-[14rem] ${inputCls}`} />
// // // //                   {(card || q || anyCol) && <button type="button" onClick={() => { setCard(""); setQ(""); setCf({}); }} className="text-xs font-semibold text-red-600 hover:underline">Clear all</button>}
// // // //                   <span className="text-xs text-gray-500">Showing {rows.length}</span>
// // // //                   <button
// // // //                     type="button"
// // // //                     onClick={downloadPdf}
// // // //                     disabled={!rows.length}
// // // //                     className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
// // // //                   >
// // // //                     <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
// // // //                     Download PDF
// // // //                   </button>
// // // //                 </div>
// // // //                 {rows.length === 0 ? (
// // // //                   <p className="px-4 py-10 text-center text-sm text-gray-500">Nothing here.</p>
// // // //                 ) : tab === "tickets" ? (
// // // //                   <>
// // // //                     {mobileFilters()}
// // // //                     {/* Mobile / tablet — cards */}
// // // //                     <ul className="divide-y divide-gray-100 xl:hidden">
// // // //                       {rows.map((t) => {
// // // //                         const open = openId === t._id;
// // // //                         return (
// // // //                           <li key={t._id} onClick={() => toggleCard(t._id)} aria-expanded={open} className={cardCls(open)}>
// // // //                             <div className="flex items-center justify-between gap-2">
// // // //                               <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-800">{t.ticketNo || "—"}</span>
// // // //                               <span className="flex flex-wrap items-center justify-end gap-1.5"><Pill s={t.status} /><PrioBadge t={t} /><Chevron open={open} /></span>
// // // //                             </div>
// // // //                             <p className={`mt-1.5 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{t.subject}</p>
// // // //                             <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-gray-600">
// // // //                               <span><span className="text-gray-500">Raised </span>{fmtDate(t.createdAt)}</span>
// // // //                               <EtaInline t={t} />
// // // //                             </div>
// // // //                             {open && (
// // // //                               <div className="mt-2.5 space-y-1.5 rounded-xl bg-gray-50 p-3 text-xs">
// // // //                                 <p><span className="text-gray-500">Type </span><b>{t.queryType || "—"}</b>{t.tnr ? <> · <span className="text-gray-500">TNR </span><b>{t.tnr}</b></> : null}</p>
// // // //                                 <p><span className="text-gray-500">Raised by </span><b>{t.raisedBy || "—"}</b></p>
// // // //                                 <p><span className="text-gray-500">Raised to </span><b>{t.raisedTo || "—"}</b></p>
// // // //                                 <div>
// // // //                                   <p className="text-gray-500">Description</p>
// // // //                                   <p className="mt-0.5 whitespace-pre-line break-words text-gray-800">{t.description?.trim() || "No description"}</p>
// // // //                                 </div>
// // // //                               </div>
// // // //                             )}
// // // //                           </li>
// // // //                         );
// // // //                       })}
// // // //                     </ul>
// // // //                     {/* Desktop mattum — table */}
// // // //                     <div className="hidden xl:block">
// // // //                       <table className="w-full table-fixed text-left text-sm">
// // // //                         <thead className="bg-blue-50 text-xs text-gray-600"><tr>
// // // //                           {head("ticketNo", "w-32")}{head("ticket")}{head("raisedBy", "w-[16%]")}
// // // //                           {head("raisedTo", "w-[14%]")}{head("date", "w-32")}{head("eta", "w-32")}{head("status", "w-36")}
// // // //                         </tr></thead>
// // // //                         <tbody>
// // // //                           {rows.map((t) => (
// // // //                             <tr key={t._id} className="border-t border-gray-100 align-top">
// // // //                               <td className="px-4 py-2.5"><span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-bold text-blue-800">{t.ticketNo || "—"}</span></td>
// // // //                               <td className="px-4 py-2.5"><p className="truncate font-semibold text-gray-900">{t.subject}</p><p className="truncate text-xs text-gray-500">{t.queryType}{t.tnr ? ` · TNR ${t.tnr}` : ""}</p>{t.description?.trim() && <p className="mt-1 line-clamp-2 whitespace-pre-line break-words text-xs text-gray-700" title={t.description.trim()}>{t.description.trim()}</p>}</td>
// // // //                               <td className="truncate px-3 py-2.5 text-xs font-semibold" title={t.raisedBy}>{t.raisedBy || "—"}</td>
// // // //                               <td className="truncate px-3 py-2.5 text-xs" title={t.raisedTo}>{t.raisedTo || "—"}</td>
// // // //                               <td className="px-4 py-2.5 text-xs">{fmtDate(t.createdAt)}</td>
// // // //                               <td className="px-3 py-2.5"><EtaCell t={t} /></td>
// // // //                               <td className="px-4 py-2.5"><Pill s={t.status} /><div className="mt-1.5"><PrioBadge t={t} /></div></td>
// // // //                             </tr>
// // // //                           ))}
// // // //                         </tbody>
// // // //                       </table>
// // // //                     </div>
// // // //                   </>
// // // //                 ) : tab === "bookings" ? (
// // // //                   <>
// // // //                     {mobileFilters("lg")}
// // // //                     {/* Mobile / tablet — cards */}
// // // //                     <ul className="divide-y divide-gray-100 xl:hidden">
// // // //                       {rows.map((b, i) => {
// // // //                         const id = `${b.tnr}-${i}`;
// // // //                         const open = openId === id;
// // // //                         return (
// // // //                           <li key={id} onClick={() => toggleCard(id)} aria-expanded={open} className={cardCls(open)}>
// // // //                             <div className="flex items-center justify-between gap-2">
// // // //                               <span className="font-mono text-sm font-bold text-amber-800">{b.tnr || "—"}</span>
// // // //                               <span className="flex items-center gap-1.5">{b.requestedTr > 0 && <span className="text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</span>}<Pill s={b.state} /><Chevron open={open} /></span>
// // // //                             </div>
// // // //                             <p className={`mt-1 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{b.tour}</p>
// // // //                             <p className="text-xs text-gray-500">{b.customer || "—"} · {paxOf(b).a} pax{paxExtra(paxOf(b)) ? ` (${paxExtra(paxOf(b))})` : ""} · {fmtDate(b.bookingDate)}{ALL ? ` · ${nameOf(b.empKey)}` : ""}</p>
// // // //                             {open && (
// // // //                               <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
// // // //                                 <MoneyLine label="Advance" v={b.advance} />
// // // //                                 <MoneyLine label="Balance" v={b.balance} />
// // // //                                 <Kv label="GV cancel" v={b.gvCancellation} />
// // // //                                 <Kv label="IRCTC cancel" v={b.irctcCancellation} />
// // // //                                 <Kv label="Refund" v={b.refund} />
// // // //                               </div>
// // // //                             )}
// // // //                           </li>
// // // //                         );
// // // //                       })}
// // // //                     </ul>
// // // //                     {/* Desktop — compact table (Advance + Balance oru column; GV / IRCTC / Refund oru column) */}
// // // //                     <div className="hidden xl:block">
// // // //                       <table className="w-full table-fixed text-left text-sm">
// // // //                         <thead className="bg-blue-50 text-xs text-gray-600"><tr>
// // // //                           {head("tnr", "w-28")}
// // // //                           {head("tour")}
// // // //                           {ALL && head("by", "w-[14%]")}
// // // //                           {head("pax", "w-24")}
// // // //                           {head("pay", "w-[20%]")}
// // // //                           {head("canc", "w-[16%]")}
// // // //                           {head("status", "w-36")}
// // // //                         </tr></thead>
// // // //                         <tbody>
// // // //                           {rows.map((b, i) => (
// // // //                             <tr key={`${b.tnr}-${i}`} className="border-t border-gray-100 align-top">
// // // //                               <td className="px-3 py-2.5"><p className="font-mono text-xs font-bold text-amber-800">{b.tnr || "—"}</p><p className="text-[11px] text-gray-500">{fmtDate(b.bookingDate)}</p></td>
// // // //                               <td className="px-3 py-2.5"><p className="truncate font-semibold text-gray-900" title={b.tour}>{b.tour}</p><p className="truncate text-xs text-gray-500" title={b.customer}>{b.customer || "—"}</p></td>
// // // //                               {ALL && <td className="truncate px-3 py-2.5 text-xs font-semibold" title={nameOf(b.empKey)}>{nameOf(b.empKey)}</td>}
// // // //                               <td className="px-3 py-2.5"><p className="font-semibold">{paxOf(b).a}</p>{paxOf(b).c > 0 && <p className="text-[11px] text-amber-700">{paxOf(b).c} cancelled</p>}{paxOf(b).r > 0 && <p className="text-[11px] text-red-600">{paxOf(b).r} rejected</p>}</td>
// // // //                               <td className="px-3 py-2.5 text-xs"><MoneyLine label="Adv" v={b.advance} /><MoneyLine label="Bal" v={b.balance} /></td>
// // // //                               <td className="px-3 py-2.5 text-xs">
// // // //                                 {b.gvCancellation || b.irctcCancellation || b.refund ? (
// // // //                                   <><Kv label="GV" v={b.gvCancellation} /><Kv label="IRCTC" v={b.irctcCancellation} /><Kv label="Refund" v={b.refund} /></>
// // // //                                 ) : <span className="text-gray-400">—</span>}
// // // //                               </td>
// // // //                               <td className="px-3 py-2.5"><Pill s={b.state} />{b.requestedTr > 0 && <p className="mt-1 text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</p>}</td>
// // // //                             </tr>
// // // //                           ))}
// // // //                         </tbody>
// // // //                       </table>
// // // //                     </div>
// // // //                     {/* Total — ellaa screen ku um */}
// // // //                     <div className="grid grid-cols-2 gap-x-4 gap-y-1 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-xs sm:grid-cols-3 lg:grid-cols-6">
// // // //                       <p className="col-span-2 text-sm font-bold sm:col-span-3 lg:col-span-1">Total · {rows.length} bookings<span className="block text-xs font-semibold text-gray-600">{sum(rows, (b) => paxOf(b).a)} active pax · {sum(rows, (b) => paxOf(b).c)} cancelled · {sum(rows, (b) => paxOf(b).r)} rejected</span></p>
// // // //                       <Kv label="Advance paid" v={sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} bold />
// // // //                       <Kv label="Balance paid" v={sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} bold />
// // // //                       <Kv label="GV cancel" v={sum(rows, (b) => b.gvCancellation)} bold />
// // // //                       <Kv label="IRCTC cancel" v={sum(rows, (b) => b.irctcCancellation)} bold />
// // // //                       <Kv label="Refund" v={sum(rows, (b) => b.refund)} bold />
// // // //                     </div>
// // // //                   </>
// // // //                 ) : (
// // // //                   <>
// // // //                     {mobileFilters("lg")}
// // // //                     {/* Mobile / tablet — cards */}
// // // //                     <ul className="divide-y divide-gray-100 xl:hidden">
// // // //                       {rows.map((e) => {
// // // //                         const open = openId === e._id;
// // // //                         return (
// // // //                           <li key={e._id} onClick={() => toggleCard(e._id)} aria-expanded={open} className={cardCls(open)}>
// // // //                             <div className="flex items-center justify-between gap-2">
// // // //                               <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-800">{e.fitCode || "—"}</span>
// // // //                               <span className="flex items-center gap-1.5"><StagePill s={e.stage} /><Chevron open={open} /></span>
// // // //                             </div>
// // // //                             <p className="mt-1.5 truncate font-semibold text-gray-900">{e.name}</p>
// // // //                             <p className="truncate text-xs text-gray-600"><b className="text-purple-800">{e.destination || "—"}</b>{duration(e) ? ` · ${duration(e)}` : ""} · ✈️ {e.travelDate ? fmtDate(e.travelDate) : "No date"}</p>
// // // //                             {open && (
// // // //                               <>
// // // //                                 {e.mobile && <p className="mt-1.5 text-xs text-gray-500">📞 {e.mobile}</p>}
// // // //                                 <p className="mt-1 text-xs text-gray-600">Raised by <b className="text-gray-900">{raiserName(e)}</b></p>
// // // //                                 <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
// // // //                                   <p><span className="text-gray-500">Enquired </span>{fmtDate(e.createdAt)}</p>
// // // //                                   {e.pickupDate && <p><span className="text-gray-500">Pickup </span><b className="text-red-600">{fmtDate(e.pickupDate)}</b></p>}
// // // //                                   {e.salesValue > 0 && <p><span className="text-gray-500">Sales </span><b className="text-green-700">{inr(e.salesValue)}</b></p>}
// // // //                                   {e.cancellationCharge > 0 && <p><span className="text-gray-500">Cancellation </span><b className="text-rose-700">{inr(e.cancellationCharge)}</b></p>}
// // // //                                   {e.pax > 0 && <p><span className="text-gray-500">Pax </span>{e.pax}</p>}
// // // //                                 </div>
// // // //                                 <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
// // // //                                   <ZoneChips zones={e.zones} />
// // // //                                   {!ALL && view === "fwdBy" && <span>Forwarded to <b>{fwdNames(e.fwdOut)}</b></span>}
// // // //                                   {!ALL && view === "fwdTo" && <span>Forwarded by <b>{fwdNames(e.fwdIn)}</b></span>}
// // // //                                   {fitExtra.length > 0 && <span>Currently handled by <b>{ownerName(e)}</b></span>}
// // // //                                   {e.lastBy && <span className="text-gray-500">{ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-800">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b></span>}
// // // //                                 </div>
// // // //                               </>
// // // //                             )}
// // // //                           </li>
// // // //                         );
// // // //                       })}
// // // //                     </ul>
// // // //                     {/* Desktop mattum — table */}
// // // //                     <div className="hidden xl:block">
// // // //                       <table className="w-full table-fixed text-left text-sm">
// // // //                         <thead className="bg-blue-50 text-xs text-gray-600"><tr>
// // // //                           {head("code", "w-[15%]")}{head("name", "w-[17%]")}{head("trip")}
// // // //                           {visibleCols.filter((id) => ["fto", "fby", "with"].includes(id)).map((id) => head(id, "w-[13%]"))}
// // // //                           {head("value", "w-[11%]")}{head("stage", "w-[17%]")}
// // // //                         </tr></thead>
// // // //                         <tbody>
// // // //                           {rows.map((e) => (
// // // //                             <tr key={e._id} className="border-t border-gray-100 align-top hover:bg-gray-50/60">
// // // //                               <td className="px-3 py-3">
// // // //                                 <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-bold text-blue-800">{e.fitCode || "—"}</span>
// // // //                                 <p className="mt-1.5 text-[11px] text-gray-500">{fmtDate(e.createdAt)}</p>
// // // //                                 <p className="truncate text-[11px] text-gray-500" title={raiserName(e)}>by <b className="text-gray-700">{raiserName(e)}</b></p>
// // // //                               </td>
// // // //                               <td className="px-3 py-3">
// // // //                                 <p className="truncate font-semibold text-gray-900" title={e.name}>{e.name || "—"}</p>
// // // //                                 <p className="truncate text-xs text-gray-500">{[e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")}</p>
// // // //                               </td>
// // // //                               <td className="px-3 py-3">
// // // //                                 <p className="truncate"><b className="text-purple-800">{e.destination || "—"}</b><span className="text-xs text-gray-500">{duration(e) ? ` · ${duration(e)}` : ""}</span></p>
// // // //                                 <p className="truncate text-xs text-gray-600">✈️ {e.travelDate ? fmtDate(e.travelDate) : "No date"}{e.pickupDate && <span className="font-semibold text-red-600"> · 🚌 {fmtDate(e.pickupDate)}</span>}</p>
// // // //                                 {e.zones?.length > 0 && <div className="mt-1"><ZoneChips zones={e.zones} /></div>}
// // // //                               </td>
// // // //                               {!ALL && view === "fwdBy" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdOut)}</td>}
// // // //                               {!ALL && view === "fwdTo" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdIn)}</td>}
// // // //                               {fitExtra.length > 0 && <td className={`truncate px-3 py-3 text-xs font-semibold ${e.ownerKey ? "text-gray-900" : "text-gray-400"}`} title={ownerName(e)}>{ownerName(e)}</td>}
// // // //                               <td className="px-3 py-3 text-xs">
// // // //                                 {e.salesValue || e.cancellationCharge ? (
// // // //                                   <>
// // // //                                     {e.salesValue > 0 && <p className="font-semibold text-green-700">{inr(e.salesValue)}</p>}
// // // //                                     {e.cancellationCharge > 0 && <p className="font-semibold text-rose-700">−{inr(e.cancellationCharge)} <span className="font-normal text-gray-500">cancel</span></p>}
// // // //                                   </>
// // // //                                 ) : <span className="text-gray-400">—</span>}
// // // //                               </td>
// // // //                               <td className="px-3 py-3">
// // // //                                 <StagePill s={e.stage} />
// // // //                                 {e.lastBy && (
// // // //                                   <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-gray-500" title={`${ACTION_LABEL[e.lastBy.action] || "Updated"} by ${e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}`}>
// // // //                                     {ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-700">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b> · {fmtDate(e.lastBy.at)}
// // // //                                   </p>
// // // //                                 )}
// // // //                               </td>
// // // //                             </tr>
// // // //                           ))}
// // // //                         </tbody>
// // // //                       </table>
// // // //                     </div>
// // // //                     <div className="flex flex-wrap justify-between gap-2 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold">
// // // //                       <span>Total · {rows.length} enquiries</span><span className="flex flex-wrap gap-x-4"><span className="text-green-700">Sales value {inr(sum(rows.filter(isSale), (e) => e.salesValue))}</span><span className="text-rose-700">Cancellation {inr(sum(rows, (e) => e.cancellationCharge))}</span></span>
// // // //                     </div>
// // // //                   </>
// // // //                 )}
// // // //               </div>
// // // //             </>
// // // //           )}
// // // //         </>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // };

// // // // export default EmployeePerformance;


// // // // ════════════════════════════════════════════════════════════════
// // // //  EmployeePerformance.jsx — Admin panel (CEO tab) — SIMPLE scorecard
// // // //  Mela oru employee select → avangaludhu mattum:
// // // //    Tickets  : Raise / View Tickets page la varra adhe status cards + tabs
// // // //    Bookings : Tour Bookings maadhiri status + amount cards
// // // //    FIT      : FIT Enquiries page la varra stage cards (FitPerformance.jsx la)
// // // //  Card click pannaa keezha list andha status ku filter aagum.
// // // //  API: GET /api/touradmin/<api>?tab=&employee=&from=&to=
// // // // ════════════════════════════════════════════════════════════════
// // // import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
// // // import axios from "axios";
// // // import { ColumnFilter } from "../../components/TicketFilters"; // ticket page la irukkura header funnel filter
// // // import { toast } from "react-toastify";
// // // import { TourAdminContext } from "../../context/TourAdminContext"; // ⚙️ path check pannunga

// // // // ─── Dates ───
// // // const pad = (n) => String(n).padStart(2, "0");
// // // const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// // // const PRESETS = [
// // //   { key: "all", label: "All time", range: () => ["", ""] },
// // //   { key: "month", label: "This month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth(), 1)), ymd(t)]; } },
// // //   { key: "last", label: "Last month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth() - 1, 1)), ymd(new Date(t.getFullYear(), t.getMonth(), 0))]; } },
// // //   { key: "year", label: "This year", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), 0, 1)), ymd(t)]; } },
// // // ];
// // // const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
// // // const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

// // // // ─── Table style — Zoho / Keka maadhiri ore bordered table, header grey band, row hover ───
// // // const FR_CSS = `
// // // .fr { border-collapse: collapse; }
// // // .fr thead th { background: #FAFBFA; border-top: 1px solid #EEF2EF; border-bottom: 1px solid #EEF2EF; padding-top: 11px; padding-bottom: 11px; font-weight: 600; color: #8A968F; font-size: 11.5px; white-space: nowrap; }
// // // .fr thead th:first-child, .fr tbody td:first-child { padding-left: 20px; }
// // // .fr thead th:last-child, .fr tbody td:last-child { padding-right: 20px; }
// // // .fr tbody td { border-bottom: 1px solid #F1F4F2; padding-top: 15px; padding-bottom: 15px; color: #33413A; vertical-align: middle; }
// // // .fr tbody tr:last-child td { border-bottom: 0; }
// // // .fr tbody tr:hover td { background: #F7FAF8; }
// // // `;
// // // // Status pill — mella background + dot
// // // const TAG_DOT = { red: "bg-rose-500", blue: "bg-blue-500", green: "bg-green-500", amber: "bg-amber-500", violet: "bg-violet-500", gray: "bg-slate-400", orange: "bg-orange-500", yellow: "bg-yellow-500" };
// // // const TAG_BG = { red: "bg-rose-50 text-rose-700", blue: "bg-blue-50 text-blue-700", green: "bg-green-50 text-green-700", amber: "bg-amber-50 text-amber-700", violet: "bg-violet-50 text-violet-700", gray: "bg-slate-100 text-slate-600", orange: "bg-orange-50 text-orange-700", yellow: "bg-yellow-50 text-yellow-800" };
// // // const Tag = ({ tone = "gray", children, title }) => (
// // //   <span title={title} className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-2 pr-2.5 text-xs font-semibold ${TAG_BG[tone] || TAG_BG.gray}`}>
// // //     <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TAG_DOT[tone] || TAG_DOT.gray}`} aria-hidden="true" />{children}
// // //   </span>
// // // );
// // // const STATUS_TONE = {
// // //   open: "blue", pickup: "violet", processing: "amber", close: "green", reject: "red",
// // //   active: "green", unverified: "gray", completed: "yellow", cancelRequested: "orange", cancelled: "red", tripCancelled: "red", rejected: "violet",
// // //   Pending: "gray", "Picked up": "blue", "Rate shared": "yellow", Accepted: "green", Closed: "gray", Cancelled: "red", Rejected: "red",
// // // };

// // // // ─── Status cards (ticket page / FIT page la irukkura adhe colours) ───
// // // const TICKET_CARDS = [
// // //   { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
// // //   { key: "open", label: "Open", cls: "border-sky-300 text-sky-800" },
// // //   { key: "pickup", label: "Picked up", cls: "border-violet-300 text-violet-800" },
// // //   { key: "processing", label: "Processing", cls: "border-amber-300 text-amber-800" },
// // //   { key: "close", label: "Closed", cls: "border-green-400 text-green-800" },
// // //   { key: "reject", label: "Rejected", cls: "border-red-300 text-red-700" },
// // // ];
// // // const TICKET_VIEWS = [
// // //   { key: "Assigned", label: "Assigned to them" },
// // //   { key: "Raised", label: "Raised by them" },
// // //   { key: "Forwarded", label: "Forwarded by them" },
// // //   { key: "Edits", label: "✏️ Edit history" }, // avanga panna ticket edits (Raise Ticket → Edit History maadhiri)
// // // ];
// // // // All employees → Tickets / ellaa employees oda full edit history
// // // const ALL_TICKET_VIEWS = [
// // //   { key: "Assigned", label: "🎫 All tickets" },
// // //   { key: "Edits", label: "✏️ Edit history (all employees)" },
// // // ];
// // // const BOOKING_CARDS = [
// // //   { key: "", label: "Total bookings", cls: "border-slate-300 text-slate-900" },
// // //   { key: "unverified", label: "Unverified", cls: "border-gray-400 text-gray-700" },
// // //   { key: "active", label: "Active (Advance only paid)", cls: "border-green-400 text-green-800" },
// // //   { key: "completed", label: "Completed (Booking completed)", cls: "border-yellow-400 text-yellow-800" },
// // //   { key: "cancelled", label: "Fully cancelled", cls: "border-red-300 text-red-700" },
// // //   { key: "tripCancelled", label: "Trip cancelled", cls: "border-rose-300 text-rose-700" },
// // //   { key: "rejected", label: "Rejected", cls: "border-purple-300 text-purple-700" },
// // // ];
// // // const FIT_CARDS = [
// // //   { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
// // //   { key: "Pending", label: "Pending", cls: "border-orange-300 text-orange-800" },
// // //   { key: "Picked up", label: "Pickup", cls: "border-sky-300 text-sky-800" },
// // //   { key: "Rate shared", label: "Rate shared", cls: "border-yellow-300 text-yellow-800" },
// // //   { key: "Accepted", label: "Accepted", cls: "border-green-400 text-green-800" },
// // //   { key: "Closed", label: "Closed", cls: "border-slate-400 text-slate-700" },
// // //   { key: "Cancelled", label: "Cancelled", cls: "border-rose-300 text-rose-800" },
// // //   { key: "Rejected", label: "Rejected", cls: "border-red-300 text-red-700" },
// // // ];
// // // const FIT_VIEWS = [
// // //   { key: "now", label: "Currently handling", hint: "Enquiries with this employee right now." },
// // //   { key: "fwdBy", label: "Forwarded by them", hint: "Enquiries this employee forwarded to someone else." },
// // //   { key: "fwdTo", label: "Forwarded to them", hint: "Enquiries someone else forwarded to this employee." },
// // // ];
// // // const STATUS_PILL = {
// // //   open: ["Open", "bg-blue-50 text-blue-700"], pickup: ["Picked up", "bg-violet-50 text-violet-700"], processing: ["Processing", "bg-amber-50 text-amber-800"],
// // //   close: ["Closed", "bg-green-50 text-green-700"], reject: ["Rejected", "bg-red-50 text-red-700"],
// // //   active: ["Active", "bg-green-50 text-green-700"], unverified: ["Unverified", "bg-gray-100 text-gray-700"], completed: ["Completed", "bg-yellow-50 text-yellow-800"],
// // //   cancelRequested: ["Cancellation requested", "bg-orange-50 text-orange-700"], cancelled: ["Fully cancelled", "bg-red-50 text-red-700"], tripCancelled: ["Trip cancelled", "bg-rose-50 text-rose-700"], rejected: ["Rejected", "bg-purple-50 text-purple-700"],
// // // };
// // // // Pax — Active (cancellation request um serthu) / Cancelled (trip cancel um) / Rejected thani thani
// // // const paxOf = (b) => {
// // //   const c = b.cancelledTr || 0, r = b.rejectedTr || 0;
// // //   const a = b.activeTr != null ? (b.activeTr || 0) + (b.requestedTr || 0) : Math.max(0, (b.travellers || 0) - c - r);
// // //   return { a, c, r };
// // // };
// // // const paxExtra = ({ c, r }) => [c ? `${c} cancelled` : "", r ? `${r} rejected` : ""].filter(Boolean).join(" · ");
// // // // FIT — stage pill + "by …" (FIT Enquiries page maadhiri)
// // // const STAGE_PILL = {
// // //   Pending: "bg-gray-100 text-gray-700", "Picked up": "bg-sky-50 text-sky-700", "Rate shared": "bg-yellow-50 text-yellow-800",
// // //   Accepted: "bg-green-50 text-green-700", Closed: "bg-slate-100 text-slate-700", Cancelled: "bg-rose-50 text-rose-700", Rejected: "bg-red-50 text-red-700",
// // // };
// // // const StagePill = ({ s }) => <Tag tone={STATUS_TONE[s]}>{s}</Tag>;
// // // const ACTION_LABEL = { created: "Created", pickedUp: "Picked up", rateShared: "Rate shared", accepted: "Accepted", closed: "Closed", cancelled: "Cancelled", rejected: "Rejected", reopened: "Reopened", forwarded: "Forwarded" };
// // // const duration = (e) => (e.days ? `${e.days}D${e.nights != null ? `/${e.nights}N` : ""}` : "");
// // // const ZoneChips = ({ zones }) => (zones?.length
// // //   ? <div className="flex flex-wrap gap-1">{zones.map((z) => <span key={z} className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">{z}</span>)}</div>
// // //   : <span className="text-gray-400">—</span>);
// // // // Kaasu received — Active bookings mattum
// // // const countsMoney = (b) => b.state === "active" || b.state === "completed"; // Active + Completed mattum
// // // // FIT sales value — Accepted + Closed mattum (mela card maadhiriye; Cancelled / Rejected sales count aagaadhu)
// // // const isSale = (e) => e.stage === "Accepted" || e.stage === "Closed";
// // // // ─── Ticket Priority + ETA (Raise / View Tickets page maadhiri) ───
// // // const PRIO = { low: ["Low", "bg-slate-50 text-slate-600 ring-slate-200", "#F1F5F9", "#475569"], medium: ["Medium", "bg-amber-50 text-amber-700 ring-amber-200", "#FFFBEB", "#B45309"], high: ["High", "bg-rose-50 text-rose-700 ring-rose-200", "#FFF1F2", "#BE123C"] };
// // // const prioOf = (t) => (PRIO[t?.priority] ? t.priority : "low");
// // // const dayStr = (d) => { const x = new Date(d); return isNaN(x) ? "" : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
// // // const etaOf = (t) => {
// // //   if (!t?.etaDate) return null;
// // //   const day = dayStr(t.etaDate); if (!day) return null;
// // //   const d0 = new Date(`${day}T00:00:00`);
// // //   const diff = Math.round((d0 - new Date(`${dayStr(new Date())}T00:00:00`)) / 86400000);
// // //   const date = d0.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
// // //   const wd = d0.toLocaleDateString("en-IN", { weekday: "short" });
// // //   if (["close", "reject"].includes(t.status)) return { date, wd, rel: "", cls: "bg-gray-50 text-gray-500 ring-gray-200", c: ["#F9FAFB", "#6B7280"] };
// // //   if (diff < 0) return { date, wd, rel: `${-diff}d overdue`, cls: "bg-red-600 text-white ring-red-600", c: ["#DC2626", "#FFFFFF"] };
// // //   if (diff === 0) return { date, wd, rel: "Today", cls: "bg-orange-100 text-orange-800 ring-orange-300", c: ["#FFEDD5", "#9A3412"] };
// // //   if (diff === 1) return { date, wd, rel: "Tomorrow", cls: "bg-amber-50 text-amber-800 ring-amber-200", c: ["#FFFBEB", "#92400E"] };
// // //   return { date, wd, rel: `in ${diff}d`, cls: "bg-sky-50 text-sky-700 ring-sky-200", c: ["#F0F9FF", "#0369A1"] };
// // // };
// // // const PRIO_TXT = { low: ["text-slate-400", "bg-slate-300"], medium: ["text-amber-700", "bg-amber-500"], high: ["text-orange-700", "bg-orange-600"] };
// // // const PrioBadge = ({ t }) => {
// // //   const k = prioOf(t);
// // //   return <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${PRIO_TXT[k][0]}`}><span className={`h-1.5 w-1.5 rounded-sm ${PRIO_TXT[k][1]}`} aria-hidden="true" />{PRIO[k][0]}</span>;
// // // };
// // // // Calendar tile — "Dec / 02" (table la date ku)
// // // const DateTile = ({ d }) => {
// // //   const x = d ? new Date(d) : null;
// // //   if (!x || isNaN(x)) return <span className="text-slate-300">—</span>;
// // //   return (
// // //     <span className="inline-flex w-11 shrink-0 flex-col overflow-hidden rounded-lg border border-[#DCEBE2] bg-white text-center leading-none" title={fmtDate(d)}>
// // //       <span className="bg-[#EAF5EE] py-0.5 text-[10px] font-semibold text-[#2F6B4F]">{x.toLocaleDateString("en-IN", { month: "short" })}</span>
// // //       <span className="py-1 text-[15px] font-bold tabular-nums text-[#16221D]">{String(x.getDate()).padStart(2, "0")}</span>
// // //       <span className="pb-0.5 text-[9.5px] text-slate-400">{x.getFullYear()}</span>
// // //     </span>
// // //   );
// // // };
// // // const REL_TXT = (e) => (e.rel.endsWith("overdue") ? "text-rose-600" : e.rel === "Today" ? "text-orange-600" : e.rel === "Tomorrow" ? "text-amber-600" : "text-slate-400");
// // // const EtaCell = ({ t }) => {
// // //   const e = etaOf(t);
// // //   if (!e) return <span className="text-sm text-slate-300">—</span>;
// // //   return (
// // //     <div className="whitespace-nowrap">
// // //       <p className="text-sm text-slate-800">{e.wd}, {e.date}</p>
// // //       {e.rel && <p className={`mt-0.5 text-[11px] font-medium ${REL_TXT(e)}`}>{e.rel}</p>}
// // //     </div>
// // //   );
// // // };
// // // // Mobile / tablet card — ETA ore line la: "ETA Tue, 24 Nov [1d overdue]"
// // // const EtaInline = ({ t }) => {
// // //   const e = etaOf(t);
// // //   if (!e) return null;
// // //   return (
// // //     <span className="whitespace-nowrap text-xs text-slate-500">
// // //       ETA {e.wd}, {e.date}{e.rel && <span className={`font-medium ${REL_TXT(e)}`}> · {e.rel}</span>}
// // //     </span>
// // //   );
// // // };
// // // const Pill = ({ s }) => {
// // //   const [t, c] = STATUS_PILL[s] || [s, "bg-gray-100 text-gray-700"];
// // //   return <Tag tone={STATUS_TONE[s]}>{t}</Tag>;
// // // };

// // // // Clickable count card
// // // // Design: status chip — count oda; select pannaa green fill
// // // const Card = ({ c, count, active, onClick, money }) => {
// // //   const tone = c.cls.split(" ").filter((x) => x.startsWith("text-")).join(" ");
// // //   return (
// // //     <button type="button" onClick={onClick} aria-pressed={active}
// // //       className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition ${active ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-800"}`}>
// // //       {c.key && <span className={`h-2 w-2 shrink-0 rounded-full bg-current ${active ? "text-white" : tone}`} aria-hidden="true" />}
// // //       <span>{c.label}</span>
// // //       <span className={`rounded-full px-1.5 text-xs font-semibold tabular-nums ${active ? "bg-white/20 text-white" : count ? "bg-slate-100 text-slate-800" : "bg-slate-50 text-slate-400"}`}>{money ? inr(count) : count}</span>
// // //     </button>
// // //   );
// // // };
// // // // Advance / Balance — amount + Paid / Pending (Cancellation la adjust aanaa adhu)
// // // const MoneyLine = ({ label, v }) => (
// // //   <p className="flex flex-wrap items-baseline gap-x-1">
// // //     <span className="text-gray-500">{label}</span>
// // //     {v?.adjusted ? <span className="text-gray-500">Adjusted in cancellation</span>
// // //       : <><span className="font-semibold tabular-nums text-gray-900">{inr(v?.amount)}</span><span className={`font-semibold ${v?.paid ? "text-green-700" : "text-gray-400"}`}>{v?.paid ? "Paid" : "Pending"}</span></>}
// // //   </p>
// // // );
// // // const Kv = ({ label, v, bold }) => (
// // //   <p className="flex flex-wrap items-baseline gap-x-1">
// // //     <span className="text-gray-500">{label}</span>
// // //     <span className={`tabular-nums ${bold ? "font-bold text-gray-900" : "font-semibold text-gray-800"}`}>{v ? inr(v) : "—"}</span>
// // //   </p>
// // // );
// // // const Money = ({ label, value, sub, tone = "text-gray-900" }) => (
// // //   <div className="min-w-0 px-4 py-3">
// // //     <p className="truncate text-xs text-slate-500">{label}</p>
// // //     <p className={`mt-0.5 text-lg font-semibold tabular-nums ${tone}`}>{inr(value)}</p>
// // //     {sub && <p className="truncate text-[11px] text-slate-500">{sub}</p>}
// // //   </div>
// // // );
// // // // Employee avatar — peyar vachu ore colour eppovum
// // // const AV_TONES = ["bg-indigo-100 text-emerald-700", "bg-emerald-100 text-emerald-800", "bg-orange-100 text-orange-800", "bg-pink-100 text-pink-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800"];
// // // const avTone = (name = "") => AV_TONES[[...String(name)].reduce((n, ch) => n + ch.charCodeAt(0), 0) % AV_TONES.length];
// // // const initials = (name = "") => String(name || "?").split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// // // // ─── Edit history — oru employee panna ticket edits (Admin Raise Ticket → Edit History maadhiri) ───
// // // const EDIT_KIND = {
// // //   query: ["Ticket edited", "bg-blue-50 text-blue-700"],
// // //   "reply-edit": ["Reply edited", "bg-violet-50 text-violet-700"],
// // //   "reply-delete": ["Reply deleted", "bg-red-50 text-red-700"],
// // // };
// // // const fmtDT = (d) =>
// // //   d ? `${new Date(d).toLocaleDateString("en-IN")} ${new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}` : "—";
// // // const byLabel = (e) => e.staffName || (e.by === "touradmin" ? "Tour admin" : "Admin");

// // // const EditHistoryPanel = ({ backendUrl, aToken, staffId, all = false, from, to, refreshKey = 0 }) => {
// // //   const [items, setItems] = useState(null);
// // //   const [page, setPage] = useState(1);
// // //   const [totalPages, setTotalPages] = useState(1);
// // //   const [total, setTotal] = useState(0);
// // //   const [search, setSearch] = useState("");
// // //   const [term, setTerm] = useState("");
// // //   const [hidden, setHidden] = useState({});

// // //   useEffect(() => { setPage(1); }, [staffId, all, from, to, term]);
// // //   useEffect(() => {
// // //     const t = setTimeout(() => setTerm(search.trim()), 400);
// // //     return () => clearTimeout(t);
// // //   }, [search]);

// // //   useEffect(() => {
// // //     if (!staffId && !all) return;
// // //     let alive = true;
// // //     setItems(null);
// // //     axios
// // //       .get(`${backendUrl}/api/touradmin/queries/edit-history`, {
// // //         headers: { aToken },
// // //         params: { staff: all ? undefined : staffId, page, limit: 10, search: term || undefined, from: from || undefined, to: to || undefined },
// // //       })
// // //       .then(({ data }) => {
// // //         if (!alive) return;
// // //         if (!data?.success) throw new Error(data?.message || "Failed to load edit history");
// // //         setItems(data.items || []);
// // //         setTotalPages(data.totalPages || 1);
// // //         setTotal(data.total || 0);
// // //       })
// // //       .catch((err) => {
// // //         if (!alive) return;
// // //         toast.error(err.response?.data?.message || err.message);
// // //         setItems([]);
// // //       });
// // //     return () => { alive = false; };
// // //   }, [backendUrl, aToken, staffId, all, page, term, from, to, refreshKey]);

// // //   const edits = (items || []).reduce((n, q) => n + (q.edits?.length || 0), 0);

// // //   return (
// // //     <div className="space-y-4">
// // //       <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4">
// // //         <input
// // //           value={search}
// // //           onChange={(e) => setSearch(e.target.value)}
// // //           placeholder="Search by ticket no (GVTKT001) or subject"
// // //           className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
// // //         />
// // //         <span className="text-xs text-gray-500">{total} ticket{total !== 1 ? "s" : ""}{items ? ` · ${edits} edit${edits !== 1 ? "s" : ""} on this page` : ""}</span>
// // //       </div>

// // //       {!items ? (
// // //         <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
// // //       ) : items.length === 0 ? (
// // //         <p className="rounded-2xl border border-gray-200 bg-white py-10 text-center text-sm text-gray-500">{all ? "No edits by any employee" : "No edits by this employee"}{from || to ? " in this period" : ""}.</p>
// // //       ) : (
// // //         items.map((q) => {
// // //           const isHidden = hidden[q.queryId];
// // //           return (
// // //             <div key={q.queryId} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
// // //               <div className="flex flex-wrap items-start justify-between gap-2 bg-blue-50/60 px-4 py-3">
// // //                 <div className="min-w-0">
// // //                   <div className="flex flex-wrap items-center gap-2">
// // //                     <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold tracking-wide text-blue-800">{q.ticketNo || "—"}</span>
// // //                     <Pill s={q.status} />
// // //                     <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-gray-700">{q.editCount} edit{q.editCount !== 1 ? "s" : ""}</span>
// // //                   </div>
// // //                   <p className="mt-1.5 truncate font-semibold text-gray-900">{q.subject}</p>
// // //                 </div>
// // //                 <div className="flex items-center gap-3 text-xs text-gray-600">
// // //                   <span>Last edit {fmtDT(q.lastEditedAt)}</span>
// // //                   <button type="button" onClick={() => setHidden((h) => ({ ...h, [q.queryId]: !h[q.queryId] }))} className="font-semibold text-blue-600 hover:underline">
// // //                     {isHidden ? "Show" : "Hide"}
// // //                   </button>
// // //                 </div>
// // //               </div>
// // //               {!isHidden && (
// // //                 <ol className="space-y-4 px-4 py-4">
// // //                   {q.edits.map((e) => {
// // //                     const [kLabel, kCls] = EDIT_KIND[e.kind] || EDIT_KIND.query;
// // //                     return (
// // //                       <li key={e.id} className="relative pl-6">
// // //                         <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-blue-500" aria-hidden="true" />
// // //                         <div className="flex flex-wrap items-center gap-2 text-sm">
// // //                           <span className="font-bold text-gray-900">Edit {e.editNo}</span>
// // //                           <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${kCls}`}>{kLabel}</span>
// // //                           <span className="text-gray-500">by <b className="text-gray-800">{byLabel(e)}</b></span>
// // //                           <span className="text-xs text-gray-500">{fmtDT(e.editedAt)}</span>
// // //                         </div>
// // //                         <div className="mt-2 space-y-2 rounded-xl border border-gray-100 p-2">
// // //                           {(e.changes || []).map((c, i) => (
// // //                             <div key={i} className="grid gap-2 md:grid-cols-[10rem_1fr_1fr]">
// // //                               <p className="px-1 py-1 text-sm font-semibold text-gray-700">{c.label}</p>
// // //                               <div className="rounded-lg bg-red-50 px-3 py-2">
// // //                                 <p className="text-[11px] font-bold uppercase tracking-wide text-red-700">Before</p>
// // //                                 <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.before || "—"}</p>
// // //                               </div>
// // //                               <div className="rounded-lg bg-green-50 px-3 py-2">
// // //                                 <p className="text-[11px] font-bold uppercase tracking-wide text-green-700">After</p>
// // //                                 <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.after || "—"}</p>
// // //                               </div>
// // //                             </div>
// // //                           ))}
// // //                         </div>
// // //                       </li>
// // //                     );
// // //                   })}
// // //                 </ol>
// // //               )}
// // //             </div>
// // //           );
// // //         })
// // //       )}

// // //       {totalPages > 1 && (
// // //         <div className="flex items-center justify-end gap-2 text-sm">
// // //           <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>
// // //           <span className="text-gray-600">Page {page} of {totalPages}</span>
// // //           <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // };


// // // // ════════════════════════════════════════════════════════════════
// // // //  PDF — screen la theriyura list (filters / card / search apply aagi) appadiye A4 landscape la
// // // //  Employee Performance (Tickets / Bookings) + FIT Performance rendukkum idhe
// // // // ════════════════════════════════════════════════════════════════
// // // const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// // // const PDF_ROWS = { landscape: 10, portrait: 14 }; // oru page ku max rows (perusa irukkura rows na page la fit aagura alavu)
// // // // Page la irukkura adhe pill colours
// // // const PDF_PILL = {
// // //   open: ["#EFF6FF", "#1D4ED8"], pickup: ["#F5F3FF", "#6D28D9"], processing: ["#FFFBEB", "#92400E"], close: ["#F0FDF4", "#15803D"], reject: ["#FEF2F2", "#B91C1C"],
// // //   active: ["#F0FDF4", "#15803D"], unverified: ["#F3F4F6", "#374151"], completed: ["#FEFCE8", "#854D0E"], cancelRequested: ["#FFF7ED", "#C2410C"],
// // //   cancelled: ["#FEF2F2", "#B91C1C"], tripCancelled: ["#FFF1F2", "#BE123C"], rejected: ["#FAF5FF", "#7E22CE"],
// // //   Pending: ["#F3F4F6", "#374151"], "Picked up": ["#F0F9FF", "#0369A1"], "Rate shared": ["#FEFCE8", "#854D0E"], Accepted: ["#F0FDF4", "#15803D"],
// // //   Closed: ["#F1F5F9", "#334155"], Cancelled: ["#FFF1F2", "#BE123C"], Rejected: ["#FEF2F2", "#B91C1C"],
// // // };
// // // // Page cards oda adhe number colour (Tailwind text-* → hex)
// // // const TW_TEXT = {
// // //   "slate-900": "#0F172A", "slate-700": "#334155", "sky-800": "#075985", "violet-800": "#5B21B6", "amber-800": "#92400E",
// // //   "green-800": "#166534", "red-700": "#B91C1C", "gray-700": "#374151", "yellow-800": "#854D0E", "rose-700": "#BE123C",
// // //   "rose-800": "#9F1239", "purple-700": "#7E22CE", "orange-800": "#9A3412",
// // // };
// // // const cardColor = (cls = "") => TW_TEXT[(cls.match(/text-([a-z]+-\d+)/) || [])[1]] || "#111827";
// // // const pdfPill = (key, label) => {
// // //   const [bg, fg] = PDF_PILL[key] || ["#F3F4F6", "#374151"];
// // //   return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`;
// // // };
// // // const buildPerfPdfHtml = ({ title, who, period, viewText, filterText, cards, money, head, rows, foot, direct = false, orient = "landscape" }) => {
// // //   const P = orient === "portrait";
// // //   const [W, H] = P ? [210, 297] : [297, 210]; // A4 mm
// // //   const now = new Date();
// // //   const gen = `${now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} ${now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}`;
// // //   const colgroup = `<colgroup><col style="width:58px">${head.map((h) => `<col${h[1] ? ` style="width:${h[1]}"` : ""}>`).join("")}</colgroup>`;
// // //   const thead = `<thead><tr><th class="n">S.No</th>${head.map((h) => `<th${h[2] ? ` class="r"` : ""}>${esc(h[0])}</th>`).join("")}</tr></thead>`;
// // //   // 2 rows: mela counts, keezha amounts
// // //   const strip = `<div class="strip">${cards.map((c) => `<div class="card"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span></div>`).join("")}</div>`
// // //     + (money?.length ? `<div class="strip money">${money.map((c) => `<div class="card m"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span>${c[3] ? `<em>${esc(c[3])}</em>` : ""}</div>`).join("")}</div>` : "");
// // //   const pageTpl = `<section class="page">
// // //       <header class="hd">
// // //         <div><h1>${esc(title)}</h1><div class="sub">${esc(viewText)}</div></div>
// // //         <div class="who">${esc(who)}<span>${esc(period)}</span></div>
// // //       </header>
// // //       <div class="first">${filterText ? `<div class="ft"><b>Filters:</b> ${esc(filterText)}</div>` : ""}${strip}</div>
// // //       <div class="tw"><table>${colgroup}${thead}<tbody></tbody></table></div>
// // //       <footer class="pf"><span>Generated on ${esc(gen)}</span><span class="pno"></span></footer>
// // //     </section>`;
// // //   // Rows <template> la — browser la alandhu page page ah pirikkum (10 rows / page la fit aagura alavu)
// // //   return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} - ${esc(who)}</title>
// // // <style>
// // //   @page { size: A4 ${P ? "portrait" : "landscape"}; margin: 8mm; }
// // //   * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
// // //   body { margin: 0; font-family: "Segoe UI", Roboto, Arial, sans-serif; color: #111827; background: #EEF1F4; font-size: 13.5px; }
// // //   .bar { position: sticky; top: 0; z-index: 2; display: flex; gap: 8px; justify-content: center; padding: 10px; background: #fff; border-bottom: 1px solid #E5E7EB; }
// // //   .bar button { border: 0; border-radius: 8px; padding: 8px 18px; font-weight: 600; font-size: 13px; cursor: pointer; background: #16A34A; color: #fff; }
// // //   .bar button.sec { background: #E5E7EB; color: #374151; }
// // //   .bar .hint { align-self: center; padding: 8px 14px; border-radius: 8px; background: #FEF3C7; border: 2px solid #F59E0B; color: #92400E; font-size: 15px; font-weight: 700; }
// // //   .bar .hint b { color: #B91C1C; font-weight: 800; text-decoration: underline; }
// // //   .page { width: ${W - 16}mm; height: ${H - 17}mm; overflow: hidden; margin: 14px auto; background: #fff; display: flex; flex-direction: column; }
// // //   @media screen { .page { width: ${W}mm; height: ${H - 1}mm; padding: 8mm; box-shadow: 0 1px 6px rgba(0,0,0,.08); } }
// // //   ${direct ? `body.direct { background: #fff; } body.direct .page { width: ${W}mm; height: ${H}mm; margin: 0; box-shadow: none; }` : ""}
// // //   .page > * { flex-shrink: 0; }
// // //   .hd { display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; border-bottom: 3px solid #16A34A; padding-bottom: 6px; }
// // //   .hd h1 { margin: 0; font-size: 20px; color: #111827; }
// // //   .hd .sub { margin-top: 2px; font-size: 12px; color: #4B5563; }
// // //   .hd .who { text-align: right; font-size: 15px; font-weight: 700; }
// // //   .hd .who span { display: block; margin-top: 1px; font-size: 12px; font-weight: 600; color: #2563EB; }
// // //   .ft { margin-top: 6px; font-size: 11px; color: #4B5563; }
// // //   .strip { display: flex; gap: 10px; margin-top: 10px; }
// // //   .card { flex: 1 1 0; min-width: 0; border: 1px solid #E5E7EB; border-radius: 10px; padding: 8px 8px; text-align: center; }
// // //   .card b { display: block; font-size: 22px; line-height: 1.2; }
// // //   .card span { display: block; margin-top: 3px; font-size: 10.5px; line-height: 1.25; color: #6B7280; font-weight: 600; }
// // //   .strip.money { margin-top: 16px; }
// // //   .card.m { background: #fff; border-color: #E5E7EB; } .card.m b { font-size: 20px; }
// // //   .card.m em { display: block; margin-top: 2px; font-style: normal; font-size: 10.5px; color: #6B7280; }
// // //   .tw { margin-top: 14px; display: flex; flex-direction: column; }
// // //   .page.full .tw { flex: 1 1 auto; } .page.full table { flex: 1 1 auto; height: 100%; }
// // //   table { width: 100%; border-collapse: collapse; table-layout: fixed; }
// // //   th { background: #DBEAFE; color: #1E3A8A; font-size: 13.5px; font-weight: 700; text-align: left; padding: 9px 9px; border: 1px solid #94A3B8; }
// // //   td { padding: 8px 9px; border: 1px solid #CBD5E1; vertical-align: middle; text-align: left; word-wrap: break-word; overflow-wrap: anywhere; line-height: 1.35; }
// // //   tbody tr:nth-child(even) td { background: #F8FAFC; }
// // //   th.n, td.n { text-align: center; white-space: nowrap; overflow-wrap: normal; } td.n { color: #6B7280; }
// // //   .r { text-align: left; }
// // //   .d { display: block; }
// // //   .s { color: #4B5563; font-size: 12.5px; } .b { font-weight: 700; color: #111827; }
// // //   .chip { display: inline-block; border-radius: 6px; background: #EFF6FF; color: #1E40AF; font-weight: 700; padding: 2px 8px; font-size: 13px; }
// // //   .tnr { font-family: ui-monospace, Menlo, monospace; font-weight: 700; color: #92400E; }
// // //   .dest { font-weight: 700; color: #6B21A8; } .pk { color: #DC2626; font-weight: 600; }
// // //   .zone { display: inline-block; margin: 3px 3px 0 0; border-radius: 5px; background: #ECFDF5; color: #065F46; font-weight: 600; font-size: 11.5px; padding: 1px 7px; }
// // //   .muted { color: #9CA3AF; font-weight: 600; }
// // //   .desc { margin-top: 3px; font-size: 12.5px; color: #374151; white-space: pre-line; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
// // //   .g { color: #15803D; font-weight: 700; } .red { color: #BE123C; font-weight: 700; } .amb { color: #B45309; } .rj { color: #DC2626; } .or { color: #C2410C; font-weight: 600; }
// // //   .pill { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; border-radius: 999px; padding: 3px 9px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
// // //   .pill i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
// // //   .kv { display: block; } .kv .s { margin-right: 3px; }
// // //   tfoot td { background: #F1F5F9; font-weight: 700; border-top: 2px solid #64748B; vertical-align: middle; }
// // //   td.empty { text-align: center; color: #6B7280; padding: 20px; }
// // //   .pf { margin-top: auto; padding-top: 5px; display: flex; justify-content: space-between; font-size: 10px; color: #9CA3AF; }
// // //   .pf > span { flex: 1; } .pf > .pno { text-align: right; } .pf > .eor { text-align: center; font-weight: 800; color: #4B5563; }
// // //   ${P ? `/* Portrait — kurugalaana page: font konjam chinna, cards 2 varisai */
// // //   body { font-size: 12px; } th { font-size: 12px; padding: 7px 6px; } td { padding: 6px 6px; }
// // //   .s, .desc { font-size: 11px; } .chip { font-size: 11.5px; } .pill { font-size: 11px; padding: 2px 7px; }
// // //   .strip { flex-wrap: wrap; } .card { flex: 1 1 22%; } .card b { font-size: 19px; } .card.m b { font-size: 17px; }
// // //   .hd h1 { font-size: 18px; }` : ""}
// // //   @media print {
// // //     body { background: #fff; } .bar { display: none; }
// // //     .page { margin: 0; page-break-after: always; break-after: page; }
// // //     .page:last-child { page-break-after: auto; break-after: auto; }
// // //   }
// // // </style></head><body${direct ? ' class="direct"' : ""}>
// // //   ${direct ? "" : `<div class="bar"><button onclick="window.print()">Save as PDF</button><button class="sec" onclick="window.close()">Close</button><span class="hint">⚠️ In the print box, set <b>Orientation → Landscape</b> before saving</span></div>`}
// // //   <div id="pages"></div>
// // //   <template id="tpl">${pageTpl}</template>
// // //   <template id="rows"><table><tbody>${rows.join("") || `<tr><td colspan="${head.length + 1}" class="empty">No records</td></tr>`}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ""}</table></template>
// // //   <script>
// // //   (function () {
// // //     var MAX = ${PDF_ROWS[P ? "portrait" : "landscape"]};
// // //     var holder = document.getElementById("pages");
// // //     var src = document.getElementById("rows").content;
// // //     var rows = Array.prototype.slice.call(src.querySelectorAll("tbody > tr"));
// // //     var tfoot = src.querySelector("tfoot");
// // //     var pages = [];
// // //     function newPage() {
// // //       var pg = document.getElementById("tpl").content.firstElementChild.cloneNode(true);
// // //       if (pages.length) pg.querySelector(".first").remove();
// // //       holder.appendChild(pg); pages.push(pg); return pg;
// // //     }
// // //     function over(pg) { return pg.scrollHeight > pg.clientHeight + 1; }
// // //     var pg = newPage(), body = pg.querySelector("tbody"), n = 0;
// // //     rows.forEach(function (tr) {
// // //       if (n >= MAX) { pg = newPage(); body = pg.querySelector("tbody"); n = 0; }
// // //       body.appendChild(tr); n++;
// // //       if (n > 1 && over(pg)) { body.removeChild(tr); pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(tr); n = 1; }
// // //     });
// // //     if (tfoot) {
// // //       // Total row kadaisi page la; idam illaatti kadaisi row + total pudhu page ku
// // //       var t = pg.querySelector("table"); t.appendChild(tfoot);
// // //       if (over(pg) && body.children.length > 1) {
// // //         var lastRow = body.lastElementChild;
// // //         t.removeChild(tfoot); body.removeChild(lastRow);
// // //         pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(lastRow); pg.querySelector("table").appendChild(tfoot);
// // //       }
// // //     }
// // //     pages.forEach(function (p, i) {
// // //       p.querySelector(".pno").textContent = "Page " + (i + 1) + " of " + pages.length;
// // //       // Report mudiyura page footer la naduvula "End of Report" (adhe font size, bold)
// // //       if (i === pages.length - 1) { var e = document.createElement("span"); e.className = "eor"; e.textContent = "End of Report"; p.querySelector(".pno").before(e); }
// // //       if (p.querySelectorAll("tbody > tr").length >= MAX) p.classList.add("full");
// // //     });
// // //     window.__pdfReady = true;
// // //     ${direct ? "" : "setTimeout(function () { try { window.print(); } catch (e) {} }, 400);"}
// // //   })();
// // //   </script>
// // // </body></html>`;
// // // };


// // // // ════════════════════════════════════════════════════════════════
// // // //  📋 TASKS tab — Task Planner analytics (indha page kulla ye)
// // // //    • Task status  : assign aanadhu · Uncompleted · Pending (overdue / reopened) · Completed · late complete
// // // //    • Requests     : ETA / Forward — ketadhu · approved · rejected · revoked (withdraw) · waiting
// // // //    • Created tasks: yaar, eppo, evlo per ku assign
// // // //    • All employees na — employee wise table (row click → andha employee)
// // // //  API: GET /api/touradmin/task-planner/analytics?staffId=&from=&to=
// // // // ════════════════════════════════════════════════════════════════
// // // const TA_MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// // // const taTripName = (v, d) => {
// // //   const m = /^(\d{4})-(\d{2})/.exec(d || "");
// // //   return m ? `${v} ${TA_MON[Number(m[2]) - 1]} ${m[1]}` : v || "";
// // // };
// // // const taFmtDay = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
// // // const taFmtDayW = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "—");
// // // const taFmtDT = (d) =>
// // //   d ? `${new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}` : "—";
// // // const TA_KIND = { once: "One time", repeat: "Repeat", manual: "Manual" };
// // // const taRemindText = (ds = []) => (!ds.length ? "—" : ds.length > 2 ? `${taFmtDayW(ds[0])} → ${taFmtDayW(ds[ds.length - 1])}` : ds.map(taFmtDayW).join(", "));
// // // const taPct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// // // // ─── Cards ───
// // // const TA_TASK_CARDS = [
// // //   { key: "all", bar: "bg-slate-500", label: "Tasks assigned", cls: "text-slate-900", ring: "ring-slate-300" },
// // //   { key: "uncompleted", bar: "bg-sky-500", label: "Uncompleted", cls: "text-sky-800", ring: "ring-sky-300" },
// // //   { key: "pending", bar: "bg-orange-500", label: "Pending", sub: "Overdue + reopened", cls: "text-orange-700", ring: "ring-orange-300" },
// // //   { key: "overdue", bar: "bg-red-500", label: "Overdue", cls: "text-red-700", ring: "ring-red-300" },
// // //   { key: "reopened", bar: "bg-amber-500", label: "Reopened", cls: "text-amber-700", ring: "ring-amber-300" },
// // //   { key: "completed", bar: "bg-green-500", label: "Completed", cls: "text-green-700", ring: "ring-green-400" },
// // //   { key: "late", bar: "bg-rose-500", label: "Completed late", sub: "After the due date", cls: "text-rose-700", ring: "ring-rose-300" },
// // // ];
// // // // Oru employee ku — matha staff ivangalukku forward panna requests (ivanga kettadhu illa)
// // // const TA_IN_CARDS = [
// // //   { key: "all", label: "Forwarded to them", sub: "By other staff", cls: "text-violet-800", ring: "ring-violet-300" },
// // //   { key: "approved", label: "Task given to them", sub: "Forward approved", cls: "text-green-700", ring: "ring-green-400" },
// // //   { key: "rejected", label: "Not given", sub: "Forward rejected", cls: "text-red-700", ring: "ring-red-300" },
// // //   { key: "pending", label: "Waiting approval", cls: "text-sky-800", ring: "ring-sky-300" },
// // //   { key: "withdrawn", label: "Revoked", sub: "Withdrawn by sender", cls: "text-gray-700", ring: "ring-gray-300" },
// // // ];
// // // const TA_REQ_CARDS = [
// // //   { key: "eta", label: "ETA requests", cls: "text-amber-800", ring: "ring-amber-300" },
// // //   { key: "eta_approved", label: "ETA approved", cls: "text-green-700", ring: "ring-green-400" },
// // //   { key: "eta_rejected", label: "ETA rejected", cls: "text-red-700", ring: "ring-red-300" },
// // //   { key: "fwd", label: "Forward requests", cls: "text-violet-800", ring: "ring-violet-300" },
// // //   { key: "fwd_approved", label: "Forward approved", cls: "text-green-700", ring: "ring-green-400" },
// // //   { key: "fwd_rejected", label: "Forward rejected", cls: "text-red-700", ring: "ring-red-300" },
// // //   { key: "withdrawn", label: "Revoked", sub: "Withdrawn by staff", cls: "text-gray-700", ring: "ring-gray-300" },
// // //   { key: "waiting", label: "Waiting approval", cls: "text-sky-800", ring: "ring-sky-300" },
// // // ];
// // // const taTaskMatch = (k, t) =>
// // //   k === "all" ? true : k === "overdue" ? t.overdue : k === "reopened" ? t.reopened : k === "late" ? t.completedLate : t.state === k;
// // // const taReqMatch = (k, r) =>
// // //   k === "eta" ? r.type === "eta"
// // //     : k === "fwd" ? r.type === "forward"
// // //       : k === "eta_approved" ? r.type === "eta" && r.status === "approved"
// // //         : k === "eta_rejected" ? r.type === "eta" && r.status === "rejected"
// // //           : k === "fwd_approved" ? r.type === "forward" && r.status === "approved"
// // //             : k === "fwd_rejected" ? r.type === "forward" && r.status === "rejected"
// // //               : k === "withdrawn" ? r.status === "withdrawn"
// // //                 : k === "waiting" ? r.status === "pending"
// // //                   : true;

// // // // Request panel — mela title + total (click), keezha status rows (click)
// // // const TaPanel = ({ title, hint, accent, total, rows, card, onPick }) => (
// // //   <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
// // //     <button
// // //       type="button"
// // //       disabled={!total}
// // //       onClick={() => total && onPick(total.key)}
// // //       aria-pressed={total ? card === total.key : undefined}
// // //       className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left ${total ? (card === total.key ? "bg-gray-50" : "hover:bg-gray-50") : "cursor-default"}`}
// // //     >
// // //       <span className="flex items-center gap-2">
// // //         <span className={`h-6 w-1 rounded-full ${accent}`} aria-hidden="true" />
// // //         <span>
// // //           <span className="block text-sm font-bold text-gray-900">{title}</span>
// // //           {hint && <span className="block text-[11px] text-gray-500">{hint}</span>}
// // //         </span>
// // //       </span>
// // //       {total && <span className="text-2xl font-bold tabular-nums text-gray-900">{total.n}</span>}
// // //     </button>
// // //     <ul className="divide-y divide-gray-100 border-t border-gray-100">
// // //       {rows.map((r) => {
// // //         const on = card === r.key;
// // //         return (
// // //           <li key={r.key}>
// // //             <button
// // //               type="button"
// // //               onClick={() => onPick(r.key)}
// // //               aria-pressed={on}
// // //               className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition ${on ? "bg-gray-50 font-semibold" : "hover:bg-gray-50"}`}
// // //             >
// // //               <span className="flex items-center gap-2 text-gray-700">
// // //                 <span className={`h-2 w-2 rounded-full ${r.tone}`} aria-hidden="true" />
// // //                 {r.label}
// // //               </span>
// // //               <span className={`tabular-nums ${r.n ? "font-bold text-gray-900" : "text-gray-300"}`}>{r.n}</span>
// // //             </button>
// // //           </li>
// // //         );
// // //       })}
// // //     </ul>
// // //   </div>
// // // );

// // // // Task state → colour (row idadhu ora line + status text)
// // // const TA_STATE = {
// // //   late: { tone: "red", label: "Overdue", edge: "border-l-rose-500", text: "text-rose-700", dot: "bg-rose-500" },
// // //   reopen: { tone: "amber", label: "Reopened", edge: "border-l-amber-500", text: "text-amber-700", dot: "bg-amber-500" },
// // //   open: { tone: "blue", label: "Uncompleted", edge: "border-l-sky-400", text: "text-sky-700", dot: "bg-sky-500" },
// // //   done: { tone: "green", label: "Completed", edge: "border-l-emerald-500", text: "text-emerald-700", dot: "bg-emerald-500" },
// // // };
// // // const taStateKey = (t) => (t.state === "completed" ? "done" : t.overdue ? "late" : t.reopened ? "reopen" : "open");
// // // const TA_REQ_EDGE = { approved: "border-l-emerald-500", pending: "border-l-sky-400", rejected: "border-l-rose-500", withdrawn: "border-l-slate-300" };
// // // const TA_REQ_TEXT = { approved: "text-emerald-700", pending: "text-sky-700", rejected: "text-rose-700", withdrawn: "text-slate-500" };
// // // const TA_REQ_DOT = { approved: "bg-emerald-500", pending: "bg-sky-500", rejected: "bg-rose-500", withdrawn: "bg-slate-400" };
// // // const TA_REQ_WORD = { approved: "approved", pending: "waiting", rejected: "rejected", withdrawn: "revoked" };
// // // const TA_AV = ["bg-emerald-100 text-emerald-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-800", "bg-teal-100 text-teal-800"];
// // // const taAvTone = (s = "") => TA_AV[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TA_AV.length];
// // // const taInitials = (n = "") => String(n).trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
// // // // Avatar + peyar + ID
// // // const TaPerson = ({ p }) =>
// // //   !p ? <span className="text-xs text-slate-400">—</span> : (
// // //     <span className="flex w-full min-w-0 max-w-full items-center gap-2 overflow-hidden">
// // //       <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10.5px] font-bold ${taAvTone(p.fullName)}`} aria-hidden="true">{taInitials(p.fullName)}</span>
// // //       <span className="min-w-0 flex-1 overflow-hidden leading-tight">
// // //         <span className="block truncate text-[13px] font-medium capitalize text-slate-800" title={p.fullName}>{String(p.fullName || "").toLowerCase()}</span>
// // //         <span className="block text-[11px] text-slate-400">{p.employeeId}</span>
// // //       </span>
// // //     </span>
// // //   );
// // // // Trips — checkbox list, pala trips select pannalaam; veliya click pannaa close
// // // const TaTripPick = ({ value, onChange, options }) => {
// // //   const [open, setOpen] = useState(false);
// // //   const [find, setFind] = useState("");
// // //   const box = useRef(null);
// // //   useEffect(() => {
// // //     if (!open) return undefined;
// // //     const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
// // //     document.addEventListener("mousedown", close);
// // //     return () => document.removeEventListener("mousedown", close);
// // //   }, [open]);
// // //   const f = find.trim().toLowerCase();
// // //   const shown = options.filter((o) => !f || o.label.toLowerCase().includes(f));
// // //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// // //   const label = !value.length ? "All trips" : value.length === 1 ? (options.find((o) => o.value === value[0])?.label || value[0]) : `${value.length} trips selected`;
// // //   return (
// // //     <div ref={box} className="relative w-full sm:w-72">
// // //       <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="listbox"
// // //         className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 text-left text-sm shadow-sm ${open ? "border-emerald-600 ring-2 ring-emerald-100" : "border-slate-200"}`}>
// // //         <span className={`truncate ${value.length ? "font-medium text-slate-900" : "text-slate-700"}`}>{label}</span>
// // //         <span className="flex shrink-0 items-center gap-1.5">
// // //           {value.length > 0 && <span className="rounded-full bg-emerald-50 px-1.5 text-[11px] font-semibold text-emerald-800">{value.length}</span>}
// // //           <svg viewBox="0 0 20 20" className={`h-4 w-4 text-slate-500 transition ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
// // //         </span>
// // //       </button>
// // //       {open && (
// // //         <div className="absolute right-0 z-30 mt-1.5 w-full min-w-[18rem] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:w-[28rem]">
// // //           <div className="border-b border-slate-100 p-2">
// // //             <input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search trip code or tour"
// // //               className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100" />
// // //           </div>
// // //           <div className="flex items-center justify-between px-3 py-1.5 text-xs">
// // //             <button type="button" onClick={() => onChange([...new Set([...value, ...shown.map((o) => o.value)])])} className="font-semibold text-emerald-700 hover:underline">Select all{f ? " shown" : ""}</button>
// // //             <button type="button" onClick={() => onChange([])} disabled={!value.length} className="font-semibold text-slate-500 hover:text-red-600 disabled:opacity-40">Clear</button>
// // //           </div>
// // //           <ul className="max-h-64 overflow-y-auto pb-1" role="listbox" aria-multiselectable="true">
// // //             {shown.map((o) => {
// // //               const on = value.includes(o.value);
// // //               return (
// // //                 <li key={o.value}>
// // //                   <label className={`flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm hover:bg-slate-50 ${on ? "text-slate-900" : "text-slate-700"}`}>
// // //                     <input type="checkbox" checked={on} onChange={() => toggle(o.value)} className="h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-700" />
// // //                     <span className="truncate" title={o.label}>{o.label}</span>
// // //                   </label>
// // //                 </li>
// // //               );
// // //             })}
// // //             {!shown.length && <li className="px-3 py-3 text-xs text-slate-500">No trip matches “{find.trim()}”.</li>}
// // //           </ul>
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // };
// // // const TaTrip = ({ t }) =>
// // //   t?.tripCode ? (
// // //     <span className="block min-w-0">
// // //       <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><span className="text-[13px] font-medium text-slate-800">{t.tripCode}</span>{t.tripStartDate && <span className="whitespace-nowrap rounded-md bg-[#EAF5EE] px-1.5 py-px text-[11px] font-semibold text-[#2F6B4F]" title="Trip start date">Starts {taFmtDay(t.tripStartDate)}</span>}</span>
// // //       <span className="mt-0.5 block truncate text-xs capitalize text-slate-500" title={taTripName(t.variantName, t.tripStartDate)}>
// // //         {String(t.variantName || "").toLowerCase()} {taTripName("", t.tripStartDate).trim().toLowerCase()}
// // //       </span>
// // //     </span>
// // //   ) : (
// // //     <span className="text-xs text-slate-400">No trip</span>
// // //   );
// // // const TaDates = ({ ds = [], late }) => {
// // //   if (!ds.length) return <span className="text-xs text-slate-400">—</span>;
// // //   const one = (d) => {
// // //     const x = new Date(`${d}T00:00:00`);
// // //     return (
// // //       <span key={d} className="block leading-tight">
// // //         <span className={`text-sm font-semibold tabular-nums ${late ? "text-rose-700" : "text-slate-900"}`}>{x.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
// // //         <span className="ml-1 text-[11px] text-slate-400">{x.toLocaleDateString("en-IN", { weekday: "short" })}</span>
// // //       </span>
// // //     );
// // //   };
// // //   return ds.length > 2 ? (
// // //     <span className="block">{one(ds[0])}<span className="block text-[11px] text-slate-400">to</span>{one(ds[ds.length - 1])}</span>
// // //   ) : (
// // //     <span className="block space-y-0.5">{ds.map(one)}</span>
// // //   );
// // // };
// // // const TaStatus = ({ t, compact }) => {
// // //   const S = TA_STATE[taStateKey(t)];
// // //   return (
// // //     <span className={compact ? "shrink-0 text-right" : "block"}>
// // //       <Tag tone={S.tone}>{S.label}</Tag>
// // //       {!compact && t.completedAt && (
// // //         <span className="mt-1 block text-[11px] text-slate-500">
// // //           {taFmtDT(t.completedAt)}
// // //           {t.completedLate && <b className="ml-1 font-semibold text-rose-600">· late</b>}
// // //         </span>
// // //       )}
// // //       {t.tripCancelled && <span className="mt-1 block text-[11px] font-semibold text-slate-500">Trip cancelled</span>}
// // //     </span>
// // //   );
// // // };
// // // // Task keezha — andha task oda requests (chinna text lines, pill illa)
// // // const TaReqNotes = ({ rs, t }) =>
// // //   !rs.length && !t.forwardedFrom ? null : (
// // //     <ul className="mt-2 space-y-0.5">
// // //       {rs.map((r) => (
// // //         <li key={r._id} className="flex items-center gap-1.5 text-[11.5px] text-slate-600" title={`${r.requestedBy?.fullName || ""} · ${taFmtDT(r.createdAt)}${r.reason ? ` · “${r.reason}”` : ""}`}>
// // //           <span className={`h-1.5 w-1.5 rounded-full ${TA_REQ_DOT[r.status]}`} aria-hidden="true" />
// // //           {r.type === "eta" ? <>ETA to <b className="font-semibold text-slate-800">{taFmtDay(r.newDate)}</b></> : <>Forward to <b className="font-semibold capitalize text-slate-800">{(r.toStaffs || []).map((x) => String(x.fullName).toLowerCase()).join(", ")}</b></>}
// // //           <span className={`font-semibold ${TA_REQ_TEXT[r.status]}`}>· {TA_REQ_WORD[r.status]}</span>
// // //         </li>
// // //       ))}
// // //       {t.forwardedFrom && (
// // //         <li className="flex items-center gap-1.5 text-[11.5px] text-violet-700">
// // //           <span className="h-1.5 w-1.5 rounded-full bg-violet-500" aria-hidden="true" />
// // //           Came from <b className="font-semibold capitalize">{t.forwardedFrom.name.replace(/\s*\(.*\)$/, "").toLowerCase()}</b>
// // //         </li>
// // //       )}
// // //     </ul>
// // //   );
// // // const TaReqWhat = ({ r }) =>
// // //   r.type === "eta" ? (
// // //     <span className="block">
// // //       <span className="text-[11px] font-semibold text-amber-700">ETA change</span>
// // //       <span className="block text-sm font-semibold text-slate-900">→ {taFmtDay(r.newDate)}</span>
// // //     </span>
// // //   ) : (
// // //     <span className="block min-w-0">
// // //       <span className="text-[11px] font-semibold text-violet-700">Forward</span>
// // //       <span className="mt-1 flex flex-col gap-1">{(r.toStaffs || []).map((x) => <TaPerson key={x._id} p={x} />)}</span>
// // //     </span>
// // //   );
// // // const TaReqResult = ({ r, compact }) => (
// // //   <span className={compact ? "shrink-0 text-right" : "block"}>
// // //     <Tag tone={{ approved: "green", pending: "blue", rejected: "red", withdrawn: "gray" }[r.status]}>{TA_REQ_STATUS[r.status]?.[0] || r.status}</Tag>
// // //     {r.type && <span className={`ml-1.5 text-[11px] font-semibold ${r.type === "eta" ? "text-amber-700" : "text-violet-700"}`}>{r.type === "eta" ? "ETA" : "Forward"}</span>}
// // //     {!compact && r.status !== "pending" && (
// // //       <span className="mt-1 block text-[11px] text-slate-500">
// // //         {r.status === "withdrawn" ? "By the employee" : r.decidedBy ? `By ${r.decidedBy}` : ""} · {taFmtDT(r.decidedAt)}
// // //         {r.decisionNote && <span className="mt-0.5 block italic text-slate-600">“{r.decisionNote}”</span>}
// // //       </span>
// // //     )}
// // //   </span>
// // // );
// // // const TaField = ({ label, children }) => (
// // //   <div className="min-w-0">
// // //     <p className="text-[10.5px] font-semibold text-slate-400">{label}</p>
// // //     <div className="mt-0.5 text-slate-700">{children}</div>
// // //   </div>
// // // );
// // // const TaEmpty = ({ text }) => (
// // //   <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
// // //     <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400" aria-hidden="true">
// // //       <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
// // //     </span>
// // //     <p className="text-sm text-slate-500">{text}</p>
// // //   </div>
// // // );

// // // const TaPill = ({ tone, children, dot = true }) => {
// // //   const c = {
// // //     green: "bg-green-50 text-green-700 ring-green-200",
// // //     red: "bg-red-50 text-red-700 ring-red-200",
// // //     amber: "bg-amber-50 text-amber-800 ring-amber-200",
// // //     sky: "bg-sky-50 text-sky-700 ring-sky-200",
// // //     violet: "bg-violet-50 text-violet-700 ring-violet-200",
// // //     gray: "bg-gray-100 text-gray-700 ring-gray-200",
// // //     orange: "bg-orange-50 text-orange-700 ring-orange-200",
// // //   }[tone || "gray"];
// // //   return (
// // //     <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${c}`}>
// // //       {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
// // //       {children}
// // //     </span>
// // //   );
// // // };
// // // const TA_REQ_STATUS = { pending: ["Waiting", "sky"], approved: ["Approved", "green"], rejected: ["Rejected", "red"], withdrawn: ["Revoked", "gray"] };

// // // const TA_VIEWS = [
// // //   { key: "tasks", label: "Assigned tasks" },
// // //   { key: "requests", label: "ETA & forward requests" },
// // //   { key: "types", label: "Created tasks" },
// // // ];

// // // function TaskAnalyticsTab({ backendUrl, aToken, staffId = "", staffLabel = "", from = "", to = "", refreshKey = 0, onPickEmployee }) {
// // //   const ALL = !staffId;
// // //   const [data, setData] = useState(null);
// // //   const [view, setView] = useState("tasks");
// // //   const [card, setCard] = useState(""); // "t:<key>" / "r:<key>"
// // //   const [q, setQ] = useState("");
// // //   const [trip, setTrip] = useState([]); // pala trips select pannalaam ([] = All trips)
// // //   const [kind, setKind] = useState("");
// // //   const [who, setWho] = useState(""); // requests: mine / toThem (one employee)

// // //   useEffect(() => {
// // //     let live = true;
// // //     setData((d) => (d && d.key === `${staffId}|${from}|${to}` ? d : null)); // employee / date maarinaa mattum loading
// // //     axios
// // //       .get(`${backendUrl}/api/touradmin/task-planner/analytics`, { headers: { aToken }, params: { staffId: staffId || undefined, from: from || undefined, to: to || undefined } })
// // //       .then(({ data: r }) => {
// // //         if (!live) return;
// // //         if (!r?.success) throw new Error(r?.message || "Could not load task analytics.");
// // //         setData({ ...r, key: `${staffId}|${from}|${to}` });
// // //       })
// // //       .catch((err) => {
// // //         if (!live) return;
// // //         toast.error(err.response?.data?.message || err.message);
// // //         setData({ tasks: [], requests: [], templates: [], key: `${staffId}|${from}|${to}` });
// // //       });
// // //     return () => {
// // //       live = false;
// // //     };
// // //   }, [backendUrl, aToken, staffId, from, to, refreshKey]);
// // //   useEffect(() => {
// // //     setCard("");
// // //     setQ("");
// // //     setTrip([]);
// // //     setKind("");
// // //     setWho("");
// // //   }, [staffId]);

// // //   const tasks = data?.tasks || [];
// // //   const reqs = data?.requests || [];
// // //   const tpls = data?.templates || [];
// // //   // Ovvoru task ku andha task oda ellaa ETA / Forward requests (approved / waiting / rejected / revoked) — list la badge aa
// // //   const reqsByTask = useMemo(() => {
// // //     const m = new Map();
// // //     reqs.forEach((r) => {
// // //       const k = String(r.task?._id || "");
// // //       if (!k) return;
// // //       if (!m.has(k)) m.set(k, []);
// // //       m.get(k).push(r);
// // //     });
// // //     m.forEach((list) => list.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))));
// // //     return m;
// // //   }, [reqs]);
// // //   // Indha employee ketta requests (cards ku) — forward aagi vandhadhu thani
// // //   const myReqs = ALL ? reqs : reqs.filter((r) => r.mine);
// // //   // Matha staff ivangalukku forward panna requests (ellaa status um)
// // //   const fwdToThem = ALL ? [] : reqs.filter((r) => !r.mine && r.type === "forward");

// // //   // Trip dropdown (tasks + requests la irukra trips)
// // //   const tripOpts = useMemo(() => {
// // //     const m = new Map();
// // //     [...tasks, ...reqs.map((r) => r.task).filter(Boolean)].forEach((t) => {
// // //       if (t.tripCode && !m.has(t.tripCode)) m.set(t.tripCode, { code: t.tripCode, name: taTripName(t.variantName, t.tripStartDate), d: t.tripStartDate });
// // //     });
// // //     return [...m.values()].sort((a, b) => String(a.d).localeCompare(String(b.d)));
// // //   }, [tasks, reqs]);

// // //   const s = q.trim().toLowerCase();
// // //   const hit = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
// // //   const tripOk = (t) => !trip.length || trip.some((c) => (c === "none" ? !t?.tripCode : t?.tripCode === c));
// // //   const kindOk = (k) => !kind || k === kind;

// // //   // Filters (search / trip / type) — cards um idhu vechu count
// // //   const T = tasks.filter((t) => tripOk(t) && kindOk(t.kind) && hit(t.title, t.assignedTo?.fullName, t.assignedTo?.employeeId));
// // //   const Rbase = (who === "toThem" ? fwdToThem : who === "mine" ? myReqs : ALL ? reqs : reqs).filter(
// // //     (r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)),
// // //   );
// // //   const IC = fwdToThem.filter((r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)));
// // //   const iCount = (k) => IC.filter((r) => k === "all" || r.status === k).length;
// // //   const RC = (ALL ? reqs : myReqs).filter((r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)));
// // //   const TPL = tpls.filter((t) => kindOk(t.type === "manual" ? "manual" : t.mode) && hit(t.title, t.createdBy, t.rule));

// // //   const tCount = (k) => T.filter((t) => taTaskMatch(k, t)).length;
// // //   const rCount = (k) => RC.filter((r) => taReqMatch(k, r)).length;

// // //   const [cType, cKey] = card.split(":");
// // //   const taskRows = T.filter((t) => cType !== "t" || taTaskMatch(cKey, t)).sort((a, b) => String((a.remindDates || [])[0] || a.dueDate).localeCompare(String((b.remindDates || [])[0] || b.dueDate))); // timeline — mudhal remind date order
// // //   const reqRows = Rbase.filter((r) => (cType === "r" ? taReqMatch(cKey, r) : cType === "i" ? cKey === "all" || r.status === cKey : true));
// // //   // Card click → list um adhe card ku match aagum (raised by them card → "Raised by them", forwarded to them card → "Forwarded to them")
// // //   const pickCard = (k) => {
// // //     const off = card === k;
// // //     setCard(off ? "" : k);
// // //     setView(k.startsWith("t:") ? "tasks" : "requests");
// // //     if (!ALL && k.startsWith("r:")) setWho(off ? "" : "mine");
// // //     if (!ALL && k.startsWith("i:")) setWho(off ? "" : "toThem");
// // //   };
// // //   const anyFilter = card || q || trip.length || kind || who;
// // //   const clear = () => {
// // //     setCard("");
// // //     setQ("");
// // //     setTrip([]);
// // //     setKind("");
// // //     setWho("");
// // //   };

// // //   // ─── PDF download — Tasks tab la ippo screen la theriyura list (view / card / search / trip / type) ───
// // //   const downloadTasksPdf = () => {
// // //     const list = view === "tasks" ? taskRows : view === "requests" ? reqRows : TPL;
// // //     if (!list.length) { toast.error("Nothing to download for these filters"); return; }
// // //     const TONE = { red: ["#FEF2F2", "#B91C1C"], amber: ["#FFFBEB", "#92400E"], blue: ["#EFF6FF", "#1D4ED8"], green: ["#F0FDF4", "#15803D"], gray: ["#F3F4F6", "#374151"], sky: ["#EFF6FF", "#1D4ED8"], violet: ["#F5F3FF", "#6D28D9"] };
// // //     const pill = (tone, label) => { const [bg, fg] = TONE[tone] || TONE.gray; return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`; };
// // //     const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;
// // //     const person = (x) => (x ? `${D(esc(x.fullName || "—"), "b")}${x.employeeId ? D(esc(x.employeeId), "s") : ""}` : `<span class="muted">—</span>`);
// // //     const tripTxt = (t) => (t?.tripCode ? `${D(`<b class="b">${esc(t.tripCode)}</b>${t.tripStartDate ? ` <span class="s">· starts ${esc(taFmtDay(t.tripStartDate))}</span>` : ""}`)}${D(esc(taTripName(t.variantName, t.tripStartDate)), "s")}` : `<span class="muted">No trip</span>`);
// // //     const ruleTxt = (t) => `${TA_KIND[t.kind] || ""}${t.kind !== "manual" && t.daysBefore != null ? ` · ${t.daysBefore} days before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}`;
// // //     let head, body, cards;
// // //     if (view === "tasks") {
// // //       head = [["Task"], ["Trip", "22%"], ...(ALL ? [["Employee", "16%"]] : []), ["Remind on", "13%"], ["Status", "12%"]];
// // //       body = list.map((t, i) => {
// // //         const S = TA_STATE[taStateKey(t)];
// // //         const ds = (t.remindDates || []).map((d) => esc(taFmtDayW(d))).join("<br>") || `<span class="muted">—</span>`;
// // //         return `<tr><td class="n">${i + 1}</td><td>${D(esc(t.title), "b")}${D(esc(ruleTxt(t)), "s")}</td><td>${tripTxt(t)}</td>${ALL ? `<td>${person(t.assignedTo)}</td>` : ""}<td${t.overdue ? ' style="color:#B91C1C"' : ""}>${ds}</td><td>${pill(S.tone, S.label)}</td></tr>`;
// // //       });
// // //       cards = TA_TASK_CARDS.map((c) => [c.label, tCount(c.key), "#111827"]);
// // //     } else if (view === "requests") {
// // //       head = [["Task"], ["Asked by", "16%"], ["Request", "18%"], ["Reason", "22%"], ["Result", "12%"]];
// // //       body = list.map((r, i) => {
// // //         const what = r.type === "eta" ? `${D("ETA change", "s")}${D(`→ ${esc(taFmtDay(r.newDate))}`, "b")}` : `${D("Forward to", "s")}${D(esc((r.toStaffs || []).map((x) => x.fullName).join(", ") || "—"), "b")}`;
// // //         const st = TA_REQ_STATUS[r.status] || [r.status, "gray"];
// // //         return `<tr><td class="n">${i + 1}</td><td>${D(esc(r.task?.title || "—"), "b")}${r.task?.tripCode ? tripTxt(r.task) : ""}</td><td>${person(r.requestedBy)}${D(esc(taFmtDT(r.createdAt)), "s")}</td><td>${what}</td><td>${esc(r.reason || "—")}</td><td>${pill(st[1], st[0])}</td></tr>`;
// // //       });
// // //       cards = [["Requests", list.length, "#111827"], ["Waiting", list.filter((r) => r.status === "pending").length, "#1D4ED8"], ["Approved", list.filter((r) => r.status === "approved").length, "#15803D"], ["Rejected", list.filter((r) => r.status === "rejected").length, "#B91C1C"], ["Revoked", list.filter((r) => r.status === "withdrawn").length, "#374151"]];
// // //     } else {
// // //       head = [["Task"], ["When it reminds", "28%"], ["Type", "12%"], [ALL ? "Assigned" : "Assigned to them", "12%"], ["Created", "16%"]];
// // //       body = list.map((t, i) => `<tr><td class="n">${i + 1}</td><td>${D(esc(t.title), "b")}</td><td>${esc(t.rule || "—")}</td><td>${esc(t.type === "manual" ? "Manual" : TA_KIND[t.mode] || "")}</td><td>${esc(t.assignedCount ?? "—")}</td><td>${esc(taFmtDay(t.createdAt))}${t.createdBy ? D(`by ${esc(t.createdBy)}`, "s") : ""}</td></tr>`);
// // //       cards = [["Task types", list.length, "#111827"]];
// // //     }
// // //     const fp = [];
// // //     if (card) fp.push(`Card: ${(cType === "t" ? TA_TASK_CARDS : cType === "i" ? TA_IN_CARDS : TA_REQ_CARDS).find((c) => `${cType}:${c.key}` === card)?.label || card}`);
// // //     if (q.trim()) fp.push(`Search: ${q.trim()}`);
// // //     if (trip.length) fp.push(`Trips: ${trip.map((c) => (c === "none" ? "No trip" : c)).join(", ")}`);
// // //     if (kind) fp.push(`Type: ${TA_KIND[kind] || kind}`);
// // //     const html = buildPerfPdfHtml({
// // //       title: "Employee Performance",
// // //       who: ALL ? "All employees" : staffLabel || "Employee",
// // //       period: from || to ? `${from ? taFmtDay(from) : "Start"} – ${to ? taFmtDay(to) : "Today"}` : "All time",
// // //       viewText: `Tasks · ${TA_VIEWS.find((v) => v.key === view)?.label || ""}`,
// // //       filterText: fp.join(" · "),
// // //       cards, money: [], head, rows: body, foot: "",
// // //     });
// // //     const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
// // //     const w = window.open(url, "_blank");
// // //     if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
// // //     setTimeout(() => URL.revokeObjectURL(url), 60000);
// // //   };

// // //   // All employees — employee wise summary
// // //   const byEmp = useMemo(() => {
// // //     if (!ALL) return [];
// // //     const m = new Map();
// // //     const get = (st) => {
// // //       const k = String(st?._id || "");
// // //       if (!m.has(k)) m.set(k, { st, a: 0, u: 0, p: 0, c: 0, late: 0, eta: 0, fwd: 0, wd: 0 });
// // //       return m.get(k);
// // //     };
// // //     T.forEach((t) => {
// // //       const g = get(t.assignedTo);
// // //       g.a += 1;
// // //       if (t.state === "uncompleted") g.u += 1;
// // //       if (t.state === "pending") g.p += 1;
// // //       if (t.state === "completed") g.c += 1;
// // //       if (t.completedLate) g.late += 1;
// // //     });
// // //     RC.forEach((r) => {
// // //       const g = get(r.requestedBy);
// // //       if (r.type === "eta") g.eta += 1;
// // //       if (r.type === "forward") g.fwd += 1;
// // //       if (r.status === "withdrawn") g.wd += 1;
// // //     });
// // //     return [...m.values()].filter((g) => g.st).sort((x, y) => y.p - x.p || y.a - x.a || String(x.st.fullName).localeCompare(String(y.st.fullName)));
// // //   }, [ALL, T, RC]);

// // //   const sel = "h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100";
// // //   const pill = (on) => `rounded-md px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:text-slate-800"}`;

// // //   if (!data) return <p className="py-10 text-center text-sm text-gray-500">Loading…</p>;

// // //   const done = tCount("completed");
// // //   return (
// // //     <div className="space-y-5">
// // //       {/* ── Tasks — ore panel: left la total + completion, right la status ── */}
// // //       <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
// // //         <div className="grid lg:grid-cols-[17rem_1fr]">
// // //           <button
// // //             type="button"
// // //             onClick={() => pickCard("t:all")}
// // //             aria-pressed={card === "t:all"}
// // //             className={`flex flex-col justify-center gap-3 border-b border-gray-100 p-5 text-left transition lg:border-b-0 lg:border-r ${card === "t:all" ? "bg-green-50/70" : "hover:bg-gray-50"}`}
// // //           >
// // //             <span className="text-xs font-semibold text-gray-500">Tasks assigned</span>
// // //             <span className="text-4xl font-bold leading-none tabular-nums text-gray-900">{tCount("all")}</span>
// // //             <span>
// // //               <span className="flex items-baseline justify-between text-xs">
// // //                 <span className="font-semibold text-gray-700">Completion</span>
// // //                 <span className="font-bold tabular-nums text-green-700">{taPct(done, tCount("all"))}%</span>
// // //               </span>
// // //               <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${taPct(done, tCount("all"))}% completed`}>
// // //                 <span className="block h-full rounded-full bg-green-500 transition-all" style={{ width: `${taPct(done, tCount("all"))}%` }} />
// // //               </span>
// // //               <span className="mt-1 block text-[11px] text-gray-500">{done} of {tCount("all")} done</span>
// // //             </span>
// // //           </button>
// // //           <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
// // //             {TA_TASK_CARDS.filter((c) => c.key !== "all").map((c) => {
// // //               const n = tCount(c.key);
// // //               const on = card === `t:${c.key}`;
// // //               return (
// // //                 <button
// // //                   key={c.key}
// // //                   type="button"
// // //                   onClick={() => pickCard(`t:${c.key}`)}
// // //                   aria-pressed={on}
// // //                   className={`relative border-b border-r border-gray-100 p-4 text-left transition ${on ? "bg-gray-50" : "hover:bg-gray-50"}`}
// // //                 >
// // //                   {on && <span className={`absolute inset-x-0 top-0 h-0.5 ${c.bar}`} aria-hidden="true" />}
// // //                   <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
// // //                     <span className={`h-2 w-2 rounded-full ${c.bar}`} aria-hidden="true" />
// // //                     {c.label}
// // //                   </span>
// // //                   <span className={`mt-2 block text-2xl font-bold tabular-nums ${n ? c.cls : "text-gray-300"}`}>{n}</span>
// // //                   <span className="mt-0.5 block text-[11px] text-gray-500">{c.sub || `${taPct(n, tCount("all"))}% of tasks`}</span>
// // //                 </button>
// // //               );
// // //             })}
// // //           </div>
// // //         </div>
// // //       </section>

// // //       {/* ── Requests — ETA / Forward / Waiting & revoked (+ oru employee na: avangalukku forward aanadhu) ── */}
// // //       <section>
// // //         <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
// // //           <h2 className="text-sm font-bold text-gray-800">{ALL ? "ETA & forward requests" : `Requests raised by ${staffLabel || "this employee"}`}</h2>
// // //           {!ALL && <p className="text-xs text-gray-500">The last panel shows tasks other staff forwarded to them.</p>}
// // //         </div>
// // //         <div className={`grid gap-3 ${ALL ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
// // //           <TaPanel
// // //             title="ETA requests"
// // //             accent="bg-amber-500"
// // //             total={{ key: "r:eta", n: rCount("eta") }}
// // //             rows={[
// // //               { key: "r:eta_approved", label: "Approved", n: rCount("eta_approved"), tone: "bg-green-500" },
// // //               { key: "r:eta_rejected", label: "Rejected", n: rCount("eta_rejected"), tone: "bg-red-500" },
// // //             ]}
// // //             card={card}
// // //             onPick={pickCard}
// // //           />
// // //           <TaPanel
// // //             title="Forward requests"
// // //             accent="bg-violet-500"
// // //             total={{ key: "r:fwd", n: rCount("fwd") }}
// // //             rows={[
// // //               { key: "r:fwd_approved", label: "Approved", n: rCount("fwd_approved"), tone: "bg-green-500" },
// // //               { key: "r:fwd_rejected", label: "Rejected", n: rCount("fwd_rejected"), tone: "bg-red-500" },
// // //             ]}
// // //             card={card}
// // //             onPick={pickCard}
// // //           />
// // //           <TaPanel
// // //             title="Open & revoked"
// // //             accent="bg-sky-500"
// // //             rows={[
// // //               { key: "r:waiting", label: "Waiting approval", n: rCount("waiting"), tone: "bg-sky-500" },
// // //               { key: "r:withdrawn", label: "Revoked by staff", n: rCount("withdrawn"), tone: "bg-gray-400" },
// // //             ]}
// // //             card={card}
// // //             onPick={pickCard}
// // //           />
// // //           {!ALL && (
// // //             <TaPanel
// // //               title={`Forwarded to ${staffLabel ? staffLabel.split(" ")[0] : "them"}`}
// // //               hint="By other staff"
// // //               accent="bg-fuchsia-500"
// // //               total={{ key: "i:all", n: iCount("all") }}
// // //               rows={[
// // //                 { key: "i:approved", label: "Task given to them", n: iCount("approved"), tone: "bg-green-500" },
// // //                 { key: "i:rejected", label: "Not given", n: iCount("rejected"), tone: "bg-red-500" },
// // //                 { key: "i:pending", label: "Waiting approval", n: iCount("pending"), tone: "bg-sky-500" },
// // //                 { key: "i:withdrawn", label: "Revoked", n: iCount("withdrawn"), tone: "bg-gray-400" },
// // //               ]}
// // //               card={card}
// // //               onPick={pickCard}
// // //             />
// // //           )}
// // //         </div>
// // //       </section>

// // //       {/* ── All employees — employee wise ── */}
// // //       {ALL && byEmp.length > 0 && (
// // //         <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
// // //           <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-gray-100 px-4 py-3">
// // //             <h2 className="text-sm font-bold text-gray-800">By employee</h2>
// // //             <p className="text-xs text-gray-500">Click a row to see only that employee.</p>
// // //           </div>
// // //           {/* Mobile / tablet — ovvoru employee um thani card */}
// // //           <ul className="grid gap-2 bg-slate-50/70 p-3 xl:hidden">
// // //             {byEmp.map((g) => {
// // //               const p = taPct(g.c, g.a);
// // //               return (
// // //                 <li key={g.st._id}>
// // //                   <button type="button" onClick={() => onPickEmployee?.(g.st._id)} title="Show only this employee"
// // //                     className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-sm active:bg-slate-50">
// // //                     <span className="flex items-center gap-3">
// // //                       <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold ${taAvTone(g.st.fullName)}`} aria-hidden="true">{taInitials(g.st.fullName)}</span>
// // //                       <span className="min-w-0 flex-1">
// // //                         <span className="block truncate text-sm font-semibold capitalize text-slate-900">{String(g.st.fullName || "").toLowerCase()}</span>
// // //                         <span className="block text-[11px] text-slate-500">{g.st.employeeId}</span>
// // //                       </span>
// // //                       <span className="text-right">
// // //                         <span className="block text-lg font-bold leading-none tabular-nums text-slate-900">{g.a}</span>
// // //                         <span className="text-[11px] text-slate-500">assigned</span>
// // //                       </span>
// // //                     </span>
// // //                     <span className="mt-3 flex items-center gap-2">
// // //                       <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${p}% completed`}><span className="block h-full rounded-full bg-green-500" style={{ width: `${p}%` }} /></span>
// // //                       <span className="text-xs font-semibold tabular-nums text-slate-700">{p}% done</span>
// // //                     </span>
// // //                     {g.late > 0 && <span className="mt-1 block text-[11px] font-medium text-rose-700">{g.late} completed late</span>}
// // //                     <span className="mt-3 grid grid-cols-3 gap-2 text-center">
// // //                       {[["Uncompleted", g.u, "text-sky-800"], ["Pending", g.p, g.p ? "text-orange-700" : "text-slate-800"], ["Completed", g.c, "text-green-700"], ["ETA req.", g.eta, "text-slate-800"], ["Forward req.", g.fwd, "text-slate-800"], ["Revoked", g.wd, "text-slate-800"]].map(([l, n, c]) => (
// // //                         <span key={l} className="rounded-lg bg-slate-50 px-1 py-2">
// // //                           <span className={`block text-base font-bold leading-tight tabular-nums ${c}`}>{n}</span>
// // //                           <span className="block truncate text-[10.5px] text-slate-500">{l}</span>
// // //                         </span>
// // //                       ))}
// // //                     </span>
// // //                   </button>
// // //                 </li>
// // //               );
// // //             })}
// // //           </ul>
// // //           <div className="hidden overflow-x-auto xl:block">
// // //             <table className="fr w-full min-w-[760px] text-left text-sm">
// // //               <thead className="text-[11.5px] font-semibold text-slate-500">
// // //                 <tr>
// // //                   <th className="px-4 py-2.5 font-semibold">Employee</th>
// // //                   <th className="px-3 py-2.5 text-right font-semibold">Assigned</th>
// // //                   <th className="px-3 py-2.5 text-right font-semibold">Uncompleted</th>
// // //                   <th className="px-3 py-2.5 text-right font-semibold">Pending</th>
// // //                   <th className="px-3 py-2.5 text-right font-semibold">Completed</th>
// // //                   <th className="w-44 px-3 py-2.5 font-semibold">Completion</th>
// // //                   <th className="px-3 py-2.5 text-right font-semibold">ETA req.</th>
// // //                   <th className="px-3 py-2.5 text-right font-semibold">Forward req.</th>
// // //                   <th className="px-4 py-2.5 text-right font-semibold">Revoked</th>
// // //                 </tr>
// // //               </thead>
// // //               <tbody>
// // //                 {byEmp.map((g) => {
// // //                   const p = taPct(g.c, g.a);
// // //                   return (
// // //                     <tr key={g.st._id} onClick={() => onPickEmployee?.(g.st._id)} className="cursor-pointer hover:bg-gray-50" title="Show only this employee">
// // //                       <td className="px-4 py-2.5">
// // //                         <p className="font-semibold text-gray-900">{g.st.fullName}</p>
// // //                         <p className="text-[11px] text-gray-500">{g.st.employeeId}</p>
// // //                       </td>
// // //                       <td className="px-3 py-2.5 text-right tabular-nums">{g.a}</td>
// // //                       <td className="px-3 py-2.5 text-right tabular-nums text-sky-800">{g.u}</td>
// // //                       <td className={`px-3 py-2.5 text-right tabular-nums ${g.p ? "font-bold text-orange-700" : ""}`}>{g.p}</td>
// // //                       <td className="px-3 py-2.5 text-right tabular-nums text-green-700">{g.c}</td>
// // //                       <td className="px-3 py-2.5">
// // //                         <div className="flex items-center gap-2">
// // //                           <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${p}% completed`}>
// // //                             <div className="h-full rounded-full bg-green-500" style={{ width: `${p}%` }} />
// // //                           </div>
// // //                           <span className="w-9 text-right text-xs font-semibold tabular-nums text-gray-700">{p}%</span>
// // //                         </div>
// // //                         {g.late > 0 && <p className="mt-0.5 text-[11px] text-rose-700">{g.late} late</p>}
// // //                       </td>
// // //                       <td className="px-3 py-2.5 text-right tabular-nums">{g.eta}</td>
// // //                       <td className="px-3 py-2.5 text-right tabular-nums">{g.fwd}</td>
// // //                       <td className="px-4 py-2.5 text-right tabular-nums">{g.wd}</td>
// // //                     </tr>
// // //                   );
// // //                 })}
// // //               </tbody>
// // //             </table>
// // //           </div>
// // //         </section>
// // //       )}

// // //       {/* ── Lists ── */}
// // //       <section className="rounded-xl border border-slate-200 bg-white [&>*:last-child]:overflow-hidden [&>*:last-child]:rounded-b-xl">
// // //         <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
// // //           <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1" role="tablist">
// // //             {TA_VIEWS.map((v) => (
// // //               <button
// // //                 key={v.key}
// // //                 type="button"
// // //                 role="tab"
// // //                 aria-selected={view === v.key}
// // //                 onClick={() => {
// // //                   setView(v.key);
// // //                   setCard("");
// // //                 }}
// // //                 className={pill(view === v.key)}
// // //               >
// // //                 {v.label}
// // //               </button>
// // //             ))}
// // //           </div>
// // //         </div>
// // //         <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
// // //           <input
// // //             value={q}
// // //             onChange={(e) => setQ(e.target.value)}
// // //             placeholder={view === "types" ? "Search task name or created by" : "Search task or employee"}
// // //             className={`w-full min-w-0 sm:w-auto sm:min-w-[14rem] sm:flex-1 ${sel}`}
// // //           />
// // //           {view !== "types" && (
// // //             <TaTripPick value={trip} onChange={setTrip} options={[...tripOpts.map((t) => ({ value: t.code, label: `${t.code} · ${t.name}${t.d ? ` · starts ${taFmtDay(t.d)}` : ""}` })), { value: "none", label: "No trip (manual)" }]} />
// // //           )}
// // //           <select value={kind} onChange={(e) => setKind(e.target.value)} className={sel} aria-label="Task type">
// // //             <option value="">All types</option>
// // //             <option value="once">One time</option>
// // //             <option value="repeat">Repeat</option>
// // //             <option value="manual">Manual</option>
// // //           </select>
// // //           {view === "requests" && !ALL && (
// // //             <select value={who} onChange={(e) => (setWho(e.target.value), setCard(""))} className={sel} aria-label="Whose requests">
// // //               <option value="">Raised by them + forwarded to them</option>
// // //               <option value="mine">Only raised by them</option>
// // //               <option value="toThem">Only forwarded to them</option>
// // //             </select>
// // //           )}
// // //           {anyFilter && (
// // //             <button type="button" onClick={clear} className="text-xs font-semibold text-red-600 hover:underline">
// // //               Clear all
// // //             </button>
// // //           )}
// // //           <span className="ml-auto text-xs text-gray-500">
// // //             Showing {view === "tasks" ? taskRows.length : view === "requests" ? reqRows.length : TPL.length}
// // //           </span>
// // //           <button type="button" onClick={downloadTasksPdf} disabled={!(view === "tasks" ? taskRows.length : view === "requests" ? reqRows.length : TPL.length)}
// // //             className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-[#1F5A40] hover:text-[#1F5A40] disabled:cursor-not-allowed disabled:opacity-50">
// // //             <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
// // //             Download PDF
// // //           </button>
// // //         </div>
// // //         {card && (
// // //           <p className="border-b border-gray-100 bg-green-50/60 px-4 py-2 text-xs text-green-800">
// // //             Filtered by card: <b>{(cType === "t" ? TA_TASK_CARDS : cType === "i" ? TA_IN_CARDS : TA_REQ_CARDS).find((c) => `${cType}:${c.key}` === card)?.label}
// // //             {cType === "r" && !ALL ? " (raised by them)" : ""}</b>{" "}
// // //             <button type="button" className="ml-1 font-semibold underline" onClick={() => setCard("")}>Remove</button>
// // //           </p>
// // //         )}

// // //         {/* ════ Assigned tasks — table (desktop) / card (mobile) ════ */}
// // //         {view === "tasks" &&
// // //           (!taskRows.length ? (
// // //             <TaEmpty text="No tasks for these filters." />
// // //           ) : (
// // //             <>
// // //               {/* Desktop / tablet */}
// // //               <div className="hidden xl:block">
// // //                 <table className="fr w-full table-fixed text-left">
// // //                   <thead>
// // //                     <tr className="text-[11.5px] font-semibold text-slate-500">
// // //                       <th className="w-36 py-2 pl-4 pr-2 font-semibold">Status</th>
// // //                       <th className="py-2 pr-4 font-semibold">Task</th>
// // //                       <th className={`${ALL ? "w-[22%]" : "w-[30%]"} py-2 pr-8 font-semibold`}>Trip</th>
// // //                       {ALL && <th className="w-[19%] py-2 pr-4 font-semibold">Employee</th>}
// // //                       <th className={`${ALL ? "w-[14%]" : "w-[17%]"} py-2 pr-5 font-semibold`}>Remind on</th>
// // //                     </tr>
// // //                   </thead>
// // //                   <tbody>
// // //                     {taskRows.map((t, i) => {
// // //                       const S = TA_STATE[taStateKey(t)];
// // //                       const rs = reqsByTask.get(String(t._id)) || [];
// // //                       return (
// // //                         <tr key={t._id} className="align-top">
// // //                           <td className="py-3.5 pl-4 pr-2">
// // //                             <TaStatus t={t} />
// // //                           </td>
// // //                           <td className="py-3.5 pr-4">
// // //                             <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
// // //                             <p className="mt-0.5 text-xs text-slate-500">
// // //                               {TA_KIND[t.kind]}
// // //                               {t.kind !== "manual" && t.daysBefore != null ? ` · ${t.daysBefore} days before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}
// // //                             </p>
// // //                             <TaReqNotes rs={rs} t={t} />
// // //                           </td>
// // //                           <td className="overflow-hidden py-3.5 pr-8">
// // //                             <TaTrip t={t} />
// // //                           </td>
// // //                           {ALL && (
// // //                             <td className="overflow-hidden py-3.5 pr-4">
// // //                               <TaPerson p={t.assignedTo} />
// // //                             </td>
// // //                           )}
// // //                           <td className="py-3.5 pr-5">
// // //                             <TaDates ds={t.remindDates} late={t.overdue} />
// // //                           </td>
// // //                         </tr>
// // //                       );
// // //                     })}
// // //                   </tbody>
// // //                 </table>
// // //               </div>
// // //               {/* Mobile */}
// // //               <ul className="grid gap-2 bg-slate-50 p-3 xl:hidden">
// // //                 {taskRows.map((t) => {
// // //                   const S = TA_STATE[taStateKey(t)];
// // //                   return (
// // //                     <li key={t._id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
// // //                       <div className="flex items-start justify-between gap-3">
// // //                         <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
// // //                         <TaStatus t={t} compact />
// // //                       </div>
// // //                       <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
// // //                         <TaField label="Trip"><TaTrip t={t} /></TaField>
// // //                         <TaField label="Remind on"><TaDates ds={t.remindDates} late={t.overdue} /></TaField>
// // //                         {ALL && <TaField label="Employee"><TaPerson p={t.assignedTo} /></TaField>}
// // //                         <TaField label="Type">{TA_KIND[t.kind]}</TaField>
// // //                       </div>
// // //                       <TaReqNotes rs={reqsByTask.get(String(t._id)) || []} t={t} />
// // //                     </li>
// // //                   );
// // //                 })}
// // //               </ul>
// // //             </>
// // //           ))}

// // //         {/* ════ ETA & forward requests — table (desktop) / card (mobile) ════ */}
// // //         {view === "requests" &&
// // //           (!reqRows.length ? (
// // //             <TaEmpty text="No requests for these filters." />
// // //           ) : (
// // //             <>
// // //               <div className="hidden xl:block">
// // //                 <table className="fr w-full table-fixed text-left">
// // //                   <thead>
// // //                     <tr className="text-[11.5px] font-semibold text-slate-500">
// // //                       <th className="w-40 py-2 pl-4 pr-2 font-semibold">Result</th>
// // //                       <th className="py-2 pr-4 font-semibold">Task</th>
// // //                       <th className="w-[19%] py-2 pr-4 font-semibold">Asked by</th>
// // //                       <th className="w-[20%] py-2 pr-4 font-semibold">Request</th>
// // //                       <th className="w-[20%] py-2 pr-5 font-semibold">Reason</th>
// // //                     </tr>
// // //                   </thead>
// // //                   <tbody>
// // //                     {reqRows.map((r, i) => (
// // //                       <tr key={r._id} className="align-top">
// // //                         <td className="py-3.5 pl-4 pr-2">
// // //                           <TaReqResult r={r} />
// // //                         </td>
// // //                         <td className="py-3.5 pr-4">
// // //                           <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{r.task?.title || "Task removed"}</p>
// // //                           {r.task?.tripCode && <div className="mt-1"><TaTrip t={r.task} /></div>}
// // //                         </td>
// // //                         <td className="overflow-hidden py-3.5 pr-4">
// // //                           <TaPerson p={r.requestedBy} />
// // //                           <p className="mt-1.5 pl-9 text-[11px] text-slate-400">{taFmtDT(r.createdAt)}</p>
// // //                           {!ALL && <p className={`mt-1 pl-9 text-[11px] font-semibold ${r.mine ? "text-amber-700" : "text-violet-700"}`}>{r.mine ? "Raised by them" : "Forwarded to them"}</p>}
// // //                         </td>
// // //                         <td className="py-3.5 pr-4">
// // //                           <TaReqWhat r={r} />
// // //                         </td>
// // //                         <td className="py-3.5 pr-5">
// // //                           <p className="line-clamp-3 text-xs leading-relaxed text-slate-600" title={r.reason}>{r.reason || "—"}</p>
// // //                         </td>
// // //                       </tr>
// // //                     ))}
// // //                   </tbody>
// // //                 </table>
// // //               </div>
// // //               <ul className="grid gap-2 bg-slate-50 p-3 xl:hidden">
// // //                 {reqRows.map((r) => (
// // //                   <li key={r._id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
// // //                     <div className="flex items-start justify-between gap-3">
// // //                       <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{r.task?.title || "Task removed"}</p>
// // //                       <TaReqResult r={r} compact />
// // //                     </div>
// // //                     <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
// // //                       <TaField label="Asked by"><TaPerson p={r.requestedBy} /></TaField>
// // //                       <TaField label="Request"><TaReqWhat r={r} /></TaField>
// // //                       {r.task?.tripCode && <TaField label="Trip"><TaTrip t={r.task} /></TaField>}
// // //                       <TaField label="Asked on">{taFmtDT(r.createdAt)}</TaField>
// // //                     </div>
// // //                     {r.reason && <p className="mt-2 text-xs text-slate-600">“{r.reason}”</p>}
// // //                   </li>
// // //                 ))}
// // //               </ul>
// // //             </>
// // //           ))}

// // //         {/* ════ Created tasks — table (desktop) / card (mobile) ════ */}
// // //         {view === "types" &&
// // //           (!TPL.length ? (
// // //             <TaEmpty text={`No tasks created${from || to ? " in this period" : ""}.`} />
// // //           ) : (
// // //             <>
// // //               <div className="hidden xl:block">
// // //                 <table className="fr w-full table-fixed text-left">
// // //                   <thead>
// // //                     <tr className="text-[11.5px] font-semibold text-slate-500">
// // //                       <th className="w-32 py-2 pl-4 pr-2 font-semibold">Type</th>
// // //                       <th className="py-2 pr-4 font-semibold">Task</th>
// // //                       <th className="w-[26%] py-2 pr-4 font-semibold">When it reminds</th>
// // //                       <th className="w-[15%] py-2 pr-4 font-semibold">{ALL ? "Assigned" : `Given to ${staffLabel ? staffLabel.split(" ")[0] : "them"}`}</th>
// // //                       <th className="w-[17%] py-2 pr-5 font-semibold">Created</th>
// // //                     </tr>
// // //                   </thead>
// // //                   <tbody>
// // //                     {TPL.map((t, i) => (
// // //                       <tr key={t._id} className={`align-top ${t.active ? "" : "opacity-60"}`}>
// // //                         <td className="py-3.5 pl-4 pr-2">
// // //                           <Tag tone={t.type === "manual" ? "violet" : t.mode === "repeat" ? "blue" : "green"}>{t.type === "manual" ? "Manual" : TA_KIND[t.mode]}</Tag>
// // //                         </td>
// // //                         <td className="py-3.5 pr-4">
// // //                           <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
// // //                           <p className="mt-0.5 text-xs text-slate-500">
// // //                             {t.type === "manual" ? "Manual" : TA_KIND[t.mode]}
// // //                             {!t.active && " · Turned off"}
// // //                           </p>
// // //                         </td>
// // //                         <td className="py-3.5 pr-4 text-xs text-slate-600">{t.rule}</td>
// // //                         <td className="py-3.5 pr-4">
// // //                           <p className="text-sm font-semibold tabular-nums text-slate-900">{t.assignedCount}</p>
// // //                           <p className="text-[11px] text-slate-500">{ALL ? `${t.staffCount} employee${t.staffCount === 1 ? "" : "s"}` : `task${t.assignedCount === 1 ? "" : "s"}`}</p>
// // //                         </td>
// // //                         <td className="py-3.5 pr-5 text-xs">
// // //                           <p className="font-medium text-slate-700">{taFmtDay(t.createdAt)}</p>
// // //                           {t.createdBy && <p className="text-[11px] text-slate-500">by {t.createdBy}</p>}
// // //                         </td>
// // //                       </tr>
// // //                     ))}
// // //                   </tbody>
// // //                 </table>
// // //               </div>
// // //               <ul className="grid gap-2 bg-slate-50 p-3 xl:hidden">
// // //                 {TPL.map((t) => (
// // //                   <li key={t._id} className={`rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm ${t.active ? "" : "opacity-60"}`}>
// // //                     <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
// // //                     <p className="mt-0.5 text-xs text-slate-500">{t.rule}</p>
// // //                     <p className="mt-2 text-xs text-slate-600">
// // //                       <b className="text-slate-900">{t.assignedCount}</b> assigned · created {taFmtDay(t.createdAt)}
// // //                       {t.createdBy ? ` by ${t.createdBy}` : ""}
// // //                     </p>
// // //                   </li>
// // //                 ))}
// // //               </ul>
// // //             </>
// // //           ))}
// // //       </section>
// // //     </div>
// // //   );
// // // }

// // // // ════════════════════════════════════════════════════════════════
// // // const EmployeePerformance = ({
// // //   tabs = ["tickets", "bookings", "tasks"],
// // //   api = "employee-performance",
// // //   title = "Employee Performance",
// // //   subtitle = "All employees together — pick one employee to see only theirs.",
// // // }) => {
// // //   const { aToken, backendUrl } = useContext(TourAdminContext);
// // //   const [tab, setTab] = useState(tabs[0]);
// // //   const [preset, setPreset] = useState("all");
// // //   const [[from, to], setRange] = useState(["", ""]);
// // //   const [employees, setEmployees] = useState([]);
// // //   const [allEmps, setAllEmps] = useState(new Map()); // key → name (Tour admin / Website kooda)
// // //   const [emp, setEmp] = useState("*"); // "*" = ellaa employees um (Tour admin page maadhiri), illa "staff:<id>"
// // //   const [list, setList] = useState(null);
// // //   const [loading, setLoading] = useState(false);
// // //   const [view, setView] = useState(tabs[0] === "fit" ? "now" : "Assigned"); // ticket / FIT view
// // //   const [card, setCard] = useState(""); // card filter
// // //   const [q, setQ] = useState("");

// // //   const get = useCallback(
// // //     async (params) => {
// // //       const { data } = await axios.get(`${backendUrl}/api/touradmin/${api}`, { headers: { aToken }, params });
// // //       if (!data?.success) throw new Error(data?.message || "Failed to load");
// // //       return data;
// // //     },
// // //     [backendUrl, aToken, api],
// // //   );

// // //   // Employee list (staff mattum)
// // //   useEffect(() => {
// // //     get({ tab: tabs[0], from: "2999-01-01" }) // list mattum venum — data illaadha date
// // //       .then((d) => setEmployees((d.employees || []).filter((e) => e.type === "staff" && e.staffId).sort((a, b) => (a.status === "Active" ? 0 : 1) - (b.status === "Active" ? 0 : 1) || a.name.localeCompare(b.name))))
// // //       .catch((err) => toast.error(err.response?.data?.message || err.message));
// // //   }, [get]); // eslint-disable-line react-hooks/exhaustive-deps

// // //   const reqId = useRef(0); // late-aa vandha pazhaya response (vera tab / employee) list-a maathakoodaadhu
// // //   const load = useCallback(async () => {
// // //     const id = ++reqId.current;
// // //     if (!emp) { setList(null); return; }
// // //     if (tab === "tasks") { setList([]); setLoading(false); return; } // Tasks tab — TaskAnalytics thaane load pannum
// // //     setLoading(true);
// // //     setList(null);
// // //     try {
// // //       const d = await get({ tab, employee: emp, from: from || undefined, to: to || undefined });
// // //       if (id !== reqId.current) return;
// // //       setList(d[tab]?.details || []);
// // //       setAllEmps(new Map((d.employees || []).map((e) => [e.key, e.name])));
// // //     } catch (err) {
// // //       if (id !== reqId.current) return;
// // //       toast.error(err.response?.data?.message || err.message);
// // //       setList([]);
// // //     } finally {
// // //       if (id === reqId.current) setLoading(false);
// // //     }
// // //   }, [get, tab, emp, from, to]);
// // //   useEffect(() => { load(); }, [load]);
// // //   const [cf, setCf] = useState({}); // column filters { key: value }
// // //   const [openId, setOpenId] = useState(null); // mobile / tablet card — touch pannaa expand
// // //   const toggleCard = (id) => setOpenId((o) => (o === id ? null : id));
// // //   // Card mela — open / close arrow
// // //   const Chevron = ({ open }) => (
// // //     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 flex-shrink-0 transition ${open ? "rotate-180 text-green-600" : "text-gray-400"}`} aria-hidden="true">
// // //       <path d="m6 9 6 6 6-6" />
// // //     </svg>
// // //   );
// // //   const cardCls = (open) => `cursor-pointer rounded-2xl border bg-white px-4 py-3 shadow-sm transition ${open ? "border-emerald-300 ring-1 ring-emerald-200" : "border-slate-200 active:bg-slate-50"}`;
// // //   useEffect(() => { setCard(""); setQ(""); setCf({}); setOpenId(null); }, [tab, emp, view]);
// // //   useEffect(() => { setView(tab === "fit" ? "now" : "Assigned"); }, [tab]);

// // //   const me = employees.find((e) => e.key === emp);
// // //   const ALL = emp === "*";
// // //   const nameOf = (k) => allEmps.get(k) || (k ? k.replace(/^name:/, "") : "—");
// // //   const L = list || [];

// // //   // ─── Tickets ───
// // //   const tBase = useMemo(() => (tab === "tickets" ? (ALL ? L : L.filter((t) => (t.roles || []).includes(view))) : []), [L, tab, view, ALL]);

// // //   // ─── Bookings ───

// // //   const sum = (arr, fn) => arr.reduce((a, x) => a + (Number(fn(x)) || 0), 0);
// // //   // ─── FIT ───
// // //   const fBase = useMemo(() => {
// // //     if (tab !== "fit") return [];
// // //     if (ALL) return L;
// // //     if (view === "fwdBy") return L.filter((e) => e.fwdOut?.length);
// // //     if (view === "fwdTo") return L.filter((e) => e.fwdIn?.length);
// // //     return L.filter((e) => e.withMe);
// // //   }, [L, tab, view, ALL]);
// // //   const fwdNames = (arr) => [...new Set((arr || []).map((f) => (f.key ? nameOf(f.key) : f.label) || "—"))].join(", ");
// // //   const fitExtra = ALL ? ["With"] : view === "fwdBy" ? ["Forwarded to", "Now with"] : view === "fwdTo" ? ["Forwarded by", "Now with"] : ["Now with"]; // "Handled by now" column eppavum


// // //   // List — card + search filter
// // //   const s = q.trim().toLowerCase();
// // //   const has = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
// // //   // ─── Column filters — ticket page maadhiri header la funnel (ColumnFilter) ───
// // //   // Ovvoru field: kind multi (comma string) / text / date + get(row) → value (or array)
// // //   const opts = (arr, fn) => [...new Set(arr.flatMap((x) => [].concat(fn(x))).map((v) => String(v ?? "").trim()).filter(Boolean))]
// // //     .sort((x, y) => x.localeCompare(y)).map((v) => ({ value: v, label: v }));
// // //   const fixed = (pairs) => pairs.map(([value, label]) => ({ value, label }));
// // //   const base = tab === "tickets" ? tBase : tab === "bookings" ? L : fBase;
// // //   const paxTags = (b) => { const p = paxOf(b); return [p.c ? "c" : "", p.r ? "r" : "", !p.c && !p.r ? "none" : ""].filter(Boolean); };
// // //   const cancTags = (b) => { const t = [b.gvCancellation > 0 && "gv", b.irctcCancellation > 0 && "irctc", b.refund > 0 && "refund"].filter(Boolean); return t.length ? t : ["none"]; };
// // //   const monthOf = (d) => { if (!d) return "No date"; const x = new Date(d); return isNaN(x) ? "No date" : x.toLocaleDateString("en-IN", { month: "short", year: "numeric" }); };
// // //   const ownerName = (e) => (e.ownerKey ? nameOf(e.ownerKey) : "Not picked yet");
// // //   const raiserName = (e) => (e.raisedByWho?.key ? nameOf(e.raisedByWho.key) : e.raisedByWho?.name || "—");
// // //   const splitNames = (arr) => fwdNames(arr).split(", ").filter(Boolean);
// // //   // ETA tags — Overdue / Today / Tomorrow / Next 7 days / After 7 days / No ETA
// // //   const etaTags = (t) => {
// // //     if (!t.etaDate) return ["none"];
// // //     const day = dayStr(t.etaDate), today = dayStr(new Date());
// // //     const diff = Math.round((new Date(`${day}T00:00:00`) - new Date(`${today}T00:00:00`)) / 86400000);
// // //     const out = [];
// // //     if (diff < 0 && !["close", "reject"].includes(t.status)) out.push("overdue");
// // //     if (diff === 0) out.push("today");
// // //     if (diff === 1) out.push("tomorrow");
// // //     if (diff >= 0 && diff < 7) out.push("week");
// // //     if (diff >= 7) out.push("later");
// // //     return out.length ? out : ["past"];
// // //   };
// // //   // Tickets — ETA munnaadi irukkuradhu mudhal (Raise / View Tickets maadhiri); ore ETA na munnaadi raise aanadhu;
// // //   // ETA illaadhadhu kadaisila (puthusu mudhal). Screen + PDF rendukkum.
// // //   const byEta = (a, b) => {
// // //     const ea = a.etaDate ? new Date(a.etaDate).getTime() : null, eb = b.etaDate ? new Date(b.etaDate).getTime() : null;
// // //     if (ea !== null && eb !== null) return ea - eb || new Date(a.createdAt) - new Date(b.createdAt);
// // //     if (ea !== null) return -1;
// // //     if (eb !== null) return 1;
// // //     return new Date(b.createdAt) - new Date(a.createdAt);
// // //   };
// // //   const COLS =
// // //     tab === "tickets" ? {
// // //       ticketNo: { label: "Ticket no", fields: [{ key: "c_tno", kind: "text", label: "Ticket no contains", placeholder: "e.g. GVTKT033", get: (t) => t.ticketNo }] },
// // //       ticket: {
// // //         label: "Ticket", fields: [
// // //           { key: "c_subj", kind: "text", label: "Subject / TNR / description contains", placeholder: "e.g. Advance or XQ08ZT", get: (t) => `${t.subject || ""} ${t.tnr || ""} ${t.description || ""}` },
// // //           { key: "c_type", kind: "multi", label: "Ticket type", options: opts(base, (t) => t.queryType), get: (t) => t.queryType },
// // //         ]
// // //       },
// // //       raisedBy: { label: "Raised by", fields: [{ key: "c_by", kind: "multi", label: "Raised by", search: true, options: opts(base, (t) => t.raisedBy), get: (t) => t.raisedBy }] },
// // //       raisedTo: { label: "Raised to", fields: [{ key: "c_to", kind: "multi", label: "Raised to", search: true, options: opts(base, (t) => t.raisedTo), get: (t) => t.raisedTo }] },
// // //       date: { label: "Raised on", fields: [{ key: "date", kind: "date", label: "Raised on", get: (t) => t.createdAt }] },
// // //       eta: { label: "ETA", fields: [
// // //         { key: "c_etaR", kind: "range", fromKey: "c_etaFrom", toKey: "c_etaTo", label: "ETA date" },
// // //         { key: "c_eta", kind: "multi", label: "ETA", options: fixed([["overdue", "Overdue"], ["today", "Today"], ["tomorrow", "Tomorrow"], ["week", "Within a week"], ["later", "More than a week"], ["none", "No ETA"]]), get: etaTags },
// // //       ] },
// // //       status: { label: "Status", fields: [
// // //         { key: "c_st", kind: "multi", label: "Status", options: TICKET_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (t) => t.status },
// // //         { key: "c_prio", kind: "multi", label: "Priority", options: fixed([["low", "Low"], ["medium", "Medium"], ["high", "High"]]), get: (t) => prioOf(t) },
// // //       ] },
// // //     }
// // //       : tab === "bookings" ? {
// // //         tnr: {
// // //           label: "TNR", fields: [
// // //             { key: "c_tnr", kind: "text", label: "TNR contains", placeholder: "e.g. UF08IX", get: (b) => b.tnr },
// // //             { key: "date", kind: "date", label: "Booked on", get: (b) => b.bookingDate },
// // //           ]
// // //         },
// // //         tour: {
// // //           label: "Tour / Customer", fields: [
// // //             { key: "c_tour", kind: "multi", label: "Tour", search: true, options: opts(base, (b) => b.tour), get: (b) => b.tour },
// // //             { key: "c_cust", kind: "text", label: "Customer contains", placeholder: "Customer name", get: (b) => b.customer },
// // //           ]
// // //         },
// // //         by: { label: "Booked by", fields: [{ key: "c_by", kind: "multi", label: "Booked by", search: true, options: opts(base, (b) => nameOf(b.empKey)), get: (b) => nameOf(b.empKey) }] },
// // //         pax: { label: "Pax", fields: [{ key: "c_pax", kind: "multi", label: "Pax", options: fixed([["c", "Has cancelled pax"], ["r", "Has rejected pax"], ["none", "No cancelled / rejected"]]), get: paxTags }] },
// // //         pay: {
// // //           label: "Advance / Balance", fields: [
// // //             { key: "c_adv", kind: "multi", label: "Advance", options: fixed([["paid", "Paid"], ["pending", "Pending"]]), get: (b) => (b.advance?.paid ? "paid" : "pending") },
// // //             { key: "c_bal", kind: "multi", label: "Balance", options: fixed([["paid", "Paid"], ["pending", "Pending"], ["adjusted", "Adjusted in cancellation"]]), get: (b) => (b.balance?.adjusted ? "adjusted" : b.balance?.paid ? "paid" : "pending") },
// // //           ]
// // //         },
// // //         canc: { label: "Cancellation", fields: [{ key: "c_canc", kind: "multi", label: "Cancellation", options: fixed([["gv", "Has GV"], ["irctc", "Has IRCTC"], ["refund", "Has refund"], ["none", "No cancellation"]]), get: cancTags }] },
// // //         status: { label: "Status", fields: [{ key: "c_st", kind: "multi", label: "Status", options: BOOKING_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (b) => b.state }] },
// // //       }
// // //         : {
// // //           code: {
// // //             label: "Enquiry", fields: [
// // //               { key: "c_code", kind: "text", label: "FIT code contains", placeholder: "e.g. GVFIT0030", get: (e) => e.fitCode },
// // //               { key: "date", kind: "date", label: "Enquired on", get: (e) => e.createdAt },
// // //               { key: "c_raised", kind: "multi", label: "Raised by", search: true, options: opts(base, raiserName), get: raiserName },
// // //             ]
// // //           },
// // //           name: {
// // //             label: "Customer", fields: [
// // //               { key: "c_name", kind: "text", label: "Name / mobile contains", placeholder: "Name or mobile", get: (e) => `${e.name || ""} ${e.mobile || ""}` },
// // //             ]
// // //           },
// // //           trip: {
// // //             label: "Trip", fields: [
// // //               { key: "c_dest", kind: "multi", label: "Destination", search: true, options: opts(base, (e) => e.destination), get: (e) => String(e.destination || "").trim() },
// // //               { key: "c_ttype", kind: "multi", label: "Tour type", options: opts(base, (e) => e.tourType), get: (e) => e.tourType },
// // //               { key: "c_tmonth", kind: "multi", label: "Travel month", options: opts(base, (e) => monthOf(e.travelDate)), get: (e) => monthOf(e.travelDate) },
// // //               { key: "c_zone", kind: "multi", label: "Zone", options: opts(base, (e) => e.zones || []), get: (e) => (e.zones?.length ? e.zones : ["No zone"]) },
// // //             ]
// // //           },
// // //           fto: { label: "Forwarded to", fields: [{ key: "c_fto", kind: "multi", label: "Forwarded to", search: true, options: opts(base, (e) => splitNames(e.fwdOut)), get: (e) => splitNames(e.fwdOut) }] },
// // //           fby: { label: "Forwarded by", fields: [{ key: "c_fby", kind: "multi", label: "Forwarded by", search: true, options: opts(base, (e) => splitNames(e.fwdIn)), get: (e) => splitNames(e.fwdIn) }] },
// // //           with: { label: "Handled by now", fields: [{ key: "c_with", kind: "multi", label: "Currently handled by", search: true, options: opts(base, ownerName), get: ownerName }] },
// // //           value: {
// // //             label: "Value", fields: [
// // //               { key: "c_sales", kind: "multi", label: "Sales value", options: fixed([["yes", "Has sales value"], ["no", "No sales value"]]), get: (e) => (e.salesValue > 0 ? "yes" : "no") },
// // //               { key: "c_canc", kind: "multi", label: "Cancellation charge", options: fixed([["yes", "Has cancellation charge"], ["no", "No cancellation charge"]]), get: (e) => (e.cancellationCharge > 0 ? "yes" : "no") },
// // //             ]
// // //           },
// // //           stage: { label: "Stage", fields: [{ key: "c_st", kind: "multi", label: "Stage", options: FIT_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (e) => e.stage }] },
// // //         };
// // //   // Indha tab la kaattura columns mattum (filter apply aaga)
// // //   const visibleCols =
// // //     tab === "tickets" ? ["ticketNo", "ticket", "raisedBy", "raisedTo", "date", "eta", "status"]
// // //       : tab === "bookings" ? ["tnr", "tour", ...(ALL ? ["by"] : []), "pax", "pay", "canc", "status"]
// // //         : ["code", "name", "trip", ...(ALL ? ["with"] : view === "fwdBy" ? ["fto", "with"] : view === "fwdTo" ? ["fby", "with"] : ["with"]), "value", "stage"];
// // //   const activeFields = visibleCols.flatMap((id) => COLS[id]?.fields || []);
// // //   const localDay = (d) => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("en-CA"); };
// // //   const passCols = (r) => activeFields.every((f) => {
// // //     if (f.kind === "range") {
// // //       const a = cf[f.fromKey], b = cf[f.toKey];
// // //       if (!a && !b) return true;
// // //       const day = r.etaDate ? dayStr(r.etaDate) : "";
// // //       return !!day && (!a || day >= a) && (!b || day <= b);
// // //     }
// // //     if (f.kind === "date") {
// // //       if (!cf.fromDate && !cf.toDate) return true;
// // //       const day = localDay(f.get(r));
// // //       return !!day && (!cf.fromDate || day >= cf.fromDate) && (!cf.toDate || day <= cf.toDate);
// // //     }
// // //     if (f.kind === "text") {
// // //       const t = String(cf[f.key] || "").trim().toLowerCase();
// // //       return !t || String(f.get(r) || "").toLowerCase().includes(t);
// // //     }
// // //     const want = String(cf[f.key] || "").split(",").map((x) => x.trim()).filter(Boolean);
// // //     if (!want.length) return true;
// // //     return [].concat(f.get(r)).some((v) => want.includes(String(v ?? "").trim()));
// // //   });
// // //   const applyCf = (o) => setCf((c) => ({ ...c, ...o }));
// // //   const head = (id, className = "") => (
// // //     <th key={id} className={`px-3 py-3 font-semibold ${className}`}>
// // //       <ColumnFilter label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />
// // //     </th>
// // //   );
// // //   // Mobile — header illa, adhanaala filter chips
// // //   const mobileFilters = (hideFrom = "md") => (
// // //     <div className={`flex flex-wrap gap-1.5 border-b border-gray-100 px-4 py-2.5 xl:hidden`}>
// // //       {visibleCols.map((id) => <ColumnFilter key={id} variant="chip" label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />)}
// // //     </div>
// // //   );
// // //   const anyCol = Object.values(cf).some((v) => String(v || "").trim());
// // //   // Cards + money — column filter apply aagi (card click / search illaama)
// // //   const CB = base.filter(passCols);
// // //   const tCount = (k) => (k ? CB.filter((t) => t.status === k).length : CB.length);
// // //   const bCount = (k) => (k ? CB.filter((b) => b.state === k).length : CB.length);
// // //   const fCount = (k) => (k ? CB.filter((e) => e.stage === k).length : CB.length);

// // //   const rows =
// // //     tab === "tickets" ? tBase.filter((t) => (!card || t.status === card) && passCols(t) && has(t.ticketNo, t.subject, t.tnr, t.raisedBy, t.raisedTo, t.description)).sort(byEta)
// // //       : tab === "bookings" ? L.filter((b) => (!card || b.state === card) && passCols(b) && has(b.tnr, b.tour, b.customer, nameOf(b.empKey)))
// // //         : fBase.filter((e) => (!card || e.stage === card) && passCols(e) && has(e.fitCode, e.name, e.destination));


// // //   // ─── PDF download — ippo screen la theriyura list (tab / view / card / search / column filters) ───
// // //   const downloadPdf = () => {
// // //     if (!rows.length) { toast.error("Nothing to download for these filters"); return; }
// // //     const who = ALL ? "All employees" : `${me?.name || ""}${me?.employeeId ? ` (${me.employeeId})` : ""}`;
// // //     const period = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
// // //     const viewText = tab === "tickets"
// // //       ? `Tickets · ${(ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS).find((v) => v.key === view)?.label || ""}`.replace(/[🎫✏️]\s?/gu, "")
// // //       : tab === "bookings" ? "Tour bookings"
// // //         : `FIT enquiries${ALL ? "" : ` · ${FIT_VIEWS.find((v) => v.key === view)?.label || ""}`}`;
// // //     const cardList = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : FIT_CARDS;
// // //     const fp = [];
// // //     if (card) fp.push(`${tab === "fit" ? "Stage" : "Status"}: ${cardList.find((c) => c.key === card)?.label || card}`);
// // //     if (q.trim()) fp.push(`Search: ${q.trim()}`);
// // //     activeFields.forEach((f) => {
// // //       if (f.kind === "date") return;
// // //       if (f.kind === "range") { const a = cf[f.fromKey], b = cf[f.toKey]; if (a || b) fp.push(`${f.label}: ${a ? fmtDate(a) : "…"} – ${b ? fmtDate(b) : "…"}`); return; }
// // //       const v = String(cf[f.key] || "").trim();
// // //       if (!v) return;
// // //       const shown = f.kind === "multi" ? v.split(",").map((x) => f.options?.find((o) => o.value === x.trim())?.label || x.trim()).join(", ") : v;
// // //       fp.push(`${f.label}: ${shown}`);
// // //     });
// // //     if (cf.fromDate || cf.toDate) fp.push(`Date: ${cf.fromDate ? fmtDate(cf.fromDate) : "…"} – ${cf.toDate ? fmtDate(cf.toDate) : "…"}`);
// // //     const count = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
// // //     const cards = cardList.map((c) => [c.label, count(c.key), cardColor(c.cls)]);
// // //     const statusTxt = (k) => (STATUS_PILL[k] || [k])[0];
// // //     let head, body, foot = "", money = [];
// // //     const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;

// // //     if (tab === "tickets") {
// // //       head = [["Ticket no", "10%"], ["Ticket / Description"], ["Raised by", "14%"], ["Raised to", "12%"], ["Raised on", "9%"], ["ETA", "10%"], ["Status", "12%"]];
// // //       const etaPdf = (t) => { const e = etaOf(t); return e ? `${D(`📅 ${esc(e.date)} <span class="s">· ${esc(e.wd)}</span>`, "b")}${e.rel ? `<span class="pill" style="margin-top:3px;background:${e.c[0]};color:${e.c[1]}">${esc(e.rel)}</span>` : ""}` : `<span class="muted">—</span>`; };
// // //       const prioPdf = (t) => { const [l, , bg, fg] = PRIO[prioOf(t)]; return `<span class="pill" style="margin-top:4px;background:${bg};color:${fg}">⚑ ${l.toUpperCase()}</span>`; };
// // //       body = rows.map((t, i) => `<tr><td class="n">${i + 1}</td>
// // //         <td><span class="chip">${esc(t.ticketNo || "—")}</span></td>
// // //         <td>${D(esc(t.subject), "b")}${D(`${esc(t.queryType || "")}${t.tnr ? ` · TNR ${esc(t.tnr)}` : ""}`, "s")}${t.description?.trim() ? D(esc(t.description.trim()), "desc") : ""}</td>
// // //         <td class="b">${esc(t.raisedBy || "—")}</td><td>${esc(t.raisedTo || "—")}</td><td>${esc(fmtDate(t.createdAt))}</td>
// // //         <td>${etaPdf(t)}</td>
// // //         <td>${pdfPill(t.status, statusTxt(t.status))}<br>${prioPdf(t)}</td></tr>`);
// // //     } else if (tab === "bookings") {
// // //       money = [
// // //         // [label, amount, colour, keezha line] — page la irukkura adhe colour + sub line
// // //         ["Advance received", inr(sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`],
// // //         ["Balance received", inr(sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`],
// // //         ["GV cancellation", inr(sum(CB, (b) => b.gvCancellation)), "#C2410C"],
// // //         ["IRCTC cancellation", inr(sum(CB, (b) => b.irctcCancellation)), "#1D4ED8"],
// // //         ["Refund", inr(sum(CB, (b) => b.refund)), "#7E22CE"],
// // //       ];
// // //       const ml = (label, v) => `<span class="kv"><span class="s">${label}</span>${v?.adjusted ? `<span class="s">Adjusted in cancellation</span>` : `<b>${inr(v?.amount)}</b> <span class="${v?.paid ? "g" : "muted"}">${v?.paid ? "Paid" : "Pending"}</span>`}</span>`;
// // //       const kv = (label, v) => `<span class="kv"><span class="s">${label}</span><b>${v ? inr(v) : "—"}</b></span>`;
// // //       head = [["TNR", "9%"], ["Tour / Customer"], ...(ALL ? [["Booked by", "13%"]] : []), ["Pax", "8%"], ["Advance / Balance", "18%"], ["Cancellation", "14%"], ["Status", "14%"]];
// // //       body = rows.map((b, i) => {
// // //         const p = paxOf(b);
// // //         return `<tr><td class="n">${i + 1}</td>
// // //         <td>${D(esc(b.tnr || "—"), "tnr")}${D(esc(fmtDate(b.bookingDate)), "s")}</td>
// // //         <td>${D(esc(b.tour), "b")}${D(esc(b.customer || "—"), "s")}</td>${ALL ? `<td class="b">${esc(nameOf(b.empKey))}</td>` : ""}
// // //         <td>${D(p.a, "b")}${p.c ? D(`${p.c} cancelled`, "s amb") : ""}${p.r ? D(`${p.r} rejected`, "s rj") : ""}</td>
// // //         <td>${ml("Adv", b.advance)}${ml("Bal", b.balance)}</td>
// // //         <td>${b.gvCancellation || b.irctcCancellation || b.refund ? `${kv("GV", b.gvCancellation)}${kv("IRCTC", b.irctcCancellation)}${kv("Refund", b.refund)}` : `<span class="muted">—</span>`}</td>
// // //         <td>${pdfPill(b.state, statusTxt(b.state))}${b.requestedTr > 0 ? D(`${b.requestedTr} cancel request`, "s or") : ""}</td></tr>`;
// // //       });
// // //       foot = `<tr><td></td><td colspan="${ALL ? 3 : 2}">Total · ${rows.length} bookings<span class="d s">${sum(rows, (b) => paxOf(b).a)} active pax · ${sum(rows, (b) => paxOf(b).c)} cancelled · ${sum(rows, (b) => paxOf(b).r)} rejected</span></td><td>${sum(rows, (b) => paxOf(b).a)}</td>
// // //         <td><span class="kv"><span class="s">Adv paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0)))}</span></span><span class="kv"><span class="s">Bal paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0)))}</span></span></td>
// // //         <td><span class="kv"><span class="s">GV</span>${inr(sum(rows, (b) => b.gvCancellation))}</span><span class="kv"><span class="s">IRCTC</span>${inr(sum(rows, (b) => b.irctcCancellation))}</span><span class="kv"><span class="s">Refund</span>${inr(sum(rows, (b) => b.refund))}</span></td><td></td></tr>`;
// // //     } else {
// // //       money = [
// // //         ["Sales value (accepted)", inr(sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)), "#15803D"],
// // //         ["Cancellation charge", inr(sum(CB, (e) => e.cancellationCharge)), "#BE123C", `${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`],
// // //         ...(CB.some((e) => "gvVinoth" in e) ? [
// // //           ["Vinoth share (GVEMP008)", inr(sum(CB, (e) => e.gvVinoth)), "#4338CA", `${CB.filter((e) => e.gvVinoth > 0).length} enquiries`],
// // //           ["Giridharan share (GVEMP009)", inr(sum(CB, (e) => e.gvGiridhar)), "#4338CA", `${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`],
// // //         ] : []),
// // //       ];
// // //       const fwdCol = !ALL && view === "fwdBy" ? ["Forwarded to", (e) => fwdNames(e.fwdOut)] : !ALL && view === "fwdTo" ? ["Forwarded by", (e) => fwdNames(e.fwdIn)] : null;
// // //       head = [["Enquiry", "14%"], ["Customer", "14%"], ["Trip"], ...(fwdCol ? [[fwdCol[0], "11%"]] : []), ["Handled by now", "12%"], ["Value", "10%"], ["Stage", "18%"]];
// // //       body = rows.map((e, i) => `<tr><td class="n">${i + 1}</td>
// // //         <td><span class="chip">${esc(e.fitCode || "—")}</span>${D(esc(fmtDate(e.createdAt)), "s")}${D(`by <b class="b">${esc(raiserName(e))}</b>`, "s")}</td>
// // //         <td>${D(esc(e.name || "—"), "b")}${D(esc([e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")), "s")}</td>
// // //         <td>${D(`<span class="dest">${esc(e.destination || "—")}</span>${duration(e) ? ` <span class="s">· ${esc(duration(e))}</span>` : ""}`)}${D(`✈️ ${esc(e.travelDate ? fmtDate(e.travelDate) : "No date")}${e.pickupDate ? ` · <span class="pk">🚌 ${esc(fmtDate(e.pickupDate))}</span>` : ""}`)}${e.zones?.length ? `<span class="d">${e.zones.map((z) => `<span class="zone">${esc(z)}</span>`).join("")}</span>` : ""}</td>
// // //         ${fwdCol ? `<td class="b">${esc(fwdCol[1](e))}</td>` : ""}
// // //         <td>${e.ownerKey ? `<span class="b">${esc(ownerName(e))}</span>` : `<span class="muted">${esc(ownerName(e))}</span>`}</td>
// // //         <td>${e.salesValue || e.cancellationCharge ? `${e.salesValue > 0 ? D(inr(e.salesValue), "g") : ""}${e.cancellationCharge > 0 ? D(`−${inr(e.cancellationCharge)} <span class="s">cancel</span>`, "red") : ""}` : `<span class="muted">—</span>`}</td>
// // //         <td>${pdfPill(e.stage, e.stage)}${e.lastBy ? D(`${esc(ACTION_LABEL[e.lastBy.action] || "Updated")} by <b class="b">${esc(e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—")}</b> · ${esc(fmtDate(e.lastBy.at))}`, "s") : ""}</td></tr>`);
// // //       foot = `<tr><td></td><td colspan="${fwdCol ? 5 : 4}">Total · ${rows.length} enquiries</td>
// // //         <td>${D(inr(sum(rows.filter(isSale), (e) => e.salesValue)), "g")}${D(`−${inr(sum(rows, (e) => e.cancellationCharge))}`, "red")}</td><td></td></tr>`;
// // //     }

// // //     const html = buildPerfPdfHtml({ title, who, period, viewText, filterText: fp.join(" · "), cards, money, head, rows: body, foot });
// // //     savePdf(html);
// // //   };

// // //   // Browser print — A4 landscape, page la theriyura adhe design
// // //   const savePdf = (html) => {
// // //     // Blob URL la open — about:blank illaama, Chrome oda print preview (orientation sariyaa) varum
// // //     const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
// // //     const w = window.open(url, "_blank");
// // //     if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
// // //     setTimeout(() => URL.revokeObjectURL(url), 60000);
// // //   };

// // //   // ─── Clear filters / Refresh ───
// // //   const [refreshKey, setRefreshKey] = useState(0);
// // //   const filtersOn = emp !== "*" || preset !== "all" || !!from || !!to || !!card || !!q.trim() || Object.values(cf).some((v) => String(v || "").trim());
// // //   const clearFilters = () => {
// // //     setEmp("*");
// // //     setPreset("all");
// // //     setRange(["", ""]);
// // //     setCard("");
// // //     setQ("");
// // //     setCf({});
// // //   };
// // //   const refreshAll = () => {
// // //     load();
// // //     setRefreshKey((k) => k + 1); // Edit history um reload
// // //   };

// // //   const inputCls = "h-9 rounded-[10px] border border-[#E1E7E3] bg-white px-3 text-[13px] text-slate-800 placeholder:text-[#8A968F] focus:border-[#1F5A40] focus:outline-none focus:ring-2 focus:ring-[#1F5A40]/10";
// // //   const pill = (on) => `rounded-md px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:text-slate-800"}`;
// // //   const [q2, setQ2] = useState(""); // employee search
// // //   const [allEmpOpen, setAllEmpOpen] = useState(false); // first 3 mattum, "Show all" pannaa ellaam

// // //   // Statistics (dark green card) — ippo irukkura card filters + counts dhaan; click pannaa adhe filter
// // //   const statCards = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : tab === "fit" ? FIT_CARDS : [];
// // //   const statCount = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
// // //   const STAT_DOT = { sky: "#3B82F6", blue: "#3B82F6", violet: "#8B5CF6", purple: "#A855F7", amber: "#F59E0B", yellow: "#EAB308", green: "#22A05B", red: "#EF4444", rose: "#F43F5E", orange: "#F97316", gray: "#94A3B8", slate: "#94A3B8" };
// // //   const statDot = (c) => STAT_DOT[(c.cls.match(/text-([a-z]+)-/) || [])[1]] || "#CBD5E1";
// // //   const doneKeys = tab === "tickets" ? ["close"] : tab === "fit" ? ["Accepted", "Closed"] : ["active", "completed"];
// // //   const doneLabel = tab === "tickets" ? "closed" : tab === "fit" ? "accepted" : "active + completed";
// // //   const statTotal = statCards.length ? statCount("") : 0;
// // //   const donePct = statTotal ? Math.round((doneKeys.reduce((n, k) => n + statCount(k), 0) / statTotal) * 100) : 0;
// // //   const showStats = statCards.length > 0 && !(tab === "tickets" && view === "Edits") && !loading && !!list;
// // //   const periodText = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
// // //   const q2s = q2.trim().toLowerCase();
// // //   const empList = employees.filter((e) => !q2s || [e.name, e.employeeId, e.role].some((x) => String(x || "").toLowerCase().includes(q2s)));
// // //   const EMP_FIRST = 3;
// // //   const empHidden = !q2s && !allEmpOpen ? Math.max(0, empList.length - EMP_FIRST) : 0;
// // //   // Collapse aanaalum select panna employee eppovum theriyanum
// // //   const empShown = empHidden ? [...empList.slice(0, EMP_FIRST), ...empList.slice(EMP_FIRST).filter((e) => e.key === emp)] : empList;
// // //   const fieldCls = "block h-9 w-full rounded-[10px] border border-[#E1E7E3] bg-white px-3 text-[13px] text-slate-800 placeholder:text-[#8A968F] focus:border-[#1F5A40] focus:outline-none focus:ring-2 focus:ring-[#1F5A40]/10";

// // //   return (
// // //     <div className="w-full min-w-0 max-w-7xl flex-1 p-3 pt-16 sm:p-5 sm:pt-16 lg:pt-6">
// // //       <style>{FR_CSS}</style>
// // //       {/* ── Page title ── */}
// // //       {/* Title center la — mobile la hamburger menu mela overlap aagaadhu */}
// // //       <header className="relative mb-5 flex flex-col items-center gap-3 text-center lg:block">
// // //         <div className="mx-auto max-w-xl px-12 lg:px-0">
// // //           <h1 className="text-[22px] font-bold tracking-tight text-[#16221D] sm:text-2xl">{title}</h1>
// // //           <p className="mt-1 text-[13.5px] text-[#66736D]">{subtitle}</p>
// // //         </div>
// // //         <div className="flex justify-center gap-2 lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2">
// // //           <button type="button" onClick={clearFilters} disabled={!filtersOn}
// // //             className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40">
// // //             Clear filters
// // //           </button>
// // //           <button type="button" onClick={refreshAll} disabled={loading}
// // //             className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2F8F5B] px-4 text-[12.5px] font-semibold text-white hover:bg-[#277A4D] disabled:cursor-not-allowed disabled:opacity-60">
// // //             <svg viewBox="0 0 24 24" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" /></svg>
// // //             {loading ? "Refreshing…" : "Refresh"}
// // //           </button>
// // //         </div>
// // //       </header>

// // //       <div className="grid gap-5">
// // //         {/* ── Filters bar (mela) ── */}
// // //         <section className="min-w-0 rounded-2xl border border-[#E4EAE6] bg-white p-4">
// // //           <div className="flex flex-wrap items-end gap-3">
// // //             <div className="w-full sm:w-auto">
// // //               <p className="mb-1.5 text-[11.5px] font-semibold text-[#7A8781]">Period</p>
// // //               <div className="grid grid-cols-4 gap-1 rounded-[10px] bg-[#F2F5F3] p-1" role="radiogroup" aria-label="Period">
// // //                 {PRESETS.map((p) => (
// // //                   <button key={p.key} type="button" role="radio" aria-checked={preset === p.key} onClick={() => { setPreset(p.key); setRange(p.range()); }}
// // //                     className={`whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-semibold transition ${preset === p.key ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(14,59,44,.14)]" : "text-[#56635D] hover:text-[#1F5A40]"}`}>
// // //                     {p.label}
// // //                   </button>
// // //                 ))}
// // //               </div>
// // //             </div>
// // //             <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
// // //               <label className="min-w-0 text-[11.5px] font-semibold text-[#7A8781] sm:w-36">From
// // //                 <input type="date" value={from} max={to || undefined} onChange={(e) => { setPreset(""); setRange([e.target.value, to]); }} className={`mt-1.5 px-2 text-xs ${fieldCls}`} />
// // //               </label>
// // //               <label className="min-w-0 text-[11.5px] font-semibold text-[#7A8781] sm:w-36">To
// // //                 <input type="date" value={to} min={from || undefined} onChange={(e) => { setPreset(""); setRange([from, e.target.value]); }} className={`mt-1.5 px-2 text-xs ${fieldCls}`} />
// // //               </label>
// // //             </div>
// // //             <label className="min-w-0 flex-1 text-[11.5px] font-semibold text-[#7A8781] sm:min-w-[12rem]">Employees · {employees.length}
// // //               <input value={q2} onChange={(e) => setQ2(e.target.value)} placeholder="Find employee" className={`mt-1.5 font-normal ${fieldCls}`} />
// // //             </label>
// // //           </div>
// // //           <div className="mt-3 grid grid-cols-1 gap-1.5 border-t border-[#EEF2EF] pb-0.5 pt-3 xl:flex xl:flex-wrap">
// // //             {[{ key: "*", name: "All employees", role: "Everyone together", status: "Active" }, ...empShown].map((e) => {
// // //               const on = emp === e.key;
// // //               const isAll = e.key === "*";
// // //               return (
// // //                 <button key={e.key} type="button" onClick={() => setEmp(e.key)} aria-pressed={on} title={e.name}
// // //                   className={`flex w-full min-w-0 items-center gap-2.5 rounded-xl border py-1.5 pl-1.5 pr-3.5 text-left transition xl:w-auto xl:shrink-0 ${on ? "border-[#BFE0CC] bg-[#EAF5EE]" : "border-[#EEF2EF] hover:bg-[#F5F8F6] xl:border-transparent"}`}>
// // //                   <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${isAll ? "bg-[#EEF2EF] text-[#56635D]" : avTone(e.name)}`} aria-hidden="true">{isAll ? "All" : initials(e.name)}</span>
// // //                   <span className="min-w-0 flex-1 xl:max-w-[12rem]">
// // //                     <span className={`block truncate text-[13px] font-semibold ${isAll ? "" : "capitalize"} ${on ? "text-[#1F5A40]" : "text-[#16221D]"}`}>{isAll ? e.name : String(e.name || "").toLowerCase()}</span>
// // //                     <span className="block truncate text-[11px] text-[#83908A]">{isAll ? e.role : [e.employeeId, e.role].filter(Boolean).join(" · ")}{e.status && e.status !== "Active" ? ` · ${e.status}` : ""}</span>
// // //                   </span>
// // //                 </button>
// // //               );
// // //             })}
// // //             {!empList.length && q2s && <p className="px-2 py-2 text-xs text-[#83908A]">No employee matches “{q2.trim()}”.</p>}
// // //             {!q2s && empList.length > EMP_FIRST && (
// // //               <button type="button" onClick={() => setAllEmpOpen((o) => !o)} aria-expanded={allEmpOpen}
// // //                 className="flex w-full items-center justify-center gap-1.5 self-center rounded-xl border border-dashed border-[#BFD3C7] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#1F5A40] hover:bg-[#F1F8F4] xl:w-auto xl:shrink-0">
// // //                 {allEmpOpen ? "Show less" : `Show all · ${empHidden} more`}
// // //                 <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${allEmpOpen ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
// // //               </button>
// // //             )}
// // //           </div>
// // //         </section>

// // //         {/* ── Right side ── */}
// // //         <main className="min-w-0">
// // //       {!emp ? null : (
// // //         <>
// // //           {/* ── Statistics card ── */}
// // //           <section className="relative mb-5 overflow-hidden rounded-[20px] border border-[#DCEBE2] bg-[#F1F8F4] px-5 pt-5 text-[#16221D] sm:px-6">
// // //             <span className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[#CFE6D8]" aria-hidden="true" />
// // //             <span className="pointer-events-none absolute -top-8 right-8 h-40 w-40 rounded-full border border-[#DCEEE3]" aria-hidden="true" />
// // //             <div className="relative flex flex-wrap items-center gap-4">
// // //               <span className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full text-base font-bold ${ALL ? "bg-white text-[#2F6B4F] ring-1 ring-[#CFE6D8]" : "bg-white text-[#2F6B4F] ring-1 ring-[#CFE6D8]"}`} aria-hidden="true">
// // //                 {ALL ? "All" : initials(me?.name)}
// // //               </span>
// // //               <div className="min-w-0 flex-1">
// // //                 <p className="truncate text-[19px] font-semibold capitalize tracking-tight">{ALL ? <span className="normal-case">All employees</span> : String(me?.name || "").toLowerCase()}</p>
// // //                 <p className="mt-0.5 truncate text-[12.5px] text-[#5E7268]">{ALL ? "Pick an employee above to see only theirs" : [me?.employeeId, me?.role, me?.status && me.status !== "Active" ? me.status : ""].filter(Boolean).join(" · ")} · {periodText}</p>
// // //               </div>
// // //               {tabs.length > 1 && (
// // //                 <div className="flex w-full gap-1 overflow-x-auto rounded-xl bg-[#E2EFE7] p-1 sm:w-auto" role="tablist">
// // //                   {tabs.map((k) => (
// // //                     <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
// // //                       className={`flex-1 whitespace-nowrap rounded-[9px] px-3.5 py-1.5 text-[12.5px] font-semibold transition sm:flex-none ${tab === k ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(31,90,64,.15)]" : "text-[#5E7268] hover:text-[#1F5A40]"}`}>
// // //                       {k === "tickets" ? "Tickets" : k === "bookings" ? "Tour bookings" : k === "tasks" ? "Tasks" : "FIT"}
// // //                     </button>
// // //                   ))}
// // //                 </div>
// // //               )}
// // //             </div>
// // //             {showStats ? (
// // //               <div className="relative mt-5 grid grid-cols-2 border-t border-[#DCEBE2] sm:grid-cols-4 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
// // //                 {statCards.map((c, i) => {
// // //                   const on = card === c.key;
// // //                   const first = i === 0;
// // //                   return (
// // //                     <button key={c.label} type="button" onClick={() => setCard(c.key)} aria-pressed={on} title={c.label}
// // //                       className={`relative min-w-0 px-4 pb-4 pt-4 text-left transition hover:bg-white/60 ${first ? "col-span-2 sm:col-span-1 lg:pl-0" : "border-l border-[#DCEBE2]"} ${first ? "" : ""}`}>
// // //                       <span className="flex items-center gap-1.5 truncate text-xs text-[#5E7268]">
// // //                         {!first && <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: statDot(c) }} aria-hidden="true" />}
// // //                         <span className="truncate">{first ? `Total ${tab === "tickets" ? "tickets" : tab === "fit" ? "enquiries" : "bookings"}` : c.label.replace(/\s*\(.*\)$/, "")}</span>
// // //                       </span>
// // //                       <span className="mt-1.5 block text-[28px] font-bold leading-tight tracking-tight tabular-nums text-[#16221D]">{statCount(c.key)}</span>
// // //                       {first && (
// // //                         <>
// // //                           <span className="mt-2 block h-1 overflow-hidden rounded-full bg-[#DCEBE2]"><span className="block h-full rounded-full bg-[#4FA77A]" style={{ width: `${donePct}%` }} /></span>
// // //                           <span className="mt-1.5 block text-[11.5px] text-[#5E7268]">{donePct}% {doneLabel}</span>
// // //                         </>
// // //                       )}
// // //                       {on && <span className={`absolute bottom-0 h-[3px] rounded-t bg-[#2F8F5B] ${first ? "left-4 right-4 lg:left-0" : "left-4 right-4"}`} aria-hidden="true" />}
// // //                     </button>
// // //                   );
// // //                 })}
// // //               </div>
// // //             ) : <div className="h-5" />}
// // //           </section>

// // //           {/* ── Views (ticket page / FIT page maadhiri) ── */}
// // //           {((!ALL && (tab === "tickets" || tab === "fit")) || (ALL && tab === "tickets")) && (
// // //             <div className="mb-3 flex flex-wrap gap-0.5 rounded-[10px] bg-[#E9EEEB] p-1 sm:inline-flex">
// // //               {(tab === "tickets" ? (ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS) : FIT_VIEWS).map((v) => (
// // //                 <button key={v.key} type="button" onClick={() => setView(v.key)}
// // //                   className={`whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-semibold transition ${view === v.key ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-[#66736D] hover:text-[#1F5A40]"}`}>
// // //                   {String(v.label).replace(/^[^A-Za-z]+/, "")}
// // //                 </button>
// // //               ))}
// // //             </div>
// // //           )}
// // //           {!ALL && tab === "fit" && (
// // //             <p className="-mt-1 mb-3 text-xs text-[#66736D]">{FIT_VIEWS.find((v) => v.key === view)?.hint}</p>
// // //           )}

// // //           {/* ── Edit history (oru employee) ── */}
// // //           {tab === "tasks" ? (
// // //             <TaskAnalyticsTab
// // //               backendUrl={backendUrl}
// // //               aToken={aToken}
// // //               staffId={ALL ? "" : me?.staffId || ""}
// // //               staffLabel={me?.name || ""}
// // //               from={from}
// // //               to={to}
// // //               refreshKey={refreshKey}
// // //               onPickEmployee={(sid) => {
// // //                 const e = employees.find((x) => String(x.staffId) === String(sid));
// // //                 if (e) setEmp(e.key);
// // //                 else toast.info("This employee is not in the list above.");
// // //               }}
// // //             />
// // //           ) : tab === "tickets" && view === "Edits" ? (
// // //             <EditHistoryPanel backendUrl={backendUrl} aToken={aToken} staffId={ALL ? "" : me?.staffId} all={ALL} from={from} to={to} refreshKey={refreshKey} />
// // //           ) : loading || !list ? (
// // //             <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
// // //           ) : (
// // //             <>
// // //               {tab === "bookings" && (
// // //                 <>
// // //                   <div className="mb-4 grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden rounded-2xl border border-[#E4EAE6] bg-white lg:grid-cols-5 lg:divide-y-0">
// // //                     <Money label="Advance received" value={sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`} tone="text-green-700" />
// // //                     <Money label="Balance received" value={sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`} tone="text-green-700" />
// // //                     <Money label="GV cancellation" value={sum(CB, (b) => b.gvCancellation)} />
// // //                     <Money label="IRCTC cancellation" value={sum(CB, (b) => b.irctcCancellation)} />
// // //                     <Money label="Refund" value={sum(CB, (b) => b.refund)} />
// // //                   </div>
// // //                 </>
// // //               )}
// // //               {tab === "fit" && (
// // //                 <>
// // //                   <div className="mb-4 grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden rounded-2xl border border-[#E4EAE6] bg-white lg:grid-cols-4 lg:divide-y-0">
// // //                     <Money label="Sales value (accepted)" value={sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)} tone="text-green-700" />
// // //                     <Money label="Cancellation charge" value={sum(CB, (e) => e.cancellationCharge)} sub={`${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`} tone="text-rose-700" />
// // //                     {CB.some((e) => "gvVinoth" in e) && (
// // //                       <>
// // //                         <Money label="Vinoth share (GVEMP008)" value={sum(CB, (e) => e.gvVinoth)} sub={`${CB.filter((e) => e.gvVinoth > 0).length} enquiries`} tone="text-indigo-700" />
// // //                         <Money label="Giridharan share (GVEMP009)" value={sum(CB, (e) => e.gvGiridhar)} sub={`${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`} tone="text-indigo-700" />
// // //                       </>
// // //                     )}
// // //                   </div>
// // //                 </>
// // //               )}

// // //               {/* ── List ── */}
// // //               <div className="overflow-hidden rounded-[18px] border border-[#E4EAE6] bg-white">
// // //                 <div className="flex flex-wrap items-center gap-3 px-5 py-4">
// // //                   <p className="mr-1 whitespace-nowrap text-[15px] font-semibold text-[#16221D]">{tab === "tickets" ? "Tickets" : tab === "bookings" ? "Tour bookings" : "FIT enquiries"}</p>
// // //                   <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "tickets" ? "Search ticket no, subject, TNR, description" : tab === "bookings" ? "Search TNR, tour, customer" : "Search FIT code, name, place"} className={`w-full min-w-0 basis-full sm:basis-0 sm:flex-1 sm:min-w-[14rem] ${inputCls}`} />
// // //                   {(card || q || anyCol) && <button type="button" onClick={() => { setCard(""); setQ(""); setCf({}); }} className="text-xs font-semibold text-red-600 hover:underline">Clear all</button>}
// // //                   <span className="text-xs text-gray-500">Showing {rows.length}</span>
// // //                   <button
// // //                     type="button"
// // //                     onClick={downloadPdf}
// // //                     disabled={!rows.length}
// // //                     className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-[#1F5A40] hover:text-[#1F5A40] disabled:cursor-not-allowed disabled:opacity-50"
// // //                   >
// // //                     <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
// // //                     Download PDF
// // //                   </button>
// // //                 </div>
// // //                 {rows.length === 0 ? (
// // //                   <p className="px-4 py-10 text-center text-sm text-gray-500">Nothing here.</p>
// // //                 ) : tab === "tickets" ? (
// // //                   <>
// // //                     {mobileFilters()}
// // //                     {/* Mobile / tablet — cards */}
// // //                     <ul className="grid items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
// // //                       {rows.map((t) => {
// // //                         const open = openId === t._id;
// // //                         return (
// // //                           <li key={t._id} onClick={() => toggleCard(t._id)} aria-expanded={open} className={cardCls(open)}>
// // //                             <div className="flex items-center justify-between gap-2">
// // //                               <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{t.ticketNo || "—"}</span>
// // //                               <span className="flex flex-wrap items-center justify-end gap-1.5"><Pill s={t.status} /><PrioBadge t={t} /><Chevron open={open} /></span>
// // //                             </div>
// // //                             <p className={`mt-1.5 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{t.subject}</p>
// // //                             <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-gray-600">
// // //                               <span><span className="text-gray-500">Raised </span>{fmtDate(t.createdAt)}</span>
// // //                               <EtaInline t={t} />
// // //                             </div>
// // //                             {open && (
// // //                               <div className="mt-2.5 space-y-1.5 rounded-xl bg-gray-50 p-3 text-xs">
// // //                                 <p><span className="text-gray-500">Type </span><b>{t.queryType || "—"}</b>{t.tnr ? <> · <span className="text-gray-500">TNR </span><b>{t.tnr}</b></> : null}</p>
// // //                                 <p><span className="text-gray-500">Raised by </span><b>{t.raisedBy || "—"}</b></p>
// // //                                 <p><span className="text-gray-500">Raised to </span><b>{t.raisedTo || "—"}</b></p>
// // //                                 <div>
// // //                                   <p className="text-gray-500">Description</p>
// // //                                   <p className="mt-0.5 whitespace-pre-line break-words text-gray-800">{t.description?.trim() || "No description"}</p>
// // //                                 </div>
// // //                               </div>
// // //                             )}
// // //                           </li>
// // //                         );
// // //                       })}
// // //                     </ul>
// // //                     {/* Desktop mattum — table */}
// // //                     <div className="hidden xl:block">
// // //                       <table className="fr w-full table-fixed text-left text-sm">
// // //                         <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
// // //                           {head("date", "w-[84px]")}{head("ticketNo", "w-28")}{head("ticket")}{head("raisedBy", "w-[16%]")}
// // //                           {head("raisedTo", "w-[12%]")}{head("eta", "w-32")}{head("status", "w-32")}
// // //                         </tr></thead>
// // //                         <tbody>
// // //                           {rows.map((t) => (
// // //                             <tr key={t._id}>
// // //                               <td><DateTile d={t.createdAt} /></td>
// // //                               <td className="px-3 py-3.5"><span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{t.ticketNo || "—"}</span></td>
// // //                               <td className="px-4"><p className="truncate text-[13.5px] font-semibold text-slate-900">{t.subject}</p><p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500"><span className="truncate">{t.queryType}{t.tnr ? ` · TNR ${t.tnr}` : ""}</span><span className="text-slate-300">·</span><PrioBadge t={t} /></p>{t.description?.trim() && <p className="mt-1 line-clamp-2 whitespace-pre-line break-words text-xs text-gray-700" title={t.description.trim()}>{t.description.trim()}</p>}</td>
// // //                               <td className="px-3" title={t.raisedBy}>{t.raisedBy ? <span className="flex min-w-0 items-center gap-2"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${avTone(t.raisedBy)}`} aria-hidden="true">{initials(t.raisedBy)}</span><span className="truncate text-[13px] text-slate-800">{t.raisedBy}</span></span> : "—"}</td>
// // //                               <td className="truncate px-3 text-[13px]" title={t.raisedTo}>{t.raisedTo || "—"}</td>
// // //                               <td className="px-3"><EtaCell t={t} /></td>
// // //                               <td className="px-3"><Pill s={t.status} /></td>
// // //                             </tr>
// // //                           ))}
// // //                         </tbody>
// // //                       </table>
// // //                     </div>
// // //                   </>
// // //                 ) : tab === "bookings" ? (
// // //                   <>
// // //                     {mobileFilters("lg")}
// // //                     {/* Mobile / tablet — cards */}
// // //                     <ul className="grid items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
// // //                       {rows.map((b, i) => {
// // //                         const id = `${b.tnr}-${i}`;
// // //                         const open = openId === id;
// // //                         return (
// // //                           <li key={id} onClick={() => toggleCard(id)} aria-expanded={open} className={cardCls(open)}>
// // //                             <div className="flex items-center justify-between gap-2">
// // //                               <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{b.tnr || "—"}</span>
// // //                               <span className="flex items-center gap-1.5">{b.requestedTr > 0 && <span className="text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</span>}<Pill s={b.state} /><Chevron open={open} /></span>
// // //                             </div>
// // //                             <p className={`mt-1 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{b.tour}</p>
// // //                             <p className="text-xs text-gray-500">{b.customer || "—"} · {paxOf(b).a} pax{paxExtra(paxOf(b)) ? ` (${paxExtra(paxOf(b))})` : ""} · {fmtDate(b.bookingDate)}{ALL ? ` · ${nameOf(b.empKey)}` : ""}</p>
// // //                             {open && (
// // //                               <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
// // //                                 <MoneyLine label="Advance" v={b.advance} />
// // //                                 <MoneyLine label="Balance" v={b.balance} />
// // //                                 <Kv label="GV cancel" v={b.gvCancellation} />
// // //                                 <Kv label="IRCTC cancel" v={b.irctcCancellation} />
// // //                                 <Kv label="Refund" v={b.refund} />
// // //                               </div>
// // //                             )}
// // //                           </li>
// // //                         );
// // //                       })}
// // //                     </ul>
// // //                     {/* Desktop — compact table (Advance + Balance oru column; GV / IRCTC / Refund oru column) */}
// // //                     <div className="hidden xl:block">
// // //                       <table className="fr w-full table-fixed text-left text-sm">
// // //                         <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
// // //                           {head("tnr", "w-40")}
// // //                           {head("tour")}
// // //                           {ALL && head("by", "w-[14%]")}
// // //                           {head("pax", "w-24")}
// // //                           {head("pay", "w-[20%]")}
// // //                           {head("canc", "w-[15%]")}
// // //                           {head("status", "w-36")}
// // //                         </tr></thead>
// // //                         <tbody>
// // //                           {rows.map((b, i) => (
// // //                             <tr key={`${b.tnr}-${i}`}>
// // //                               <td className="px-3"><span className="flex items-center gap-2.5"><DateTile d={b.bookingDate} /><span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{b.tnr || "—"}</span></span></td>
// // //                               <td className="px-3 py-2.5"><p className="truncate font-semibold text-gray-900" title={b.tour}>{b.tour}</p><p className="truncate text-xs text-gray-500" title={b.customer}>{b.customer || "—"}</p></td>
// // //                               {ALL && <td className="truncate px-3 py-2.5 text-xs font-semibold" title={nameOf(b.empKey)}>{nameOf(b.empKey)}</td>}
// // //                               <td className="px-3 py-2.5"><p className="font-semibold">{paxOf(b).a}</p>{paxOf(b).c > 0 && <p className="text-[11px] text-amber-700">{paxOf(b).c} cancelled</p>}{paxOf(b).r > 0 && <p className="text-[11px] text-red-600">{paxOf(b).r} rejected</p>}</td>
// // //                               <td className="px-3 py-2.5 text-xs"><MoneyLine label="Adv" v={b.advance} /><MoneyLine label="Bal" v={b.balance} /></td>
// // //                               <td className="px-3 py-2.5 text-xs">
// // //                                 {b.gvCancellation || b.irctcCancellation || b.refund ? (
// // //                                   <><Kv label="GV" v={b.gvCancellation} /><Kv label="IRCTC" v={b.irctcCancellation} /><Kv label="Refund" v={b.refund} /></>
// // //                                 ) : <span className="text-gray-400">—</span>}
// // //                               </td>
// // //                               <td className="px-3"><Pill s={b.state} />{b.requestedTr > 0 && <p className="mt-1 text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</p>}</td>
// // //                             </tr>
// // //                           ))}
// // //                         </tbody>
// // //                       </table>
// // //                     </div>
// // //                     {/* Total — ellaa screen ku um */}
// // //                     <div className="grid grid-cols-2 gap-x-4 gap-y-1 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-xs sm:grid-cols-3 lg:grid-cols-6">
// // //                       <p className="col-span-2 text-sm font-bold sm:col-span-3 lg:col-span-1">Total · {rows.length} bookings<span className="block text-xs font-semibold text-gray-600">{sum(rows, (b) => paxOf(b).a)} active pax · {sum(rows, (b) => paxOf(b).c)} cancelled · {sum(rows, (b) => paxOf(b).r)} rejected</span></p>
// // //                       <Kv label="Advance paid" v={sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} bold />
// // //                       <Kv label="Balance paid" v={sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} bold />
// // //                       <Kv label="GV cancel" v={sum(rows, (b) => b.gvCancellation)} bold />
// // //                       <Kv label="IRCTC cancel" v={sum(rows, (b) => b.irctcCancellation)} bold />
// // //                       <Kv label="Refund" v={sum(rows, (b) => b.refund)} bold />
// // //                     </div>
// // //                   </>
// // //                 ) : (
// // //                   <>
// // //                     {mobileFilters("lg")}
// // //                     {/* Mobile / tablet — cards */}
// // //                     <ul className="grid items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
// // //                       {rows.map((e) => {
// // //                         const open = openId === e._id;
// // //                         return (
// // //                           <li key={e._id} onClick={() => toggleCard(e._id)} aria-expanded={open} className={cardCls(open)}>
// // //                             <div className="flex items-center justify-between gap-2">
// // //                               <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{e.fitCode || "—"}</span>
// // //                               <span className="flex items-center gap-1.5"><StagePill s={e.stage} /><Chevron open={open} /></span>
// // //                             </div>
// // //                             <p className="mt-1.5 truncate font-semibold text-gray-900">{e.name}</p>
// // //                             <p className="truncate text-xs text-gray-600"><b className="font-semibold text-slate-800">{e.destination || "—"}</b>{duration(e) ? ` · ${duration(e)}` : ""} · {e.travelDate ? fmtDate(e.travelDate) : "No date"}</p>
// // //                             {open && (
// // //                               <>
// // //                                 {e.mobile && <p className="mt-1.5 text-xs text-gray-500">📞 {e.mobile}</p>}
// // //                                 <p className="mt-1 text-xs text-gray-600">Raised by <b className="text-gray-900">{raiserName(e)}</b></p>
// // //                                 <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
// // //                                   <p><span className="text-gray-500">Enquired </span>{fmtDate(e.createdAt)}</p>
// // //                                   {e.pickupDate && <p><span className="text-gray-500">Pickup </span><b className="text-red-600">{fmtDate(e.pickupDate)}</b></p>}
// // //                                   {e.salesValue > 0 && <p><span className="text-gray-500">Sales </span><b className="text-green-700">{inr(e.salesValue)}</b></p>}
// // //                                   {e.cancellationCharge > 0 && <p><span className="text-gray-500">Cancellation </span><b className="text-rose-700">{inr(e.cancellationCharge)}</b></p>}
// // //                                   {e.pax > 0 && <p><span className="text-gray-500">Pax </span>{e.pax}</p>}
// // //                                 </div>
// // //                                 <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
// // //                                   <ZoneChips zones={e.zones} />
// // //                                   {!ALL && view === "fwdBy" && <span>Forwarded to <b>{fwdNames(e.fwdOut)}</b></span>}
// // //                                   {!ALL && view === "fwdTo" && <span>Forwarded by <b>{fwdNames(e.fwdIn)}</b></span>}
// // //                                   {fitExtra.length > 0 && <span>Currently handled by <b>{ownerName(e)}</b></span>}
// // //                                   {e.lastBy && <span className="text-gray-500">{ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-800">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b></span>}
// // //                                 </div>
// // //                               </>
// // //                             )}
// // //                           </li>
// // //                         );
// // //                       })}
// // //                     </ul>
// // //                     {/* Desktop mattum — table */}
// // //                     <div className="hidden xl:block">
// // //                       <table className="fr w-full table-fixed text-left text-sm">
// // //                         <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
// // //                           {head("code", "w-[17%]")}{head("name", "w-[16%]")}{head("trip")}
// // //                           {visibleCols.filter((id) => ["fto", "fby", "with"].includes(id)).map((id) => head(id, "w-[13%]"))}
// // //                           {head("value", "w-[11%]")}{head("stage", "w-[16%]")}
// // //                         </tr></thead>
// // //                         <tbody>
// // //                           {rows.map((e) => (
// // //                             <tr key={e._id}>
// // //                               <td className="px-3 py-3">
// // //                                 <span className="flex items-center gap-2.5"><DateTile d={e.createdAt} /><span className="min-w-0"><span className="block text-xs font-medium tabular-nums tracking-wide text-slate-500">{e.fitCode || "—"}</span>
// // //                                 <span className="block truncate text-[11px] text-gray-500" title={raiserName(e)}>by <b className="text-gray-700">{raiserName(e)}</b></span></span></span>
// // //                               </td>
// // //                               <td className="px-3 py-3">
// // //                                 <p className="truncate font-semibold text-gray-900" title={e.name}>{e.name || "—"}</p>
// // //                                 <p className="truncate text-xs text-gray-500">{[e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")}</p>
// // //                               </td>
// // //                               <td className="px-3 py-3">
// // //                                 <p className="truncate"><b className="font-semibold text-slate-800">{e.destination || "—"}</b><span className="text-xs text-gray-500">{duration(e) ? ` · ${duration(e)}` : ""}</span></p>
// // //                                 <p className="truncate text-xs text-gray-600">{e.travelDate ? fmtDate(e.travelDate) : "No date"}{e.pickupDate && <span className="font-semibold text-red-600"> · {fmtDate(e.pickupDate)}</span>}</p>
// // //                                 {e.zones?.length > 0 && <div className="mt-1"><ZoneChips zones={e.zones} /></div>}
// // //                               </td>
// // //                               {!ALL && view === "fwdBy" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdOut)}</td>}
// // //                               {!ALL && view === "fwdTo" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdIn)}</td>}
// // //                               {fitExtra.length > 0 && <td className={`truncate px-3 py-3 text-xs font-semibold ${e.ownerKey ? "text-gray-900" : "text-gray-400"}`} title={ownerName(e)}>{ownerName(e)}</td>}
// // //                               <td className="px-3 py-3 text-xs">
// // //                                 {e.salesValue || e.cancellationCharge ? (
// // //                                   <>
// // //                                     {e.salesValue > 0 && <p className="font-semibold text-green-700">{inr(e.salesValue)}</p>}
// // //                                     {e.cancellationCharge > 0 && <p className="font-semibold text-rose-700">−{inr(e.cancellationCharge)} <span className="font-normal text-gray-500">cancel</span></p>}
// // //                                   </>
// // //                                 ) : <span className="text-gray-400">—</span>}
// // //                               </td>
// // //                               <td className="px-3">
// // //                                 <StagePill s={e.stage} />
// // //                                 {e.lastBy && (
// // //                                   <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-gray-500" title={`${ACTION_LABEL[e.lastBy.action] || "Updated"} by ${e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}`}>
// // //                                     {ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-700">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b> · {fmtDate(e.lastBy.at)}
// // //                                   </p>
// // //                                 )}
// // //                               </td>
// // //                             </tr>
// // //                           ))}
// // //                         </tbody>
// // //                       </table>
// // //                     </div>
// // //                     <div className="flex flex-wrap justify-between gap-2 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold">
// // //                       <span>Total · {rows.length} enquiries</span><span className="flex flex-wrap gap-x-4"><span className="text-green-700">Sales value {inr(sum(rows.filter(isSale), (e) => e.salesValue))}</span><span className="text-rose-700">Cancellation {inr(sum(rows, (e) => e.cancellationCharge))}</span></span>
// // //                     </div>
// // //                   </>
// // //                 )}
// // //               </div>
// // //             </>
// // //           )}
// // //         </>
// // //       )}
// // //         </main>
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // export default EmployeePerformance;


// // // ════════════════════════════════════════════════════════════════
// // //  EmployeePerformance.jsx — Admin panel (CEO tab) — SIMPLE scorecard
// // //  Mela oru employee select → avangaludhu mattum:
// // //    Tickets  : Raise / View Tickets page la varra adhe status cards + tabs
// // //    Bookings : Tour Bookings maadhiri status + amount cards
// // //    FIT      : FIT Enquiries page la varra stage cards (FitPerformance.jsx la)
// // //  Card click pannaa keezha list andha status ku filter aagum.
// // //  API: GET /api/touradmin/<api>?tab=&employee=&from=&to=
// // // ════════════════════════════════════════════════════════════════
// // import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
// // import axios from "axios";
// // import { ColumnFilter } from "../../components/TicketFilters"; // ticket page la irukkura header funnel filter
// // import { toast } from "react-toastify";
// // import { TourAdminContext } from "../../context/TourAdminContext"; // ⚙️ path check pannunga

// // // ─── Dates ───
// // const pad = (n) => String(n).padStart(2, "0");
// // const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// // const PRESETS = [
// //   { key: "all", label: "All time", range: () => ["", ""] },
// //   { key: "month", label: "This month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth(), 1)), ymd(t)]; } },
// //   { key: "last", label: "Last month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth() - 1, 1)), ymd(new Date(t.getFullYear(), t.getMonth(), 0))]; } },
// //   { key: "year", label: "This year", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), 0, 1)), ymd(t)]; } },
// // ];
// // const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
// // const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

// // // ─── Table style — Zoho / Keka maadhiri ore bordered table, header grey band, row hover ───
// // const FR_CSS = `
// // .fr { border-collapse: collapse; }
// // .fr thead th { background: #FAFBFA; border-top: 1px solid #EEF2EF; border-bottom: 1px solid #EEF2EF; padding-top: 11px; padding-bottom: 11px; font-weight: 600; color: #8A968F; font-size: 11.5px; white-space: nowrap; }
// // .fr thead th:first-child, .fr tbody td:first-child { padding-left: 20px; }
// // .fr thead th:last-child, .fr tbody td:last-child { padding-right: 20px; }
// // .fr tbody td { border-bottom: 1px solid #F1F4F2; padding-top: 15px; padding-bottom: 15px; color: #33413A; vertical-align: middle; }
// // .fr tbody tr:last-child td { border-bottom: 0; }
// // .fr tbody tr:hover td { background: #F7FAF8; }
// // `;
// // // Status pill — mella background + dot
// // const TAG_DOT = { red: "bg-rose-500", blue: "bg-blue-500", green: "bg-green-500", amber: "bg-amber-500", violet: "bg-violet-500", gray: "bg-slate-400", orange: "bg-orange-500", yellow: "bg-yellow-500" };
// // const TAG_BG = { red: "bg-rose-50 text-rose-700", blue: "bg-blue-50 text-blue-700", green: "bg-green-50 text-green-700", amber: "bg-amber-50 text-amber-700", violet: "bg-violet-50 text-violet-700", gray: "bg-slate-100 text-slate-600", orange: "bg-orange-50 text-orange-700", yellow: "bg-yellow-50 text-yellow-800" };
// // const Tag = ({ tone = "gray", children, title }) => (
// //   <span title={title} className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-2 pr-2.5 text-xs font-semibold ${TAG_BG[tone] || TAG_BG.gray}`}>
// //     <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TAG_DOT[tone] || TAG_DOT.gray}`} aria-hidden="true" />{children}
// //   </span>
// // );
// // const STATUS_TONE = {
// //   open: "blue", pickup: "violet", processing: "amber", close: "green", reject: "red",
// //   active: "green", unverified: "gray", completed: "yellow", cancelRequested: "orange", cancelled: "red", tripCancelled: "red", rejected: "violet",
// //   Pending: "gray", "Picked up": "blue", "Rate shared": "yellow", Accepted: "green", Closed: "gray", Cancelled: "red", Rejected: "red",
// // };

// // // ─── Status cards (ticket page / FIT page la irukkura adhe colours) ───
// // const TICKET_CARDS = [
// //   { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
// //   { key: "open", label: "Open", cls: "border-sky-300 text-sky-800" },
// //   { key: "pickup", label: "Picked up", cls: "border-violet-300 text-violet-800" },
// //   { key: "processing", label: "Processing", cls: "border-amber-300 text-amber-800" },
// //   { key: "close", label: "Closed", cls: "border-green-400 text-green-800" },
// //   { key: "reject", label: "Rejected", cls: "border-red-300 text-red-700" },
// // ];
// // const TICKET_VIEWS = [
// //   { key: "Assigned", label: "Assigned to them" },
// //   { key: "Raised", label: "Raised by them" },
// //   { key: "Forwarded", label: "Forwarded by them" },
// //   { key: "Edits", label: "✏️ Edit history" }, // avanga panna ticket edits (Raise Ticket → Edit History maadhiri)
// // ];
// // // All employees → Tickets / ellaa employees oda full edit history
// // const ALL_TICKET_VIEWS = [
// //   { key: "Assigned", label: "🎫 All tickets" },
// //   { key: "Edits", label: "✏️ Edit history (all employees)" },
// // ];
// // const BOOKING_CARDS = [
// //   { key: "", label: "Total bookings", cls: "border-slate-300 text-slate-900" },
// //   { key: "unverified", label: "Unverified", cls: "border-gray-400 text-gray-700" },
// //   { key: "active", label: "Active (Advance only paid)", cls: "border-green-400 text-green-800" },
// //   { key: "completed", label: "Completed (Booking completed)", cls: "border-yellow-400 text-yellow-800" },
// //   { key: "cancelled", label: "Fully cancelled", cls: "border-red-300 text-red-700" },
// //   { key: "tripCancelled", label: "Trip cancelled", cls: "border-rose-300 text-rose-700" },
// //   { key: "rejected", label: "Rejected", cls: "border-purple-300 text-purple-700" },
// // ];
// // const FIT_CARDS = [
// //   { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
// //   { key: "Pending", label: "Pending", cls: "border-orange-300 text-orange-800" },
// //   { key: "Picked up", label: "Pickup", cls: "border-sky-300 text-sky-800" },
// //   { key: "Rate shared", label: "Rate shared", cls: "border-yellow-300 text-yellow-800" },
// //   { key: "Accepted", label: "Accepted", cls: "border-green-400 text-green-800" },
// //   { key: "Closed", label: "Closed", cls: "border-slate-400 text-slate-700" },
// //   { key: "Cancelled", label: "Cancelled", cls: "border-rose-300 text-rose-800" },
// //   { key: "Rejected", label: "Rejected", cls: "border-red-300 text-red-700" },
// // ];
// // const FIT_VIEWS = [
// //   { key: "now", label: "Currently handling", hint: "Enquiries with this employee right now." },
// //   { key: "fwdBy", label: "Forwarded by them", hint: "Enquiries this employee forwarded to someone else." },
// //   { key: "fwdTo", label: "Forwarded to them", hint: "Enquiries someone else forwarded to this employee." },
// // ];
// // const STATUS_PILL = {
// //   open: ["Open", "bg-blue-50 text-blue-700"], pickup: ["Picked up", "bg-violet-50 text-violet-700"], processing: ["Processing", "bg-amber-50 text-amber-800"],
// //   close: ["Closed", "bg-green-50 text-green-700"], reject: ["Rejected", "bg-red-50 text-red-700"],
// //   active: ["Active", "bg-green-50 text-green-700"], unverified: ["Unverified", "bg-gray-100 text-gray-700"], completed: ["Completed", "bg-yellow-50 text-yellow-800"],
// //   cancelRequested: ["Cancellation requested", "bg-orange-50 text-orange-700"], cancelled: ["Fully cancelled", "bg-red-50 text-red-700"], tripCancelled: ["Trip cancelled", "bg-rose-50 text-rose-700"], rejected: ["Rejected", "bg-purple-50 text-purple-700"],
// // };
// // // Pax — Active (cancellation request um serthu) / Cancelled (trip cancel um) / Rejected thani thani
// // const paxOf = (b) => {
// //   const c = b.cancelledTr || 0, r = b.rejectedTr || 0;
// //   const a = b.activeTr != null ? (b.activeTr || 0) + (b.requestedTr || 0) : Math.max(0, (b.travellers || 0) - c - r);
// //   return { a, c, r };
// // };
// // const paxExtra = ({ c, r }) => [c ? `${c} cancelled` : "", r ? `${r} rejected` : ""].filter(Boolean).join(" · ");
// // // FIT — stage pill + "by …" (FIT Enquiries page maadhiri)
// // const STAGE_PILL = {
// //   Pending: "bg-gray-100 text-gray-700", "Picked up": "bg-sky-50 text-sky-700", "Rate shared": "bg-yellow-50 text-yellow-800",
// //   Accepted: "bg-green-50 text-green-700", Closed: "bg-slate-100 text-slate-700", Cancelled: "bg-rose-50 text-rose-700", Rejected: "bg-red-50 text-red-700",
// // };
// // const StagePill = ({ s }) => <Tag tone={STATUS_TONE[s]}>{s}</Tag>;
// // const ACTION_LABEL = { created: "Created", pickedUp: "Picked up", rateShared: "Rate shared", accepted: "Accepted", closed: "Closed", cancelled: "Cancelled", rejected: "Rejected", reopened: "Reopened", forwarded: "Forwarded" };
// // const duration = (e) => (e.days ? `${e.days}D${e.nights != null ? `/${e.nights}N` : ""}` : "");
// // const ZoneChips = ({ zones }) => (zones?.length
// //   ? <div className="flex flex-wrap gap-1">{zones.map((z) => <span key={z} className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">{z}</span>)}</div>
// //   : <span className="text-gray-400">—</span>);
// // // Kaasu received — Active bookings mattum
// // const countsMoney = (b) => b.state === "active" || b.state === "completed"; // Active + Completed mattum
// // // FIT sales value — Accepted + Closed mattum (mela card maadhiriye; Cancelled / Rejected sales count aagaadhu)
// // const isSale = (e) => e.stage === "Accepted" || e.stage === "Closed";
// // // ─── Ticket Priority + ETA (Raise / View Tickets page maadhiri) ───
// // const PRIO = { low: ["Low", "bg-slate-50 text-slate-600 ring-slate-200", "#F1F5F9", "#475569"], medium: ["Medium", "bg-amber-50 text-amber-700 ring-amber-200", "#FFFBEB", "#B45309"], high: ["High", "bg-rose-50 text-rose-700 ring-rose-200", "#FFF1F2", "#BE123C"] };
// // const prioOf = (t) => (PRIO[t?.priority] ? t.priority : "low");
// // const dayStr = (d) => { const x = new Date(d); return isNaN(x) ? "" : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
// // const etaOf = (t) => {
// //   if (!t?.etaDate) return null;
// //   const day = dayStr(t.etaDate); if (!day) return null;
// //   const d0 = new Date(`${day}T00:00:00`);
// //   const diff = Math.round((d0 - new Date(`${dayStr(new Date())}T00:00:00`)) / 86400000);
// //   const date = d0.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
// //   const wd = d0.toLocaleDateString("en-IN", { weekday: "short" });
// //   if (["close", "reject"].includes(t.status)) return { date, wd, rel: "", cls: "bg-gray-50 text-gray-500 ring-gray-200", c: ["#F9FAFB", "#6B7280"] };
// //   if (diff < 0) return { date, wd, rel: `${-diff}d overdue`, cls: "bg-red-600 text-white ring-red-600", c: ["#DC2626", "#FFFFFF"] };
// //   if (diff === 0) return { date, wd, rel: "Today", cls: "bg-orange-100 text-orange-800 ring-orange-300", c: ["#FFEDD5", "#9A3412"] };
// //   if (diff === 1) return { date, wd, rel: "Tomorrow", cls: "bg-amber-50 text-amber-800 ring-amber-200", c: ["#FFFBEB", "#92400E"] };
// //   return { date, wd, rel: `in ${diff}d`, cls: "bg-sky-50 text-sky-700 ring-sky-200", c: ["#F0F9FF", "#0369A1"] };
// // };
// // const PRIO_TXT = { low: ["text-slate-400", "bg-slate-300"], medium: ["text-amber-700", "bg-amber-500"], high: ["text-orange-700", "bg-orange-600"] };
// // const PrioBadge = ({ t }) => {
// //   const k = prioOf(t);
// //   return <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${PRIO_TXT[k][0]}`}><span className={`h-1.5 w-1.5 rounded-sm ${PRIO_TXT[k][1]}`} aria-hidden="true" />{PRIO[k][0]}</span>;
// // };
// // // Calendar tile — "Dec / 02" (table la date ku)
// // const DateTile = ({ d }) => {
// //   const x = d ? new Date(d) : null;
// //   if (!x || isNaN(x)) return <span className="text-slate-300">—</span>;
// //   return (
// //     <span className="inline-flex w-11 shrink-0 flex-col overflow-hidden rounded-lg border border-[#DCEBE2] bg-white text-center leading-none" title={fmtDate(d)}>
// //       <span className="bg-[#EAF5EE] py-0.5 text-[10px] font-semibold text-[#2F6B4F]">{x.toLocaleDateString("en-IN", { month: "short" })}</span>
// //       <span className="py-1 text-[15px] font-bold tabular-nums text-[#16221D]">{String(x.getDate()).padStart(2, "0")}</span>
// //       <span className="pb-0.5 text-[9.5px] text-slate-400">{x.getFullYear()}</span>
// //     </span>
// //   );
// // };
// // const REL_TXT = (e) => (e.rel.endsWith("overdue") ? "text-rose-600" : e.rel === "Today" ? "text-orange-600" : e.rel === "Tomorrow" ? "text-amber-600" : "text-slate-400");
// // const EtaCell = ({ t }) => {
// //   const e = etaOf(t);
// //   if (!e) return <span className="text-sm text-slate-300">—</span>;
// //   return (
// //     <div className="whitespace-nowrap">
// //       <p className="text-sm text-slate-800">{e.wd}, {e.date}</p>
// //       {e.rel && <p className={`mt-0.5 text-[11px] font-medium ${REL_TXT(e)}`}>{e.rel}</p>}
// //     </div>
// //   );
// // };
// // // Mobile / tablet card — ETA ore line la: "ETA Tue, 24 Nov [1d overdue]"
// // const EtaInline = ({ t }) => {
// //   const e = etaOf(t);
// //   if (!e) return null;
// //   return (
// //     <span className="whitespace-nowrap text-xs text-slate-500">
// //       ETA {e.wd}, {e.date}{e.rel && <span className={`font-medium ${REL_TXT(e)}`}> · {e.rel}</span>}
// //     </span>
// //   );
// // };
// // const Pill = ({ s }) => {
// //   const [t, c] = STATUS_PILL[s] || [s, "bg-gray-100 text-gray-700"];
// //   return <Tag tone={STATUS_TONE[s]}>{t}</Tag>;
// // };

// // // Clickable count card
// // // Design: status chip — count oda; select pannaa green fill
// // const Card = ({ c, count, active, onClick, money }) => {
// //   const tone = c.cls.split(" ").filter((x) => x.startsWith("text-")).join(" ");
// //   return (
// //     <button type="button" onClick={onClick} aria-pressed={active}
// //       className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition ${active ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-800"}`}>
// //       {c.key && <span className={`h-2 w-2 shrink-0 rounded-full bg-current ${active ? "text-white" : tone}`} aria-hidden="true" />}
// //       <span>{c.label}</span>
// //       <span className={`rounded-full px-1.5 text-xs font-semibold tabular-nums ${active ? "bg-white/20 text-white" : count ? "bg-slate-100 text-slate-800" : "bg-slate-50 text-slate-400"}`}>{money ? inr(count) : count}</span>
// //     </button>
// //   );
// // };
// // // Advance / Balance — amount + Paid / Pending (Cancellation la adjust aanaa adhu)
// // const MoneyLine = ({ label, v }) => (
// //   <p className="flex flex-wrap items-baseline gap-x-1">
// //     <span className="text-gray-500">{label}</span>
// //     {v?.adjusted ? <span className="text-gray-500">Adjusted in cancellation</span>
// //       : <><span className="font-semibold tabular-nums text-gray-900">{inr(v?.amount)}</span><span className={`font-semibold ${v?.paid ? "text-green-700" : "text-gray-400"}`}>{v?.paid ? "Paid" : "Pending"}</span></>}
// //   </p>
// // );
// // const Kv = ({ label, v, bold }) => (
// //   <p className="flex flex-wrap items-baseline gap-x-1">
// //     <span className="text-gray-500">{label}</span>
// //     <span className={`tabular-nums ${bold ? "font-bold text-gray-900" : "font-semibold text-gray-800"}`}>{v ? inr(v) : "—"}</span>
// //   </p>
// // );
// // const Money = ({ label, value, sub, tone = "text-gray-900" }) => (
// //   <div className="min-w-0 px-4 py-3">
// //     <p className="truncate text-xs text-slate-500">{label}</p>
// //     <p className={`mt-0.5 text-lg font-semibold tabular-nums ${tone}`}>{inr(value)}</p>
// //     {sub && <p className="truncate text-[11px] text-slate-500">{sub}</p>}
// //   </div>
// // );
// // // Employee avatar — peyar vachu ore colour eppovum
// // const AV_TONES = ["bg-indigo-100 text-emerald-700", "bg-emerald-100 text-emerald-800", "bg-orange-100 text-orange-800", "bg-pink-100 text-pink-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800"];
// // const avTone = (name = "") => AV_TONES[[...String(name)].reduce((n, ch) => n + ch.charCodeAt(0), 0) % AV_TONES.length];
// // const initials = (name = "") => String(name || "?").split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// // // ─── Edit history — oru employee panna ticket edits (Admin Raise Ticket → Edit History maadhiri) ───
// // const EDIT_KIND = {
// //   query: ["Ticket edited", "bg-blue-50 text-blue-700"],
// //   "reply-edit": ["Reply edited", "bg-violet-50 text-violet-700"],
// //   "reply-delete": ["Reply deleted", "bg-red-50 text-red-700"],
// // };
// // const fmtDT = (d) =>
// //   d ? `${new Date(d).toLocaleDateString("en-IN")} ${new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}` : "—";
// // const byLabel = (e) => e.staffName || (e.by === "touradmin" ? "Tour admin" : "Admin");

// // const EditHistoryPanel = ({ backendUrl, aToken, staffId, all = false, from, to, refreshKey = 0 }) => {
// //   const [items, setItems] = useState(null);
// //   const [page, setPage] = useState(1);
// //   const [totalPages, setTotalPages] = useState(1);
// //   const [total, setTotal] = useState(0);
// //   const [search, setSearch] = useState("");
// //   const [term, setTerm] = useState("");
// //   const [hidden, setHidden] = useState({});

// //   useEffect(() => { setPage(1); }, [staffId, all, from, to, term]);
// //   useEffect(() => {
// //     const t = setTimeout(() => setTerm(search.trim()), 400);
// //     return () => clearTimeout(t);
// //   }, [search]);

// //   useEffect(() => {
// //     if (!staffId && !all) return;
// //     let alive = true;
// //     setItems(null);
// //     axios
// //       .get(`${backendUrl}/api/touradmin/queries/edit-history`, {
// //         headers: { aToken },
// //         params: { staff: all ? undefined : staffId, page, limit: 10, search: term || undefined, from: from || undefined, to: to || undefined },
// //       })
// //       .then(({ data }) => {
// //         if (!alive) return;
// //         if (!data?.success) throw new Error(data?.message || "Failed to load edit history");
// //         setItems(data.items || []);
// //         setTotalPages(data.totalPages || 1);
// //         setTotal(data.total || 0);
// //       })
// //       .catch((err) => {
// //         if (!alive) return;
// //         toast.error(err.response?.data?.message || err.message);
// //         setItems([]);
// //       });
// //     return () => { alive = false; };
// //   }, [backendUrl, aToken, staffId, all, page, term, from, to, refreshKey]);

// //   const edits = (items || []).reduce((n, q) => n + (q.edits?.length || 0), 0);

// //   return (
// //     <div className="space-y-4">
// //       <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4">
// //         <input
// //           value={search}
// //           onChange={(e) => setSearch(e.target.value)}
// //           placeholder="Search by ticket no (GVTKT001) or subject"
// //           className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
// //         />
// //         <span className="text-xs text-gray-500">{total} ticket{total !== 1 ? "s" : ""}{items ? ` · ${edits} edit${edits !== 1 ? "s" : ""} on this page` : ""}</span>
// //       </div>

// //       {!items ? (
// //         <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
// //       ) : items.length === 0 ? (
// //         <p className="rounded-2xl border border-gray-200 bg-white py-10 text-center text-sm text-gray-500">{all ? "No edits by any employee" : "No edits by this employee"}{from || to ? " in this period" : ""}.</p>
// //       ) : (
// //         items.map((q) => {
// //           const isHidden = hidden[q.queryId];
// //           return (
// //             <div key={q.queryId} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
// //               <div className="flex flex-wrap items-start justify-between gap-2 bg-blue-50/60 px-4 py-3">
// //                 <div className="min-w-0">
// //                   <div className="flex flex-wrap items-center gap-2">
// //                     <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold tracking-wide text-blue-800">{q.ticketNo || "—"}</span>
// //                     <Pill s={q.status} />
// //                     <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-gray-700">{q.editCount} edit{q.editCount !== 1 ? "s" : ""}</span>
// //                   </div>
// //                   <p className="mt-1.5 truncate font-semibold text-gray-900">{q.subject}</p>
// //                 </div>
// //                 <div className="flex items-center gap-3 text-xs text-gray-600">
// //                   <span>Last edit {fmtDT(q.lastEditedAt)}</span>
// //                   <button type="button" onClick={() => setHidden((h) => ({ ...h, [q.queryId]: !h[q.queryId] }))} className="font-semibold text-blue-600 hover:underline">
// //                     {isHidden ? "Show" : "Hide"}
// //                   </button>
// //                 </div>
// //               </div>
// //               {!isHidden && (
// //                 <ol className="space-y-4 px-4 py-4">
// //                   {q.edits.map((e) => {
// //                     const [kLabel, kCls] = EDIT_KIND[e.kind] || EDIT_KIND.query;
// //                     return (
// //                       <li key={e.id} className="relative pl-6">
// //                         <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-blue-500" aria-hidden="true" />
// //                         <div className="flex flex-wrap items-center gap-2 text-sm">
// //                           <span className="font-bold text-gray-900">Edit {e.editNo}</span>
// //                           <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${kCls}`}>{kLabel}</span>
// //                           <span className="text-gray-500">by <b className="text-gray-800">{byLabel(e)}</b></span>
// //                           <span className="text-xs text-gray-500">{fmtDT(e.editedAt)}</span>
// //                         </div>
// //                         <div className="mt-2 space-y-2 rounded-xl border border-gray-100 p-2">
// //                           {(e.changes || []).map((c, i) => (
// //                             <div key={i} className="grid gap-2 md:grid-cols-[10rem_1fr_1fr]">
// //                               <p className="px-1 py-1 text-sm font-semibold text-gray-700">{c.label}</p>
// //                               <div className="rounded-lg bg-red-50 px-3 py-2">
// //                                 <p className="text-[11px] font-bold uppercase tracking-wide text-red-700">Before</p>
// //                                 <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.before || "—"}</p>
// //                               </div>
// //                               <div className="rounded-lg bg-green-50 px-3 py-2">
// //                                 <p className="text-[11px] font-bold uppercase tracking-wide text-green-700">After</p>
// //                                 <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.after || "—"}</p>
// //                               </div>
// //                             </div>
// //                           ))}
// //                         </div>
// //                       </li>
// //                     );
// //                   })}
// //                 </ol>
// //               )}
// //             </div>
// //           );
// //         })
// //       )}

// //       {totalPages > 1 && (
// //         <div className="flex items-center justify-end gap-2 text-sm">
// //           <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>
// //           <span className="text-gray-600">Page {page} of {totalPages}</span>
// //           <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
// //         </div>
// //       )}
// //     </div>
// //   );
// // };


// // // ════════════════════════════════════════════════════════════════
// // //  PDF — screen la theriyura list (filters / card / search apply aagi) appadiye A4 landscape la
// // //  Employee Performance (Tickets / Bookings) + FIT Performance rendukkum idhe
// // // ════════════════════════════════════════════════════════════════
// // const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// // const PDF_ROWS = { landscape: 10, portrait: 14 }; // oru page ku max rows (perusa irukkura rows na page la fit aagura alavu)
// // // Page la irukkura adhe pill colours
// // const PDF_PILL = {
// //   open: ["#EFF6FF", "#1D4ED8"], pickup: ["#F5F3FF", "#6D28D9"], processing: ["#FFFBEB", "#92400E"], close: ["#F0FDF4", "#15803D"], reject: ["#FEF2F2", "#B91C1C"],
// //   active: ["#F0FDF4", "#15803D"], unverified: ["#F3F4F6", "#374151"], completed: ["#FEFCE8", "#854D0E"], cancelRequested: ["#FFF7ED", "#C2410C"],
// //   cancelled: ["#FEF2F2", "#B91C1C"], tripCancelled: ["#FFF1F2", "#BE123C"], rejected: ["#FAF5FF", "#7E22CE"],
// //   Pending: ["#F3F4F6", "#374151"], "Picked up": ["#F0F9FF", "#0369A1"], "Rate shared": ["#FEFCE8", "#854D0E"], Accepted: ["#F0FDF4", "#15803D"],
// //   Closed: ["#F1F5F9", "#334155"], Cancelled: ["#FFF1F2", "#BE123C"], Rejected: ["#FEF2F2", "#B91C1C"],
// // };
// // // Page cards oda adhe number colour (Tailwind text-* → hex)
// // const TW_TEXT = {
// //   "slate-900": "#0F172A", "slate-700": "#334155", "sky-800": "#075985", "violet-800": "#5B21B6", "amber-800": "#92400E",
// //   "green-800": "#166534", "red-700": "#B91C1C", "gray-700": "#374151", "yellow-800": "#854D0E", "rose-700": "#BE123C",
// //   "rose-800": "#9F1239", "purple-700": "#7E22CE", "orange-800": "#9A3412",
// // };
// // const cardColor = (cls = "") => TW_TEXT[(cls.match(/text-([a-z]+-\d+)/) || [])[1]] || "#111827";
// // const pdfPill = (key, label) => {
// //   const [bg, fg] = PDF_PILL[key] || ["#F3F4F6", "#374151"];
// //   return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`;
// // };
// // const buildPerfPdfHtml = ({ title, who, period, viewText, filterText, cards, money, head, rows, foot, direct = false, orient = "landscape" }) => {
// //   const P = orient === "portrait";
// //   const [W, H] = P ? [210, 297] : [297, 210]; // A4 mm
// //   const now = new Date();
// //   const gen = `${now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} ${now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}`;
// //   const colgroup = `<colgroup><col style="width:58px">${head.map((h) => `<col${h[1] ? ` style="width:${h[1]}"` : ""}>`).join("")}</colgroup>`;
// //   const thead = `<thead><tr><th class="n">S.No</th>${head.map((h) => `<th${h[2] ? ` class="r"` : ""}>${esc(h[0])}</th>`).join("")}</tr></thead>`;
// //   // 2 rows: mela counts, keezha amounts
// //   const strip = `<div class="strip">${cards.map((c) => `<div class="card"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span></div>`).join("")}</div>`
// //     + (money?.length ? `<div class="strip money">${money.map((c) => `<div class="card m"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span>${c[3] ? `<em>${esc(c[3])}</em>` : ""}</div>`).join("")}</div>` : "");
// //   const pageTpl = `<section class="page">
// //       <header class="hd">
// //         <div><h1>${esc(title)}</h1><div class="sub">${esc(viewText)}</div></div>
// //         <div class="who">${esc(who)}<span>${esc(period)}</span></div>
// //       </header>
// //       <div class="first">${filterText ? `<div class="ft"><b>Filters:</b> ${esc(filterText)}</div>` : ""}${strip}</div>
// //       <div class="tw"><table>${colgroup}${thead}<tbody></tbody></table></div>
// //       <footer class="pf"><span>Generated on ${esc(gen)}</span><span class="pno"></span></footer>
// //     </section>`;
// //   // Rows <template> la — browser la alandhu page page ah pirikkum (10 rows / page la fit aagura alavu)
// //   return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} - ${esc(who)}</title>
// // <style>
// //   @page { size: A4 ${P ? "portrait" : "landscape"}; margin: 8mm; }
// //   * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
// //   body { margin: 0; font-family: "Segoe UI", Roboto, Arial, sans-serif; color: #111827; background: #EEF1F4; font-size: 13.5px; }
// //   .bar { position: sticky; top: 0; z-index: 2; display: flex; gap: 8px; justify-content: center; padding: 10px; background: #fff; border-bottom: 1px solid #E5E7EB; }
// //   .bar button { border: 0; border-radius: 8px; padding: 8px 18px; font-weight: 600; font-size: 13px; cursor: pointer; background: #16A34A; color: #fff; }
// //   .bar button.sec { background: #E5E7EB; color: #374151; }
// //   .bar .hint { align-self: center; padding: 8px 14px; border-radius: 8px; background: #FEF3C7; border: 2px solid #F59E0B; color: #92400E; font-size: 15px; font-weight: 700; }
// //   .bar .hint b { color: #B91C1C; font-weight: 800; text-decoration: underline; }
// //   .page { width: ${W - 16}mm; height: ${H - 17}mm; overflow: hidden; margin: 14px auto; background: #fff; display: flex; flex-direction: column; }
// //   @media screen { .page { width: ${W}mm; height: ${H - 1}mm; padding: 8mm; box-shadow: 0 1px 6px rgba(0,0,0,.08); } }
// //   ${direct ? `body.direct { background: #fff; } body.direct .page { width: ${W}mm; height: ${H}mm; margin: 0; box-shadow: none; }` : ""}
// //   .page > * { flex-shrink: 0; }
// //   .hd { display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; border-bottom: 3px solid #16A34A; padding-bottom: 6px; }
// //   .hd h1 { margin: 0; font-size: 20px; color: #111827; }
// //   .hd .sub { margin-top: 2px; font-size: 12px; color: #4B5563; }
// //   .hd .who { text-align: right; font-size: 15px; font-weight: 700; }
// //   .hd .who span { display: block; margin-top: 1px; font-size: 12px; font-weight: 600; color: #2563EB; }
// //   .ft { margin-top: 6px; font-size: 11px; color: #4B5563; }
// //   .strip { display: flex; gap: 10px; margin-top: 10px; }
// //   .card { flex: 1 1 0; min-width: 0; border: 1px solid #E5E7EB; border-radius: 10px; padding: 8px 8px; text-align: center; }
// //   .card b { display: block; font-size: 22px; line-height: 1.2; }
// //   .card span { display: block; margin-top: 3px; font-size: 10.5px; line-height: 1.25; color: #6B7280; font-weight: 600; }
// //   .strip.money { margin-top: 16px; }
// //   .card.m { background: #fff; border-color: #E5E7EB; } .card.m b { font-size: 20px; }
// //   .card.m em { display: block; margin-top: 2px; font-style: normal; font-size: 10.5px; color: #6B7280; }
// //   .tw { margin-top: 14px; display: flex; flex-direction: column; }
// //   .page.full .tw { flex: 1 1 auto; } .page.full table { flex: 1 1 auto; height: 100%; }
// //   table { width: 100%; border-collapse: collapse; table-layout: fixed; }
// //   th { background: #DBEAFE; color: #1E3A8A; font-size: 13.5px; font-weight: 700; text-align: left; padding: 9px 9px; border: 1px solid #94A3B8; }
// //   td { padding: 8px 9px; border: 1px solid #CBD5E1; vertical-align: middle; text-align: left; word-wrap: break-word; overflow-wrap: anywhere; line-height: 1.35; }
// //   tbody tr:nth-child(even) td { background: #F8FAFC; }
// //   th.n, td.n { text-align: center; white-space: nowrap; overflow-wrap: normal; } td.n { color: #6B7280; }
// //   .r { text-align: left; }
// //   .d { display: block; }
// //   .s { color: #4B5563; font-size: 12.5px; } .b { font-weight: 700; color: #111827; }
// //   .chip { display: inline-block; border-radius: 6px; background: #EFF6FF; color: #1E40AF; font-weight: 700; padding: 2px 8px; font-size: 13px; }
// //   .tnr { font-family: ui-monospace, Menlo, monospace; font-weight: 700; color: #92400E; }
// //   .dest { font-weight: 700; color: #6B21A8; } .pk { color: #DC2626; font-weight: 600; }
// //   .zone { display: inline-block; margin: 3px 3px 0 0; border-radius: 5px; background: #ECFDF5; color: #065F46; font-weight: 600; font-size: 11.5px; padding: 1px 7px; }
// //   .muted { color: #9CA3AF; font-weight: 600; }
// //   .desc { margin-top: 3px; font-size: 12.5px; color: #374151; white-space: pre-line; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
// //   .g { color: #15803D; font-weight: 700; } .red { color: #BE123C; font-weight: 700; } .amb { color: #B45309; } .rj { color: #DC2626; } .or { color: #C2410C; font-weight: 600; }
// //   .pill { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; border-radius: 999px; padding: 3px 9px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
// //   .pill i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
// //   .kv { display: block; } .kv .s { margin-right: 3px; }
// //   tfoot td { background: #F1F5F9; font-weight: 700; border-top: 2px solid #64748B; vertical-align: middle; }
// //   td.empty { text-align: center; color: #6B7280; padding: 20px; }
// //   .pf { margin-top: auto; padding-top: 5px; display: flex; justify-content: space-between; font-size: 10px; color: #9CA3AF; }
// //   .pf > span { flex: 1; } .pf > .pno { text-align: right; } .pf > .eor { text-align: center; font-weight: 800; color: #4B5563; }
// //   ${P ? `/* Portrait — kurugalaana page: font konjam chinna, cards 2 varisai */
// //   body { font-size: 12px; } th { font-size: 12px; padding: 7px 6px; } td { padding: 6px 6px; }
// //   .s, .desc { font-size: 11px; } .chip { font-size: 11.5px; } .pill { font-size: 11px; padding: 2px 7px; }
// //   .strip { flex-wrap: wrap; } .card { flex: 1 1 22%; } .card b { font-size: 19px; } .card.m b { font-size: 17px; }
// //   .hd h1 { font-size: 18px; }` : ""}
// //   @media print {
// //     body { background: #fff; } .bar { display: none; }
// //     .page { margin: 0; page-break-after: always; break-after: page; }
// //     .page:last-child { page-break-after: auto; break-after: auto; }
// //   }
// // </style></head><body${direct ? ' class="direct"' : ""}>
// //   ${direct ? "" : `<div class="bar"><button onclick="window.print()">Save as PDF</button><button class="sec" onclick="window.close()">Close</button><span class="hint">⚠️ In the print box, set <b>Orientation → Landscape</b> before saving</span></div>`}
// //   <div id="pages"></div>
// //   <template id="tpl">${pageTpl}</template>
// //   <template id="rows"><table><tbody>${rows.join("") || `<tr><td colspan="${head.length + 1}" class="empty">No records</td></tr>`}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ""}</table></template>
// //   <script>
// //   (function () {
// //     var MAX = ${PDF_ROWS[P ? "portrait" : "landscape"]};
// //     var holder = document.getElementById("pages");
// //     var src = document.getElementById("rows").content;
// //     var rows = Array.prototype.slice.call(src.querySelectorAll("tbody > tr"));
// //     var tfoot = src.querySelector("tfoot");
// //     var pages = [];
// //     function newPage() {
// //       var pg = document.getElementById("tpl").content.firstElementChild.cloneNode(true);
// //       if (pages.length) pg.querySelector(".first").remove();
// //       holder.appendChild(pg); pages.push(pg); return pg;
// //     }
// //     function over(pg) { return pg.scrollHeight > pg.clientHeight + 1; }
// //     var pg = newPage(), body = pg.querySelector("tbody"), n = 0;
// //     rows.forEach(function (tr) {
// //       if (n >= MAX) { pg = newPage(); body = pg.querySelector("tbody"); n = 0; }
// //       body.appendChild(tr); n++;
// //       if (n > 1 && over(pg)) { body.removeChild(tr); pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(tr); n = 1; }
// //     });
// //     if (tfoot) {
// //       // Total row kadaisi page la; idam illaatti kadaisi row + total pudhu page ku
// //       var t = pg.querySelector("table"); t.appendChild(tfoot);
// //       if (over(pg) && body.children.length > 1) {
// //         var lastRow = body.lastElementChild;
// //         t.removeChild(tfoot); body.removeChild(lastRow);
// //         pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(lastRow); pg.querySelector("table").appendChild(tfoot);
// //       }
// //     }
// //     pages.forEach(function (p, i) {
// //       p.querySelector(".pno").textContent = "Page " + (i + 1) + " of " + pages.length;
// //       // Report mudiyura page footer la naduvula "End of Report" (adhe font size, bold)
// //       if (i === pages.length - 1) { var e = document.createElement("span"); e.className = "eor"; e.textContent = "End of Report"; p.querySelector(".pno").before(e); }
// //       if (p.querySelectorAll("tbody > tr").length >= MAX) p.classList.add("full");
// //     });
// //     window.__pdfReady = true;
// //     ${direct ? "" : "setTimeout(function () { try { window.print(); } catch (e) {} }, 400);"}
// //   })();
// //   </script>
// // </body></html>`;
// // };


// // // ════════════════════════════════════════════════════════════════
// // //  📋 TASKS tab — Task Planner analytics (indha page kulla ye)
// // //    • Task status  : assign aanadhu · Uncompleted · Pending (overdue / reopened) · Completed · late complete
// // //    • Requests     : ETA / Forward — ketadhu · approved · rejected · revoked (withdraw) · waiting
// // //    • Created tasks: yaar, eppo, evlo per ku assign
// // //    • All employees na — employee wise table (row click → andha employee)
// // //  API: GET /api/touradmin/task-planner/analytics?staffId=&from=&to=
// // // ════════════════════════════════════════════════════════════════
// // const TA_MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// // const taTripName = (v, d) => {
// //   const m = /^(\d{4})-(\d{2})/.exec(d || "");
// //   // Pazhaya tour title la already maasam + varusham irundhaa thirumba podaadhu
// //   if (/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[-,]?\s*\d{4}\s*$/i.test(String(v || "").trim())) return v;
// //   return m ? `${v} ${TA_MON[Number(m[2]) - 1]} ${m[1]}` : v || "";
// // };
// // const taFmtDay = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
// // const taFmtDayW = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "—");
// // const taFmtDT = (d) =>
// //   d ? `${new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}` : "—";
// // const TA_KIND = { once: "One time", repeat: "Repeat", manual: "Manual", occurrence: "Occurrence basis" };
// // // Task type (created task) — occurrence basis thani
// // const tplKind = (t) => t.kind || (t.type === "manual" ? "manual" : t.mode === "repeat" ? "repeat" : "once");
// // const TPL_TONE = { manual: "violet", repeat: "blue", once: "green", occurrence: "amber" };
// // const occText = (t) => (t.kind === "occurrence" ? ` · ${t.repeatEvery === "week" ? "every week" : "every month"}` : "");
// // const taRemindText = (ds = []) => (!ds.length ? "—" : ds.length > 2 ? `${taFmtDayW(ds[0])} → ${taFmtDayW(ds[ds.length - 1])}` : ds.map(taFmtDayW).join(", "));
// // const taPct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// // // ─── Cards ───
// // const TA_TASK_CARDS = [
// //   { key: "all", bar: "bg-slate-500", label: "Tasks assigned", cls: "text-slate-900", ring: "ring-slate-300" },
// //   { key: "uncompleted", bar: "bg-sky-500", label: "Uncompleted", cls: "text-sky-800", ring: "ring-sky-300" },
// //   { key: "pending", bar: "bg-orange-500", label: "Pending", sub: "Overdue + reopened", cls: "text-orange-700", ring: "ring-orange-300" },
// //   { key: "overdue", bar: "bg-red-500", label: "Overdue", cls: "text-red-700", ring: "ring-red-300" },
// //   { key: "reopened", bar: "bg-amber-500", label: "Reopened", cls: "text-amber-700", ring: "ring-amber-300" },
// //   { key: "completed", bar: "bg-green-500", label: "Completed", cls: "text-green-700", ring: "ring-green-400" },
// //   { key: "late", bar: "bg-rose-500", label: "Completed late", sub: "After the due date", cls: "text-rose-700", ring: "ring-rose-300" },
// // ];
// // // Oru employee ku — matha staff ivangalukku forward panna requests (ivanga kettadhu illa)
// // const TA_IN_CARDS = [
// //   { key: "all", label: "Forwarded to them", sub: "By other staff", cls: "text-violet-800", ring: "ring-violet-300" },
// //   { key: "approved", label: "Task given to them", sub: "Forward approved", cls: "text-green-700", ring: "ring-green-400" },
// //   { key: "rejected", label: "Not given", sub: "Forward rejected", cls: "text-red-700", ring: "ring-red-300" },
// //   { key: "pending", label: "Waiting approval", cls: "text-sky-800", ring: "ring-sky-300" },
// //   { key: "withdrawn", label: "Revoked", sub: "Withdrawn by sender", cls: "text-gray-700", ring: "ring-gray-300" },
// // ];
// // const TA_REQ_CARDS = [
// //   { key: "eta", label: "ETA requests", cls: "text-amber-800", ring: "ring-amber-300" },
// //   { key: "eta_approved", label: "ETA approved", cls: "text-green-700", ring: "ring-green-400" },
// //   { key: "eta_rejected", label: "ETA rejected", cls: "text-red-700", ring: "ring-red-300" },
// //   { key: "fwd", label: "Forward requests", cls: "text-violet-800", ring: "ring-violet-300" },
// //   { key: "fwd_approved", label: "Forward approved", cls: "text-green-700", ring: "ring-green-400" },
// //   { key: "fwd_rejected", label: "Forward rejected", cls: "text-red-700", ring: "ring-red-300" },
// //   { key: "withdrawn", label: "Revoked", sub: "Withdrawn by staff", cls: "text-gray-700", ring: "ring-gray-300" },
// //   { key: "waiting", label: "Waiting approval", cls: "text-sky-800", ring: "ring-sky-300" },
// // ];
// // const taTaskMatch = (k, t) =>
// //   k === "all" ? true : k === "overdue" ? t.overdue : k === "reopened" ? t.reopened : k === "late" ? t.completedLate : t.state === k;
// // const taReqMatch = (k, r) =>
// //   k === "eta" ? r.type === "eta"
// //     : k === "fwd" ? r.type === "forward"
// //       : k === "eta_approved" ? r.type === "eta" && r.status === "approved"
// //         : k === "eta_rejected" ? r.type === "eta" && r.status === "rejected"
// //           : k === "fwd_approved" ? r.type === "forward" && r.status === "approved"
// //             : k === "fwd_rejected" ? r.type === "forward" && r.status === "rejected"
// //               : k === "withdrawn" ? r.status === "withdrawn"
// //                 : k === "waiting" ? r.status === "pending"
// //                   : true;

// // // Request panel — mela title + total (click), keezha status rows (click)
// // const TaPanel = ({ title, hint, accent, total, rows, card, onPick }) => (
// //   <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
// //     <button
// //       type="button"
// //       disabled={!total}
// //       onClick={() => total && onPick(total.key)}
// //       aria-pressed={total ? card === total.key : undefined}
// //       className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left ${total ? (card === total.key ? "bg-gray-50" : "hover:bg-gray-50") : "cursor-default"}`}
// //     >
// //       <span className="flex items-center gap-2">
// //         <span className={`h-6 w-1 rounded-full ${accent}`} aria-hidden="true" />
// //         <span>
// //           <span className="block text-sm font-bold text-gray-900">{title}</span>
// //           {hint && <span className="block text-[11px] text-gray-500">{hint}</span>}
// //         </span>
// //       </span>
// //       {total && <span className="text-2xl font-bold tabular-nums text-gray-900">{total.n}</span>}
// //     </button>
// //     <ul className="divide-y divide-gray-100 border-t border-gray-100">
// //       {rows.map((r) => {
// //         const on = card === r.key;
// //         return (
// //           <li key={r.key}>
// //             <button
// //               type="button"
// //               onClick={() => onPick(r.key)}
// //               aria-pressed={on}
// //               className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition ${on ? "bg-gray-50 font-semibold" : "hover:bg-gray-50"}`}
// //             >
// //               <span className="flex items-center gap-2 text-gray-700">
// //                 <span className={`h-2 w-2 rounded-full ${r.tone}`} aria-hidden="true" />
// //                 {r.label}
// //               </span>
// //               <span className={`tabular-nums ${r.n ? "font-bold text-gray-900" : "text-gray-300"}`}>{r.n}</span>
// //             </button>
// //           </li>
// //         );
// //       })}
// //     </ul>
// //   </div>
// // );

// // // Task state → colour (row idadhu ora line + status text)
// // const TA_STATE = {
// //   late: { tone: "red", label: "Overdue", edge: "border-l-rose-500", text: "text-rose-700", dot: "bg-rose-500" },
// //   reopen: { tone: "amber", label: "Reopened", edge: "border-l-amber-500", text: "text-amber-700", dot: "bg-amber-500" },
// //   open: { tone: "blue", label: "Uncompleted", edge: "border-l-sky-400", text: "text-sky-700", dot: "bg-sky-500" },
// //   done: { tone: "green", label: "Completed", edge: "border-l-emerald-500", text: "text-emerald-700", dot: "bg-emerald-500" },
// // };
// // const taStateKey = (t) => (t.state === "completed" ? "done" : t.overdue ? "late" : t.reopened ? "reopen" : "open");
// // const TA_REQ_EDGE = { approved: "border-l-emerald-500", pending: "border-l-sky-400", rejected: "border-l-rose-500", withdrawn: "border-l-slate-300" };
// // const TA_REQ_TEXT = { approved: "text-emerald-700", pending: "text-sky-700", rejected: "text-rose-700", withdrawn: "text-slate-500" };
// // const TA_REQ_DOT = { approved: "bg-emerald-500", pending: "bg-sky-500", rejected: "bg-rose-500", withdrawn: "bg-slate-400" };
// // const TA_REQ_WORD = { approved: "approved", pending: "waiting", rejected: "rejected", withdrawn: "revoked" };
// // const TA_AV = ["bg-emerald-100 text-emerald-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-800", "bg-teal-100 text-teal-800"];
// // const taAvTone = (s = "") => TA_AV[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TA_AV.length];
// // const taInitials = (n = "") => String(n).trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
// // // Avatar + peyar + ID
// // const TaPerson = ({ p }) =>
// //   !p ? <span className="text-xs text-slate-400">—</span> : (
// //     <span className="flex w-full min-w-0 max-w-full items-center gap-2 overflow-hidden">
// //       <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10.5px] font-bold ${taAvTone(p.fullName)}`} aria-hidden="true">{taInitials(p.fullName)}</span>
// //       <span className="min-w-0 flex-1 overflow-hidden leading-tight">
// //         <span className="block truncate text-[13px] font-medium capitalize text-slate-800" title={p.fullName}>{String(p.fullName || "").toLowerCase()}</span>
// //         <span className="block text-[11px] text-slate-400">{p.employeeId}</span>
// //       </span>
// //     </span>
// //   );
// // // Trips — checkbox list, pala trips select pannalaam; veliya click pannaa close
// // const TaTripPick = ({ value, onChange, options }) => {
// //   const [open, setOpen] = useState(false);
// //   const [find, setFind] = useState("");
// //   const box = useRef(null);
// //   useEffect(() => {
// //     if (!open) return undefined;
// //     const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
// //     document.addEventListener("mousedown", close);
// //     return () => document.removeEventListener("mousedown", close);
// //   }, [open]);
// //   const f = find.trim().toLowerCase();
// //   const shown = options.filter((o) => !f || `${o.label} ${o.group || ""}`.toLowerCase().includes(f));
// //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// //   const label = !value.length ? "All trips" : value.length === 1 ? (options.find((o) => o.value === value[0])?.label || value[0]) : `${value.length} trips selected`;
// //   return (
// //     <div ref={box} className="relative w-full sm:w-72">
// //       <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="listbox"
// //         className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 text-left text-sm shadow-sm ${open ? "border-emerald-600 ring-2 ring-emerald-100" : "border-slate-200"}`}>
// //         <span className={`truncate ${value.length ? "font-medium text-slate-900" : "text-slate-700"}`}>{label}</span>
// //         <span className="flex shrink-0 items-center gap-1.5">
// //           {value.length > 0 && <span className="rounded-full bg-emerald-50 px-1.5 text-[11px] font-semibold text-emerald-800">{value.length}</span>}
// //           <svg viewBox="0 0 20 20" className={`h-4 w-4 text-slate-500 transition ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
// //         </span>
// //       </button>
// //       {open && (
// //         <div className="absolute right-0 z-30 mt-1.5 w-full min-w-[18rem] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:w-[28rem]">
// //           <div className="border-b border-slate-100 p-2">
// //             <input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search trip code or tour"
// //               className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100" />
// //           </div>
// //           <div className="flex items-center justify-between px-3 py-1.5 text-xs">
// //             <button type="button" onClick={() => onChange([...new Set([...value, ...shown.map((o) => o.value)])])} className="font-semibold text-emerald-700 hover:underline">Select all{f ? " shown" : ""}</button>
// //             <button type="button" onClick={() => onChange([])} disabled={!value.length} className="font-semibold text-slate-500 hover:text-red-600 disabled:opacity-40">Clear</button>
// //           </div>
// //           <ul className="max-h-64 overflow-y-auto pb-1" role="listbox" aria-multiselectable="true">
// //             {shown.map((o, i) => {
// //               const on = value.includes(o.value);
// //               return (
// //                 <li key={o.value}>
// //                   {/* Heading — New trips (Tour Costing) / Old trips (Add Tour) / No trip */}
// //                   {o.group && o.group !== shown[i - 1]?.group && (
// //                     <p className="border-y border-slate-100 bg-slate-50 px-3 py-1.5 text-[11.5px] font-bold text-slate-600">
// //                       {o.group} <span className="font-semibold text-slate-400">· {shown.filter((x) => x.group === o.group).length}</span>
// //                     </p>
// //                   )}
// //                   <label className={`flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm hover:bg-slate-50 ${on ? "text-slate-900" : "text-slate-700"}`}>
// //                     <input type="checkbox" checked={on} onChange={() => toggle(o.value)} className="h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-700" />
// //                     <span className="truncate" title={o.label}>{o.label}</span>
// //                   </label>
// //                 </li>
// //               );
// //             })}
// //             {!shown.length && <li className="px-3 py-3 text-xs text-slate-500">No trip matches “{find.trim()}”.</li>}
// //           </ul>
// //         </div>
// //       )}
// //     </div>
// //   );
// // };
// // const TaTrip = ({ t }) =>
// //   t?.tripCode ? (
// //     <span className="block min-w-0">
// //       <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><span className="text-[13px] font-medium text-slate-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span>{t.tripStartDate && <span className="whitespace-nowrap rounded-md bg-[#EAF5EE] px-1.5 py-px text-[11px] font-semibold text-[#2F6B4F]" title="Trip start date">Starts {taFmtDay(t.tripStartDate)}</span>}</span>
// //       <span className="mt-0.5 block truncate text-xs capitalize text-slate-500" title={taTripName(t.variantName, t.tripStartDate)}>
// //         {taTripName(t.variantName || "", t.tripStartDate).trim().toLowerCase()}
// //       </span>
// //     </span>
// //   ) : (
// //     <span className="text-xs text-slate-400">No trip</span>
// //   );
// // const TaDates = ({ ds = [], late }) => {
// //   if (!ds.length) return <span className="text-xs text-slate-400">—</span>;
// //   const one = (d) => {
// //     const x = new Date(`${d}T00:00:00`);
// //     return (
// //       <span key={d} className="block leading-tight">
// //         <span className={`text-sm font-semibold tabular-nums ${late ? "text-rose-700" : "text-slate-900"}`}>{x.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
// //         <span className="ml-1 text-[11px] text-slate-400">{x.toLocaleDateString("en-IN", { weekday: "short" })}</span>
// //       </span>
// //     );
// //   };
// //   return ds.length > 2 ? (
// //     <span className="block">{one(ds[0])}<span className="block text-[11px] text-slate-400">to</span>{one(ds[ds.length - 1])}</span>
// //   ) : (
// //     <span className="block space-y-0.5">{ds.map(one)}</span>
// //   );
// // };
// // const TaStatus = ({ t, compact }) => {
// //   const S = TA_STATE[taStateKey(t)];
// //   return (
// //     <span className={compact ? "shrink-0 text-right" : "block"}>
// //       <Tag tone={S.tone}>{S.label}</Tag>
// //       {!compact && t.completedAt && (
// //         <span className="mt-1 block text-[11px] text-slate-500">
// //           {taFmtDT(t.completedAt)}
// //           {t.completedLate && <b className="ml-1 font-semibold text-rose-600">· late</b>}
// //         </span>
// //       )}
// //       {t.tripCancelled && <span className="mt-1 block text-[11px] font-semibold text-slate-500">Trip cancelled</span>}
// //     </span>
// //   );
// // };
// // // Task keezha — andha task oda requests (chinna text lines, pill illa)
// // const TaReqNotes = ({ rs, t }) =>
// //   !rs.length && !t.forwardedFrom ? null : (
// //     <ul className="mt-2 space-y-0.5">
// //       {rs.map((r) => (
// //         <li key={r._id} className="flex items-center gap-1.5 text-[11.5px] text-slate-600" title={`${r.requestedBy?.fullName || ""} · ${taFmtDT(r.createdAt)}${r.reason ? ` · “${r.reason}”` : ""}`}>
// //           <span className={`h-1.5 w-1.5 rounded-full ${TA_REQ_DOT[r.status]}`} aria-hidden="true" />
// //           {r.type === "eta" ? <>ETA to <b className="font-semibold text-slate-800">{taFmtDay(r.newDate)}</b></> : <>Forward to <b className="font-semibold capitalize text-slate-800">{(r.toStaffs || []).map((x) => String(x.fullName).toLowerCase()).join(", ")}</b></>}
// //           <span className={`font-semibold ${TA_REQ_TEXT[r.status]}`}>· {TA_REQ_WORD[r.status]}</span>
// //         </li>
// //       ))}
// //       {t.forwardedFrom && (
// //         <li className="flex items-center gap-1.5 text-[11.5px] text-violet-700">
// //           <span className="h-1.5 w-1.5 rounded-full bg-violet-500" aria-hidden="true" />
// //           Came from <b className="font-semibold capitalize">{t.forwardedFrom.name.replace(/\s*\(.*\)$/, "").toLowerCase()}</b>
// //         </li>
// //       )}
// //     </ul>
// //   );
// // const TaReqWhat = ({ r }) =>
// //   r.type === "eta" ? (
// //     <span className="block">
// //       <span className="text-[11px] font-semibold text-amber-700">ETA change</span>
// //       <span className="block text-sm font-semibold text-slate-900">→ {taFmtDay(r.newDate)}</span>
// //     </span>
// //   ) : (
// //     <span className="block min-w-0">
// //       <span className="text-[11px] font-semibold text-violet-700">Forward</span>
// //       <span className="mt-1 flex flex-col gap-1">{(r.toStaffs || []).map((x) => <TaPerson key={x._id} p={x} />)}</span>
// //     </span>
// //   );
// // const TaReqResult = ({ r, compact }) => (
// //   <span className={compact ? "shrink-0 text-right" : "block"}>
// //     <Tag tone={{ approved: "green", pending: "blue", rejected: "red", withdrawn: "gray" }[r.status]}>{TA_REQ_STATUS[r.status]?.[0] || r.status}</Tag>
// //     {r.type && <span className={`ml-1.5 text-[11px] font-semibold ${r.type === "eta" ? "text-amber-700" : "text-violet-700"}`}>{r.type === "eta" ? "ETA" : "Forward"}</span>}
// //     {!compact && r.status !== "pending" && (
// //       <span className="mt-1 block text-[11px] text-slate-500">
// //         {r.status === "withdrawn" ? "By the employee" : r.decidedBy ? `By ${r.decidedBy}` : ""} · {taFmtDT(r.decidedAt)}
// //         {r.decisionNote && <span className="mt-0.5 block italic text-slate-600">“{r.decisionNote}”</span>}
// //       </span>
// //     )}
// //   </span>
// // );
// // const TaField = ({ label, children }) => (
// //   <div className="min-w-0">
// //     <p className="text-[10.5px] font-semibold text-slate-400">{label}</p>
// //     <div className="mt-0.5 text-slate-700">{children}</div>
// //   </div>
// // );
// // const TaEmpty = ({ text }) => (
// //   <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
// //     <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400" aria-hidden="true">
// //       <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
// //     </span>
// //     <p className="text-sm text-slate-500">{text}</p>
// //   </div>
// // );

// // const TaPill = ({ tone, children, dot = true }) => {
// //   const c = {
// //     green: "bg-green-50 text-green-700 ring-green-200",
// //     red: "bg-red-50 text-red-700 ring-red-200",
// //     amber: "bg-amber-50 text-amber-800 ring-amber-200",
// //     sky: "bg-sky-50 text-sky-700 ring-sky-200",
// //     violet: "bg-violet-50 text-violet-700 ring-violet-200",
// //     gray: "bg-gray-100 text-gray-700 ring-gray-200",
// //     orange: "bg-orange-50 text-orange-700 ring-orange-200",
// //   }[tone || "gray"];
// //   return (
// //     <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${c}`}>
// //       {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
// //       {children}
// //     </span>
// //   );
// // };
// // const TA_REQ_STATUS = { pending: ["Waiting", "sky"], approved: ["Approved", "green"], rejected: ["Rejected", "red"], withdrawn: ["Revoked", "gray"] };

// // const TA_VIEWS = [
// //   { key: "tasks", label: "Assigned tasks" },
// //   { key: "requests", label: "ETA & forward requests" },
// //   { key: "types", label: "Created tasks" },
// // ];

// // function TaskAnalyticsTab({ backendUrl, aToken, staffId = "", staffLabel = "", from = "", to = "", refreshKey = 0, onPickEmployee }) {
// //   const ALL = !staffId;
// //   const [data, setData] = useState(null);
// //   const [view, setView] = useState("tasks");
// //   const [card, setCard] = useState(""); // "t:<key>" / "r:<key>"
// //   const [q, setQ] = useState("");
// //   const [trip, setTrip] = useState([]); // pala trips select pannalaam ([] = All trips)
// //   const [kind, setKind] = useState("");
// //   const [who, setWho] = useState(""); // requests: mine / toThem (one employee)

// //   useEffect(() => {
// //     let live = true;
// //     setData((d) => (d && d.key === `${staffId}|${from}|${to}` ? d : null)); // employee / date maarinaa mattum loading
// //     axios
// //       .get(`${backendUrl}/api/touradmin/task-planner/analytics`, { headers: { aToken }, params: { staffId: staffId || undefined, from: from || undefined, to: to || undefined } })
// //       .then(({ data: r }) => {
// //         if (!live) return;
// //         if (!r?.success) throw new Error(r?.message || "Could not load task analytics.");
// //         setData({ ...r, key: `${staffId}|${from}|${to}` });
// //       })
// //       .catch((err) => {
// //         if (!live) return;
// //         toast.error(err.response?.data?.message || err.message);
// //         setData({ tasks: [], requests: [], templates: [], key: `${staffId}|${from}|${to}` });
// //       });
// //     return () => {
// //       live = false;
// //     };
// //   }, [backendUrl, aToken, staffId, from, to, refreshKey]);
// //   useEffect(() => {
// //     setCard("");
// //     setQ("");
// //     setTrip([]);
// //     setKind("");
// //     setWho("");
// //   }, [staffId]);

// //   const tasks = data?.tasks || [];
// //   const reqs = data?.requests || [];
// //   const tpls = data?.templates || [];
// //   // Ovvoru task ku andha task oda ellaa ETA / Forward requests (approved / waiting / rejected / revoked) — list la badge aa
// //   const reqsByTask = useMemo(() => {
// //     const m = new Map();
// //     reqs.forEach((r) => {
// //       const k = String(r.task?._id || "");
// //       if (!k) return;
// //       if (!m.has(k)) m.set(k, []);
// //       m.get(k).push(r);
// //     });
// //     m.forEach((list) => list.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))));
// //     return m;
// //   }, [reqs]);
// //   // Indha employee ketta requests (cards ku) — forward aagi vandhadhu thani
// //   const myReqs = ALL ? reqs : reqs.filter((r) => r.mine);
// //   // Matha staff ivangalukku forward panna requests (ellaa status um)
// //   const fwdToThem = ALL ? [] : reqs.filter((r) => !r.mine && r.type === "forward");

// //   // Trip dropdown (tasks + requests la irukra trips)
// //   const tripOpts = useMemo(() => {
// //     const m = new Map();
// //     [...tasks, ...reqs.map((r) => r.task).filter(Boolean)].forEach((t) => {
// //       if (t.tripCode && !m.has(t.tripCode)) m.set(t.tripCode, { code: t.tripCode, name: taTripName(t.variantName, t.tripStartDate), d: t.tripStartDate, old: String(t.tripCode).startsWith("OLD-") });
// //     });
// //     return [...m.values()].sort((a, b) => Number(a.old) - Number(b.old) || String(a.d).localeCompare(String(b.d)));
// //   }, [tasks, reqs]);

// //   const s = q.trim().toLowerCase();
// //   const hit = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
// //   const tripOk = (t) => !trip.length || trip.some((c) => (c === "none" ? !t?.tripCode : t?.tripCode === c));
// //   const kindOk = (k) => !kind || k === kind;

// //   // Filters (search / trip / type) — cards um idhu vechu count
// //   const T = tasks.filter((t) => tripOk(t) && kindOk(t.kind) && hit(t.title, t.assignedTo?.fullName, t.assignedTo?.employeeId));
// //   const Rbase = (who === "toThem" ? fwdToThem : who === "mine" ? myReqs : ALL ? reqs : reqs).filter(
// //     (r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)),
// //   );
// //   const IC = fwdToThem.filter((r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)));
// //   const iCount = (k) => IC.filter((r) => k === "all" || r.status === k).length;
// //   const RC = (ALL ? reqs : myReqs).filter((r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)));
// //   const TPL = tpls.filter((t) => kindOk(tplKind(t)) && hit(t.title, t.createdBy, t.rule));

// //   const tCount = (k) => T.filter((t) => taTaskMatch(k, t)).length;
// //   const rCount = (k) => RC.filter((r) => taReqMatch(k, r)).length;

// //   const [cType, cKey] = card.split(":");
// //   const taskRows = T.filter((t) => cType !== "t" || taTaskMatch(cKey, t)).sort((a, b) => String((a.remindDates || [])[0] || a.dueDate).localeCompare(String((b.remindDates || [])[0] || b.dueDate))); // timeline — mudhal remind date order
// //   const reqRows = Rbase.filter((r) => (cType === "r" ? taReqMatch(cKey, r) : cType === "i" ? cKey === "all" || r.status === cKey : true));
// //   // Card click → list um adhe card ku match aagum (raised by them card → "Raised by them", forwarded to them card → "Forwarded to them")
// //   const pickCard = (k) => {
// //     const off = card === k;
// //     setCard(off ? "" : k);
// //     setView(k.startsWith("t:") ? "tasks" : "requests");
// //     if (!ALL && k.startsWith("r:")) setWho(off ? "" : "mine");
// //     if (!ALL && k.startsWith("i:")) setWho(off ? "" : "toThem");
// //   };
// //   const anyFilter = card || q || trip.length || kind || who;
// //   const clear = () => {
// //     setCard("");
// //     setQ("");
// //     setTrip([]);
// //     setKind("");
// //     setWho("");
// //   };

// //   // ─── PDF download — Tasks tab la ippo screen la theriyura list (view / card / search / trip / type) ───
// //   const downloadTasksPdf = () => {
// //     const list = view === "tasks" ? taskRows : view === "requests" ? reqRows : TPL;
// //     if (!list.length) { toast.error("Nothing to download for these filters"); return; }
// //     const TONE = { red: ["#FEF2F2", "#B91C1C"], amber: ["#FFFBEB", "#92400E"], blue: ["#EFF6FF", "#1D4ED8"], green: ["#F0FDF4", "#15803D"], gray: ["#F3F4F6", "#374151"], sky: ["#EFF6FF", "#1D4ED8"], violet: ["#F5F3FF", "#6D28D9"] };
// //     const pill = (tone, label) => { const [bg, fg] = TONE[tone] || TONE.gray; return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`; };
// //     const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;
// //     const person = (x) => (x ? `${D(esc(x.fullName || "—"), "b")}${x.employeeId ? D(esc(x.employeeId), "s") : ""}` : `<span class="muted">—</span>`);
// //     const tripTxt = (t) => (t?.tripCode ? `${D(`<b class="b">${esc(t.tripCode)}</b>${t.tripStartDate ? ` <span class="s">· starts ${esc(taFmtDay(t.tripStartDate))}</span>` : ""}`)}${D(esc(taTripName(t.variantName, t.tripStartDate)), "s")}` : `<span class="muted">No trip</span>`);
// //     const ruleTxt = (t) => `${TA_KIND[t.kind] || ""}${occText(t)}${t.kind !== "manual" && t.daysBefore != null ? ` · ${t.daysBefore} days before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}`;
// //     let head, body, cards;
// //     if (view === "tasks") {
// //       head = [["Task"], ["Trip", "22%"], ...(ALL ? [["Employee", "16%"]] : []), ["Remind on", "13%"], ["Status", "12%"]];
// //       body = list.map((t, i) => {
// //         const S = TA_STATE[taStateKey(t)];
// //         const ds = (t.remindDates || []).map((d) => esc(taFmtDayW(d))).join("<br>") || `<span class="muted">—</span>`;
// //         return `<tr><td class="n">${i + 1}</td><td>${D(esc(t.title), "b")}${D(esc(ruleTxt(t)), "s")}</td><td>${tripTxt(t)}</td>${ALL ? `<td>${person(t.assignedTo)}</td>` : ""}<td${t.overdue ? ' style="color:#B91C1C"' : ""}>${ds}</td><td>${pill(S.tone, S.label)}</td></tr>`;
// //       });
// //       cards = TA_TASK_CARDS.map((c) => [c.label, tCount(c.key), "#111827"]);
// //     } else if (view === "requests") {
// //       head = [["Task"], ["Asked by", "16%"], ["Request", "18%"], ["Reason", "22%"], ["Result", "12%"]];
// //       body = list.map((r, i) => {
// //         const what = r.type === "eta" ? `${D("ETA change", "s")}${D(`→ ${esc(taFmtDay(r.newDate))}`, "b")}` : `${D("Forward to", "s")}${D(esc((r.toStaffs || []).map((x) => x.fullName).join(", ") || "—"), "b")}`;
// //         const st = TA_REQ_STATUS[r.status] || [r.status, "gray"];
// //         return `<tr><td class="n">${i + 1}</td><td>${D(esc(r.task?.title || "—"), "b")}${r.task?.tripCode ? tripTxt(r.task) : ""}</td><td>${person(r.requestedBy)}${D(esc(taFmtDT(r.createdAt)), "s")}</td><td>${what}</td><td>${esc(r.reason || "—")}</td><td>${pill(st[1], st[0])}</td></tr>`;
// //       });
// //       cards = [["Requests", list.length, "#111827"], ["Waiting", list.filter((r) => r.status === "pending").length, "#1D4ED8"], ["Approved", list.filter((r) => r.status === "approved").length, "#15803D"], ["Rejected", list.filter((r) => r.status === "rejected").length, "#B91C1C"], ["Revoked", list.filter((r) => r.status === "withdrawn").length, "#374151"]];
// //     } else {
// //       head = [["Task"], ["When it reminds", "28%"], ["Type", "12%"], [ALL ? "Assigned" : "Assigned to them", "12%"], ["Created", "16%"]];
// //       body = list.map((t, i) => `<tr><td class="n">${i + 1}</td><td>${D(esc(t.title), "b")}</td><td>${esc(t.rule || "—")}</td><td>${esc(TA_KIND[tplKind(t)] || "")}</td><td>${esc(t.assignedCount ?? "—")}</td><td>${esc(taFmtDay(t.createdAt))}${t.createdBy ? D(`by ${esc(t.createdBy)}`, "s") : ""}</td></tr>`);
// //       cards = [["Task types", list.length, "#111827"]];
// //     }
// //     const fp = [];
// //     if (card) fp.push(`Card: ${(cType === "t" ? TA_TASK_CARDS : cType === "i" ? TA_IN_CARDS : TA_REQ_CARDS).find((c) => `${cType}:${c.key}` === card)?.label || card}`);
// //     if (q.trim()) fp.push(`Search: ${q.trim()}`);
// //     if (trip.length) fp.push(`Trips: ${trip.map((c) => (c === "none" ? "No trip" : c)).join(", ")}`);
// //     if (kind) fp.push(`Type: ${TA_KIND[kind] || kind}`);
// //     const html = buildPerfPdfHtml({
// //       title: "Employee Performance",
// //       who: ALL ? "All employees" : staffLabel || "Employee",
// //       period: from || to ? `${from ? taFmtDay(from) : "Start"} – ${to ? taFmtDay(to) : "Today"}` : "All time",
// //       viewText: `Tasks · ${TA_VIEWS.find((v) => v.key === view)?.label || ""}`,
// //       filterText: fp.join(" · "),
// //       cards, money: [], head, rows: body, foot: "",
// //     });
// //     const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
// //     const w = window.open(url, "_blank");
// //     if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
// //     setTimeout(() => URL.revokeObjectURL(url), 60000);
// //   };

// //   // All employees — employee wise summary
// //   const byEmp = useMemo(() => {
// //     if (!ALL) return [];
// //     const m = new Map();
// //     const get = (st) => {
// //       const k = String(st?._id || "");
// //       if (!m.has(k)) m.set(k, { st, a: 0, u: 0, p: 0, c: 0, late: 0, eta: 0, fwd: 0, wd: 0 });
// //       return m.get(k);
// //     };
// //     T.forEach((t) => {
// //       const g = get(t.assignedTo);
// //       g.a += 1;
// //       if (t.state === "uncompleted") g.u += 1;
// //       if (t.state === "pending") g.p += 1;
// //       if (t.state === "completed") g.c += 1;
// //       if (t.completedLate) g.late += 1;
// //     });
// //     RC.forEach((r) => {
// //       const g = get(r.requestedBy);
// //       if (r.type === "eta") g.eta += 1;
// //       if (r.type === "forward") g.fwd += 1;
// //       if (r.status === "withdrawn") g.wd += 1;
// //     });
// //     return [...m.values()].filter((g) => g.st).sort((x, y) => y.p - x.p || y.a - x.a || String(x.st.fullName).localeCompare(String(y.st.fullName)));
// //   }, [ALL, T, RC]);

// //   const sel = "h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100";
// //   const pill = (on) => `rounded-md px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:text-slate-800"}`;

// //   if (!data) return <p className="py-10 text-center text-sm text-gray-500">Loading…</p>;

// //   const done = tCount("completed");
// //   return (
// //     <div className="space-y-5">
// //       {/* ── Tasks — ore panel: left la total + completion, right la status ── */}
// //       <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
// //         <div className="grid lg:grid-cols-[17rem_1fr]">
// //           <button
// //             type="button"
// //             onClick={() => pickCard("t:all")}
// //             aria-pressed={card === "t:all"}
// //             className={`flex flex-col justify-center gap-3 border-b border-gray-100 p-5 text-left transition lg:border-b-0 lg:border-r ${card === "t:all" ? "bg-green-50/70" : "hover:bg-gray-50"}`}
// //           >
// //             <span className="text-xs font-semibold text-gray-500">Tasks assigned</span>
// //             <span className="text-4xl font-bold leading-none tabular-nums text-gray-900">{tCount("all")}</span>
// //             <span>
// //               <span className="flex items-baseline justify-between text-xs">
// //                 <span className="font-semibold text-gray-700">Completion</span>
// //                 <span className="font-bold tabular-nums text-green-700">{taPct(done, tCount("all"))}%</span>
// //               </span>
// //               <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${taPct(done, tCount("all"))}% completed`}>
// //                 <span className="block h-full rounded-full bg-green-500 transition-all" style={{ width: `${taPct(done, tCount("all"))}%` }} />
// //               </span>
// //               <span className="mt-1 block text-[11px] text-gray-500">{done} of {tCount("all")} done</span>
// //             </span>
// //           </button>
// //           <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
// //             {TA_TASK_CARDS.filter((c) => c.key !== "all").map((c) => {
// //               const n = tCount(c.key);
// //               const on = card === `t:${c.key}`;
// //               return (
// //                 <button
// //                   key={c.key}
// //                   type="button"
// //                   onClick={() => pickCard(`t:${c.key}`)}
// //                   aria-pressed={on}
// //                   className={`relative border-b border-r border-gray-100 p-4 text-left transition ${on ? "bg-gray-50" : "hover:bg-gray-50"}`}
// //                 >
// //                   {on && <span className={`absolute inset-x-0 top-0 h-0.5 ${c.bar}`} aria-hidden="true" />}
// //                   <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
// //                     <span className={`h-2 w-2 rounded-full ${c.bar}`} aria-hidden="true" />
// //                     {c.label}
// //                   </span>
// //                   <span className={`mt-2 block text-2xl font-bold tabular-nums ${n ? c.cls : "text-gray-300"}`}>{n}</span>
// //                   <span className="mt-0.5 block text-[11px] text-gray-500">{c.sub || `${taPct(n, tCount("all"))}% of tasks`}</span>
// //                 </button>
// //               );
// //             })}
// //           </div>
// //         </div>
// //       </section>

// //       {/* ── Requests — ETA / Forward / Waiting & revoked (+ oru employee na: avangalukku forward aanadhu) ── */}
// //       <section>
// //         <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
// //           <h2 className="text-sm font-bold text-gray-800">{ALL ? "ETA & forward requests" : `Requests raised by ${staffLabel || "this employee"}`}</h2>
// //           {!ALL && <p className="text-xs text-gray-500">The last panel shows tasks other staff forwarded to them.</p>}
// //         </div>
// //         <div className={`grid gap-3 ${ALL ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
// //           <TaPanel
// //             title="ETA requests"
// //             accent="bg-amber-500"
// //             total={{ key: "r:eta", n: rCount("eta") }}
// //             rows={[
// //               { key: "r:eta_approved", label: "Approved", n: rCount("eta_approved"), tone: "bg-green-500" },
// //               { key: "r:eta_rejected", label: "Rejected", n: rCount("eta_rejected"), tone: "bg-red-500" },
// //             ]}
// //             card={card}
// //             onPick={pickCard}
// //           />
// //           <TaPanel
// //             title="Forward requests"
// //             accent="bg-violet-500"
// //             total={{ key: "r:fwd", n: rCount("fwd") }}
// //             rows={[
// //               { key: "r:fwd_approved", label: "Approved", n: rCount("fwd_approved"), tone: "bg-green-500" },
// //               { key: "r:fwd_rejected", label: "Rejected", n: rCount("fwd_rejected"), tone: "bg-red-500" },
// //             ]}
// //             card={card}
// //             onPick={pickCard}
// //           />
// //           <TaPanel
// //             title="Open & revoked"
// //             accent="bg-sky-500"
// //             rows={[
// //               { key: "r:waiting", label: "Waiting approval", n: rCount("waiting"), tone: "bg-sky-500" },
// //               { key: "r:withdrawn", label: "Revoked by staff", n: rCount("withdrawn"), tone: "bg-gray-400" },
// //             ]}
// //             card={card}
// //             onPick={pickCard}
// //           />
// //           {!ALL && (
// //             <TaPanel
// //               title={`Forwarded to ${staffLabel ? staffLabel.split(" ")[0] : "them"}`}
// //               hint="By other staff"
// //               accent="bg-fuchsia-500"
// //               total={{ key: "i:all", n: iCount("all") }}
// //               rows={[
// //                 { key: "i:approved", label: "Task given to them", n: iCount("approved"), tone: "bg-green-500" },
// //                 { key: "i:rejected", label: "Not given", n: iCount("rejected"), tone: "bg-red-500" },
// //                 { key: "i:pending", label: "Waiting approval", n: iCount("pending"), tone: "bg-sky-500" },
// //                 { key: "i:withdrawn", label: "Revoked", n: iCount("withdrawn"), tone: "bg-gray-400" },
// //               ]}
// //               card={card}
// //               onPick={pickCard}
// //             />
// //           )}
// //         </div>
// //       </section>

// //       {/* ── All employees — employee wise ── */}
// //       {ALL && byEmp.length > 0 && (
// //         <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
// //           <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-gray-100 px-4 py-3">
// //             <h2 className="text-sm font-bold text-gray-800">By employee</h2>
// //             <p className="text-xs text-gray-500">Click a row to see only that employee.</p>
// //           </div>
// //           {/* Mobile / tablet — ovvoru employee um thani card */}
// //           <ul className="grid grid-cols-1 gap-2 bg-slate-50/70 p-3 xl:hidden">
// //             {byEmp.map((g) => {
// //               const p = taPct(g.c, g.a);
// //               return (
// //                 <li key={g.st._id} className="min-w-0">
// //                   <button type="button" onClick={() => onPickEmployee?.(g.st._id)} title="Show only this employee"
// //                     className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-sm active:bg-slate-50">
// //                     <span className="flex items-center gap-3">
// //                       <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold ${taAvTone(g.st.fullName)}`} aria-hidden="true">{taInitials(g.st.fullName)}</span>
// //                       <span className="min-w-0 flex-1">
// //                         <span className="block truncate text-sm font-semibold capitalize text-slate-900">{String(g.st.fullName || "").toLowerCase()}</span>
// //                         <span className="block text-[11px] text-slate-500">{g.st.employeeId}</span>
// //                       </span>
// //                       <span className="shrink-0 text-right">
// //                         <span className="block text-lg font-bold leading-none tabular-nums text-slate-900">{g.a}</span>
// //                         <span className="text-[11px] text-slate-500">assigned</span>
// //                       </span>
// //                     </span>
// //                     <span className="mt-3 flex items-center gap-2">
// //                       <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${p}% completed`}><span className="block h-full rounded-full bg-green-500" style={{ width: `${p}%` }} /></span>
// //                       <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-700">{p}% done</span>
// //                     </span>
// //                     {g.late > 0 && <span className="mt-1 block text-[11px] font-medium text-rose-700">{g.late} completed late</span>}
// //                     <span className="mt-3 grid grid-cols-3 gap-2 text-center">
// //                       {[["Uncompleted", g.u, "text-sky-800"], ["Pending", g.p, g.p ? "text-orange-700" : "text-slate-800"], ["Completed", g.c, "text-green-700"], ["ETA req.", g.eta, "text-slate-800"], ["Forward req.", g.fwd, "text-slate-800"], ["Revoked", g.wd, "text-slate-800"]].map(([l, n, c]) => (
// //                         <span key={l} className="rounded-lg bg-slate-50 px-1 py-2">
// //                           <span className={`block text-base font-bold leading-tight tabular-nums ${c}`}>{n}</span>
// //                           <span className="block truncate text-[10.5px] text-slate-500">{l}</span>
// //                         </span>
// //                       ))}
// //                     </span>
// //                   </button>
// //                 </li>
// //               );
// //             })}
// //           </ul>
// //           <div className="hidden overflow-x-auto xl:block">
// //             <table className="fr w-full min-w-[760px] text-left text-sm">
// //               <thead className="text-[11.5px] font-semibold text-slate-500">
// //                 <tr>
// //                   <th className="px-4 py-2.5 font-semibold">Employee</th>
// //                   <th className="px-3 py-2.5 text-right font-semibold">Assigned</th>
// //                   <th className="px-3 py-2.5 text-right font-semibold">Uncompleted</th>
// //                   <th className="px-3 py-2.5 text-right font-semibold">Pending</th>
// //                   <th className="px-3 py-2.5 text-right font-semibold">Completed</th>
// //                   <th className="w-44 px-3 py-2.5 font-semibold">Completion</th>
// //                   <th className="px-3 py-2.5 text-right font-semibold">ETA req.</th>
// //                   <th className="px-3 py-2.5 text-right font-semibold">Forward req.</th>
// //                   <th className="px-4 py-2.5 text-right font-semibold">Revoked</th>
// //                 </tr>
// //               </thead>
// //               <tbody>
// //                 {byEmp.map((g) => {
// //                   const p = taPct(g.c, g.a);
// //                   return (
// //                     <tr key={g.st._id} onClick={() => onPickEmployee?.(g.st._id)} className="cursor-pointer hover:bg-gray-50" title="Show only this employee">
// //                       <td className="px-4 py-2.5">
// //                         <p className="font-semibold text-gray-900">{g.st.fullName}</p>
// //                         <p className="text-[11px] text-gray-500">{g.st.employeeId}</p>
// //                       </td>
// //                       <td className="px-3 py-2.5 text-right tabular-nums">{g.a}</td>
// //                       <td className="px-3 py-2.5 text-right tabular-nums text-sky-800">{g.u}</td>
// //                       <td className={`px-3 py-2.5 text-right tabular-nums ${g.p ? "font-bold text-orange-700" : ""}`}>{g.p}</td>
// //                       <td className="px-3 py-2.5 text-right tabular-nums text-green-700">{g.c}</td>
// //                       <td className="px-3 py-2.5">
// //                         <div className="flex items-center gap-2">
// //                           <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${p}% completed`}>
// //                             <div className="h-full rounded-full bg-green-500" style={{ width: `${p}%` }} />
// //                           </div>
// //                           <span className="w-9 text-right text-xs font-semibold tabular-nums text-gray-700">{p}%</span>
// //                         </div>
// //                         {g.late > 0 && <p className="mt-0.5 text-[11px] text-rose-700">{g.late} late</p>}
// //                       </td>
// //                       <td className="px-3 py-2.5 text-right tabular-nums">{g.eta}</td>
// //                       <td className="px-3 py-2.5 text-right tabular-nums">{g.fwd}</td>
// //                       <td className="px-4 py-2.5 text-right tabular-nums">{g.wd}</td>
// //                     </tr>
// //                   );
// //                 })}
// //               </tbody>
// //             </table>
// //           </div>
// //         </section>
// //       )}

// //       {/* ── Lists ── */}
// //       <section className="rounded-xl border border-slate-200 bg-white [&>*:last-child]:overflow-hidden [&>*:last-child]:rounded-b-xl">
// //         <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
// //           <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1" role="tablist">
// //             {TA_VIEWS.map((v) => (
// //               <button
// //                 key={v.key}
// //                 type="button"
// //                 role="tab"
// //                 aria-selected={view === v.key}
// //                 onClick={() => {
// //                   setView(v.key);
// //                   setCard("");
// //                 }}
// //                 className={pill(view === v.key)}
// //               >
// //                 {v.label}
// //               </button>
// //             ))}
// //           </div>
// //         </div>
// //         <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
// //           <input
// //             value={q}
// //             onChange={(e) => setQ(e.target.value)}
// //             placeholder={view === "types" ? "Search task name or created by" : "Search task or employee"}
// //             className={`w-full min-w-0 sm:w-auto sm:min-w-[14rem] sm:flex-1 ${sel}`}
// //           />
// //           {view !== "types" && (
// //             <TaTripPick value={trip} onChange={setTrip} options={[...tripOpts.map((t) => ({ value: t.code, group: t.old ? "Old trips (Add Tour)" : "New trips (Tour Costing)", label: `${t.old ? "" : `${t.code} · `}${t.name}${t.d ? ` · starts ${taFmtDay(t.d)}` : ""}` })), { value: "none", group: "No trip", label: "No trip (manual / occurrence)" }]} />
// //           )}
// //           <select value={kind} onChange={(e) => setKind(e.target.value)} className={sel} aria-label="Task type">
// //             <option value="">All types</option>
// //             <option value="once">One time</option>
// //             <option value="repeat">Repeat</option>
// //             <option value="manual">Manual</option>
// //             <option value="occurrence">Occurrence basis</option>
// //           </select>
// //           {view === "requests" && !ALL && (
// //             <select value={who} onChange={(e) => (setWho(e.target.value), setCard(""))} className={sel} aria-label="Whose requests">
// //               <option value="">Raised by them + forwarded to them</option>
// //               <option value="mine">Only raised by them</option>
// //               <option value="toThem">Only forwarded to them</option>
// //             </select>
// //           )}
// //           {anyFilter && (
// //             <button type="button" onClick={clear} className="text-xs font-semibold text-red-600 hover:underline">
// //               Clear all
// //             </button>
// //           )}
// //           <span className="ml-auto text-xs text-gray-500">
// //             Showing {view === "tasks" ? taskRows.length : view === "requests" ? reqRows.length : TPL.length}
// //           </span>
// //           <button type="button" onClick={downloadTasksPdf} disabled={!(view === "tasks" ? taskRows.length : view === "requests" ? reqRows.length : TPL.length)}
// //             className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-[#1F5A40] hover:text-[#1F5A40] disabled:cursor-not-allowed disabled:opacity-50">
// //             <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
// //             Download PDF
// //           </button>
// //         </div>
// //         {card && (
// //           <p className="border-b border-gray-100 bg-green-50/60 px-4 py-2 text-xs text-green-800">
// //             Filtered by card: <b>{(cType === "t" ? TA_TASK_CARDS : cType === "i" ? TA_IN_CARDS : TA_REQ_CARDS).find((c) => `${cType}:${c.key}` === card)?.label}
// //               {cType === "r" && !ALL ? " (raised by them)" : ""}</b>{" "}
// //             <button type="button" className="ml-1 font-semibold underline" onClick={() => setCard("")}>Remove</button>
// //           </p>
// //         )}

// //         {/* ════ Assigned tasks — table (desktop) / card (mobile) ════ */}
// //         {view === "tasks" &&
// //           (!taskRows.length ? (
// //             <TaEmpty text="No tasks for these filters." />
// //           ) : (
// //             <>
// //               {/* Desktop / tablet */}
// //               <div className="hidden xl:block">
// //                 <table className="fr w-full table-fixed text-left">
// //                   <thead>
// //                     <tr className="text-[11.5px] font-semibold text-slate-500">
// //                       <th className="w-36 py-2 pl-4 pr-2 font-semibold">Status</th>
// //                       <th className="py-2 pr-4 font-semibold">Task</th>
// //                       <th className={`${ALL ? "w-[22%]" : "w-[30%]"} py-2 pr-8 font-semibold`}>Trip</th>
// //                       {ALL && <th className="w-[19%] py-2 pr-4 font-semibold">Employee</th>}
// //                       <th className={`${ALL ? "w-[14%]" : "w-[17%]"} py-2 pr-5 font-semibold`}>Remind on</th>
// //                     </tr>
// //                   </thead>
// //                   <tbody>
// //                     {taskRows.map((t, i) => {
// //                       const S = TA_STATE[taStateKey(t)];
// //                       const rs = reqsByTask.get(String(t._id)) || [];
// //                       return (
// //                         <tr key={t._id} className="align-top">
// //                           <td className="py-3.5 pl-4 pr-2">
// //                             <TaStatus t={t} />
// //                           </td>
// //                           <td className="py-3.5 pr-4">
// //                             <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
// //                             <p className="mt-0.5 text-xs text-slate-500">
// //                               {TA_KIND[t.kind]}
// //                               {occText(t)}
// //                               {t.kind !== "manual" && t.daysBefore != null ? ` · ${t.daysBefore} days before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}
// //                             </p>
// //                             <TaReqNotes rs={rs} t={t} />
// //                           </td>
// //                           <td className="overflow-hidden py-3.5 pr-8">
// //                             <TaTrip t={t} />
// //                           </td>
// //                           {ALL && (
// //                             <td className="overflow-hidden py-3.5 pr-4">
// //                               <TaPerson p={t.assignedTo} />
// //                             </td>
// //                           )}
// //                           <td className="py-3.5 pr-5">
// //                             <TaDates ds={t.remindDates} late={t.overdue} />
// //                           </td>
// //                         </tr>
// //                       );
// //                     })}
// //                   </tbody>
// //                 </table>
// //               </div>
// //               {/* Mobile */}
// //               <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
// //                 {taskRows.map((t) => {
// //                   const S = TA_STATE[taStateKey(t)];
// //                   return (
// //                     <li key={t._id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
// //                       <div className="flex items-start justify-between gap-3">
// //                         <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
// //                         <TaStatus t={t} compact />
// //                       </div>
// //                       <div className="mt-2 grid grid-cols-1 gap-y-3 text-xs">
// //                         <TaField label="Trip"><TaTrip t={t} /></TaField>
// //                         <TaField label="Remind on"><TaDates ds={t.remindDates} late={t.overdue} /></TaField>
// //                         {ALL && <TaField label="Employee"><TaPerson p={t.assignedTo} /></TaField>}
// //                         <TaField label="Type">{TA_KIND[t.kind]}{occText(t)}</TaField>
// //                       </div>
// //                       <TaReqNotes rs={reqsByTask.get(String(t._id)) || []} t={t} />
// //                     </li>
// //                   );
// //                 })}
// //               </ul>
// //             </>
// //           ))}

// //         {/* ════ ETA & forward requests — table (desktop) / card (mobile) ════ */}
// //         {view === "requests" &&
// //           (!reqRows.length ? (
// //             <TaEmpty text="No requests for these filters." />
// //           ) : (
// //             <>
// //               <div className="hidden xl:block">
// //                 <table className="fr w-full table-fixed text-left">
// //                   <thead>
// //                     <tr className="text-[11.5px] font-semibold text-slate-500">
// //                       <th className="w-40 py-2 pl-4 pr-2 font-semibold">Result</th>
// //                       <th className="py-2 pr-4 font-semibold">Task</th>
// //                       <th className="w-[19%] py-2 pr-4 font-semibold">Asked by</th>
// //                       <th className="w-[20%] py-2 pr-4 font-semibold">Request</th>
// //                       <th className="w-[20%] py-2 pr-5 font-semibold">Reason</th>
// //                     </tr>
// //                   </thead>
// //                   <tbody>
// //                     {reqRows.map((r, i) => (
// //                       <tr key={r._id} className="align-top">
// //                         <td className="py-3.5 pl-4 pr-2">
// //                           <TaReqResult r={r} />
// //                         </td>
// //                         <td className="py-3.5 pr-4">
// //                           <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{r.task?.title || "Task removed"}</p>
// //                           {r.task?.tripCode && <div className="mt-1"><TaTrip t={r.task} /></div>}
// //                         </td>
// //                         <td className="overflow-hidden py-3.5 pr-4">
// //                           <TaPerson p={r.requestedBy} />
// //                           <p className="mt-1.5 pl-9 text-[11px] text-slate-400">{taFmtDT(r.createdAt)}</p>
// //                           {!ALL && <p className={`mt-1 pl-9 text-[11px] font-semibold ${r.mine ? "text-amber-700" : "text-violet-700"}`}>{r.mine ? "Raised by them" : "Forwarded to them"}</p>}
// //                         </td>
// //                         <td className="py-3.5 pr-4">
// //                           <TaReqWhat r={r} />
// //                         </td>
// //                         <td className="py-3.5 pr-5">
// //                           <p className="line-clamp-3 text-xs leading-relaxed text-slate-600" title={r.reason}>{r.reason || "—"}</p>
// //                         </td>
// //                       </tr>
// //                     ))}
// //                   </tbody>
// //                 </table>
// //               </div>
// //               <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
// //                 {reqRows.map((r) => (
// //                   <li key={r._id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
// //                     <div className="flex items-start justify-between gap-3">
// //                       <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{r.task?.title || "Task removed"}</p>
// //                       <TaReqResult r={r} compact />
// //                     </div>
// //                     <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
// //                       <TaField label="Asked by"><TaPerson p={r.requestedBy} /></TaField>
// //                       <TaField label="Request"><TaReqWhat r={r} /></TaField>
// //                       {r.task?.tripCode && <TaField label="Trip"><TaTrip t={r.task} /></TaField>}
// //                       <TaField label="Asked on">{taFmtDT(r.createdAt)}</TaField>
// //                     </div>
// //                     {r.reason && <p className="mt-2 text-xs text-slate-600">“{r.reason}”</p>}
// //                   </li>
// //                 ))}
// //               </ul>
// //             </>
// //           ))}

// //         {/* ════ Created tasks — table (desktop) / card (mobile) ════ */}
// //         {view === "types" &&
// //           (!TPL.length ? (
// //             <TaEmpty text={`No tasks created${from || to ? " in this period" : ""}.`} />
// //           ) : (
// //             <>
// //               <div className="hidden xl:block">
// //                 <table className="fr w-full table-fixed text-left">
// //                   <thead>
// //                     <tr className="text-[11.5px] font-semibold text-slate-500">
// //                       <th className="w-44 py-2 pl-4 pr-2 font-semibold">Type</th>
// //                       <th className="py-2 pr-4 font-semibold">Task</th>
// //                       <th className="w-[26%] py-2 pr-4 font-semibold">When it reminds</th>
// //                       <th className="w-[15%] py-2 pr-4 font-semibold">{ALL ? "Assigned" : `Given to ${staffLabel ? staffLabel.split(" ")[0] : "them"}`}</th>
// //                       <th className="w-[17%] py-2 pr-5 font-semibold">Created</th>
// //                     </tr>
// //                   </thead>
// //                   <tbody>
// //                     {TPL.map((t, i) => (
// //                       <tr key={t._id} className={`align-top ${t.active ? "" : "opacity-60"}`}>
// //                         <td className="py-3.5 pl-4 pr-2">
// //                           <Tag tone={TPL_TONE[tplKind(t)]}>{TA_KIND[tplKind(t)]}</Tag>
// //                         </td>
// //                         <td className="py-3.5 pr-4">
// //                           <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
// //                           <p className="mt-0.5 text-xs text-slate-500">
// //                             {TA_KIND[tplKind(t)]}
// //                             {tplKind(t) === "occurrence" && occText(t)}
// //                             {!t.active && " · Turned off"}
// //                           </p>
// //                         </td>
// //                         <td className="py-3.5 pr-4 text-xs text-slate-600">{t.rule}</td>
// //                         <td className="py-3.5 pr-4">
// //                           <p className="text-sm font-semibold tabular-nums text-slate-900">{t.assignedCount}</p>
// //                           <p className="text-[11px] text-slate-500">{ALL ? `${t.staffCount} employee${t.staffCount === 1 ? "" : "s"}` : `task${t.assignedCount === 1 ? "" : "s"}`}</p>
// //                         </td>
// //                         <td className="py-3.5 pr-5 text-xs">
// //                           <p className="font-medium text-slate-700">{taFmtDay(t.createdAt)}</p>
// //                           {t.createdBy && <p className="text-[11px] text-slate-500">by {t.createdBy}</p>}
// //                         </td>
// //                       </tr>
// //                     ))}
// //                   </tbody>
// //                 </table>
// //               </div>
// //               <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
// //                 {TPL.map((t) => (
// //                   <li key={t._id} className={`rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm ${t.active ? "" : "opacity-60"}`}>
// //                     <div className="flex flex-wrap items-start justify-between gap-2">
// //                       <p className="min-w-0 text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
// //                       <Tag tone={TPL_TONE[tplKind(t)]}>{TA_KIND[tplKind(t)]}</Tag>
// //                     </div>
// //                     <p className="mt-0.5 text-xs text-slate-500">
// //                       {t.rule}
// //                       {!t.active && " · Turned off"}
// //                     </p>
// //                     <p className="mt-2 text-xs text-slate-600">
// //                       <b className="text-slate-900">{t.assignedCount}</b> assigned · created {taFmtDay(t.createdAt)}
// //                       {t.createdBy ? ` by ${t.createdBy}` : ""}
// //                     </p>
// //                   </li>
// //                 ))}
// //               </ul>
// //             </>
// //           ))}
// //       </section>
// //     </div>
// //   );
// // }

// // // ════════════════════════════════════════════════════════════════
// // const EmployeePerformance = ({
// //   tabs = ["tickets", "bookings", "tasks"],
// //   api = "employee-performance",
// //   title = "Employee Performance",
// //   subtitle = "All employees together — pick one employee to see only theirs.",
// // }) => {
// //   const { aToken, backendUrl } = useContext(TourAdminContext);
// //   const [tab, setTab] = useState(tabs[0]);
// //   const [preset, setPreset] = useState("all");
// //   const [[from, to], setRange] = useState(["", ""]);
// //   const [employees, setEmployees] = useState([]);
// //   const [allEmps, setAllEmps] = useState(new Map()); // key → name (Tour admin / Website kooda)
// //   const [emp, setEmp] = useState("*"); // "*" = ellaa employees um (Tour admin page maadhiri), illa "staff:<id>"
// //   const [list, setList] = useState(null);
// //   const [loading, setLoading] = useState(false);
// //   const [view, setView] = useState(tabs[0] === "fit" ? "now" : "Assigned"); // ticket / FIT view
// //   const [card, setCard] = useState(""); // card filter
// //   const [q, setQ] = useState("");

// //   const get = useCallback(
// //     async (params) => {
// //       const { data } = await axios.get(`${backendUrl}/api/touradmin/${api}`, { headers: { aToken }, params });
// //       if (!data?.success) throw new Error(data?.message || "Failed to load");
// //       return data;
// //     },
// //     [backendUrl, aToken, api],
// //   );

// //   // Employee list (staff mattum)
// //   useEffect(() => {
// //     get({ tab: tabs[0], from: "2999-01-01" }) // list mattum venum — data illaadha date
// //       .then((d) => setEmployees((d.employees || []).filter((e) => e.type === "staff" && e.staffId).sort((a, b) => (a.status === "Active" ? 0 : 1) - (b.status === "Active" ? 0 : 1) || a.name.localeCompare(b.name))))
// //       .catch((err) => toast.error(err.response?.data?.message || err.message));
// //   }, [get]); // eslint-disable-line react-hooks/exhaustive-deps

// //   const reqId = useRef(0); // late-aa vandha pazhaya response (vera tab / employee) list-a maathakoodaadhu
// //   const load = useCallback(async () => {
// //     const id = ++reqId.current;
// //     if (!emp) { setList(null); return; }
// //     if (tab === "tasks") { setList([]); setLoading(false); return; } // Tasks tab — TaskAnalytics thaane load pannum
// //     setLoading(true);
// //     setList(null);
// //     try {
// //       const d = await get({ tab, employee: emp, from: from || undefined, to: to || undefined });
// //       if (id !== reqId.current) return;
// //       setList(d[tab]?.details || []);
// //       setAllEmps(new Map((d.employees || []).map((e) => [e.key, e.name])));
// //     } catch (err) {
// //       if (id !== reqId.current) return;
// //       toast.error(err.response?.data?.message || err.message);
// //       setList([]);
// //     } finally {
// //       if (id === reqId.current) setLoading(false);
// //     }
// //   }, [get, tab, emp, from, to]);
// //   useEffect(() => { load(); }, [load]);
// //   const [cf, setCf] = useState({}); // column filters { key: value }
// //   const [openId, setOpenId] = useState(null); // mobile / tablet card — touch pannaa expand
// //   const toggleCard = (id) => setOpenId((o) => (o === id ? null : id));
// //   // Card mela — open / close arrow
// //   const Chevron = ({ open }) => (
// //     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 flex-shrink-0 transition ${open ? "rotate-180 text-green-600" : "text-gray-400"}`} aria-hidden="true">
// //       <path d="m6 9 6 6 6-6" />
// //     </svg>
// //   );
// //   const cardCls = (open) => `cursor-pointer rounded-2xl border bg-white px-4 py-3 shadow-sm transition ${open ? "border-emerald-300 ring-1 ring-emerald-200" : "border-slate-200 active:bg-slate-50"}`;
// //   useEffect(() => { setCard(""); setQ(""); setCf({}); setOpenId(null); }, [tab, emp, view]);
// //   useEffect(() => { setView(tab === "fit" ? "now" : "Assigned"); }, [tab]);

// //   const me = employees.find((e) => e.key === emp);
// //   const ALL = emp === "*";
// //   const nameOf = (k) => allEmps.get(k) || (k ? k.replace(/^name:/, "") : "—");
// //   const L = list || [];

// //   // ─── Tickets ───
// //   const tBase = useMemo(() => (tab === "tickets" ? (ALL ? L : L.filter((t) => (t.roles || []).includes(view))) : []), [L, tab, view, ALL]);

// //   // ─── Bookings ───

// //   const sum = (arr, fn) => arr.reduce((a, x) => a + (Number(fn(x)) || 0), 0);
// //   // ─── FIT ───
// //   const fBase = useMemo(() => {
// //     if (tab !== "fit") return [];
// //     if (ALL) return L;
// //     if (view === "fwdBy") return L.filter((e) => e.fwdOut?.length);
// //     if (view === "fwdTo") return L.filter((e) => e.fwdIn?.length);
// //     return L.filter((e) => e.withMe);
// //   }, [L, tab, view, ALL]);
// //   const fwdNames = (arr) => [...new Set((arr || []).map((f) => (f.key ? nameOf(f.key) : f.label) || "—"))].join(", ");
// //   const fitExtra = ALL ? ["With"] : view === "fwdBy" ? ["Forwarded to", "Now with"] : view === "fwdTo" ? ["Forwarded by", "Now with"] : ["Now with"]; // "Handled by now" column eppavum


// //   // List — card + search filter
// //   const s = q.trim().toLowerCase();
// //   const has = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
// //   // ─── Column filters — ticket page maadhiri header la funnel (ColumnFilter) ───
// //   // Ovvoru field: kind multi (comma string) / text / date + get(row) → value (or array)
// //   const opts = (arr, fn) => [...new Set(arr.flatMap((x) => [].concat(fn(x))).map((v) => String(v ?? "").trim()).filter(Boolean))]
// //     .sort((x, y) => x.localeCompare(y)).map((v) => ({ value: v, label: v }));
// //   const fixed = (pairs) => pairs.map(([value, label]) => ({ value, label }));
// //   const base = tab === "tickets" ? tBase : tab === "bookings" ? L : fBase;
// //   const paxTags = (b) => { const p = paxOf(b); return [p.c ? "c" : "", p.r ? "r" : "", !p.c && !p.r ? "none" : ""].filter(Boolean); };
// //   const cancTags = (b) => { const t = [b.gvCancellation > 0 && "gv", b.irctcCancellation > 0 && "irctc", b.refund > 0 && "refund"].filter(Boolean); return t.length ? t : ["none"]; };
// //   const monthOf = (d) => { if (!d) return "No date"; const x = new Date(d); return isNaN(x) ? "No date" : x.toLocaleDateString("en-IN", { month: "short", year: "numeric" }); };
// //   const ownerName = (e) => (e.ownerKey ? nameOf(e.ownerKey) : "Not picked yet");
// //   const raiserName = (e) => (e.raisedByWho?.key ? nameOf(e.raisedByWho.key) : e.raisedByWho?.name || "—");
// //   const splitNames = (arr) => fwdNames(arr).split(", ").filter(Boolean);
// //   // ETA tags — Overdue / Today / Tomorrow / Next 7 days / After 7 days / No ETA
// //   const etaTags = (t) => {
// //     if (!t.etaDate) return ["none"];
// //     const day = dayStr(t.etaDate), today = dayStr(new Date());
// //     const diff = Math.round((new Date(`${day}T00:00:00`) - new Date(`${today}T00:00:00`)) / 86400000);
// //     const out = [];
// //     if (diff < 0 && !["close", "reject"].includes(t.status)) out.push("overdue");
// //     if (diff === 0) out.push("today");
// //     if (diff === 1) out.push("tomorrow");
// //     if (diff >= 0 && diff < 7) out.push("week");
// //     if (diff >= 7) out.push("later");
// //     return out.length ? out : ["past"];
// //   };
// //   // Tickets — ETA munnaadi irukkuradhu mudhal (Raise / View Tickets maadhiri); ore ETA na munnaadi raise aanadhu;
// //   // ETA illaadhadhu kadaisila (puthusu mudhal). Screen + PDF rendukkum.
// //   const byEta = (a, b) => {
// //     const ea = a.etaDate ? new Date(a.etaDate).getTime() : null, eb = b.etaDate ? new Date(b.etaDate).getTime() : null;
// //     if (ea !== null && eb !== null) return ea - eb || new Date(a.createdAt) - new Date(b.createdAt);
// //     if (ea !== null) return -1;
// //     if (eb !== null) return 1;
// //     return new Date(b.createdAt) - new Date(a.createdAt);
// //   };
// //   const COLS =
// //     tab === "tickets" ? {
// //       ticketNo: { label: "Ticket no", fields: [{ key: "c_tno", kind: "text", label: "Ticket no contains", placeholder: "e.g. GVTKT033", get: (t) => t.ticketNo }] },
// //       ticket: {
// //         label: "Ticket", fields: [
// //           { key: "c_subj", kind: "text", label: "Subject / TNR / description contains", placeholder: "e.g. Advance or XQ08ZT", get: (t) => `${t.subject || ""} ${t.tnr || ""} ${t.description || ""}` },
// //           { key: "c_type", kind: "multi", label: "Ticket type", options: opts(base, (t) => t.queryType), get: (t) => t.queryType },
// //         ]
// //       },
// //       raisedBy: { label: "Raised by", fields: [{ key: "c_by", kind: "multi", label: "Raised by", search: true, options: opts(base, (t) => t.raisedBy), get: (t) => t.raisedBy }] },
// //       raisedTo: { label: "Raised to", fields: [{ key: "c_to", kind: "multi", label: "Raised to", search: true, options: opts(base, (t) => t.raisedTo), get: (t) => t.raisedTo }] },
// //       date: { label: "Raised on", fields: [{ key: "date", kind: "date", label: "Raised on", get: (t) => t.createdAt }] },
// //       eta: {
// //         label: "ETA", fields: [
// //           { key: "c_etaR", kind: "range", fromKey: "c_etaFrom", toKey: "c_etaTo", label: "ETA date" },
// //           { key: "c_eta", kind: "multi", label: "ETA", options: fixed([["overdue", "Overdue"], ["today", "Today"], ["tomorrow", "Tomorrow"], ["week", "Within a week"], ["later", "More than a week"], ["none", "No ETA"]]), get: etaTags },
// //         ]
// //       },
// //       status: {
// //         label: "Status", fields: [
// //           { key: "c_st", kind: "multi", label: "Status", options: TICKET_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (t) => t.status },
// //           { key: "c_prio", kind: "multi", label: "Priority", options: fixed([["low", "Low"], ["medium", "Medium"], ["high", "High"]]), get: (t) => prioOf(t) },
// //         ]
// //       },
// //     }
// //       : tab === "bookings" ? {
// //         tnr: {
// //           label: "TNR", fields: [
// //             { key: "c_tnr", kind: "text", label: "TNR contains", placeholder: "e.g. UF08IX", get: (b) => b.tnr },
// //             { key: "date", kind: "date", label: "Booked on", get: (b) => b.bookingDate },
// //           ]
// //         },
// //         tour: {
// //           label: "Tour / Customer", fields: [
// //             { key: "c_tour", kind: "multi", label: "Tour", search: true, options: opts(base, (b) => b.tour), get: (b) => b.tour },
// //             { key: "c_cust", kind: "text", label: "Customer contains", placeholder: "Customer name", get: (b) => b.customer },
// //           ]
// //         },
// //         by: { label: "Booked by", fields: [{ key: "c_by", kind: "multi", label: "Booked by", search: true, options: opts(base, (b) => nameOf(b.empKey)), get: (b) => nameOf(b.empKey) }] },
// //         pax: { label: "Pax", fields: [{ key: "c_pax", kind: "multi", label: "Pax", options: fixed([["c", "Has cancelled pax"], ["r", "Has rejected pax"], ["none", "No cancelled / rejected"]]), get: paxTags }] },
// //         pay: {
// //           label: "Advance / Balance", fields: [
// //             { key: "c_adv", kind: "multi", label: "Advance", options: fixed([["paid", "Paid"], ["pending", "Pending"]]), get: (b) => (b.advance?.paid ? "paid" : "pending") },
// //             { key: "c_bal", kind: "multi", label: "Balance", options: fixed([["paid", "Paid"], ["pending", "Pending"], ["adjusted", "Adjusted in cancellation"]]), get: (b) => (b.balance?.adjusted ? "adjusted" : b.balance?.paid ? "paid" : "pending") },
// //           ]
// //         },
// //         canc: { label: "Cancellation", fields: [{ key: "c_canc", kind: "multi", label: "Cancellation", options: fixed([["gv", "Has GV"], ["irctc", "Has IRCTC"], ["refund", "Has refund"], ["none", "No cancellation"]]), get: cancTags }] },
// //         status: { label: "Status", fields: [{ key: "c_st", kind: "multi", label: "Status", options: BOOKING_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (b) => b.state }] },
// //       }
// //         : {
// //           code: {
// //             label: "Enquiry", fields: [
// //               { key: "c_code", kind: "text", label: "FIT code contains", placeholder: "e.g. GVFIT0030", get: (e) => e.fitCode },
// //               { key: "date", kind: "date", label: "Enquired on", get: (e) => e.createdAt },
// //               { key: "c_raised", kind: "multi", label: "Raised by", search: true, options: opts(base, raiserName), get: raiserName },
// //             ]
// //           },
// //           name: {
// //             label: "Customer", fields: [
// //               { key: "c_name", kind: "text", label: "Name / mobile contains", placeholder: "Name or mobile", get: (e) => `${e.name || ""} ${e.mobile || ""}` },
// //             ]
// //           },
// //           trip: {
// //             label: "Trip", fields: [
// //               { key: "c_dest", kind: "multi", label: "Destination", search: true, options: opts(base, (e) => e.destination), get: (e) => String(e.destination || "").trim() },
// //               { key: "c_ttype", kind: "multi", label: "Tour type", options: opts(base, (e) => e.tourType), get: (e) => e.tourType },
// //               { key: "c_tmonth", kind: "multi", label: "Travel month", options: opts(base, (e) => monthOf(e.travelDate)), get: (e) => monthOf(e.travelDate) },
// //               { key: "c_zone", kind: "multi", label: "Zone", options: opts(base, (e) => e.zones || []), get: (e) => (e.zones?.length ? e.zones : ["No zone"]) },
// //             ]
// //           },
// //           fto: { label: "Forwarded to", fields: [{ key: "c_fto", kind: "multi", label: "Forwarded to", search: true, options: opts(base, (e) => splitNames(e.fwdOut)), get: (e) => splitNames(e.fwdOut) }] },
// //           fby: { label: "Forwarded by", fields: [{ key: "c_fby", kind: "multi", label: "Forwarded by", search: true, options: opts(base, (e) => splitNames(e.fwdIn)), get: (e) => splitNames(e.fwdIn) }] },
// //           with: { label: "Handled by now", fields: [{ key: "c_with", kind: "multi", label: "Currently handled by", search: true, options: opts(base, ownerName), get: ownerName }] },
// //           value: {
// //             label: "Value", fields: [
// //               { key: "c_sales", kind: "multi", label: "Sales value", options: fixed([["yes", "Has sales value"], ["no", "No sales value"]]), get: (e) => (e.salesValue > 0 ? "yes" : "no") },
// //               { key: "c_canc", kind: "multi", label: "Cancellation charge", options: fixed([["yes", "Has cancellation charge"], ["no", "No cancellation charge"]]), get: (e) => (e.cancellationCharge > 0 ? "yes" : "no") },
// //             ]
// //           },
// //           stage: { label: "Stage", fields: [{ key: "c_st", kind: "multi", label: "Stage", options: FIT_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (e) => e.stage }] },
// //         };
// //   // Indha tab la kaattura columns mattum (filter apply aaga)
// //   const visibleCols =
// //     tab === "tickets" ? ["ticketNo", "ticket", "raisedBy", "raisedTo", "date", "eta", "status"]
// //       : tab === "bookings" ? ["tnr", "tour", ...(ALL ? ["by"] : []), "pax", "pay", "canc", "status"]
// //         : ["code", "name", "trip", ...(ALL ? ["with"] : view === "fwdBy" ? ["fto", "with"] : view === "fwdTo" ? ["fby", "with"] : ["with"]), "value", "stage"];
// //   const activeFields = visibleCols.flatMap((id) => COLS[id]?.fields || []);
// //   const localDay = (d) => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("en-CA"); };
// //   const passCols = (r) => activeFields.every((f) => {
// //     if (f.kind === "range") {
// //       const a = cf[f.fromKey], b = cf[f.toKey];
// //       if (!a && !b) return true;
// //       const day = r.etaDate ? dayStr(r.etaDate) : "";
// //       return !!day && (!a || day >= a) && (!b || day <= b);
// //     }
// //     if (f.kind === "date") {
// //       if (!cf.fromDate && !cf.toDate) return true;
// //       const day = localDay(f.get(r));
// //       return !!day && (!cf.fromDate || day >= cf.fromDate) && (!cf.toDate || day <= cf.toDate);
// //     }
// //     if (f.kind === "text") {
// //       const t = String(cf[f.key] || "").trim().toLowerCase();
// //       return !t || String(f.get(r) || "").toLowerCase().includes(t);
// //     }
// //     const want = String(cf[f.key] || "").split(",").map((x) => x.trim()).filter(Boolean);
// //     if (!want.length) return true;
// //     return [].concat(f.get(r)).some((v) => want.includes(String(v ?? "").trim()));
// //   });
// //   const applyCf = (o) => setCf((c) => ({ ...c, ...o }));
// //   const head = (id, className = "") => (
// //     <th key={id} className={`px-3 py-3 font-semibold ${className}`}>
// //       <ColumnFilter label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />
// //     </th>
// //   );
// //   // Mobile — header illa, adhanaala filter chips
// //   const mobileFilters = (hideFrom = "md") => (
// //     <div className={`flex flex-wrap gap-1.5 border-b border-gray-100 px-4 py-2.5 xl:hidden`}>
// //       {visibleCols.map((id) => <ColumnFilter key={id} variant="chip" label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />)}
// //     </div>
// //   );
// //   const anyCol = Object.values(cf).some((v) => String(v || "").trim());
// //   // Cards + money — column filter apply aagi (card click / search illaama)
// //   const CB = base.filter(passCols);
// //   const tCount = (k) => (k ? CB.filter((t) => t.status === k).length : CB.length);
// //   const bCount = (k) => (k ? CB.filter((b) => b.state === k).length : CB.length);
// //   const fCount = (k) => (k ? CB.filter((e) => e.stage === k).length : CB.length);

// //   const rows =
// //     tab === "tickets" ? tBase.filter((t) => (!card || t.status === card) && passCols(t) && has(t.ticketNo, t.subject, t.tnr, t.raisedBy, t.raisedTo, t.description)).sort(byEta)
// //       : tab === "bookings" ? L.filter((b) => (!card || b.state === card) && passCols(b) && has(b.tnr, b.tour, b.customer, nameOf(b.empKey)))
// //         : fBase.filter((e) => (!card || e.stage === card) && passCols(e) && has(e.fitCode, e.name, e.destination));


// //   // ─── PDF download — ippo screen la theriyura list (tab / view / card / search / column filters) ───
// //   const downloadPdf = () => {
// //     if (!rows.length) { toast.error("Nothing to download for these filters"); return; }
// //     const who = ALL ? "All employees" : `${me?.name || ""}${me?.employeeId ? ` (${me.employeeId})` : ""}`;
// //     const period = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
// //     const viewText = tab === "tickets"
// //       ? `Tickets · ${(ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS).find((v) => v.key === view)?.label || ""}`.replace(/[🎫✏️]\s?/gu, "")
// //       : tab === "bookings" ? "Tour bookings"
// //         : `FIT enquiries${ALL ? "" : ` · ${FIT_VIEWS.find((v) => v.key === view)?.label || ""}`}`;
// //     const cardList = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : FIT_CARDS;
// //     const fp = [];
// //     if (card) fp.push(`${tab === "fit" ? "Stage" : "Status"}: ${cardList.find((c) => c.key === card)?.label || card}`);
// //     if (q.trim()) fp.push(`Search: ${q.trim()}`);
// //     activeFields.forEach((f) => {
// //       if (f.kind === "date") return;
// //       if (f.kind === "range") { const a = cf[f.fromKey], b = cf[f.toKey]; if (a || b) fp.push(`${f.label}: ${a ? fmtDate(a) : "…"} – ${b ? fmtDate(b) : "…"}`); return; }
// //       const v = String(cf[f.key] || "").trim();
// //       if (!v) return;
// //       const shown = f.kind === "multi" ? v.split(",").map((x) => f.options?.find((o) => o.value === x.trim())?.label || x.trim()).join(", ") : v;
// //       fp.push(`${f.label}: ${shown}`);
// //     });
// //     if (cf.fromDate || cf.toDate) fp.push(`Date: ${cf.fromDate ? fmtDate(cf.fromDate) : "…"} – ${cf.toDate ? fmtDate(cf.toDate) : "…"}`);
// //     const count = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
// //     const cards = cardList.map((c) => [c.label, count(c.key), cardColor(c.cls)]);
// //     const statusTxt = (k) => (STATUS_PILL[k] || [k])[0];
// //     let head, body, foot = "", money = [];
// //     const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;

// //     if (tab === "tickets") {
// //       head = [["Ticket no", "10%"], ["Ticket / Description"], ["Raised by", "14%"], ["Raised to", "12%"], ["Raised on", "9%"], ["ETA", "10%"], ["Status", "12%"]];
// //       const etaPdf = (t) => { const e = etaOf(t); return e ? `${D(`📅 ${esc(e.date)} <span class="s">· ${esc(e.wd)}</span>`, "b")}${e.rel ? `<span class="pill" style="margin-top:3px;background:${e.c[0]};color:${e.c[1]}">${esc(e.rel)}</span>` : ""}` : `<span class="muted">—</span>`; };
// //       const prioPdf = (t) => { const [l, , bg, fg] = PRIO[prioOf(t)]; return `<span class="pill" style="margin-top:4px;background:${bg};color:${fg}">⚑ ${l.toUpperCase()}</span>`; };
// //       body = rows.map((t, i) => `<tr><td class="n">${i + 1}</td>
// //         <td><span class="chip">${esc(t.ticketNo || "—")}</span></td>
// //         <td>${D(esc(t.subject), "b")}${D(`${esc(t.queryType || "")}${t.tnr ? ` · TNR ${esc(t.tnr)}` : ""}`, "s")}${t.description?.trim() ? D(esc(t.description.trim()), "desc") : ""}</td>
// //         <td class="b">${esc(t.raisedBy || "—")}</td><td>${esc(t.raisedTo || "—")}</td><td>${esc(fmtDate(t.createdAt))}</td>
// //         <td>${etaPdf(t)}</td>
// //         <td>${pdfPill(t.status, statusTxt(t.status))}<br>${prioPdf(t)}</td></tr>`);
// //     } else if (tab === "bookings") {
// //       money = [
// //         // [label, amount, colour, keezha line] — page la irukkura adhe colour + sub line
// //         ["Advance received", inr(sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`],
// //         ["Balance received", inr(sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`],
// //         ["GV cancellation", inr(sum(CB, (b) => b.gvCancellation)), "#C2410C"],
// //         ["IRCTC cancellation", inr(sum(CB, (b) => b.irctcCancellation)), "#1D4ED8"],
// //         ["Refund", inr(sum(CB, (b) => b.refund)), "#7E22CE"],
// //       ];
// //       const ml = (label, v) => `<span class="kv"><span class="s">${label}</span>${v?.adjusted ? `<span class="s">Adjusted in cancellation</span>` : `<b>${inr(v?.amount)}</b> <span class="${v?.paid ? "g" : "muted"}">${v?.paid ? "Paid" : "Pending"}</span>`}</span>`;
// //       const kv = (label, v) => `<span class="kv"><span class="s">${label}</span><b>${v ? inr(v) : "—"}</b></span>`;
// //       head = [["TNR", "9%"], ["Tour / Customer"], ...(ALL ? [["Booked by", "13%"]] : []), ["Pax", "8%"], ["Advance / Balance", "18%"], ["Cancellation", "14%"], ["Status", "14%"]];
// //       body = rows.map((b, i) => {
// //         const p = paxOf(b);
// //         return `<tr><td class="n">${i + 1}</td>
// //         <td>${D(esc(b.tnr || "—"), "tnr")}${D(esc(fmtDate(b.bookingDate)), "s")}</td>
// //         <td>${D(esc(b.tour), "b")}${D(esc(b.customer || "—"), "s")}</td>${ALL ? `<td class="b">${esc(nameOf(b.empKey))}</td>` : ""}
// //         <td>${D(p.a, "b")}${p.c ? D(`${p.c} cancelled`, "s amb") : ""}${p.r ? D(`${p.r} rejected`, "s rj") : ""}</td>
// //         <td>${ml("Adv", b.advance)}${ml("Bal", b.balance)}</td>
// //         <td>${b.gvCancellation || b.irctcCancellation || b.refund ? `${kv("GV", b.gvCancellation)}${kv("IRCTC", b.irctcCancellation)}${kv("Refund", b.refund)}` : `<span class="muted">—</span>`}</td>
// //         <td>${pdfPill(b.state, statusTxt(b.state))}${b.requestedTr > 0 ? D(`${b.requestedTr} cancel request`, "s or") : ""}</td></tr>`;
// //       });
// //       foot = `<tr><td></td><td colspan="${ALL ? 3 : 2}">Total · ${rows.length} bookings<span class="d s">${sum(rows, (b) => paxOf(b).a)} active pax · ${sum(rows, (b) => paxOf(b).c)} cancelled · ${sum(rows, (b) => paxOf(b).r)} rejected</span></td><td>${sum(rows, (b) => paxOf(b).a)}</td>
// //         <td><span class="kv"><span class="s">Adv paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0)))}</span></span><span class="kv"><span class="s">Bal paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0)))}</span></span></td>
// //         <td><span class="kv"><span class="s">GV</span>${inr(sum(rows, (b) => b.gvCancellation))}</span><span class="kv"><span class="s">IRCTC</span>${inr(sum(rows, (b) => b.irctcCancellation))}</span><span class="kv"><span class="s">Refund</span>${inr(sum(rows, (b) => b.refund))}</span></td><td></td></tr>`;
// //     } else {
// //       money = [
// //         ["Sales value (accepted)", inr(sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)), "#15803D"],
// //         ["Cancellation charge", inr(sum(CB, (e) => e.cancellationCharge)), "#BE123C", `${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`],
// //         ...(CB.some((e) => "gvVinoth" in e) ? [
// //           ["GV share", inr(sum(CB, (e) => e.gvVinoth)), "#4338CA", `${CB.filter((e) => e.gvVinoth > 0).length} enquiries`],
// //           ["GV savings", inr(sum(CB, (e) => e.gvGiridhar)), "#4338CA", `${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`],
// //         ] : []),
// //       ];
// //       const fwdCol = !ALL && view === "fwdBy" ? ["Forwarded to", (e) => fwdNames(e.fwdOut)] : !ALL && view === "fwdTo" ? ["Forwarded by", (e) => fwdNames(e.fwdIn)] : null;
// //       head = [["Enquiry", "14%"], ["Customer", "14%"], ["Trip"], ...(fwdCol ? [[fwdCol[0], "11%"]] : []), ["Handled by now", "12%"], ["Value", "10%"], ["Stage", "18%"]];
// //       body = rows.map((e, i) => `<tr><td class="n">${i + 1}</td>
// //         <td><span class="chip">${esc(e.fitCode || "—")}</span>${D(esc(fmtDate(e.createdAt)), "s")}${D(`by <b class="b">${esc(raiserName(e))}</b>`, "s")}</td>
// //         <td>${D(esc(e.name || "—"), "b")}${D(esc([e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")), "s")}</td>
// //         <td>${D(`<span class="dest">${esc(e.destination || "—")}</span>${duration(e) ? ` <span class="s">· ${esc(duration(e))}</span>` : ""}`)}${D(`✈️ ${esc(e.travelDate ? fmtDate(e.travelDate) : "No date")}${e.pickupDate ? ` · <span class="pk">🚌 ${esc(fmtDate(e.pickupDate))}</span>` : ""}`)}${e.zones?.length ? `<span class="d">${e.zones.map((z) => `<span class="zone">${esc(z)}</span>`).join("")}</span>` : ""}</td>
// //         ${fwdCol ? `<td class="b">${esc(fwdCol[1](e))}</td>` : ""}
// //         <td>${e.ownerKey ? `<span class="b">${esc(ownerName(e))}</span>` : `<span class="muted">${esc(ownerName(e))}</span>`}</td>
// //         <td>${e.salesValue || e.cancellationCharge ? `${e.salesValue > 0 ? D(inr(e.salesValue), "g") : ""}${e.cancellationCharge > 0 ? D(`−${inr(e.cancellationCharge)} <span class="s">cancel</span>`, "red") : ""}` : `<span class="muted">—</span>`}</td>
// //         <td>${pdfPill(e.stage, e.stage)}${e.lastBy ? D(`${esc(ACTION_LABEL[e.lastBy.action] || "Updated")} by <b class="b">${esc(e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—")}</b> · ${esc(fmtDate(e.lastBy.at))}`, "s") : ""}</td></tr>`);
// //       foot = `<tr><td></td><td colspan="${fwdCol ? 5 : 4}">Total · ${rows.length} enquiries</td>
// //         <td>${D(inr(sum(rows.filter(isSale), (e) => e.salesValue)), "g")}${D(`−${inr(sum(rows, (e) => e.cancellationCharge))}`, "red")}</td><td></td></tr>`;
// //     }

// //     const html = buildPerfPdfHtml({ title, who, period, viewText, filterText: fp.join(" · "), cards, money, head, rows: body, foot });
// //     savePdf(html);
// //   };

// //   // Browser print — A4 landscape, page la theriyura adhe design
// //   const savePdf = (html) => {
// //     // Blob URL la open — about:blank illaama, Chrome oda print preview (orientation sariyaa) varum
// //     const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
// //     const w = window.open(url, "_blank");
// //     if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
// //     setTimeout(() => URL.revokeObjectURL(url), 60000);
// //   };

// //   // ─── Clear filters / Refresh ───
// //   const [refreshKey, setRefreshKey] = useState(0);
// //   const filtersOn = emp !== "*" || preset !== "all" || !!from || !!to || !!card || !!q.trim() || Object.values(cf).some((v) => String(v || "").trim());
// //   const clearFilters = () => {
// //     setEmp("*");
// //     setPreset("all");
// //     setRange(["", ""]);
// //     setCard("");
// //     setQ("");
// //     setCf({});
// //   };
// //   const refreshAll = () => {
// //     load();
// //     setRefreshKey((k) => k + 1); // Edit history um reload
// //   };

// //   const inputCls = "h-9 rounded-[10px] border border-[#E1E7E3] bg-white px-3 text-[13px] text-slate-800 placeholder:text-[#8A968F] focus:border-[#1F5A40] focus:outline-none focus:ring-2 focus:ring-[#1F5A40]/10";
// //   const pill = (on) => `rounded-md px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:text-slate-800"}`;
// //   const [q2, setQ2] = useState(""); // employee search
// //   const [allEmpOpen, setAllEmpOpen] = useState(false); // first 3 mattum, "Show all" pannaa ellaam

// //   // Statistics (dark green card) — ippo irukkura card filters + counts dhaan; click pannaa adhe filter
// //   const statCards = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : tab === "fit" ? FIT_CARDS : [];
// //   const statCount = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
// //   const STAT_DOT = { sky: "#3B82F6", blue: "#3B82F6", violet: "#8B5CF6", purple: "#A855F7", amber: "#F59E0B", yellow: "#EAB308", green: "#22A05B", red: "#EF4444", rose: "#F43F5E", orange: "#F97316", gray: "#94A3B8", slate: "#94A3B8" };
// //   const statDot = (c) => STAT_DOT[(c.cls.match(/text-([a-z]+)-/) || [])[1]] || "#CBD5E1";
// //   const doneKeys = tab === "tickets" ? ["close"] : tab === "fit" ? ["Accepted", "Closed"] : ["active", "completed"];
// //   const doneLabel = tab === "tickets" ? "closed" : tab === "fit" ? "accepted" : "active + completed";
// //   const statTotal = statCards.length ? statCount("") : 0;
// //   const donePct = statTotal ? Math.round((doneKeys.reduce((n, k) => n + statCount(k), 0) / statTotal) * 100) : 0;
// //   const showStats = statCards.length > 0 && !(tab === "tickets" && view === "Edits") && !loading && !!list;
// //   const periodText = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
// //   const q2s = q2.trim().toLowerCase();
// //   const empList = employees.filter((e) => !q2s || [e.name, e.employeeId, e.role].some((x) => String(x || "").toLowerCase().includes(q2s)));
// //   const EMP_FIRST = 3;
// //   const empHidden = !q2s && !allEmpOpen ? Math.max(0, empList.length - EMP_FIRST) : 0;
// //   // Collapse aanaalum select panna employee eppovum theriyanum
// //   const empShown = empHidden ? [...empList.slice(0, EMP_FIRST), ...empList.slice(EMP_FIRST).filter((e) => e.key === emp)] : empList;
// //   const fieldCls = "block h-9 w-full rounded-[10px] border border-[#E1E7E3] bg-white px-3 text-[13px] text-slate-800 placeholder:text-[#8A968F] focus:border-[#1F5A40] focus:outline-none focus:ring-2 focus:ring-[#1F5A40]/10";

// //   return (
// //     <div className="w-full min-w-0 max-w-7xl flex-1 p-3 pt-16 sm:p-5 sm:pt-16 lg:pt-6">
// //       <style>{FR_CSS}</style>
// //       {/* ── Page title ── */}
// //       {/* Title center la — mobile la hamburger menu mela overlap aagaadhu */}
// //       <header className="relative mb-5 flex flex-col items-center gap-3 text-center lg:block">
// //         <div className="mx-auto max-w-xl px-12 lg:px-0">
// //           <h1 className="text-[22px] font-bold tracking-tight text-[#16221D] sm:text-2xl">{title}</h1>
// //           <p className="mt-1 text-[13.5px] text-[#66736D]">{subtitle}</p>
// //         </div>
// //         <div className="flex justify-center gap-2 lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2">
// //           <button type="button" onClick={clearFilters} disabled={!filtersOn}
// //             className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40">
// //             Clear filters
// //           </button>
// //           <button type="button" onClick={refreshAll} disabled={loading}
// //             className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2F8F5B] px-4 text-[12.5px] font-semibold text-white hover:bg-[#277A4D] disabled:cursor-not-allowed disabled:opacity-60">
// //             <svg viewBox="0 0 24 24" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" /></svg>
// //             {loading ? "Refreshing…" : "Refresh"}
// //           </button>
// //         </div>
// //       </header>

// //       <div className="grid gap-5">
// //         {/* ── Filters bar (mela) ── */}
// //         <section className="min-w-0 rounded-2xl border border-[#E4EAE6] bg-white p-4">
// //           <div className="flex flex-wrap items-end gap-3">
// //             <div className="w-full sm:w-auto">
// //               <p className="mb-1.5 text-[11.5px] font-semibold text-[#7A8781]">Period</p>
// //               <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[#F2F5F3] p-1 min-[420px]:grid-cols-4" role="radiogroup" aria-label="Period">
// //                 {PRESETS.map((p) => (
// //                   <button key={p.key} type="button" role="radio" aria-checked={preset === p.key} onClick={() => { setPreset(p.key); setRange(p.range()); }}
// //                     className={`whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-semibold transition ${preset === p.key ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(14,59,44,.14)]" : "text-[#56635D] hover:text-[#1F5A40]"}`}>
// //                     {p.label}
// //                   </button>
// //                 ))}
// //               </div>
// //             </div>
// //             <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
// //               <label className="min-w-0 text-[11.5px] font-semibold text-[#7A8781] sm:w-36">From
// //                 <input type="date" value={from} max={to || undefined} onChange={(e) => { setPreset(""); setRange([e.target.value, to]); }} className={`mt-1.5 px-2 text-xs ${fieldCls}`} />
// //               </label>
// //               <label className="min-w-0 text-[11.5px] font-semibold text-[#7A8781] sm:w-36">To
// //                 <input type="date" value={to} min={from || undefined} onChange={(e) => { setPreset(""); setRange([from, e.target.value]); }} className={`mt-1.5 px-2 text-xs ${fieldCls}`} />
// //               </label>
// //             </div>
// //             <label className="min-w-0 flex-1 text-[11.5px] font-semibold text-[#7A8781] sm:min-w-[12rem]">Employees · {employees.length}
// //               <input value={q2} onChange={(e) => setQ2(e.target.value)} placeholder="Find employee" className={`mt-1.5 font-normal ${fieldCls}`} />
// //             </label>
// //           </div>
// //           <div className="mt-3 grid grid-cols-1 gap-1.5 border-t border-[#EEF2EF] pb-0.5 pt-3 xl:flex xl:flex-wrap">
// //             {[{ key: "*", name: "All employees", role: "Everyone together", status: "Active" }, ...empShown].map((e) => {
// //               const on = emp === e.key;
// //               const isAll = e.key === "*";
// //               return (
// //                 <button key={e.key} type="button" onClick={() => setEmp(e.key)} aria-pressed={on} title={e.name}
// //                   className={`flex w-full min-w-0 items-center gap-2.5 rounded-xl border py-1.5 pl-1.5 pr-3.5 text-left transition xl:w-auto xl:shrink-0 ${on ? "border-[#BFE0CC] bg-[#EAF5EE]" : "border-[#EEF2EF] hover:bg-[#F5F8F6] xl:border-transparent"}`}>
// //                   <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${isAll ? "bg-[#EEF2EF] text-[#56635D]" : avTone(e.name)}`} aria-hidden="true">{isAll ? "All" : initials(e.name)}</span>
// //                   <span className="min-w-0 flex-1 xl:max-w-[12rem]">
// //                     <span className={`block truncate text-[13px] font-semibold ${isAll ? "" : "capitalize"} ${on ? "text-[#1F5A40]" : "text-[#16221D]"}`}>{isAll ? e.name : String(e.name || "").toLowerCase()}</span>
// //                     <span className="block truncate text-[11px] text-[#83908A]">{isAll ? e.role : [e.employeeId, e.role].filter(Boolean).join(" · ")}{e.status && e.status !== "Active" ? ` · ${e.status}` : ""}</span>
// //                   </span>
// //                 </button>
// //               );
// //             })}
// //             {!empList.length && q2s && <p className="px-2 py-2 text-xs text-[#83908A]">No employee matches “{q2.trim()}”.</p>}
// //             {!q2s && empList.length > EMP_FIRST && (
// //               <button type="button" onClick={() => setAllEmpOpen((o) => !o)} aria-expanded={allEmpOpen}
// //                 className="flex w-full items-center justify-center gap-1.5 self-center rounded-xl border border-dashed border-[#BFD3C7] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#1F5A40] hover:bg-[#F1F8F4] xl:w-auto xl:shrink-0">
// //                 {allEmpOpen ? "Show less" : `Show all · ${empHidden} more`}
// //                 <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${allEmpOpen ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
// //               </button>
// //             )}
// //           </div>
// //         </section>

// //         {/* ── Right side ── */}
// //         <main className="min-w-0">
// //           {!emp ? null : (
// //             <>
// //               {/* ── Statistics card ── */}
// //               <section className="relative mb-5 overflow-hidden rounded-[20px] border border-[#DCEBE2] bg-[#F1F8F4] px-5 pt-5 text-[#16221D] sm:px-6">
// //                 <span className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[#CFE6D8]" aria-hidden="true" />
// //                 <span className="pointer-events-none absolute -top-8 right-8 h-40 w-40 rounded-full border border-[#DCEEE3]" aria-hidden="true" />
// //                 <div className="relative flex flex-wrap items-center gap-4">
// //                   <span className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full text-base font-bold ${ALL ? "bg-white text-[#2F6B4F] ring-1 ring-[#CFE6D8]" : "bg-white text-[#2F6B4F] ring-1 ring-[#CFE6D8]"}`} aria-hidden="true">
// //                     {ALL ? "All" : initials(me?.name)}
// //                   </span>
// //                   <div className="min-w-0 flex-1">
// //                     <p className="truncate text-[19px] font-semibold capitalize tracking-tight">{ALL ? <span className="normal-case">All employees</span> : String(me?.name || "").toLowerCase()}</p>
// //                     <p className="mt-0.5 truncate text-[12.5px] text-[#5E7268]">{ALL ? "Pick an employee above to see only theirs" : [me?.employeeId, me?.role, me?.status && me.status !== "Active" ? me.status : ""].filter(Boolean).join(" · ")} · {periodText}</p>
// //                   </div>
// //                   {tabs.length > 1 && (
// //                     <div className="flex w-full flex-wrap gap-1 rounded-xl bg-[#E2EFE7] p-1 sm:w-auto sm:flex-nowrap sm:overflow-x-auto" role="tablist">
// //                       {tabs.map((k) => (
// //                         <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
// //                           className={`flex-1 whitespace-nowrap rounded-[9px] px-3.5 py-1.5 text-[12.5px] font-semibold transition sm:flex-none ${tab === k ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(31,90,64,.15)]" : "text-[#5E7268] hover:text-[#1F5A40]"}`}>
// //                           {k === "tickets" ? "Tickets" : k === "bookings" ? "Tour bookings" : k === "tasks" ? "Tasks" : "FIT"}
// //                         </button>
// //                       ))}
// //                     </div>
// //                   )}
// //                 </div>
// //                 {showStats ? (
// //                   <div className="relative mt-5 grid grid-cols-2 border-t border-[#DCEBE2] sm:grid-cols-4 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
// //                     {statCards.map((c, i) => {
// //                       const on = card === c.key;
// //                       const first = i === 0;
// //                       return (
// //                         <button key={c.label} type="button" onClick={() => setCard(c.key)} aria-pressed={on} title={c.label}
// //                           className={`relative min-w-0 px-4 pb-4 pt-4 text-left transition hover:bg-white/60 ${first ? "col-span-2 sm:col-span-1 lg:pl-0" : "border-l border-[#DCEBE2]"} ${first ? "" : ""}`}>
// //                           <span className="flex items-center gap-1.5 truncate text-xs text-[#5E7268]">
// //                             {!first && <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: statDot(c) }} aria-hidden="true" />}
// //                             <span className="truncate">{first ? `Total ${tab === "tickets" ? "tickets" : tab === "fit" ? "enquiries" : "bookings"}` : c.label.replace(/\s*\(.*\)$/, "")}</span>
// //                           </span>
// //                           <span className="mt-1.5 block text-[28px] font-bold leading-tight tracking-tight tabular-nums text-[#16221D]">{statCount(c.key)}</span>
// //                           {first && (
// //                             <>
// //                               <span className="mt-2 block h-1 overflow-hidden rounded-full bg-[#DCEBE2]"><span className="block h-full rounded-full bg-[#4FA77A]" style={{ width: `${donePct}%` }} /></span>
// //                               <span className="mt-1.5 block text-[11.5px] text-[#5E7268]">{donePct}% {doneLabel}</span>
// //                             </>
// //                           )}
// //                           {on && <span className={`absolute bottom-0 h-[3px] rounded-t bg-[#2F8F5B] ${first ? "left-4 right-4 lg:left-0" : "left-4 right-4"}`} aria-hidden="true" />}
// //                         </button>
// //                       );
// //                     })}
// //                   </div>
// //                 ) : <div className="h-5" />}
// //               </section>

// //               {/* ── Views (ticket page / FIT page maadhiri) ── */}
// //               {((!ALL && (tab === "tickets" || tab === "fit")) || (ALL && tab === "tickets")) && (
// //                 <div className="mb-3 flex flex-wrap gap-0.5 rounded-[10px] bg-[#E9EEEB] p-1 sm:inline-flex">
// //                   {(tab === "tickets" ? (ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS) : FIT_VIEWS).map((v) => (
// //                     <button key={v.key} type="button" onClick={() => setView(v.key)}
// //                       className={`whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-semibold transition ${view === v.key ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-[#66736D] hover:text-[#1F5A40]"}`}>
// //                       {String(v.label).replace(/^[^A-Za-z]+/, "")}
// //                     </button>
// //                   ))}
// //                 </div>
// //               )}
// //               {!ALL && tab === "fit" && (
// //                 <p className="-mt-1 mb-3 text-xs text-[#66736D]">{FIT_VIEWS.find((v) => v.key === view)?.hint}</p>
// //               )}

// //               {/* ── Edit history (oru employee) ── */}
// //               {tab === "tasks" ? (
// //                 <TaskAnalyticsTab
// //                   backendUrl={backendUrl}
// //                   aToken={aToken}
// //                   staffId={ALL ? "" : me?.staffId || ""}
// //                   staffLabel={me?.name || ""}
// //                   from={from}
// //                   to={to}
// //                   refreshKey={refreshKey}
// //                   onPickEmployee={(sid) => {
// //                     const e = employees.find((x) => String(x.staffId) === String(sid));
// //                     if (e) setEmp(e.key);
// //                     else toast.info("This employee is not in the list above.");
// //                   }}
// //                 />
// //               ) : tab === "tickets" && view === "Edits" ? (
// //                 <EditHistoryPanel backendUrl={backendUrl} aToken={aToken} staffId={ALL ? "" : me?.staffId} all={ALL} from={from} to={to} refreshKey={refreshKey} />
// //               ) : loading || !list ? (
// //                 <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
// //               ) : (
// //                 <>
// //                   {tab === "bookings" && (
// //                     <>
// //                       <div className="mb-4 grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden rounded-2xl border border-[#E4EAE6] bg-white lg:grid-cols-5 lg:divide-y-0">
// //                         <Money label="Advance received" value={sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`} tone="text-green-700" />
// //                         <Money label="Balance received" value={sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`} tone="text-green-700" />
// //                         <Money label="GV cancellation" value={sum(CB, (b) => b.gvCancellation)} />
// //                         <Money label="IRCTC cancellation" value={sum(CB, (b) => b.irctcCancellation)} />
// //                         <Money label="Refund" value={sum(CB, (b) => b.refund)} />
// //                       </div>
// //                     </>
// //                   )}
// //                   {tab === "fit" && (
// //                     <>
// //                       <div className="mb-4 grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden rounded-2xl border border-[#E4EAE6] bg-white lg:grid-cols-4 lg:divide-y-0">
// //                         <Money label="Sales value (accepted)" value={sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)} tone="text-green-700" />
// //                         <Money label="Cancellation charge" value={sum(CB, (e) => e.cancellationCharge)} sub={`${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`} tone="text-rose-700" />
// //                         {CB.some((e) => "gvVinoth" in e) && (
// //                           <>
// //                             <Money label="GV share" value={sum(CB, (e) => e.gvVinoth)} sub={`${CB.filter((e) => e.gvVinoth > 0).length} enquiries`} tone="text-indigo-700" />
// //                             <Money label="GV savings" value={sum(CB, (e) => e.gvGiridhar)} sub={`${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`} tone="text-indigo-700" />
// //                           </>
// //                         )}
// //                       </div>
// //                     </>
// //                   )}

// //                   {/* ── List ── */}
// //                   <div className="overflow-hidden rounded-[18px] border border-[#E4EAE6] bg-white">
// //                     <div className="flex flex-wrap items-center gap-3 px-5 py-4">
// //                       <p className="mr-1 whitespace-nowrap text-[15px] font-semibold text-[#16221D]">{tab === "tickets" ? "Tickets" : tab === "bookings" ? "Tour bookings" : "FIT enquiries"}</p>
// //                       <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "tickets" ? "Search ticket no, subject, TNR, description" : tab === "bookings" ? "Search TNR, tour, customer" : "Search FIT code, name, place"} className={`w-full min-w-0 basis-full sm:basis-0 sm:flex-1 sm:min-w-[14rem] ${inputCls}`} />
// //                       {(card || q || anyCol) && <button type="button" onClick={() => { setCard(""); setQ(""); setCf({}); }} className="text-xs font-semibold text-red-600 hover:underline">Clear all</button>}
// //                       <span className="text-xs text-gray-500">Showing {rows.length}</span>
// //                       <button
// //                         type="button"
// //                         onClick={downloadPdf}
// //                         disabled={!rows.length}
// //                         className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-[#1F5A40] hover:text-[#1F5A40] disabled:cursor-not-allowed disabled:opacity-50"
// //                       >
// //                         <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
// //                         Download PDF
// //                       </button>
// //                     </div>
// //                     {rows.length === 0 ? (
// //                       <p className="px-4 py-10 text-center text-sm text-gray-500">Nothing here.</p>
// //                     ) : tab === "tickets" ? (
// //                       <>
// //                         {mobileFilters()}
// //                         {/* Mobile / tablet — cards */}
// //                         <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
// //                           {rows.map((t) => {
// //                             const open = openId === t._id;
// //                             return (
// //                               <li key={t._id} onClick={() => toggleCard(t._id)} aria-expanded={open} className={cardCls(open)}>
// //                                 <div className="flex items-center justify-between gap-2">
// //                                   <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{t.ticketNo || "—"}</span>
// //                                   <span className="flex flex-wrap items-center justify-end gap-1.5"><Pill s={t.status} /><PrioBadge t={t} /><Chevron open={open} /></span>
// //                                 </div>
// //                                 <p className={`mt-1.5 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{t.subject}</p>
// //                                 <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-gray-600">
// //                                   <span><span className="text-gray-500">Raised </span>{fmtDate(t.createdAt)}</span>
// //                                   <EtaInline t={t} />
// //                                 </div>
// //                                 {open && (
// //                                   <div className="mt-2.5 space-y-1.5 rounded-xl bg-gray-50 p-3 text-xs">
// //                                     <p><span className="text-gray-500">Type </span><b>{t.queryType || "—"}</b>{t.tnr ? <> · <span className="text-gray-500">TNR </span><b>{t.tnr}</b></> : null}</p>
// //                                     <p><span className="text-gray-500">Raised by </span><b>{t.raisedBy || "—"}</b></p>
// //                                     <p><span className="text-gray-500">Raised to </span><b>{t.raisedTo || "—"}</b></p>
// //                                     <div>
// //                                       <p className="text-gray-500">Description</p>
// //                                       <p className="mt-0.5 whitespace-pre-line break-words text-gray-800">{t.description?.trim() || "No description"}</p>
// //                                     </div>
// //                                   </div>
// //                                 )}
// //                               </li>
// //                             );
// //                           })}
// //                         </ul>
// //                         {/* Desktop mattum — table */}
// //                         <div className="hidden xl:block">
// //                           <table className="fr w-full table-fixed text-left text-sm">
// //                             <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
// //                               {head("date", "w-[84px]")}{head("ticketNo", "w-28")}{head("ticket")}{head("raisedBy", "w-[16%]")}
// //                               {head("raisedTo", "w-[12%]")}{head("eta", "w-32")}{head("status", "w-32")}
// //                             </tr></thead>
// //                             <tbody>
// //                               {rows.map((t) => (
// //                                 <tr key={t._id}>
// //                                   <td><DateTile d={t.createdAt} /></td>
// //                                   <td className="px-3 py-3.5"><span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{t.ticketNo || "—"}</span></td>
// //                                   <td className="px-4"><p className="truncate text-[13.5px] font-semibold text-slate-900">{t.subject}</p><p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500"><span className="truncate">{t.queryType}{t.tnr ? ` · TNR ${t.tnr}` : ""}</span><span className="text-slate-300">·</span><PrioBadge t={t} /></p>{t.description?.trim() && <p className="mt-1 line-clamp-2 whitespace-pre-line break-words text-xs text-gray-700" title={t.description.trim()}>{t.description.trim()}</p>}</td>
// //                                   <td className="px-3" title={t.raisedBy}>{t.raisedBy ? <span className="flex min-w-0 items-center gap-2"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${avTone(t.raisedBy)}`} aria-hidden="true">{initials(t.raisedBy)}</span><span className="truncate text-[13px] text-slate-800">{t.raisedBy}</span></span> : "—"}</td>
// //                                   <td className="truncate px-3 text-[13px]" title={t.raisedTo}>{t.raisedTo || "—"}</td>
// //                                   <td className="px-3"><EtaCell t={t} /></td>
// //                                   <td className="px-3"><Pill s={t.status} /></td>
// //                                 </tr>
// //                               ))}
// //                             </tbody>
// //                           </table>
// //                         </div>
// //                       </>
// //                     ) : tab === "bookings" ? (
// //                       <>
// //                         {mobileFilters("lg")}
// //                         {/* Mobile / tablet — cards */}
// //                         <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
// //                           {rows.map((b, i) => {
// //                             const id = `${b.tnr}-${i}`;
// //                             const open = openId === id;
// //                             return (
// //                               <li key={id} onClick={() => toggleCard(id)} aria-expanded={open} className={cardCls(open)}>
// //                                 <div className="flex items-center justify-between gap-2">
// //                                   <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{b.tnr || "—"}</span>
// //                                   <span className="flex items-center gap-1.5">{b.requestedTr > 0 && <span className="text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</span>}<Pill s={b.state} /><Chevron open={open} /></span>
// //                                 </div>
// //                                 <p className={`mt-1 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{b.tour}</p>
// //                                 <p className="text-xs text-gray-500">{b.customer || "—"} · {paxOf(b).a} pax{paxExtra(paxOf(b)) ? ` (${paxExtra(paxOf(b))})` : ""} · {fmtDate(b.bookingDate)}{ALL ? ` · ${nameOf(b.empKey)}` : ""}</p>
// //                                 {open && (
// //                                   <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
// //                                     <MoneyLine label="Advance" v={b.advance} />
// //                                     <MoneyLine label="Balance" v={b.balance} />
// //                                     <Kv label="GV cancel" v={b.gvCancellation} />
// //                                     <Kv label="IRCTC cancel" v={b.irctcCancellation} />
// //                                     <Kv label="Refund" v={b.refund} />
// //                                   </div>
// //                                 )}
// //                               </li>
// //                             );
// //                           })}
// //                         </ul>
// //                         {/* Desktop — compact table (Advance + Balance oru column; GV / IRCTC / Refund oru column) */}
// //                         <div className="hidden xl:block">
// //                           <table className="fr w-full table-fixed text-left text-sm">
// //                             <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
// //                               {head("tnr", "w-40")}
// //                               {head("tour")}
// //                               {ALL && head("by", "w-[14%]")}
// //                               {head("pax", "w-24")}
// //                               {head("pay", "w-[20%]")}
// //                               {head("canc", "w-[15%]")}
// //                               {head("status", "w-36")}
// //                             </tr></thead>
// //                             <tbody>
// //                               {rows.map((b, i) => (
// //                                 <tr key={`${b.tnr}-${i}`}>
// //                                   <td className="px-3"><span className="flex items-center gap-2.5"><DateTile d={b.bookingDate} /><span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{b.tnr || "—"}</span></span></td>
// //                                   <td className="px-3 py-2.5"><p className="truncate font-semibold text-gray-900" title={b.tour}>{b.tour}</p><p className="truncate text-xs text-gray-500" title={b.customer}>{b.customer || "—"}</p></td>
// //                                   {ALL && <td className="truncate px-3 py-2.5 text-xs font-semibold" title={nameOf(b.empKey)}>{nameOf(b.empKey)}</td>}
// //                                   <td className="px-3 py-2.5"><p className="font-semibold">{paxOf(b).a}</p>{paxOf(b).c > 0 && <p className="text-[11px] text-amber-700">{paxOf(b).c} cancelled</p>}{paxOf(b).r > 0 && <p className="text-[11px] text-red-600">{paxOf(b).r} rejected</p>}</td>
// //                                   <td className="px-3 py-2.5 text-xs"><MoneyLine label="Adv" v={b.advance} /><MoneyLine label="Bal" v={b.balance} /></td>
// //                                   <td className="px-3 py-2.5 text-xs">
// //                                     {b.gvCancellation || b.irctcCancellation || b.refund ? (
// //                                       <><Kv label="GV" v={b.gvCancellation} /><Kv label="IRCTC" v={b.irctcCancellation} /><Kv label="Refund" v={b.refund} /></>
// //                                     ) : <span className="text-gray-400">—</span>}
// //                                   </td>
// //                                   <td className="px-3"><Pill s={b.state} />{b.requestedTr > 0 && <p className="mt-1 text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</p>}</td>
// //                                 </tr>
// //                               ))}
// //                             </tbody>
// //                           </table>
// //                         </div>
// //                         {/* Total — ellaa screen ku um */}
// //                         <div className="grid grid-cols-2 gap-x-4 gap-y-1 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-xs sm:grid-cols-3 lg:grid-cols-6">
// //                           <p className="col-span-2 text-sm font-bold sm:col-span-3 lg:col-span-1">Total · {rows.length} bookings<span className="block text-xs font-semibold text-gray-600">{sum(rows, (b) => paxOf(b).a)} active pax · {sum(rows, (b) => paxOf(b).c)} cancelled · {sum(rows, (b) => paxOf(b).r)} rejected</span></p>
// //                           <Kv label="Advance paid" v={sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} bold />
// //                           <Kv label="Balance paid" v={sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} bold />
// //                           <Kv label="GV cancel" v={sum(rows, (b) => b.gvCancellation)} bold />
// //                           <Kv label="IRCTC cancel" v={sum(rows, (b) => b.irctcCancellation)} bold />
// //                           <Kv label="Refund" v={sum(rows, (b) => b.refund)} bold />
// //                         </div>
// //                       </>
// //                     ) : (
// //                       <>
// //                         {mobileFilters("lg")}
// //                         {/* Mobile / tablet — cards */}
// //                         <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
// //                           {rows.map((e) => {
// //                             const open = openId === e._id;
// //                             return (
// //                               <li key={e._id} onClick={() => toggleCard(e._id)} aria-expanded={open} className={cardCls(open)}>
// //                                 <div className="flex items-center justify-between gap-2">
// //                                   <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{e.fitCode || "—"}</span>
// //                                   <span className="flex items-center gap-1.5"><StagePill s={e.stage} /><Chevron open={open} /></span>
// //                                 </div>
// //                                 <p className="mt-1.5 truncate font-semibold text-gray-900">{e.name}</p>
// //                                 <p className="truncate text-xs text-gray-600"><b className="font-semibold text-slate-800">{e.destination || "—"}</b>{duration(e) ? ` · ${duration(e)}` : ""} · {e.travelDate ? fmtDate(e.travelDate) : "No date"}</p>
// //                                 {open && (
// //                                   <>
// //                                     {e.mobile && <p className="mt-1.5 text-xs text-gray-500">📞 {e.mobile}</p>}
// //                                     <p className="mt-1 text-xs text-gray-600">Raised by <b className="text-gray-900">{raiserName(e)}</b></p>
// //                                     <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
// //                                       <p><span className="text-gray-500">Enquired </span>{fmtDate(e.createdAt)}</p>
// //                                       {e.pickupDate && <p><span className="text-gray-500">Pickup </span><b className="text-red-600">{fmtDate(e.pickupDate)}</b></p>}
// //                                       {e.salesValue > 0 && <p><span className="text-gray-500">Sales </span><b className="text-green-700">{inr(e.salesValue)}</b></p>}
// //                                       {e.cancellationCharge > 0 && <p><span className="text-gray-500">Cancellation </span><b className="text-rose-700">{inr(e.cancellationCharge)}</b></p>}
// //                                       {e.pax > 0 && <p><span className="text-gray-500">Pax </span>{e.pax}</p>}
// //                                     </div>
// //                                     <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
// //                                       <ZoneChips zones={e.zones} />
// //                                       {!ALL && view === "fwdBy" && <span>Forwarded to <b>{fwdNames(e.fwdOut)}</b></span>}
// //                                       {!ALL && view === "fwdTo" && <span>Forwarded by <b>{fwdNames(e.fwdIn)}</b></span>}
// //                                       {fitExtra.length > 0 && <span>Currently handled by <b>{ownerName(e)}</b></span>}
// //                                       {e.lastBy && <span className="text-gray-500">{ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-800">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b></span>}
// //                                     </div>
// //                                   </>
// //                                 )}
// //                               </li>
// //                             );
// //                           })}
// //                         </ul>
// //                         {/* Desktop mattum — table */}
// //                         <div className="hidden xl:block">
// //                           <table className="fr w-full table-fixed text-left text-sm">
// //                             <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
// //                               {head("code", "w-[17%]")}{head("name", "w-[16%]")}{head("trip")}
// //                               {visibleCols.filter((id) => ["fto", "fby", "with"].includes(id)).map((id) => head(id, "w-[13%]"))}
// //                               {head("value", "w-[11%]")}{head("stage", "w-[16%]")}
// //                             </tr></thead>
// //                             <tbody>
// //                               {rows.map((e) => (
// //                                 <tr key={e._id}>
// //                                   <td className="px-3 py-3">
// //                                     <span className="flex items-center gap-2.5"><DateTile d={e.createdAt} /><span className="min-w-0"><span className="block text-xs font-medium tabular-nums tracking-wide text-slate-500">{e.fitCode || "—"}</span>
// //                                       <span className="block truncate text-[11px] text-gray-500" title={raiserName(e)}>by <b className="text-gray-700">{raiserName(e)}</b></span></span></span>
// //                                   </td>
// //                                   <td className="px-3 py-3">
// //                                     <p className="truncate font-semibold text-gray-900" title={e.name}>{e.name || "—"}</p>
// //                                     <p className="truncate text-xs text-gray-500">{[e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")}</p>
// //                                   </td>
// //                                   <td className="px-3 py-3">
// //                                     <p className="truncate"><b className="font-semibold text-slate-800">{e.destination || "—"}</b><span className="text-xs text-gray-500">{duration(e) ? ` · ${duration(e)}` : ""}</span></p>
// //                                     <p className="truncate text-xs text-gray-600">{e.travelDate ? fmtDate(e.travelDate) : "No date"}{e.pickupDate && <span className="font-semibold text-red-600"> · {fmtDate(e.pickupDate)}</span>}</p>
// //                                     {e.zones?.length > 0 && <div className="mt-1"><ZoneChips zones={e.zones} /></div>}
// //                                   </td>
// //                                   {!ALL && view === "fwdBy" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdOut)}</td>}
// //                                   {!ALL && view === "fwdTo" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdIn)}</td>}
// //                                   {fitExtra.length > 0 && <td className={`truncate px-3 py-3 text-xs font-semibold ${e.ownerKey ? "text-gray-900" : "text-gray-400"}`} title={ownerName(e)}>{ownerName(e)}</td>}
// //                                   <td className="px-3 py-3 text-xs">
// //                                     {e.salesValue || e.cancellationCharge ? (
// //                                       <>
// //                                         {e.salesValue > 0 && <p className="font-semibold text-green-700">{inr(e.salesValue)}</p>}
// //                                         {e.cancellationCharge > 0 && <p className="font-semibold text-rose-700">−{inr(e.cancellationCharge)} <span className="font-normal text-gray-500">cancel</span></p>}
// //                                       </>
// //                                     ) : <span className="text-gray-400">—</span>}
// //                                   </td>
// //                                   <td className="px-3">
// //                                     <StagePill s={e.stage} />
// //                                     {e.lastBy && (
// //                                       <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-gray-500" title={`${ACTION_LABEL[e.lastBy.action] || "Updated"} by ${e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}`}>
// //                                         {ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-700">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b> · {fmtDate(e.lastBy.at)}
// //                                       </p>
// //                                     )}
// //                                   </td>
// //                                 </tr>
// //                               ))}
// //                             </tbody>
// //                           </table>
// //                         </div>
// //                         <div className="flex flex-wrap justify-between gap-2 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold">
// //                           <span>Total · {rows.length} enquiries</span><span className="flex flex-wrap gap-x-4"><span className="text-green-700">Sales value {inr(sum(rows.filter(isSale), (e) => e.salesValue))}</span><span className="text-rose-700">Cancellation {inr(sum(rows, (e) => e.cancellationCharge))}</span></span>
// //                         </div>
// //                       </>
// //                     )}
// //                   </div>
// //                 </>
// //               )}
// //             </>
// //           )}
// //         </main>
// //       </div>
// //     </div>
// //   );
// // };

// // export default EmployeePerformance;


// // ════════════════════════════════════════════════════════════════
// //  EmployeePerformance.jsx — Admin panel (CEO tab) — SIMPLE scorecard
// //  Mela oru employee select → avangaludhu mattum:
// //    Tickets  : Raise / View Tickets page la varra adhe status cards + tabs
// //    Bookings : Tour Bookings maadhiri status + amount cards
// //    FIT      : FIT Enquiries page la varra stage cards (FitPerformance.jsx la)
// //  Card click pannaa keezha list andha status ku filter aagum.
// //  API: GET /api/touradmin/<api>?tab=&employee=&from=&to=
// // ════════════════════════════════════════════════════════════════
// import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
// import axios from "axios";
// import { ColumnFilter } from "../../components/TicketFilters"; // ticket page la irukkura header funnel filter
// import { toast } from "react-toastify";
// import { TourAdminContext } from "../../context/TourAdminContext"; // ⚙️ path check pannunga

// // ─── Dates ───
// const pad = (n) => String(n).padStart(2, "0");
// const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// const PRESETS = [
//   { key: "all", label: "All time", range: () => ["", ""] },
//   { key: "month", label: "This month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth(), 1)), ymd(t)]; } },
//   { key: "last", label: "Last month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth() - 1, 1)), ymd(new Date(t.getFullYear(), t.getMonth(), 0))]; } },
//   { key: "year", label: "This year", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), 0, 1)), ymd(t)]; } },
// ];
// const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
// const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

// // ─── Table style — Zoho / Keka maadhiri ore bordered table, header grey band, row hover ───
// const FR_CSS = `
// .fr { border-collapse: collapse; }
// .fr thead th { background: #FAFBFA; border-top: 1px solid #EEF2EF; border-bottom: 1px solid #EEF2EF; padding-top: 11px; padding-bottom: 11px; font-weight: 600; color: #8A968F; font-size: 11.5px; white-space: nowrap; }
// .fr thead th:first-child, .fr tbody td:first-child { padding-left: 20px; }
// .fr thead th:last-child, .fr tbody td:last-child { padding-right: 20px; }
// .fr tbody td { border-bottom: 1px solid #F1F4F2; padding-top: 15px; padding-bottom: 15px; color: #33413A; vertical-align: middle; }
// .fr tbody tr:last-child td { border-bottom: 0; }
// .fr tbody tr:hover td { background: #F7FAF8; }
// `;
// // Status pill — mella background + dot
// const TAG_DOT = { red: "bg-rose-500", blue: "bg-blue-500", green: "bg-green-500", amber: "bg-amber-500", violet: "bg-violet-500", gray: "bg-slate-400", orange: "bg-orange-500", yellow: "bg-yellow-500", teal: "bg-teal-500" };
// const TAG_BG = { red: "bg-rose-50 text-rose-700", blue: "bg-blue-50 text-blue-700", green: "bg-green-50 text-green-700", amber: "bg-amber-50 text-amber-700", violet: "bg-violet-50 text-violet-700", gray: "bg-slate-100 text-slate-600", orange: "bg-orange-50 text-orange-700", yellow: "bg-yellow-50 text-yellow-800", teal: "bg-teal-50 text-teal-700" };
// const Tag = ({ tone = "gray", children, title }) => (
//   <span title={title} className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-2 pr-2.5 text-xs font-semibold ${TAG_BG[tone] || TAG_BG.gray}`}>
//     <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TAG_DOT[tone] || TAG_DOT.gray}`} aria-hidden="true" />{children}
//   </span>
// );
// const STATUS_TONE = {
//   open: "blue", pickup: "violet", processing: "amber", close: "green", reject: "red",
//   active: "green", unverified: "gray", completed: "yellow", cancelRequested: "orange", cancelled: "red", tripCancelled: "red", rejected: "violet",
//   Pending: "gray", "Picked up": "blue", "Rate shared": "yellow", Accepted: "green", Closed: "gray", Cancelled: "red", Rejected: "red",
// };

// // ─── Status cards (ticket page / FIT page la irukkura adhe colours) ───
// const TICKET_CARDS = [
//   { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
//   { key: "open", label: "Open", cls: "border-sky-300 text-sky-800" },
//   { key: "pickup", label: "Picked up", cls: "border-violet-300 text-violet-800" },
//   { key: "processing", label: "Processing", cls: "border-amber-300 text-amber-800" },
//   { key: "close", label: "Closed", cls: "border-green-400 text-green-800" },
//   { key: "reject", label: "Rejected", cls: "border-red-300 text-red-700" },
// ];
// const TICKET_VIEWS = [
//   { key: "Assigned", label: "Assigned to them" },
//   { key: "Raised", label: "Raised by them" },
//   { key: "Forwarded", label: "Forwarded by them" },
//   { key: "Edits", label: "✏️ Edit history" }, // avanga panna ticket edits (Raise Ticket → Edit History maadhiri)
// ];
// // All employees → Tickets / ellaa employees oda full edit history
// const ALL_TICKET_VIEWS = [
//   { key: "Assigned", label: "🎫 All tickets" },
//   { key: "Edits", label: "✏️ Edit history (all employees)" },
// ];
// const BOOKING_CARDS = [
//   { key: "", label: "Total bookings", cls: "border-slate-300 text-slate-900" },
//   { key: "unverified", label: "Unverified", cls: "border-gray-400 text-gray-700" },
//   { key: "active", label: "Active (Advance only paid)", cls: "border-green-400 text-green-800" },
//   { key: "completed", label: "Completed (Booking completed)", cls: "border-yellow-400 text-yellow-800" },
//   { key: "cancelled", label: "Fully cancelled", cls: "border-red-300 text-red-700" },
//   { key: "tripCancelled", label: "Trip cancelled", cls: "border-rose-300 text-rose-700" },
//   { key: "rejected", label: "Rejected", cls: "border-purple-300 text-purple-700" },
// ];
// const FIT_CARDS = [
//   { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
//   { key: "Pending", label: "Pending", cls: "border-orange-300 text-orange-800" },
//   { key: "Picked up", label: "Pickup", cls: "border-sky-300 text-sky-800" },
//   { key: "Rate shared", label: "Rate shared", cls: "border-yellow-300 text-yellow-800" },
//   { key: "Accepted", label: "Accepted", cls: "border-green-400 text-green-800" },
//   { key: "Closed", label: "Closed", cls: "border-slate-400 text-slate-700" },
//   { key: "Cancelled", label: "Cancelled", cls: "border-rose-300 text-rose-800" },
//   { key: "Rejected", label: "Rejected", cls: "border-red-300 text-red-700" },
// ];
// const FIT_VIEWS = [
//   { key: "now", label: "Currently handling", hint: "Enquiries with this employee right now." },
//   { key: "fwdBy", label: "Forwarded by them", hint: "Enquiries this employee forwarded to someone else." },
//   { key: "fwdTo", label: "Forwarded to them", hint: "Enquiries someone else forwarded to this employee." },
// ];
// const STATUS_PILL = {
//   open: ["Open", "bg-blue-50 text-blue-700"], pickup: ["Picked up", "bg-violet-50 text-violet-700"], processing: ["Processing", "bg-amber-50 text-amber-800"],
//   close: ["Closed", "bg-green-50 text-green-700"], reject: ["Rejected", "bg-red-50 text-red-700"],
//   active: ["Active", "bg-green-50 text-green-700"], unverified: ["Unverified", "bg-gray-100 text-gray-700"], completed: ["Completed", "bg-yellow-50 text-yellow-800"],
//   cancelRequested: ["Cancellation requested", "bg-orange-50 text-orange-700"], cancelled: ["Fully cancelled", "bg-red-50 text-red-700"], tripCancelled: ["Trip cancelled", "bg-rose-50 text-rose-700"], rejected: ["Rejected", "bg-purple-50 text-purple-700"],
// };
// // Pax — Active (cancellation request um serthu) / Cancelled (trip cancel um) / Rejected thani thani
// const paxOf = (b) => {
//   const c = b.cancelledTr || 0, r = b.rejectedTr || 0;
//   const a = b.activeTr != null ? (b.activeTr || 0) + (b.requestedTr || 0) : Math.max(0, (b.travellers || 0) - c - r);
//   return { a, c, r };
// };
// const paxExtra = ({ c, r }) => [c ? `${c} cancelled` : "", r ? `${r} rejected` : ""].filter(Boolean).join(" · ");
// // FIT — stage pill + "by …" (FIT Enquiries page maadhiri)
// const STAGE_PILL = {
//   Pending: "bg-gray-100 text-gray-700", "Picked up": "bg-sky-50 text-sky-700", "Rate shared": "bg-yellow-50 text-yellow-800",
//   Accepted: "bg-green-50 text-green-700", Closed: "bg-slate-100 text-slate-700", Cancelled: "bg-rose-50 text-rose-700", Rejected: "bg-red-50 text-red-700",
// };
// const StagePill = ({ s }) => <Tag tone={STATUS_TONE[s]}>{s}</Tag>;
// const ACTION_LABEL = { created: "Created", pickedUp: "Picked up", rateShared: "Rate shared", accepted: "Accepted", closed: "Closed", cancelled: "Cancelled", rejected: "Rejected", reopened: "Reopened", forwarded: "Forwarded" };
// const duration = (e) => (e.days ? `${e.days}D${e.nights != null ? `/${e.nights}N` : ""}` : "");
// const ZoneChips = ({ zones }) => (zones?.length
//   ? <div className="flex flex-wrap gap-1">{zones.map((z) => <span key={z} className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">{z}</span>)}</div>
//   : <span className="text-gray-400">—</span>);
// // Kaasu received — Active bookings mattum
// const countsMoney = (b) => b.state === "active" || b.state === "completed"; // Active + Completed mattum
// // FIT sales value — Accepted + Closed mattum (mela card maadhiriye; Cancelled / Rejected sales count aagaadhu)
// const isSale = (e) => e.stage === "Accepted" || e.stage === "Closed";
// // ─── Ticket Priority + ETA (Raise / View Tickets page maadhiri) ───
// const PRIO = { low: ["Low", "bg-slate-50 text-slate-600 ring-slate-200", "#F1F5F9", "#475569"], medium: ["Medium", "bg-amber-50 text-amber-700 ring-amber-200", "#FFFBEB", "#B45309"], high: ["High", "bg-rose-50 text-rose-700 ring-rose-200", "#FFF1F2", "#BE123C"] };
// const prioOf = (t) => (PRIO[t?.priority] ? t.priority : "low");
// const dayStr = (d) => { const x = new Date(d); return isNaN(x) ? "" : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
// const etaOf = (t) => {
//   if (!t?.etaDate) return null;
//   const day = dayStr(t.etaDate); if (!day) return null;
//   const d0 = new Date(`${day}T00:00:00`);
//   const diff = Math.round((d0 - new Date(`${dayStr(new Date())}T00:00:00`)) / 86400000);
//   const date = d0.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
//   const wd = d0.toLocaleDateString("en-IN", { weekday: "short" });
//   if (["close", "reject"].includes(t.status)) return { date, wd, rel: "", cls: "bg-gray-50 text-gray-500 ring-gray-200", c: ["#F9FAFB", "#6B7280"] };
//   if (diff < 0) return { date, wd, rel: `${-diff}d overdue`, cls: "bg-red-600 text-white ring-red-600", c: ["#DC2626", "#FFFFFF"] };
//   if (diff === 0) return { date, wd, rel: "Today", cls: "bg-orange-100 text-orange-800 ring-orange-300", c: ["#FFEDD5", "#9A3412"] };
//   if (diff === 1) return { date, wd, rel: "Tomorrow", cls: "bg-amber-50 text-amber-800 ring-amber-200", c: ["#FFFBEB", "#92400E"] };
//   return { date, wd, rel: `in ${diff}d`, cls: "bg-sky-50 text-sky-700 ring-sky-200", c: ["#F0F9FF", "#0369A1"] };
// };
// const PRIO_TXT = { low: ["text-slate-400", "bg-slate-300"], medium: ["text-amber-700", "bg-amber-500"], high: ["text-orange-700", "bg-orange-600"] };
// const PrioBadge = ({ t }) => {
//   const k = prioOf(t);
//   return <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${PRIO_TXT[k][0]}`}><span className={`h-1.5 w-1.5 rounded-sm ${PRIO_TXT[k][1]}`} aria-hidden="true" />{PRIO[k][0]}</span>;
// };
// // Calendar tile — "Dec / 02" (table la date ku)
// const DateTile = ({ d }) => {
//   const x = d ? new Date(d) : null;
//   if (!x || isNaN(x)) return <span className="text-slate-300">—</span>;
//   return (
//     <span className="inline-flex w-11 shrink-0 flex-col overflow-hidden rounded-lg border border-[#DCEBE2] bg-white text-center leading-none" title={fmtDate(d)}>
//       <span className="bg-[#EAF5EE] py-0.5 text-[10px] font-semibold text-[#2F6B4F]">{x.toLocaleDateString("en-IN", { month: "short" })}</span>
//       <span className="py-1 text-[15px] font-bold tabular-nums text-[#16221D]">{String(x.getDate()).padStart(2, "0")}</span>
//       <span className="pb-0.5 text-[9.5px] text-slate-400">{x.getFullYear()}</span>
//     </span>
//   );
// };
// const REL_TXT = (e) => (e.rel.endsWith("overdue") ? "text-rose-600" : e.rel === "Today" ? "text-orange-600" : e.rel === "Tomorrow" ? "text-amber-600" : "text-slate-400");
// const EtaCell = ({ t }) => {
//   const e = etaOf(t);
//   if (!e) return <span className="text-sm text-slate-300">—</span>;
//   return (
//     <div className="whitespace-nowrap">
//       <p className="text-sm text-slate-800">{e.wd}, {e.date}</p>
//       {e.rel && <p className={`mt-0.5 text-[11px] font-medium ${REL_TXT(e)}`}>{e.rel}</p>}
//     </div>
//   );
// };
// // Mobile / tablet card — ETA ore line la: "ETA Tue, 24 Nov [1d overdue]"
// const EtaInline = ({ t }) => {
//   const e = etaOf(t);
//   if (!e) return null;
//   return (
//     <span className="whitespace-nowrap text-xs text-slate-500">
//       ETA {e.wd}, {e.date}{e.rel && <span className={`font-medium ${REL_TXT(e)}`}> · {e.rel}</span>}
//     </span>
//   );
// };
// const Pill = ({ s }) => {
//   const [t, c] = STATUS_PILL[s] || [s, "bg-gray-100 text-gray-700"];
//   return <Tag tone={STATUS_TONE[s]}>{t}</Tag>;
// };

// // Clickable count card
// // Design: status chip — count oda; select pannaa green fill
// const Card = ({ c, count, active, onClick, money }) => {
//   const tone = c.cls.split(" ").filter((x) => x.startsWith("text-")).join(" ");
//   return (
//     <button type="button" onClick={onClick} aria-pressed={active}
//       className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition ${active ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-800"}`}>
//       {c.key && <span className={`h-2 w-2 shrink-0 rounded-full bg-current ${active ? "text-white" : tone}`} aria-hidden="true" />}
//       <span>{c.label}</span>
//       <span className={`rounded-full px-1.5 text-xs font-semibold tabular-nums ${active ? "bg-white/20 text-white" : count ? "bg-slate-100 text-slate-800" : "bg-slate-50 text-slate-400"}`}>{money ? inr(count) : count}</span>
//     </button>
//   );
// };
// // Advance / Balance — amount + Paid / Pending (Cancellation la adjust aanaa adhu)
// const MoneyLine = ({ label, v }) => (
//   <p className="flex flex-wrap items-baseline gap-x-1">
//     <span className="text-gray-500">{label}</span>
//     {v?.adjusted ? <span className="text-gray-500">Adjusted in cancellation</span>
//       : <><span className="font-semibold tabular-nums text-gray-900">{inr(v?.amount)}</span><span className={`font-semibold ${v?.paid ? "text-green-700" : "text-gray-400"}`}>{v?.paid ? "Paid" : "Pending"}</span></>}
//   </p>
// );
// const Kv = ({ label, v, bold }) => (
//   <p className="flex flex-wrap items-baseline gap-x-1">
//     <span className="text-gray-500">{label}</span>
//     <span className={`tabular-nums ${bold ? "font-bold text-gray-900" : "font-semibold text-gray-800"}`}>{v ? inr(v) : "—"}</span>
//   </p>
// );
// const Money = ({ label, value, sub, tone = "text-gray-900" }) => (
//   <div className="min-w-0 px-4 py-3">
//     <p className="truncate text-xs text-slate-500">{label}</p>
//     <p className={`mt-0.5 text-lg font-semibold tabular-nums ${tone}`}>{inr(value)}</p>
//     {sub && <p className="truncate text-[11px] text-slate-500">{sub}</p>}
//   </div>
// );
// // Employee avatar — peyar vachu ore colour eppovum
// const AV_TONES = ["bg-indigo-100 text-emerald-700", "bg-emerald-100 text-emerald-800", "bg-orange-100 text-orange-800", "bg-pink-100 text-pink-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800"];
// const avTone = (name = "") => AV_TONES[[...String(name)].reduce((n, ch) => n + ch.charCodeAt(0), 0) % AV_TONES.length];
// const initials = (name = "") => String(name || "?").split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// // ─── Edit history — oru employee panna ticket edits (Admin Raise Ticket → Edit History maadhiri) ───
// const EDIT_KIND = {
//   query: ["Ticket edited", "bg-blue-50 text-blue-700"],
//   "reply-edit": ["Reply edited", "bg-violet-50 text-violet-700"],
//   "reply-delete": ["Reply deleted", "bg-red-50 text-red-700"],
// };
// const fmtDT = (d) =>
//   d ? `${new Date(d).toLocaleDateString("en-IN")} ${new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}` : "—";
// const byLabel = (e) => e.staffName || (e.by === "touradmin" ? "Tour admin" : "Admin");

// const EditHistoryPanel = ({ backendUrl, aToken, staffId, all = false, from, to, refreshKey = 0 }) => {
//   const [items, setItems] = useState(null);
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [total, setTotal] = useState(0);
//   const [search, setSearch] = useState("");
//   const [term, setTerm] = useState("");
//   const [hidden, setHidden] = useState({});

//   useEffect(() => { setPage(1); }, [staffId, all, from, to, term]);
//   useEffect(() => {
//     const t = setTimeout(() => setTerm(search.trim()), 400);
//     return () => clearTimeout(t);
//   }, [search]);

//   useEffect(() => {
//     if (!staffId && !all) return;
//     let alive = true;
//     setItems(null);
//     axios
//       .get(`${backendUrl}/api/touradmin/queries/edit-history`, {
//         headers: { aToken },
//         params: { staff: all ? undefined : staffId, page, limit: 10, search: term || undefined, from: from || undefined, to: to || undefined },
//       })
//       .then(({ data }) => {
//         if (!alive) return;
//         if (!data?.success) throw new Error(data?.message || "Failed to load edit history");
//         setItems(data.items || []);
//         setTotalPages(data.totalPages || 1);
//         setTotal(data.total || 0);
//       })
//       .catch((err) => {
//         if (!alive) return;
//         toast.error(err.response?.data?.message || err.message);
//         setItems([]);
//       });
//     return () => { alive = false; };
//   }, [backendUrl, aToken, staffId, all, page, term, from, to, refreshKey]);

//   const edits = (items || []).reduce((n, q) => n + (q.edits?.length || 0), 0);

//   return (
//     <div className="space-y-4">
//       <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4">
//         <input
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           placeholder="Search by ticket no (GVTKT001) or subject"
//           className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
//         />
//         <span className="text-xs text-gray-500">{total} ticket{total !== 1 ? "s" : ""}{items ? ` · ${edits} edit${edits !== 1 ? "s" : ""} on this page` : ""}</span>
//       </div>

//       {!items ? (
//         <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
//       ) : items.length === 0 ? (
//         <p className="rounded-2xl border border-gray-200 bg-white py-10 text-center text-sm text-gray-500">{all ? "No edits by any employee" : "No edits by this employee"}{from || to ? " in this period" : ""}.</p>
//       ) : (
//         items.map((q) => {
//           const isHidden = hidden[q.queryId];
//           return (
//             <div key={q.queryId} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
//               <div className="flex flex-wrap items-start justify-between gap-2 bg-blue-50/60 px-4 py-3">
//                 <div className="min-w-0">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold tracking-wide text-blue-800">{q.ticketNo || "—"}</span>
//                     <Pill s={q.status} />
//                     <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-gray-700">{q.editCount} edit{q.editCount !== 1 ? "s" : ""}</span>
//                   </div>
//                   <p className="mt-1.5 truncate font-semibold text-gray-900">{q.subject}</p>
//                 </div>
//                 <div className="flex items-center gap-3 text-xs text-gray-600">
//                   <span>Last edit {fmtDT(q.lastEditedAt)}</span>
//                   <button type="button" onClick={() => setHidden((h) => ({ ...h, [q.queryId]: !h[q.queryId] }))} className="font-semibold text-blue-600 hover:underline">
//                     {isHidden ? "Show" : "Hide"}
//                   </button>
//                 </div>
//               </div>
//               {!isHidden && (
//                 <ol className="space-y-4 px-4 py-4">
//                   {q.edits.map((e) => {
//                     const [kLabel, kCls] = EDIT_KIND[e.kind] || EDIT_KIND.query;
//                     return (
//                       <li key={e.id} className="relative pl-6">
//                         <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-blue-500" aria-hidden="true" />
//                         <div className="flex flex-wrap items-center gap-2 text-sm">
//                           <span className="font-bold text-gray-900">Edit {e.editNo}</span>
//                           <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${kCls}`}>{kLabel}</span>
//                           <span className="text-gray-500">by <b className="text-gray-800">{byLabel(e)}</b></span>
//                           <span className="text-xs text-gray-500">{fmtDT(e.editedAt)}</span>
//                         </div>
//                         <div className="mt-2 space-y-2 rounded-xl border border-gray-100 p-2">
//                           {(e.changes || []).map((c, i) => (
//                             <div key={i} className="grid gap-2 md:grid-cols-[10rem_1fr_1fr]">
//                               <p className="px-1 py-1 text-sm font-semibold text-gray-700">{c.label}</p>
//                               <div className="rounded-lg bg-red-50 px-3 py-2">
//                                 <p className="text-[11px] font-bold uppercase tracking-wide text-red-700">Before</p>
//                                 <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.before || "—"}</p>
//                               </div>
//                               <div className="rounded-lg bg-green-50 px-3 py-2">
//                                 <p className="text-[11px] font-bold uppercase tracking-wide text-green-700">After</p>
//                                 <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.after || "—"}</p>
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </li>
//                     );
//                   })}
//                 </ol>
//               )}
//             </div>
//           );
//         })
//       )}

//       {totalPages > 1 && (
//         <div className="flex items-center justify-end gap-2 text-sm">
//           <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>
//           <span className="text-gray-600">Page {page} of {totalPages}</span>
//           <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
//         </div>
//       )}
//     </div>
//   );
// };


// // ════════════════════════════════════════════════════════════════
// //  PDF — screen la theriyura list (filters / card / search apply aagi) appadiye A4 landscape la
// //  Employee Performance (Tickets / Bookings) + FIT Performance rendukkum idhe
// // ════════════════════════════════════════════════════════════════
// const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// const PDF_ROWS = { landscape: 10, portrait: 14 }; // oru page ku max rows (perusa irukkura rows na page la fit aagura alavu)
// // Page la irukkura adhe pill colours
// const PDF_PILL = {
//   open: ["#EFF6FF", "#1D4ED8"], pickup: ["#F5F3FF", "#6D28D9"], processing: ["#FFFBEB", "#92400E"], close: ["#F0FDF4", "#15803D"], reject: ["#FEF2F2", "#B91C1C"],
//   active: ["#F0FDF4", "#15803D"], unverified: ["#F3F4F6", "#374151"], completed: ["#FEFCE8", "#854D0E"], cancelRequested: ["#FFF7ED", "#C2410C"],
//   cancelled: ["#FEF2F2", "#B91C1C"], tripCancelled: ["#FFF1F2", "#BE123C"], rejected: ["#FAF5FF", "#7E22CE"],
//   Pending: ["#F3F4F6", "#374151"], "Picked up": ["#F0F9FF", "#0369A1"], "Rate shared": ["#FEFCE8", "#854D0E"], Accepted: ["#F0FDF4", "#15803D"],
//   Closed: ["#F1F5F9", "#334155"], Cancelled: ["#FFF1F2", "#BE123C"], Rejected: ["#FEF2F2", "#B91C1C"],
// };
// // Page cards oda adhe number colour (Tailwind text-* → hex)
// const TW_TEXT = {
//   "slate-900": "#0F172A", "slate-700": "#334155", "sky-800": "#075985", "violet-800": "#5B21B6", "amber-800": "#92400E",
//   "green-800": "#166534", "red-700": "#B91C1C", "gray-700": "#374151", "yellow-800": "#854D0E", "rose-700": "#BE123C",
//   "rose-800": "#9F1239", "purple-700": "#7E22CE", "orange-800": "#9A3412",
// };
// const cardColor = (cls = "") => TW_TEXT[(cls.match(/text-([a-z]+-\d+)/) || [])[1]] || "#111827";
// const pdfPill = (key, label) => {
//   const [bg, fg] = PDF_PILL[key] || ["#F3F4F6", "#374151"];
//   return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`;
// };
// const buildPerfPdfHtml = ({ title, who, period, viewText, filterText, cards, money, head, rows, foot, direct = false, orient = "landscape" }) => {
//   const P = orient === "portrait";
//   const [W, H] = P ? [210, 297] : [297, 210]; // A4 mm
//   const now = new Date();
//   const gen = `${now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} ${now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}`;
//   const colgroup = `<colgroup><col style="width:58px">${head.map((h) => `<col${h[1] ? ` style="width:${h[1]}"` : ""}>`).join("")}</colgroup>`;
//   const thead = `<thead><tr><th class="n">S.No</th>${head.map((h) => `<th${h[2] ? ` class="r"` : ""}>${esc(h[0])}</th>`).join("")}</tr></thead>`;
//   // 2 rows: mela counts, keezha amounts
//   const strip = `<div class="strip">${cards.map((c) => `<div class="card"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span></div>`).join("")}</div>`
//     + (money?.length ? `<div class="strip money">${money.map((c) => `<div class="card m"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span>${c[3] ? `<em>${esc(c[3])}</em>` : ""}</div>`).join("")}</div>` : "");
//   const pageTpl = `<section class="page">
//       <header class="hd">
//         <div><h1>${esc(title)}</h1><div class="sub">${esc(viewText)}</div></div>
//         <div class="who">${esc(who)}<span>${esc(period)}</span></div>
//       </header>
//       <div class="first">${filterText ? `<div class="ft"><b>Filters:</b> ${esc(filterText)}</div>` : ""}${strip}</div>
//       <div class="tw"><table>${colgroup}${thead}<tbody></tbody></table></div>
//       <footer class="pf"><span>Generated on ${esc(gen)}</span><span class="pno"></span></footer>
//     </section>`;
//   // Rows <template> la — browser la alandhu page page ah pirikkum (10 rows / page la fit aagura alavu)
//   return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} - ${esc(who)}</title>
// <style>
//   @page { size: A4 ${P ? "portrait" : "landscape"}; margin: 8mm; }
//   * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
//   body { margin: 0; font-family: "Segoe UI", Roboto, Arial, sans-serif; color: #111827; background: #EEF1F4; font-size: 13.5px; }
//   .bar { position: sticky; top: 0; z-index: 2; display: flex; gap: 8px; justify-content: center; padding: 10px; background: #fff; border-bottom: 1px solid #E5E7EB; }
//   .bar button { border: 0; border-radius: 8px; padding: 8px 18px; font-weight: 600; font-size: 13px; cursor: pointer; background: #16A34A; color: #fff; }
//   .bar button.sec { background: #E5E7EB; color: #374151; }
//   .bar .hint { align-self: center; padding: 8px 14px; border-radius: 8px; background: #FEF3C7; border: 2px solid #F59E0B; color: #92400E; font-size: 15px; font-weight: 700; }
//   .bar .hint b { color: #B91C1C; font-weight: 800; text-decoration: underline; }
//   .page { width: ${W - 16}mm; height: ${H - 17}mm; overflow: hidden; margin: 14px auto; background: #fff; display: flex; flex-direction: column; }
//   @media screen { .page { width: ${W}mm; height: ${H - 1}mm; padding: 8mm; box-shadow: 0 1px 6px rgba(0,0,0,.08); } }
//   ${direct ? `body.direct { background: #fff; } body.direct .page { width: ${W}mm; height: ${H}mm; margin: 0; box-shadow: none; }` : ""}
//   .page > * { flex-shrink: 0; }
//   .hd { display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; border-bottom: 3px solid #16A34A; padding-bottom: 6px; }
//   .hd h1 { margin: 0; font-size: 20px; color: #111827; }
//   .hd .sub { margin-top: 2px; font-size: 12px; color: #4B5563; }
//   .hd .who { text-align: right; font-size: 15px; font-weight: 700; }
//   .hd .who span { display: block; margin-top: 1px; font-size: 12px; font-weight: 600; color: #2563EB; }
//   .ft { margin-top: 6px; font-size: 11px; color: #4B5563; }
//   .strip { display: flex; gap: 10px; margin-top: 10px; }
//   .card { flex: 1 1 0; min-width: 0; border: 1px solid #E5E7EB; border-radius: 10px; padding: 8px 8px; text-align: center; }
//   .card b { display: block; font-size: 22px; line-height: 1.2; }
//   .card span { display: block; margin-top: 3px; font-size: 10.5px; line-height: 1.25; color: #6B7280; font-weight: 600; }
//   .strip.money { margin-top: 16px; }
//   .card.m { background: #fff; border-color: #E5E7EB; } .card.m b { font-size: 20px; }
//   .card.m em { display: block; margin-top: 2px; font-style: normal; font-size: 10.5px; color: #6B7280; }
//   .tw { margin-top: 14px; display: flex; flex-direction: column; }
//   .page.full .tw { flex: 1 1 auto; } .page.full table { flex: 1 1 auto; height: 100%; }
//   table { width: 100%; border-collapse: collapse; table-layout: fixed; }
//   th { background: #DBEAFE; color: #1E3A8A; font-size: 13.5px; font-weight: 700; text-align: left; padding: 9px 9px; border: 1px solid #94A3B8; }
//   td { padding: 8px 9px; border: 1px solid #CBD5E1; vertical-align: middle; text-align: left; word-wrap: break-word; overflow-wrap: anywhere; line-height: 1.35; }
//   tbody tr:nth-child(even) td { background: #F8FAFC; }
//   th.n, td.n { text-align: center; white-space: nowrap; overflow-wrap: normal; } td.n { color: #6B7280; }
//   .r { text-align: left; }
//   .d { display: block; }
//   .s { color: #4B5563; font-size: 12.5px; } .b { font-weight: 700; color: #111827; }
//   .chip { display: inline-block; border-radius: 6px; background: #EFF6FF; color: #1E40AF; font-weight: 700; padding: 2px 8px; font-size: 13px; }
//   .tnr { font-family: ui-monospace, Menlo, monospace; font-weight: 700; color: #92400E; }
//   .dest { font-weight: 700; color: #6B21A8; } .pk { color: #DC2626; font-weight: 600; }
//   .zone { display: inline-block; margin: 3px 3px 0 0; border-radius: 5px; background: #ECFDF5; color: #065F46; font-weight: 600; font-size: 11.5px; padding: 1px 7px; }
//   .muted { color: #9CA3AF; font-weight: 600; }
//   .desc { margin-top: 3px; font-size: 12.5px; color: #374151; white-space: pre-line; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
//   .g { color: #15803D; font-weight: 700; } .red { color: #BE123C; font-weight: 700; } .amb { color: #B45309; } .rj { color: #DC2626; } .or { color: #C2410C; font-weight: 600; }
//   .pill { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; border-radius: 999px; padding: 3px 9px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
//   .pill i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
//   .kv { display: block; } .kv .s { margin-right: 3px; }
//   tfoot td { background: #F1F5F9; font-weight: 700; border-top: 2px solid #64748B; vertical-align: middle; }
//   td.empty { text-align: center; color: #6B7280; padding: 20px; }
//   .pf { margin-top: auto; padding-top: 5px; display: flex; justify-content: space-between; font-size: 10px; color: #9CA3AF; }
//   .pf > span { flex: 1; } .pf > .pno { text-align: right; } .pf > .eor { text-align: center; font-weight: 800; color: #4B5563; }
//   ${P ? `/* Portrait — kurugalaana page: font konjam chinna, cards 2 varisai */
//   body { font-size: 12px; } th { font-size: 12px; padding: 7px 6px; } td { padding: 6px 6px; }
//   .s, .desc { font-size: 11px; } .chip { font-size: 11.5px; } .pill { font-size: 11px; padding: 2px 7px; }
//   .strip { flex-wrap: wrap; } .card { flex: 1 1 22%; } .card b { font-size: 19px; } .card.m b { font-size: 17px; }
//   .hd h1 { font-size: 18px; }` : ""}
//   @media print {
//     body { background: #fff; } .bar { display: none; }
//     .page { margin: 0; page-break-after: always; break-after: page; }
//     .page:last-child { page-break-after: auto; break-after: auto; }
//   }
// </style></head><body${direct ? ' class="direct"' : ""}>
//   ${direct ? "" : `<div class="bar"><button onclick="window.print()">Save as PDF</button><button class="sec" onclick="window.close()">Close</button><span class="hint">⚠️ In the print box, set <b>Orientation → Landscape</b> before saving</span></div>`}
//   <div id="pages"></div>
//   <template id="tpl">${pageTpl}</template>
//   <template id="rows"><table><tbody>${rows.join("") || `<tr><td colspan="${head.length + 1}" class="empty">No records</td></tr>`}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ""}</table></template>
//   <script>
//   (function () {
//     var MAX = ${PDF_ROWS[P ? "portrait" : "landscape"]};
//     var holder = document.getElementById("pages");
//     var src = document.getElementById("rows").content;
//     var rows = Array.prototype.slice.call(src.querySelectorAll("tbody > tr"));
//     var tfoot = src.querySelector("tfoot");
//     var pages = [];
//     function newPage() {
//       var pg = document.getElementById("tpl").content.firstElementChild.cloneNode(true);
//       if (pages.length) pg.querySelector(".first").remove();
//       holder.appendChild(pg); pages.push(pg); return pg;
//     }
//     function over(pg) { return pg.scrollHeight > pg.clientHeight + 1; }
//     var pg = newPage(), body = pg.querySelector("tbody"), n = 0;
//     rows.forEach(function (tr) {
//       if (n >= MAX) { pg = newPage(); body = pg.querySelector("tbody"); n = 0; }
//       body.appendChild(tr); n++;
//       if (n > 1 && over(pg)) { body.removeChild(tr); pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(tr); n = 1; }
//     });
//     if (tfoot) {
//       // Total row kadaisi page la; idam illaatti kadaisi row + total pudhu page ku
//       var t = pg.querySelector("table"); t.appendChild(tfoot);
//       if (over(pg) && body.children.length > 1) {
//         var lastRow = body.lastElementChild;
//         t.removeChild(tfoot); body.removeChild(lastRow);
//         pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(lastRow); pg.querySelector("table").appendChild(tfoot);
//       }
//     }
//     pages.forEach(function (p, i) {
//       p.querySelector(".pno").textContent = "Page " + (i + 1) + " of " + pages.length;
//       // Report mudiyura page footer la naduvula "End of Report" (adhe font size, bold)
//       if (i === pages.length - 1) { var e = document.createElement("span"); e.className = "eor"; e.textContent = "End of Report"; p.querySelector(".pno").before(e); }
//       if (p.querySelectorAll("tbody > tr").length >= MAX) p.classList.add("full");
//     });
//     window.__pdfReady = true;
//     ${direct ? "" : "setTimeout(function () { try { window.print(); } catch (e) {} }, 400);"}
//   })();
//   </script>
// </body></html>`;
// };


// // ════════════════════════════════════════════════════════════════
// //  📋 TASKS tab — Task Planner analytics (indha page kulla ye)
// //    • Task status  : assign aanadhu · Uncompleted · Pending (overdue / reopened) · Completed · late complete
// //    • Requests     : ETA / Forward — ketadhu · approved · rejected · revoked (withdraw) · waiting
// //    • Created tasks: yaar, eppo, evlo per ku assign
// //    • All employees na — employee wise table (row click → andha employee)
// //  API: GET /api/touradmin/task-planner/analytics?staffId=&from=&to=
// // ════════════════════════════════════════════════════════════════
// const TA_MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// const taTripName = (v, d) => {
//   const m = /^(\d{4})-(\d{2})/.exec(d || "");
//   // Pazhaya tour title la already maasam + varusham irundhaa thirumba podaadhu
//   if (/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[-,]?\s*\d{4}\s*$/i.test(String(v || "").trim())) return v;
//   return m ? `${v} ${TA_MON[Number(m[2]) - 1]} ${m[1]}` : v || "";
// };
// const taFmtDay = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
// const taFmtDayW = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "—");
// const taFmtDT = (d) =>
//   d ? `${new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}` : "—";
// const TA_KIND = { once: "One time", repeat: "Repeat", manual: "Manual", occurrence: "Occurrence basis", dynamic: "Dynamic" };
// // Task type (created task) — occurrence basis thani
// const tplKind = (t) => t.kind || (t.type === "dynamic" ? "dynamic" : t.type === "manual" ? "manual" : t.mode === "repeat" ? "repeat" : "once");
// const TPL_TONE = { manual: "violet", repeat: "blue", once: "green", occurrence: "amber", dynamic: "teal" };
// const occText = (t) => (t.kind === "occurrence" ? ` · ${t.repeatEvery === "week" ? "every week" : "every month"}` : "");
// const taRemindText = (ds = []) => (!ds.length ? "—" : ds.length > 2 ? `${taFmtDayW(ds[0])} → ${taFmtDayW(ds[ds.length - 1])}` : ds.map(taFmtDayW).join(", "));
// const taPct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// // ─── Cards ───
// const TA_TASK_CARDS = [
//   { key: "all", bar: "bg-slate-500", label: "Tasks assigned", cls: "text-slate-900", ring: "ring-slate-300" },
//   { key: "uncompleted", bar: "bg-sky-500", label: "Uncompleted", cls: "text-sky-800", ring: "ring-sky-300" },
//   { key: "pending", bar: "bg-orange-500", label: "Pending", sub: "Overdue + reopened", cls: "text-orange-700", ring: "ring-orange-300" },
//   { key: "overdue", bar: "bg-red-500", label: "Overdue", cls: "text-red-700", ring: "ring-red-300" },
//   { key: "reopened", bar: "bg-amber-500", label: "Reopened", cls: "text-amber-700", ring: "ring-amber-300" },
//   { key: "completed", bar: "bg-green-500", label: "Completed", cls: "text-green-700", ring: "ring-green-400" },
//   { key: "late", bar: "bg-rose-500", label: "Completed late", sub: "After the due date", cls: "text-rose-700", ring: "ring-rose-300" },
// ];
// // Oru employee ku — matha staff ivangalukku forward panna requests (ivanga kettadhu illa)
// const TA_IN_CARDS = [
//   { key: "all", label: "Forwarded to them", sub: "By other staff", cls: "text-violet-800", ring: "ring-violet-300" },
//   { key: "approved", label: "Task given to them", sub: "Forward approved", cls: "text-green-700", ring: "ring-green-400" },
//   { key: "rejected", label: "Not given", sub: "Forward rejected", cls: "text-red-700", ring: "ring-red-300" },
//   { key: "pending", label: "Waiting approval", cls: "text-sky-800", ring: "ring-sky-300" },
//   { key: "withdrawn", label: "Revoked", sub: "Withdrawn by sender", cls: "text-gray-700", ring: "ring-gray-300" },
// ];
// const TA_REQ_CARDS = [
//   { key: "eta", label: "ETA requests", cls: "text-amber-800", ring: "ring-amber-300" },
//   { key: "eta_approved", label: "ETA approved", cls: "text-green-700", ring: "ring-green-400" },
//   { key: "eta_rejected", label: "ETA rejected", cls: "text-red-700", ring: "ring-red-300" },
//   { key: "fwd", label: "Forward requests", cls: "text-violet-800", ring: "ring-violet-300" },
//   { key: "fwd_approved", label: "Forward approved", cls: "text-green-700", ring: "ring-green-400" },
//   { key: "fwd_rejected", label: "Forward rejected", cls: "text-red-700", ring: "ring-red-300" },
//   { key: "withdrawn", label: "Revoked", sub: "Withdrawn by staff", cls: "text-gray-700", ring: "ring-gray-300" },
//   { key: "waiting", label: "Waiting approval", cls: "text-sky-800", ring: "ring-sky-300" },
// ];
// const taTaskMatch = (k, t) =>
//   k === "all" ? true : k === "overdue" ? t.overdue : k === "reopened" ? t.reopened : k === "late" ? t.completedLate : t.state === k;
// const taReqMatch = (k, r) =>
//   k === "eta" ? r.type === "eta"
//     : k === "fwd" ? r.type === "forward"
//       : k === "eta_approved" ? r.type === "eta" && r.status === "approved"
//         : k === "eta_rejected" ? r.type === "eta" && r.status === "rejected"
//           : k === "fwd_approved" ? r.type === "forward" && r.status === "approved"
//             : k === "fwd_rejected" ? r.type === "forward" && r.status === "rejected"
//               : k === "withdrawn" ? r.status === "withdrawn"
//                 : k === "waiting" ? r.status === "pending"
//                   : true;

// // Request panel — mela title + total (click), keezha status rows (click)
// const TaPanel = ({ title, hint, accent, total, rows, card, onPick }) => (
//   <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
//     <button
//       type="button"
//       disabled={!total}
//       onClick={() => total && onPick(total.key)}
//       aria-pressed={total ? card === total.key : undefined}
//       className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left ${total ? (card === total.key ? "bg-gray-50" : "hover:bg-gray-50") : "cursor-default"}`}
//     >
//       <span className="flex items-center gap-2">
//         <span className={`h-6 w-1 rounded-full ${accent}`} aria-hidden="true" />
//         <span>
//           <span className="block text-sm font-bold text-gray-900">{title}</span>
//           {hint && <span className="block text-[11px] text-gray-500">{hint}</span>}
//         </span>
//       </span>
//       {total && <span className="text-2xl font-bold tabular-nums text-gray-900">{total.n}</span>}
//     </button>
//     <ul className="divide-y divide-gray-100 border-t border-gray-100">
//       {rows.map((r) => {
//         const on = card === r.key;
//         return (
//           <li key={r.key}>
//             <button
//               type="button"
//               onClick={() => onPick(r.key)}
//               aria-pressed={on}
//               className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition ${on ? "bg-gray-50 font-semibold" : "hover:bg-gray-50"}`}
//             >
//               <span className="flex items-center gap-2 text-gray-700">
//                 <span className={`h-2 w-2 rounded-full ${r.tone}`} aria-hidden="true" />
//                 {r.label}
//               </span>
//               <span className={`tabular-nums ${r.n ? "font-bold text-gray-900" : "text-gray-300"}`}>{r.n}</span>
//             </button>
//           </li>
//         );
//       })}
//     </ul>
//   </div>
// );

// // Task state → colour (row idadhu ora line + status text)
// const TA_STATE = {
//   late: { tone: "red", label: "Overdue", edge: "border-l-rose-500", text: "text-rose-700", dot: "bg-rose-500" },
//   reopen: { tone: "amber", label: "Reopened", edge: "border-l-amber-500", text: "text-amber-700", dot: "bg-amber-500" },
//   open: { tone: "blue", label: "Uncompleted", edge: "border-l-sky-400", text: "text-sky-700", dot: "bg-sky-500" },
//   done: { tone: "green", label: "Completed", edge: "border-l-emerald-500", text: "text-emerald-700", dot: "bg-emerald-500" },
// };
// const taStateKey = (t) => (t.state === "completed" ? "done" : t.overdue ? "late" : t.reopened ? "reopen" : "open");
// const TA_REQ_EDGE = { approved: "border-l-emerald-500", pending: "border-l-sky-400", rejected: "border-l-rose-500", withdrawn: "border-l-slate-300" };
// const TA_REQ_TEXT = { approved: "text-emerald-700", pending: "text-sky-700", rejected: "text-rose-700", withdrawn: "text-slate-500" };
// const TA_REQ_DOT = { approved: "bg-emerald-500", pending: "bg-sky-500", rejected: "bg-rose-500", withdrawn: "bg-slate-400" };
// const TA_REQ_WORD = { approved: "approved", pending: "waiting", rejected: "rejected", withdrawn: "revoked" };
// const TA_AV = ["bg-emerald-100 text-emerald-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-800", "bg-teal-100 text-teal-800"];
// const taAvTone = (s = "") => TA_AV[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TA_AV.length];
// const taInitials = (n = "") => String(n).trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
// // Avatar + peyar + ID
// const TaPerson = ({ p }) =>
//   !p ? <span className="text-xs text-slate-400">—</span> : (
//     <span className="flex w-full min-w-0 max-w-full items-center gap-2 overflow-hidden">
//       <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10.5px] font-bold ${taAvTone(p.fullName)}`} aria-hidden="true">{taInitials(p.fullName)}</span>
//       <span className="min-w-0 flex-1 overflow-hidden leading-tight">
//         <span className="block truncate text-[13px] font-medium capitalize text-slate-800" title={p.fullName}>{String(p.fullName || "").toLowerCase()}</span>
//         <span className="block text-[11px] text-slate-400">{p.employeeId}</span>
//       </span>
//     </span>
//   );
// // Trips — checkbox list, pala trips select pannalaam; veliya click pannaa close
// const TaTripPick = ({ value, onChange, options }) => {
//   const [open, setOpen] = useState(false);
//   const [find, setFind] = useState("");
//   const box = useRef(null);
//   useEffect(() => {
//     if (!open) return undefined;
//     const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
//     document.addEventListener("mousedown", close);
//     return () => document.removeEventListener("mousedown", close);
//   }, [open]);
//   const f = find.trim().toLowerCase();
//   const shown = options.filter((o) => !f || `${o.label} ${o.group || ""}`.toLowerCase().includes(f));
//   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
//   const label = !value.length ? "All trips" : value.length === 1 ? (options.find((o) => o.value === value[0])?.label || value[0]) : `${value.length} trips selected`;
//   return (
//     <div ref={box} className="relative w-full sm:w-72">
//       <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="listbox"
//         className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 text-left text-sm shadow-sm ${open ? "border-emerald-600 ring-2 ring-emerald-100" : "border-slate-200"}`}>
//         <span className={`truncate ${value.length ? "font-medium text-slate-900" : "text-slate-700"}`}>{label}</span>
//         <span className="flex shrink-0 items-center gap-1.5">
//           {value.length > 0 && <span className="rounded-full bg-emerald-50 px-1.5 text-[11px] font-semibold text-emerald-800">{value.length}</span>}
//           <svg viewBox="0 0 20 20" className={`h-4 w-4 text-slate-500 transition ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
//         </span>
//       </button>
//       {open && (
//         <div className="absolute right-0 z-30 mt-1.5 w-full min-w-[18rem] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:w-[28rem]">
//           <div className="border-b border-slate-100 p-2">
//             <input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search trip code or tour"
//               className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100" />
//           </div>
//           <div className="flex items-center justify-between px-3 py-1.5 text-xs">
//             <button type="button" onClick={() => onChange([...new Set([...value, ...shown.map((o) => o.value)])])} className="font-semibold text-emerald-700 hover:underline">Select all{f ? " shown" : ""}</button>
//             <button type="button" onClick={() => onChange([])} disabled={!value.length} className="font-semibold text-slate-500 hover:text-red-600 disabled:opacity-40">Clear</button>
//           </div>
//           <ul className="max-h-64 overflow-y-auto pb-1" role="listbox" aria-multiselectable="true">
//             {shown.map((o, i) => {
//               const on = value.includes(o.value);
//               return (
//                 <li key={o.value}>
//                   {/* Heading — New trips (Tour Costing) / Old trips (Add Tour) / No trip */}
//                   {o.group && o.group !== shown[i - 1]?.group && (
//                     <p className="border-y border-slate-100 bg-slate-50 px-3 py-1.5 text-[11.5px] font-bold text-slate-600">
//                       {o.group} <span className="font-semibold text-slate-400">· {shown.filter((x) => x.group === o.group).length}</span>
//                     </p>
//                   )}
//                   <label className={`flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm hover:bg-slate-50 ${on ? "text-slate-900" : "text-slate-700"}`}>
//                     <input type="checkbox" checked={on} onChange={() => toggle(o.value)} className="h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-700" />
//                     <span className="truncate" title={o.label}>{o.label}</span>
//                   </label>
//                 </li>
//               );
//             })}
//             {!shown.length && <li className="px-3 py-3 text-xs text-slate-500">No trip matches “{find.trim()}”.</li>}
//           </ul>
//         </div>
//       )}
//     </div>
//   );
// };
// const TaTrip = ({ t }) =>
//   t?.tripCode ? (
//     <span className="block min-w-0">
//       <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><span className="text-[13px] font-medium text-slate-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span>{t.tripStartDate && <span className="whitespace-nowrap rounded-md bg-[#EAF5EE] px-1.5 py-px text-[11px] font-semibold text-[#2F6B4F]" title="Trip start date">Starts {taFmtDay(t.tripStartDate)}</span>}</span>
//       <span className="mt-0.5 block truncate text-xs capitalize text-slate-500" title={taTripName(t.variantName, t.tripStartDate)}>
//         {taTripName(t.variantName || "", t.tripStartDate).trim().toLowerCase()}
//       </span>
//     </span>
//   ) : (
//     <span className="text-xs text-slate-400">No trip</span>
//   );
// const TaDates = ({ ds = [], late }) => {
//   if (!ds.length) return <span className="text-xs text-slate-400">—</span>;
//   const one = (d) => {
//     const x = new Date(`${d}T00:00:00`);
//     return (
//       <span key={d} className="block leading-tight">
//         <span className={`text-sm font-semibold tabular-nums ${late ? "text-rose-700" : "text-slate-900"}`}>{x.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
//         <span className="ml-1 text-[11px] text-slate-400">{x.toLocaleDateString("en-IN", { weekday: "short" })}</span>
//       </span>
//     );
//   };
//   return ds.length > 2 ? (
//     <span className="block">{one(ds[0])}<span className="block text-[11px] text-slate-400">to</span>{one(ds[ds.length - 1])}</span>
//   ) : (
//     <span className="block space-y-0.5">{ds.map(one)}</span>
//   );
// };
// const TaStatus = ({ t, compact }) => {
//   const S = TA_STATE[taStateKey(t)];
//   return (
//     <span className={compact ? "shrink-0 text-right" : "block"}>
//       <Tag tone={S.tone}>{S.label}</Tag>
//       {!compact && t.completedAt && (
//         <span className="mt-1 block text-[11px] text-slate-500">
//           {taFmtDT(t.completedAt)}
//           {t.completedLate && <b className="ml-1 font-semibold text-rose-600">· late</b>}
//         </span>
//       )}
//       {t.tripCancelled && <span className="mt-1 block text-[11px] font-semibold text-slate-500">Trip cancelled</span>}
//     </span>
//   );
// };
// // Task keezha — andha task oda requests (chinna text lines, pill illa)
// const TaReqNotes = ({ rs, t }) =>
//   !rs.length && !t.forwardedFrom ? null : (
//     <ul className="mt-2 space-y-0.5">
//       {rs.map((r) => (
//         <li key={r._id} className="flex items-center gap-1.5 text-[11.5px] text-slate-600" title={`${r.requestedBy?.fullName || ""} · ${taFmtDT(r.createdAt)}${r.reason ? ` · “${r.reason}”` : ""}`}>
//           <span className={`h-1.5 w-1.5 rounded-full ${TA_REQ_DOT[r.status]}`} aria-hidden="true" />
//           {r.type === "eta" ? <>ETA to <b className="font-semibold text-slate-800">{taFmtDay(r.newDate)}</b></> : <>Forward to <b className="font-semibold capitalize text-slate-800">{(r.toStaffs || []).map((x) => String(x.fullName).toLowerCase()).join(", ")}</b></>}
//           <span className={`font-semibold ${TA_REQ_TEXT[r.status]}`}>· {TA_REQ_WORD[r.status]}</span>
//         </li>
//       ))}
//       {t.forwardedFrom && (
//         <li className="flex items-center gap-1.5 text-[11.5px] text-violet-700">
//           <span className="h-1.5 w-1.5 rounded-full bg-violet-500" aria-hidden="true" />
//           Came from <b className="font-semibold capitalize">{t.forwardedFrom.name.replace(/\s*\(.*\)$/, "").toLowerCase()}</b>
//         </li>
//       )}
//     </ul>
//   );
// const TaReqWhat = ({ r }) =>
//   r.type === "eta" ? (
//     <span className="block">
//       <span className="text-[11px] font-semibold text-amber-700">ETA change</span>
//       <span className="block text-sm font-semibold text-slate-900">→ {taFmtDay(r.newDate)}</span>
//     </span>
//   ) : (
//     <span className="block min-w-0">
//       <span className="text-[11px] font-semibold text-violet-700">Forward</span>
//       <span className="mt-1 flex flex-col gap-1">{(r.toStaffs || []).map((x) => <TaPerson key={x._id} p={x} />)}</span>
//     </span>
//   );
// const TaReqResult = ({ r, compact }) => (
//   <span className={compact ? "shrink-0 text-right" : "block"}>
//     <Tag tone={{ approved: "green", pending: "blue", rejected: "red", withdrawn: "gray" }[r.status]}>{TA_REQ_STATUS[r.status]?.[0] || r.status}</Tag>
//     {r.type && <span className={`ml-1.5 text-[11px] font-semibold ${r.type === "eta" ? "text-amber-700" : "text-violet-700"}`}>{r.type === "eta" ? "ETA" : "Forward"}</span>}
//     {!compact && r.status !== "pending" && (
//       <span className="mt-1 block text-[11px] text-slate-500">
//         {r.status === "withdrawn" ? "By the employee" : r.decidedBy ? `By ${r.decidedBy}` : ""} · {taFmtDT(r.decidedAt)}
//         {r.decisionNote && <span className="mt-0.5 block italic text-slate-600">“{r.decisionNote}”</span>}
//       </span>
//     )}
//   </span>
// );
// const TaField = ({ label, children }) => (
//   <div className="min-w-0">
//     <p className="text-[10.5px] font-semibold text-slate-400">{label}</p>
//     <div className="mt-0.5 text-slate-700">{children}</div>
//   </div>
// );
// const TaEmpty = ({ text }) => (
//   <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
//     <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400" aria-hidden="true">
//       <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
//     </span>
//     <p className="text-sm text-slate-500">{text}</p>
//   </div>
// );

// const TaPill = ({ tone, children, dot = true }) => {
//   const c = {
//     green: "bg-green-50 text-green-700 ring-green-200",
//     red: "bg-red-50 text-red-700 ring-red-200",
//     amber: "bg-amber-50 text-amber-800 ring-amber-200",
//     sky: "bg-sky-50 text-sky-700 ring-sky-200",
//     violet: "bg-violet-50 text-violet-700 ring-violet-200",
//     gray: "bg-gray-100 text-gray-700 ring-gray-200",
//     orange: "bg-orange-50 text-orange-700 ring-orange-200",
//   }[tone || "gray"];
//   return (
//     <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${c}`}>
//       {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
//       {children}
//     </span>
//   );
// };
// const TA_REQ_STATUS = { pending: ["Waiting", "sky"], approved: ["Approved", "green"], rejected: ["Rejected", "red"], withdrawn: ["Revoked", "gray"] };

// const TA_VIEWS = [
//   { key: "tasks", label: "Assigned tasks" },
//   { key: "requests", label: "ETA & forward requests" },
//   { key: "types", label: "Created tasks" },
// ];

// function TaskAnalyticsTab({ backendUrl, aToken, staffId = "", staffLabel = "", from = "", to = "", refreshKey = 0, onPickEmployee }) {
//   const ALL = !staffId;
//   const [data, setData] = useState(null);
//   const [view, setView] = useState("tasks");
//   const [card, setCard] = useState(""); // "t:<key>" / "r:<key>"
//   const [q, setQ] = useState("");
//   const [trip, setTrip] = useState([]); // pala trips select pannalaam ([] = All trips)
//   const [kind, setKind] = useState("");
//   const [who, setWho] = useState(""); // requests: mine / toThem (one employee)

//   useEffect(() => {
//     let live = true;
//     setData((d) => (d && d.key === `${staffId}|${from}|${to}` ? d : null)); // employee / date maarinaa mattum loading
//     axios
//       .get(`${backendUrl}/api/touradmin/task-planner/analytics`, { headers: { aToken }, params: { staffId: staffId || undefined, from: from || undefined, to: to || undefined } })
//       .then(({ data: r }) => {
//         if (!live) return;
//         if (!r?.success) throw new Error(r?.message || "Could not load task analytics.");
//         setData({ ...r, key: `${staffId}|${from}|${to}` });
//       })
//       .catch((err) => {
//         if (!live) return;
//         toast.error(err.response?.data?.message || err.message);
//         setData({ tasks: [], requests: [], templates: [], key: `${staffId}|${from}|${to}` });
//       });
//     return () => {
//       live = false;
//     };
//   }, [backendUrl, aToken, staffId, from, to, refreshKey]);
//   useEffect(() => {
//     setCard("");
//     setQ("");
//     setTrip([]);
//     setKind("");
//     setWho("");
//   }, [staffId]);

//   const tasks = data?.tasks || [];
//   const reqs = data?.requests || [];
//   const tpls = data?.templates || [];
//   // Ovvoru task ku andha task oda ellaa ETA / Forward requests (approved / waiting / rejected / revoked) — list la badge aa
//   const reqsByTask = useMemo(() => {
//     const m = new Map();
//     reqs.forEach((r) => {
//       const k = String(r.task?._id || "");
//       if (!k) return;
//       if (!m.has(k)) m.set(k, []);
//       m.get(k).push(r);
//     });
//     m.forEach((list) => list.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))));
//     return m;
//   }, [reqs]);
//   // Indha employee ketta requests (cards ku) — forward aagi vandhadhu thani
//   const myReqs = ALL ? reqs : reqs.filter((r) => r.mine);
//   // Matha staff ivangalukku forward panna requests (ellaa status um)
//   const fwdToThem = ALL ? [] : reqs.filter((r) => !r.mine && r.type === "forward");

//   // Trip dropdown (tasks + requests la irukra trips)
//   const tripOpts = useMemo(() => {
//     const m = new Map();
//     [...tasks, ...reqs.map((r) => r.task).filter(Boolean)].forEach((t) => {
//       if (t.tripCode && !m.has(t.tripCode)) m.set(t.tripCode, { code: t.tripCode, name: taTripName(t.variantName, t.tripStartDate), d: t.tripStartDate, old: String(t.tripCode).startsWith("OLD-") });
//     });
//     return [...m.values()].sort((a, b) => Number(a.old) - Number(b.old) || String(a.d).localeCompare(String(b.d)));
//   }, [tasks, reqs]);

//   const s = q.trim().toLowerCase();
//   const hit = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
//   const tripOk = (t) => !trip.length || trip.some((c) => (c === "none" ? !t?.tripCode : t?.tripCode === c));
//   const kindOk = (k) => !kind || k === kind;

//   // Filters (search / trip / type) — cards um idhu vechu count
//   const T = tasks.filter((t) => tripOk(t) && kindOk(t.kind) && hit(t.title, t.assignedTo?.fullName, t.assignedTo?.employeeId));
//   const Rbase = (who === "toThem" ? fwdToThem : who === "mine" ? myReqs : ALL ? reqs : reqs).filter(
//     (r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)),
//   );
//   const IC = fwdToThem.filter((r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)));
//   const iCount = (k) => IC.filter((r) => k === "all" || r.status === k).length;
//   const RC = (ALL ? reqs : myReqs).filter((r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)));
//   const TPL = tpls.filter((t) => kindOk(tplKind(t)) && hit(t.title, t.createdBy, t.rule));

//   const tCount = (k) => T.filter((t) => taTaskMatch(k, t)).length;
//   const rCount = (k) => RC.filter((r) => taReqMatch(k, r)).length;

//   const [cType, cKey] = card.split(":");
//   const taskRows = T.filter((t) => cType !== "t" || taTaskMatch(cKey, t)).sort((a, b) => String((a.remindDates || [])[0] || a.dueDate).localeCompare(String((b.remindDates || [])[0] || b.dueDate))); // timeline — mudhal remind date order
//   const reqRows = Rbase.filter((r) => (cType === "r" ? taReqMatch(cKey, r) : cType === "i" ? cKey === "all" || r.status === cKey : true));
//   // Card click → list um adhe card ku match aagum (raised by them card → "Raised by them", forwarded to them card → "Forwarded to them")
//   const pickCard = (k) => {
//     const off = card === k;
//     setCard(off ? "" : k);
//     setView(k.startsWith("t:") ? "tasks" : "requests");
//     if (!ALL && k.startsWith("r:")) setWho(off ? "" : "mine");
//     if (!ALL && k.startsWith("i:")) setWho(off ? "" : "toThem");
//   };
//   const anyFilter = card || q || trip.length || kind || who;
//   const clear = () => {
//     setCard("");
//     setQ("");
//     setTrip([]);
//     setKind("");
//     setWho("");
//   };

//   // ─── PDF download — Tasks tab la ippo screen la theriyura list (view / card / search / trip / type) ───
//   const downloadTasksPdf = () => {
//     const list = view === "tasks" ? taskRows : view === "requests" ? reqRows : TPL;
//     if (!list.length) { toast.error("Nothing to download for these filters"); return; }
//     const TONE = { red: ["#FEF2F2", "#B91C1C"], amber: ["#FFFBEB", "#92400E"], blue: ["#EFF6FF", "#1D4ED8"], green: ["#F0FDF4", "#15803D"], gray: ["#F3F4F6", "#374151"], sky: ["#EFF6FF", "#1D4ED8"], violet: ["#F5F3FF", "#6D28D9"] };
//     const pill = (tone, label) => { const [bg, fg] = TONE[tone] || TONE.gray; return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`; };
//     const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;
//     const person = (x) => (x ? `${D(esc(x.fullName || "—"), "b")}${x.employeeId ? D(esc(x.employeeId), "s") : ""}` : `<span class="muted">—</span>`);
//     const tripTxt = (t) => (t?.tripCode ? `${D(`<b class="b">${esc(t.tripCode)}</b>${t.tripStartDate ? ` <span class="s">· starts ${esc(taFmtDay(t.tripStartDate))}</span>` : ""}`)}${D(esc(taTripName(t.variantName, t.tripStartDate)), "s")}` : `<span class="muted">No trip</span>`);
//     const ruleTxt = (t) => `${TA_KIND[t.kind] || ""}${occText(t)}${t.kind !== "manual" && t.daysBefore != null ? ` · ${t.daysBefore} days before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}`;
//     let head, body, cards;
//     if (view === "tasks") {
//       head = [["Task"], ["Trip", "22%"], ...(ALL ? [["Employee", "16%"]] : []), ["Remind on", "13%"], ["Status", "12%"]];
//       body = list.map((t, i) => {
//         const S = TA_STATE[taStateKey(t)];
//         const ds = (t.remindDates || []).map((d) => esc(taFmtDayW(d))).join("<br>") || `<span class="muted">—</span>`;
//         return `<tr><td class="n">${i + 1}</td><td>${D(esc(t.title), "b")}${D(esc(ruleTxt(t)), "s")}</td><td>${tripTxt(t)}</td>${ALL ? `<td>${person(t.assignedTo)}</td>` : ""}<td${t.overdue ? ' style="color:#B91C1C"' : ""}>${ds}</td><td>${pill(S.tone, S.label)}</td></tr>`;
//       });
//       cards = TA_TASK_CARDS.map((c) => [c.label, tCount(c.key), "#111827"]);
//     } else if (view === "requests") {
//       head = [["Task"], ["Asked by", "16%"], ["Request", "18%"], ["Reason", "22%"], ["Result", "12%"]];
//       body = list.map((r, i) => {
//         const what = r.type === "eta" ? `${D("ETA change", "s")}${D(`→ ${esc(taFmtDay(r.newDate))}`, "b")}` : `${D("Forward to", "s")}${D(esc((r.toStaffs || []).map((x) => x.fullName).join(", ") || "—"), "b")}`;
//         const st = TA_REQ_STATUS[r.status] || [r.status, "gray"];
//         return `<tr><td class="n">${i + 1}</td><td>${D(esc(r.task?.title || "—"), "b")}${r.task?.tripCode ? tripTxt(r.task) : ""}</td><td>${person(r.requestedBy)}${D(esc(taFmtDT(r.createdAt)), "s")}</td><td>${what}</td><td>${esc(r.reason || "—")}</td><td>${pill(st[1], st[0])}</td></tr>`;
//       });
//       cards = [["Requests", list.length, "#111827"], ["Waiting", list.filter((r) => r.status === "pending").length, "#1D4ED8"], ["Approved", list.filter((r) => r.status === "approved").length, "#15803D"], ["Rejected", list.filter((r) => r.status === "rejected").length, "#B91C1C"], ["Revoked", list.filter((r) => r.status === "withdrawn").length, "#374151"]];
//     } else {
//       head = [["Task"], ["When it reminds", "28%"], ["Type", "12%"], [ALL ? "Assigned" : "Assigned to them", "12%"], ["Created", "16%"]];
//       body = list.map((t, i) => `<tr><td class="n">${i + 1}</td><td>${D(esc(t.title), "b")}</td><td>${esc(t.rule || "—")}</td><td>${esc(TA_KIND[tplKind(t)] || "")}</td><td>${esc(t.assignedCount ?? "—")}</td><td>${esc(taFmtDay(t.createdAt))}${t.createdBy ? D(`by ${esc(t.createdBy)}`, "s") : ""}</td></tr>`);
//       cards = [["Task types", list.length, "#111827"]];
//     }
//     const fp = [];
//     if (card) fp.push(`Card: ${(cType === "t" ? TA_TASK_CARDS : cType === "i" ? TA_IN_CARDS : TA_REQ_CARDS).find((c) => `${cType}:${c.key}` === card)?.label || card}`);
//     if (q.trim()) fp.push(`Search: ${q.trim()}`);
//     if (trip.length) fp.push(`Trips: ${trip.map((c) => (c === "none" ? "No trip" : c)).join(", ")}`);
//     if (kind) fp.push(`Type: ${TA_KIND[kind] || kind}`);
//     const html = buildPerfPdfHtml({
//       title: "Employee Performance",
//       who: ALL ? "All employees" : staffLabel || "Employee",
//       period: from || to ? `${from ? taFmtDay(from) : "Start"} – ${to ? taFmtDay(to) : "Today"}` : "All time",
//       viewText: `Tasks · ${TA_VIEWS.find((v) => v.key === view)?.label || ""}`,
//       filterText: fp.join(" · "),
//       cards, money: [], head, rows: body, foot: "",
//     });
//     const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
//     const w = window.open(url, "_blank");
//     if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
//     setTimeout(() => URL.revokeObjectURL(url), 60000);
//   };

//   // All employees — employee wise summary
//   const byEmp = useMemo(() => {
//     if (!ALL) return [];
//     const m = new Map();
//     const get = (st) => {
//       const k = String(st?._id || "");
//       if (!m.has(k)) m.set(k, { st, a: 0, u: 0, p: 0, c: 0, late: 0, eta: 0, fwd: 0, wd: 0 });
//       return m.get(k);
//     };
//     T.forEach((t) => {
//       const g = get(t.assignedTo);
//       g.a += 1;
//       if (t.state === "uncompleted") g.u += 1;
//       if (t.state === "pending") g.p += 1;
//       if (t.state === "completed") g.c += 1;
//       if (t.completedLate) g.late += 1;
//     });
//     RC.forEach((r) => {
//       const g = get(r.requestedBy);
//       if (r.type === "eta") g.eta += 1;
//       if (r.type === "forward") g.fwd += 1;
//       if (r.status === "withdrawn") g.wd += 1;
//     });
//     return [...m.values()].filter((g) => g.st).sort((x, y) => y.p - x.p || y.a - x.a || String(x.st.fullName).localeCompare(String(y.st.fullName)));
//   }, [ALL, T, RC]);

//   const sel = "h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100";
//   const pill = (on) => `rounded-md px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:text-slate-800"}`;

//   if (!data) return <p className="py-10 text-center text-sm text-gray-500">Loading…</p>;

//   const done = tCount("completed");
//   return (
//     <div className="space-y-5">
//       {/* ── Tasks — ore panel: left la total + completion, right la status ── */}
//       <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
//         <div className="grid lg:grid-cols-[17rem_1fr]">
//           <button
//             type="button"
//             onClick={() => pickCard("t:all")}
//             aria-pressed={card === "t:all"}
//             className={`flex flex-col justify-center gap-3 border-b border-gray-100 p-5 text-left transition lg:border-b-0 lg:border-r ${card === "t:all" ? "bg-green-50/70" : "hover:bg-gray-50"}`}
//           >
//             <span className="text-xs font-semibold text-gray-500">Tasks assigned</span>
//             <span className="text-4xl font-bold leading-none tabular-nums text-gray-900">{tCount("all")}</span>
//             <span>
//               <span className="flex items-baseline justify-between text-xs">
//                 <span className="font-semibold text-gray-700">Completion</span>
//                 <span className="font-bold tabular-nums text-green-700">{taPct(done, tCount("all"))}%</span>
//               </span>
//               <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${taPct(done, tCount("all"))}% completed`}>
//                 <span className="block h-full rounded-full bg-green-500 transition-all" style={{ width: `${taPct(done, tCount("all"))}%` }} />
//               </span>
//               <span className="mt-1 block text-[11px] text-gray-500">{done} of {tCount("all")} done</span>
//             </span>
//           </button>
//           <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
//             {TA_TASK_CARDS.filter((c) => c.key !== "all").map((c) => {
//               const n = tCount(c.key);
//               const on = card === `t:${c.key}`;
//               return (
//                 <button
//                   key={c.key}
//                   type="button"
//                   onClick={() => pickCard(`t:${c.key}`)}
//                   aria-pressed={on}
//                   className={`relative border-b border-r border-gray-100 p-4 text-left transition ${on ? "bg-gray-50" : "hover:bg-gray-50"}`}
//                 >
//                   {on && <span className={`absolute inset-x-0 top-0 h-0.5 ${c.bar}`} aria-hidden="true" />}
//                   <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
//                     <span className={`h-2 w-2 rounded-full ${c.bar}`} aria-hidden="true" />
//                     {c.label}
//                   </span>
//                   <span className={`mt-2 block text-2xl font-bold tabular-nums ${n ? c.cls : "text-gray-300"}`}>{n}</span>
//                   <span className="mt-0.5 block text-[11px] text-gray-500">{c.sub || `${taPct(n, tCount("all"))}% of tasks`}</span>
//                 </button>
//               );
//             })}
//           </div>
//         </div>
//       </section>

//       {/* ── Requests — ETA / Forward / Waiting & revoked (+ oru employee na: avangalukku forward aanadhu) ── */}
//       <section>
//         <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
//           <h2 className="text-sm font-bold text-gray-800">{ALL ? "ETA & forward requests" : `Requests raised by ${staffLabel || "this employee"}`}</h2>
//           {!ALL && <p className="text-xs text-gray-500">The last panel shows tasks other staff forwarded to them.</p>}
//         </div>
//         <div className={`grid gap-3 ${ALL ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
//           <TaPanel
//             title="ETA requests"
//             accent="bg-amber-500"
//             total={{ key: "r:eta", n: rCount("eta") }}
//             rows={[
//               { key: "r:eta_approved", label: "Approved", n: rCount("eta_approved"), tone: "bg-green-500" },
//               { key: "r:eta_rejected", label: "Rejected", n: rCount("eta_rejected"), tone: "bg-red-500" },
//             ]}
//             card={card}
//             onPick={pickCard}
//           />
//           <TaPanel
//             title="Forward requests"
//             accent="bg-violet-500"
//             total={{ key: "r:fwd", n: rCount("fwd") }}
//             rows={[
//               { key: "r:fwd_approved", label: "Approved", n: rCount("fwd_approved"), tone: "bg-green-500" },
//               { key: "r:fwd_rejected", label: "Rejected", n: rCount("fwd_rejected"), tone: "bg-red-500" },
//             ]}
//             card={card}
//             onPick={pickCard}
//           />
//           <TaPanel
//             title="Open & revoked"
//             accent="bg-sky-500"
//             rows={[
//               { key: "r:waiting", label: "Waiting approval", n: rCount("waiting"), tone: "bg-sky-500" },
//               { key: "r:withdrawn", label: "Revoked by staff", n: rCount("withdrawn"), tone: "bg-gray-400" },
//             ]}
//             card={card}
//             onPick={pickCard}
//           />
//           {!ALL && (
//             <TaPanel
//               title={`Forwarded to ${staffLabel ? staffLabel.split(" ")[0] : "them"}`}
//               hint="By other staff"
//               accent="bg-fuchsia-500"
//               total={{ key: "i:all", n: iCount("all") }}
//               rows={[
//                 { key: "i:approved", label: "Task given to them", n: iCount("approved"), tone: "bg-green-500" },
//                 { key: "i:rejected", label: "Not given", n: iCount("rejected"), tone: "bg-red-500" },
//                 { key: "i:pending", label: "Waiting approval", n: iCount("pending"), tone: "bg-sky-500" },
//                 { key: "i:withdrawn", label: "Revoked", n: iCount("withdrawn"), tone: "bg-gray-400" },
//               ]}
//               card={card}
//               onPick={pickCard}
//             />
//           )}
//         </div>
//       </section>

//       {/* ── All employees — employee wise ── */}
//       {ALL && byEmp.length > 0 && (
//         <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
//           <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-gray-100 px-4 py-3">
//             <h2 className="text-sm font-bold text-gray-800">By employee</h2>
//             <p className="text-xs text-gray-500">Click a row to see only that employee.</p>
//           </div>
//           {/* Mobile / tablet — ovvoru employee um thani card */}
//           <ul className="grid grid-cols-1 gap-2 bg-slate-50/70 p-3 xl:hidden">
//             {byEmp.map((g) => {
//               const p = taPct(g.c, g.a);
//               return (
//                 <li key={g.st._id} className="min-w-0">
//                   <button type="button" onClick={() => onPickEmployee?.(g.st._id)} title="Show only this employee"
//                     className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-sm active:bg-slate-50">
//                     <span className="flex items-center gap-3">
//                       <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold ${taAvTone(g.st.fullName)}`} aria-hidden="true">{taInitials(g.st.fullName)}</span>
//                       <span className="min-w-0 flex-1">
//                         <span className="block truncate text-sm font-semibold capitalize text-slate-900">{String(g.st.fullName || "").toLowerCase()}</span>
//                         <span className="block text-[11px] text-slate-500">{g.st.employeeId}</span>
//                       </span>
//                       <span className="shrink-0 text-right">
//                         <span className="block text-lg font-bold leading-none tabular-nums text-slate-900">{g.a}</span>
//                         <span className="text-[11px] text-slate-500">assigned</span>
//                       </span>
//                     </span>
//                     <span className="mt-3 flex items-center gap-2">
//                       <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${p}% completed`}><span className="block h-full rounded-full bg-green-500" style={{ width: `${p}%` }} /></span>
//                       <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-700">{p}% done</span>
//                     </span>
//                     {g.late > 0 && <span className="mt-1 block text-[11px] font-medium text-rose-700">{g.late} completed late</span>}
//                     <span className="mt-3 grid grid-cols-3 gap-2 text-center">
//                       {[["Uncompleted", g.u, "text-sky-800"], ["Pending", g.p, g.p ? "text-orange-700" : "text-slate-800"], ["Completed", g.c, "text-green-700"], ["ETA req.", g.eta, "text-slate-800"], ["Forward req.", g.fwd, "text-slate-800"], ["Revoked", g.wd, "text-slate-800"]].map(([l, n, c]) => (
//                         <span key={l} className="rounded-lg bg-slate-50 px-1 py-2">
//                           <span className={`block text-base font-bold leading-tight tabular-nums ${c}`}>{n}</span>
//                           <span className="block truncate text-[10.5px] text-slate-500">{l}</span>
//                         </span>
//                       ))}
//                     </span>
//                   </button>
//                 </li>
//               );
//             })}
//           </ul>
//           <div className="hidden overflow-x-auto xl:block">
//             <table className="fr w-full min-w-[760px] text-left text-sm">
//               <thead className="text-[11.5px] font-semibold text-slate-500">
//                 <tr>
//                   <th className="px-4 py-2.5 font-semibold">Employee</th>
//                   <th className="px-3 py-2.5 text-right font-semibold">Assigned</th>
//                   <th className="px-3 py-2.5 text-right font-semibold">Uncompleted</th>
//                   <th className="px-3 py-2.5 text-right font-semibold">Pending</th>
//                   <th className="px-3 py-2.5 text-right font-semibold">Completed</th>
//                   <th className="w-44 px-3 py-2.5 font-semibold">Completion</th>
//                   <th className="px-3 py-2.5 text-right font-semibold">ETA req.</th>
//                   <th className="px-3 py-2.5 text-right font-semibold">Forward req.</th>
//                   <th className="px-4 py-2.5 text-right font-semibold">Revoked</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {byEmp.map((g) => {
//                   const p = taPct(g.c, g.a);
//                   return (
//                     <tr key={g.st._id} onClick={() => onPickEmployee?.(g.st._id)} className="cursor-pointer hover:bg-gray-50" title="Show only this employee">
//                       <td className="px-4 py-2.5">
//                         <p className="font-semibold text-gray-900">{g.st.fullName}</p>
//                         <p className="text-[11px] text-gray-500">{g.st.employeeId}</p>
//                       </td>
//                       <td className="px-3 py-2.5 text-right tabular-nums">{g.a}</td>
//                       <td className="px-3 py-2.5 text-right tabular-nums text-sky-800">{g.u}</td>
//                       <td className={`px-3 py-2.5 text-right tabular-nums ${g.p ? "font-bold text-orange-700" : ""}`}>{g.p}</td>
//                       <td className="px-3 py-2.5 text-right tabular-nums text-green-700">{g.c}</td>
//                       <td className="px-3 py-2.5">
//                         <div className="flex items-center gap-2">
//                           <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${p}% completed`}>
//                             <div className="h-full rounded-full bg-green-500" style={{ width: `${p}%` }} />
//                           </div>
//                           <span className="w-9 text-right text-xs font-semibold tabular-nums text-gray-700">{p}%</span>
//                         </div>
//                         {g.late > 0 && <p className="mt-0.5 text-[11px] text-rose-700">{g.late} late</p>}
//                       </td>
//                       <td className="px-3 py-2.5 text-right tabular-nums">{g.eta}</td>
//                       <td className="px-3 py-2.5 text-right tabular-nums">{g.fwd}</td>
//                       <td className="px-4 py-2.5 text-right tabular-nums">{g.wd}</td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         </section>
//       )}

//       {/* ── Lists ── */}
//       <section className="rounded-xl border border-slate-200 bg-white [&>*:last-child]:overflow-hidden [&>*:last-child]:rounded-b-xl">
//         <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
//           <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1" role="tablist">
//             {TA_VIEWS.map((v) => (
//               <button
//                 key={v.key}
//                 type="button"
//                 role="tab"
//                 aria-selected={view === v.key}
//                 onClick={() => {
//                   setView(v.key);
//                   setCard("");
//                 }}
//                 className={pill(view === v.key)}
//               >
//                 {v.label}
//               </button>
//             ))}
//           </div>
//         </div>
//         <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
//           <input
//             value={q}
//             onChange={(e) => setQ(e.target.value)}
//             placeholder={view === "types" ? "Search task name or created by" : "Search task or employee"}
//             className={`w-full min-w-0 sm:w-auto sm:min-w-[14rem] sm:flex-1 ${sel}`}
//           />
//           {view !== "types" && (
//             <TaTripPick value={trip} onChange={setTrip} options={[...tripOpts.map((t) => ({ value: t.code, group: t.old ? "Old trips (Add Tour)" : "New trips (Tour Costing)", label: `${t.old ? "" : `${t.code} · `}${t.name}${t.d ? ` · starts ${taFmtDay(t.d)}` : ""}` })), { value: "none", group: "No trip", label: "No trip (manual / occurrence)" }]} />
//           )}
//           <select value={kind} onChange={(e) => setKind(e.target.value)} className={sel} aria-label="Task type">
//             <option value="">All types</option>
//             <option value="once">One time</option>
//             <option value="repeat">Repeat</option>
//             <option value="manual">Manual</option>
//             <option value="occurrence">Occurrence basis</option>
//             <option value="dynamic">Dynamic</option>
//           </select>
//           {view === "requests" && !ALL && (
//             <select value={who} onChange={(e) => (setWho(e.target.value), setCard(""))} className={sel} aria-label="Whose requests">
//               <option value="">Raised by them + forwarded to them</option>
//               <option value="mine">Only raised by them</option>
//               <option value="toThem">Only forwarded to them</option>
//             </select>
//           )}
//           {anyFilter && (
//             <button type="button" onClick={clear} className="text-xs font-semibold text-red-600 hover:underline">
//               Clear all
//             </button>
//           )}
//           <span className="ml-auto text-xs text-gray-500">
//             Showing {view === "tasks" ? taskRows.length : view === "requests" ? reqRows.length : TPL.length}
//           </span>
//           <button type="button" onClick={downloadTasksPdf} disabled={!(view === "tasks" ? taskRows.length : view === "requests" ? reqRows.length : TPL.length)}
//             className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-[#1F5A40] hover:text-[#1F5A40] disabled:cursor-not-allowed disabled:opacity-50">
//             <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
//             Download PDF
//           </button>
//         </div>
//         {card && (
//           <p className="border-b border-gray-100 bg-green-50/60 px-4 py-2 text-xs text-green-800">
//             Filtered by card: <b>{(cType === "t" ? TA_TASK_CARDS : cType === "i" ? TA_IN_CARDS : TA_REQ_CARDS).find((c) => `${cType}:${c.key}` === card)?.label}
//             {cType === "r" && !ALL ? " (raised by them)" : ""}</b>{" "}
//             <button type="button" className="ml-1 font-semibold underline" onClick={() => setCard("")}>Remove</button>
//           </p>
//         )}

//         {/* ════ Assigned tasks — table (desktop) / card (mobile) ════ */}
//         {view === "tasks" &&
//           (!taskRows.length ? (
//             <TaEmpty text="No tasks for these filters." />
//           ) : (
//             <>
//               {/* Desktop / tablet */}
//               <div className="hidden xl:block">
//                 <table className="fr w-full table-fixed text-left">
//                   <thead>
//                     <tr className="text-[11.5px] font-semibold text-slate-500">
//                       <th className="w-36 py-2 pl-4 pr-2 font-semibold">Status</th>
//                       <th className="py-2 pr-4 font-semibold">Task</th>
//                       <th className={`${ALL ? "w-[22%]" : "w-[30%]"} py-2 pr-8 font-semibold`}>Trip</th>
//                       {ALL && <th className="w-[19%] py-2 pr-4 font-semibold">Employee</th>}
//                       <th className={`${ALL ? "w-[14%]" : "w-[17%]"} py-2 pr-5 font-semibold`}>Remind on</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {taskRows.map((t, i) => {
//                       const S = TA_STATE[taStateKey(t)];
//                       const rs = reqsByTask.get(String(t._id)) || [];
//                       return (
//                         <tr key={t._id} className="align-top">
//                           <td className="py-3.5 pl-4 pr-2">
//                             <TaStatus t={t} />
//                           </td>
//                           <td className="py-3.5 pr-4">
//                             <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
//                             <p className="mt-0.5 text-xs text-slate-500">
//                               {TA_KIND[t.kind]}
//                               {occText(t)}
//                               {t.kind !== "manual" && t.daysBefore != null ? ` · ${t.daysBefore} days before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}
//                             </p>
//                             <TaReqNotes rs={rs} t={t} />
//                           </td>
//                           <td className="overflow-hidden py-3.5 pr-8">
//                             <TaTrip t={t} />
//                           </td>
//                           {ALL && (
//                             <td className="overflow-hidden py-3.5 pr-4">
//                               <TaPerson p={t.assignedTo} />
//                             </td>
//                           )}
//                           <td className="py-3.5 pr-5">
//                             <TaDates ds={t.remindDates} late={t.overdue} />
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//               {/* Mobile */}
//               <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
//                 {taskRows.map((t) => {
//                   const S = TA_STATE[taStateKey(t)];
//                   return (
//                     <li key={t._id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
//                       <div className="flex items-start justify-between gap-3">
//                         <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
//                         <TaStatus t={t} compact />
//                       </div>
//                       <div className="mt-2 grid grid-cols-1 gap-y-3 text-xs">
//                         <TaField label="Trip"><TaTrip t={t} /></TaField>
//                         <TaField label="Remind on"><TaDates ds={t.remindDates} late={t.overdue} /></TaField>
//                         {ALL && <TaField label="Employee"><TaPerson p={t.assignedTo} /></TaField>}
//                         <TaField label="Type">{TA_KIND[t.kind]}{occText(t)}</TaField>
//                       </div>
//                       <TaReqNotes rs={reqsByTask.get(String(t._id)) || []} t={t} />
//                     </li>
//                   );
//                 })}
//               </ul>
//             </>
//           ))}

//         {/* ════ ETA & forward requests — table (desktop) / card (mobile) ════ */}
//         {view === "requests" &&
//           (!reqRows.length ? (
//             <TaEmpty text="No requests for these filters." />
//           ) : (
//             <>
//               <div className="hidden xl:block">
//                 <table className="fr w-full table-fixed text-left">
//                   <thead>
//                     <tr className="text-[11.5px] font-semibold text-slate-500">
//                       <th className="w-40 py-2 pl-4 pr-2 font-semibold">Result</th>
//                       <th className="py-2 pr-4 font-semibold">Task</th>
//                       <th className="w-[19%] py-2 pr-4 font-semibold">Asked by</th>
//                       <th className="w-[20%] py-2 pr-4 font-semibold">Request</th>
//                       <th className="w-[20%] py-2 pr-5 font-semibold">Reason</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {reqRows.map((r, i) => (
//                       <tr key={r._id} className="align-top">
//                         <td className="py-3.5 pl-4 pr-2">
//                           <TaReqResult r={r} />
//                         </td>
//                         <td className="py-3.5 pr-4">
//                           <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{r.task?.title || "Task removed"}</p>
//                           {r.task?.tripCode && <div className="mt-1"><TaTrip t={r.task} /></div>}
//                         </td>
//                         <td className="overflow-hidden py-3.5 pr-4">
//                           <TaPerson p={r.requestedBy} />
//                           <p className="mt-1.5 pl-9 text-[11px] text-slate-400">{taFmtDT(r.createdAt)}</p>
//                           {!ALL && <p className={`mt-1 pl-9 text-[11px] font-semibold ${r.mine ? "text-amber-700" : "text-violet-700"}`}>{r.mine ? "Raised by them" : "Forwarded to them"}</p>}
//                         </td>
//                         <td className="py-3.5 pr-4">
//                           <TaReqWhat r={r} />
//                         </td>
//                         <td className="py-3.5 pr-5">
//                           <p className="line-clamp-3 text-xs leading-relaxed text-slate-600" title={r.reason}>{r.reason || "—"}</p>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//               <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
//                 {reqRows.map((r) => (
//                   <li key={r._id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
//                     <div className="flex items-start justify-between gap-3">
//                       <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{r.task?.title || "Task removed"}</p>
//                       <TaReqResult r={r} compact />
//                     </div>
//                     <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
//                       <TaField label="Asked by"><TaPerson p={r.requestedBy} /></TaField>
//                       <TaField label="Request"><TaReqWhat r={r} /></TaField>
//                       {r.task?.tripCode && <TaField label="Trip"><TaTrip t={r.task} /></TaField>}
//                       <TaField label="Asked on">{taFmtDT(r.createdAt)}</TaField>
//                     </div>
//                     {r.reason && <p className="mt-2 text-xs text-slate-600">“{r.reason}”</p>}
//                   </li>
//                 ))}
//               </ul>
//             </>
//           ))}

//         {/* ════ Created tasks — table (desktop) / card (mobile) ════ */}
//         {view === "types" &&
//           (!TPL.length ? (
//             <TaEmpty text={`No tasks created${from || to ? " in this period" : ""}.`} />
//           ) : (
//             <>
//               <div className="hidden xl:block">
//                 <table className="fr w-full table-fixed text-left">
//                   <thead>
//                     <tr className="text-[11.5px] font-semibold text-slate-500">
//                       <th className="w-44 py-2 pl-4 pr-2 font-semibold">Type</th>
//                       <th className="py-2 pr-4 font-semibold">Task</th>
//                       <th className="w-[26%] py-2 pr-4 font-semibold">When it reminds</th>
//                       <th className="w-[15%] py-2 pr-4 font-semibold">{ALL ? "Assigned" : `Given to ${staffLabel ? staffLabel.split(" ")[0] : "them"}`}</th>
//                       <th className="w-[17%] py-2 pr-5 font-semibold">Created</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {TPL.map((t, i) => (
//                       <tr key={t._id} className={`align-top ${t.active ? "" : "opacity-60"}`}>
//                         <td className="py-3.5 pl-4 pr-2">
//                           <Tag tone={TPL_TONE[tplKind(t)]}>{TA_KIND[tplKind(t)]}</Tag>
//                         </td>
//                         <td className="py-3.5 pr-4">
//                           <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
//                           <p className="mt-0.5 text-xs text-slate-500">
//                             {TA_KIND[tplKind(t)]}
//                             {tplKind(t) === "occurrence" && occText(t)}
//                             {!t.active && " · Turned off"}
//                           </p>
//                         </td>
//                         <td className="py-3.5 pr-4 text-xs text-slate-600">{t.rule}</td>
//                         <td className="py-3.5 pr-4">
//                           <p className="text-sm font-semibold tabular-nums text-slate-900">{t.assignedCount}</p>
//                           <p className="text-[11px] text-slate-500">{ALL ? `${t.staffCount} employee${t.staffCount === 1 ? "" : "s"}` : `task${t.assignedCount === 1 ? "" : "s"}`}</p>
//                         </td>
//                         <td className="py-3.5 pr-5 text-xs">
//                           <p className="font-medium text-slate-700">{taFmtDay(t.createdAt)}</p>
//                           {t.createdBy && <p className="text-[11px] text-slate-500">by {t.createdBy}</p>}
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//               <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
//                 {TPL.map((t) => (
//                   <li key={t._id} className={`rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm ${t.active ? "" : "opacity-60"}`}>
//                     <div className="flex flex-wrap items-start justify-between gap-2">
//                       <p className="min-w-0 text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
//                       <Tag tone={TPL_TONE[tplKind(t)]}>{TA_KIND[tplKind(t)]}</Tag>
//                     </div>
//                     <p className="mt-0.5 text-xs text-slate-500">
//                       {t.rule}
//                       {!t.active && " · Turned off"}
//                     </p>
//                     <p className="mt-2 text-xs text-slate-600">
//                       <b className="text-slate-900">{t.assignedCount}</b> assigned · created {taFmtDay(t.createdAt)}
//                       {t.createdBy ? ` by ${t.createdBy}` : ""}
//                     </p>
//                   </li>
//                 ))}
//               </ul>
//             </>
//           ))}
//       </section>
//     </div>
//   );
// }

// // ════════════════════════════════════════════════════════════════
// const EmployeePerformance = ({
//   tabs = ["tickets", "bookings", "tasks"],
//   api = "employee-performance",
//   title = "Employee Performance",
//   subtitle = "All employees together — pick one employee to see only theirs.",
// }) => {
//   const { aToken, backendUrl } = useContext(TourAdminContext);
//   const [tab, setTab] = useState(tabs[0]);
//   const [preset, setPreset] = useState("all");
//   const [[from, to], setRange] = useState(["", ""]);
//   const [employees, setEmployees] = useState([]);
//   const [allEmps, setAllEmps] = useState(new Map()); // key → name (Tour admin / Website kooda)
//   const [emp, setEmp] = useState("*"); // "*" = ellaa employees um (Tour admin page maadhiri), illa "staff:<id>"
//   const [list, setList] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [view, setView] = useState(tabs[0] === "fit" ? "now" : "Assigned"); // ticket / FIT view
//   const [card, setCard] = useState(""); // card filter
//   const [q, setQ] = useState("");

//   const get = useCallback(
//     async (params) => {
//       const { data } = await axios.get(`${backendUrl}/api/touradmin/${api}`, { headers: { aToken }, params });
//       if (!data?.success) throw new Error(data?.message || "Failed to load");
//       return data;
//     },
//     [backendUrl, aToken, api],
//   );

//   // Employee list (staff mattum)
//   useEffect(() => {
//     get({ tab: tabs[0], from: "2999-01-01" }) // list mattum venum — data illaadha date
//       .then((d) => setEmployees((d.employees || []).filter((e) => e.type === "staff" && e.staffId).sort((a, b) => (a.status === "Active" ? 0 : 1) - (b.status === "Active" ? 0 : 1) || a.name.localeCompare(b.name))))
//       .catch((err) => toast.error(err.response?.data?.message || err.message));
//   }, [get]); // eslint-disable-line react-hooks/exhaustive-deps

//   const reqId = useRef(0); // late-aa vandha pazhaya response (vera tab / employee) list-a maathakoodaadhu
//   const load = useCallback(async () => {
//     const id = ++reqId.current;
//     if (!emp) { setList(null); return; }
//     if (tab === "tasks") { setList([]); setLoading(false); return; } // Tasks tab — TaskAnalytics thaane load pannum
//     setLoading(true);
//     setList(null);
//     try {
//       const d = await get({ tab, employee: emp, from: from || undefined, to: to || undefined });
//       if (id !== reqId.current) return;
//       setList(d[tab]?.details || []);
//       setAllEmps(new Map((d.employees || []).map((e) => [e.key, e.name])));
//     } catch (err) {
//       if (id !== reqId.current) return;
//       toast.error(err.response?.data?.message || err.message);
//       setList([]);
//     } finally {
//       if (id === reqId.current) setLoading(false);
//     }
//   }, [get, tab, emp, from, to]);
//   useEffect(() => { load(); }, [load]);
//   const [cf, setCf] = useState({}); // column filters { key: value }
//   const [openId, setOpenId] = useState(null); // mobile / tablet card — touch pannaa expand
//   const toggleCard = (id) => setOpenId((o) => (o === id ? null : id));
//   // Card mela — open / close arrow
//   const Chevron = ({ open }) => (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 flex-shrink-0 transition ${open ? "rotate-180 text-green-600" : "text-gray-400"}`} aria-hidden="true">
//       <path d="m6 9 6 6 6-6" />
//     </svg>
//   );
//   const cardCls = (open) => `cursor-pointer rounded-2xl border bg-white px-4 py-3 shadow-sm transition ${open ? "border-emerald-300 ring-1 ring-emerald-200" : "border-slate-200 active:bg-slate-50"}`;
//   useEffect(() => { setCard(""); setQ(""); setCf({}); setOpenId(null); }, [tab, emp, view]);
//   useEffect(() => { setView(tab === "fit" ? "now" : "Assigned"); }, [tab]);

//   const me = employees.find((e) => e.key === emp);
//   const ALL = emp === "*";
//   const nameOf = (k) => allEmps.get(k) || (k ? k.replace(/^name:/, "") : "—");
//   const L = list || [];

//   // ─── Tickets ───
//   const tBase = useMemo(() => (tab === "tickets" ? (ALL ? L : L.filter((t) => (t.roles || []).includes(view))) : []), [L, tab, view, ALL]);

//   // ─── Bookings ───

//   const sum = (arr, fn) => arr.reduce((a, x) => a + (Number(fn(x)) || 0), 0);
//   // ─── FIT ───
//   const fBase = useMemo(() => {
//     if (tab !== "fit") return [];
//     if (ALL) return L;
//     if (view === "fwdBy") return L.filter((e) => e.fwdOut?.length);
//     if (view === "fwdTo") return L.filter((e) => e.fwdIn?.length);
//     return L.filter((e) => e.withMe);
//   }, [L, tab, view, ALL]);
//   const fwdNames = (arr) => [...new Set((arr || []).map((f) => (f.key ? nameOf(f.key) : f.label) || "—"))].join(", ");
//   const fitExtra = ALL ? ["With"] : view === "fwdBy" ? ["Forwarded to", "Now with"] : view === "fwdTo" ? ["Forwarded by", "Now with"] : ["Now with"]; // "Handled by now" column eppavum


//   // List — card + search filter
//   const s = q.trim().toLowerCase();
//   const has = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
//   // ─── Column filters — ticket page maadhiri header la funnel (ColumnFilter) ───
//   // Ovvoru field: kind multi (comma string) / text / date + get(row) → value (or array)
//   const opts = (arr, fn) => [...new Set(arr.flatMap((x) => [].concat(fn(x))).map((v) => String(v ?? "").trim()).filter(Boolean))]
//     .sort((x, y) => x.localeCompare(y)).map((v) => ({ value: v, label: v }));
//   const fixed = (pairs) => pairs.map(([value, label]) => ({ value, label }));
//   const base = tab === "tickets" ? tBase : tab === "bookings" ? L : fBase;
//   const paxTags = (b) => { const p = paxOf(b); return [p.c ? "c" : "", p.r ? "r" : "", !p.c && !p.r ? "none" : ""].filter(Boolean); };
//   const cancTags = (b) => { const t = [b.gvCancellation > 0 && "gv", b.irctcCancellation > 0 && "irctc", b.refund > 0 && "refund"].filter(Boolean); return t.length ? t : ["none"]; };
//   const monthOf = (d) => { if (!d) return "No date"; const x = new Date(d); return isNaN(x) ? "No date" : x.toLocaleDateString("en-IN", { month: "short", year: "numeric" }); };
//   const ownerName = (e) => (e.ownerKey ? nameOf(e.ownerKey) : "Not picked yet");
//   const raiserName = (e) => (e.raisedByWho?.key ? nameOf(e.raisedByWho.key) : e.raisedByWho?.name || "—");
//   const splitNames = (arr) => fwdNames(arr).split(", ").filter(Boolean);
//   // ETA tags — Overdue / Today / Tomorrow / Next 7 days / After 7 days / No ETA
//   const etaTags = (t) => {
//     if (!t.etaDate) return ["none"];
//     const day = dayStr(t.etaDate), today = dayStr(new Date());
//     const diff = Math.round((new Date(`${day}T00:00:00`) - new Date(`${today}T00:00:00`)) / 86400000);
//     const out = [];
//     if (diff < 0 && !["close", "reject"].includes(t.status)) out.push("overdue");
//     if (diff === 0) out.push("today");
//     if (diff === 1) out.push("tomorrow");
//     if (diff >= 0 && diff < 7) out.push("week");
//     if (diff >= 7) out.push("later");
//     return out.length ? out : ["past"];
//   };
//   // Tickets — ETA munnaadi irukkuradhu mudhal (Raise / View Tickets maadhiri); ore ETA na munnaadi raise aanadhu;
//   // ETA illaadhadhu kadaisila (puthusu mudhal). Screen + PDF rendukkum.
//   const byEta = (a, b) => {
//     const ea = a.etaDate ? new Date(a.etaDate).getTime() : null, eb = b.etaDate ? new Date(b.etaDate).getTime() : null;
//     if (ea !== null && eb !== null) return ea - eb || new Date(a.createdAt) - new Date(b.createdAt);
//     if (ea !== null) return -1;
//     if (eb !== null) return 1;
//     return new Date(b.createdAt) - new Date(a.createdAt);
//   };
//   const COLS =
//     tab === "tickets" ? {
//       ticketNo: { label: "Ticket no", fields: [{ key: "c_tno", kind: "text", label: "Ticket no contains", placeholder: "e.g. GVTKT033", get: (t) => t.ticketNo }] },
//       ticket: {
//         label: "Ticket", fields: [
//           { key: "c_subj", kind: "text", label: "Subject / TNR / description contains", placeholder: "e.g. Advance or XQ08ZT", get: (t) => `${t.subject || ""} ${t.tnr || ""} ${t.description || ""}` },
//           { key: "c_type", kind: "multi", label: "Ticket type", options: opts(base, (t) => t.queryType), get: (t) => t.queryType },
//         ]
//       },
//       raisedBy: { label: "Raised by", fields: [{ key: "c_by", kind: "multi", label: "Raised by", search: true, options: opts(base, (t) => t.raisedBy), get: (t) => t.raisedBy }] },
//       raisedTo: { label: "Raised to", fields: [{ key: "c_to", kind: "multi", label: "Raised to", search: true, options: opts(base, (t) => t.raisedTo), get: (t) => t.raisedTo }] },
//       date: { label: "Raised on", fields: [{ key: "date", kind: "date", label: "Raised on", get: (t) => t.createdAt }] },
//       eta: { label: "ETA", fields: [
//         { key: "c_etaR", kind: "range", fromKey: "c_etaFrom", toKey: "c_etaTo", label: "ETA date" },
//         { key: "c_eta", kind: "multi", label: "ETA", options: fixed([["overdue", "Overdue"], ["today", "Today"], ["tomorrow", "Tomorrow"], ["week", "Within a week"], ["later", "More than a week"], ["none", "No ETA"]]), get: etaTags },
//       ] },
//       status: { label: "Status", fields: [
//         { key: "c_st", kind: "multi", label: "Status", options: TICKET_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (t) => t.status },
//         { key: "c_prio", kind: "multi", label: "Priority", options: fixed([["low", "Low"], ["medium", "Medium"], ["high", "High"]]), get: (t) => prioOf(t) },
//       ] },
//     }
//       : tab === "bookings" ? {
//         tnr: {
//           label: "TNR", fields: [
//             { key: "c_tnr", kind: "text", label: "TNR contains", placeholder: "e.g. UF08IX", get: (b) => b.tnr },
//             { key: "date", kind: "date", label: "Booked on", get: (b) => b.bookingDate },
//           ]
//         },
//         tour: {
//           label: "Tour / Customer", fields: [
//             { key: "c_tour", kind: "multi", label: "Tour", search: true, options: opts(base, (b) => b.tour), get: (b) => b.tour },
//             { key: "c_cust", kind: "text", label: "Customer contains", placeholder: "Customer name", get: (b) => b.customer },
//           ]
//         },
//         by: { label: "Booked by", fields: [{ key: "c_by", kind: "multi", label: "Booked by", search: true, options: opts(base, (b) => nameOf(b.empKey)), get: (b) => nameOf(b.empKey) }] },
//         pax: { label: "Pax", fields: [{ key: "c_pax", kind: "multi", label: "Pax", options: fixed([["c", "Has cancelled pax"], ["r", "Has rejected pax"], ["none", "No cancelled / rejected"]]), get: paxTags }] },
//         pay: {
//           label: "Advance / Balance", fields: [
//             { key: "c_adv", kind: "multi", label: "Advance", options: fixed([["paid", "Paid"], ["pending", "Pending"]]), get: (b) => (b.advance?.paid ? "paid" : "pending") },
//             { key: "c_bal", kind: "multi", label: "Balance", options: fixed([["paid", "Paid"], ["pending", "Pending"], ["adjusted", "Adjusted in cancellation"]]), get: (b) => (b.balance?.adjusted ? "adjusted" : b.balance?.paid ? "paid" : "pending") },
//           ]
//         },
//         canc: { label: "Cancellation", fields: [{ key: "c_canc", kind: "multi", label: "Cancellation", options: fixed([["gv", "Has GV"], ["irctc", "Has IRCTC"], ["refund", "Has refund"], ["none", "No cancellation"]]), get: cancTags }] },
//         status: { label: "Status", fields: [{ key: "c_st", kind: "multi", label: "Status", options: BOOKING_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (b) => b.state }] },
//       }
//         : {
//           code: {
//             label: "Enquiry", fields: [
//               { key: "c_code", kind: "text", label: "FIT code contains", placeholder: "e.g. GVFIT0030", get: (e) => e.fitCode },
//               { key: "date", kind: "date", label: "Enquired on", get: (e) => e.createdAt },
//               { key: "c_raised", kind: "multi", label: "Raised by", search: true, options: opts(base, raiserName), get: raiserName },
//             ]
//           },
//           name: {
//             label: "Customer", fields: [
//               { key: "c_name", kind: "text", label: "Name / mobile contains", placeholder: "Name or mobile", get: (e) => `${e.name || ""} ${e.mobile || ""}` },
//             ]
//           },
//           trip: {
//             label: "Trip", fields: [
//               { key: "c_dest", kind: "multi", label: "Destination", search: true, options: opts(base, (e) => e.destination), get: (e) => String(e.destination || "").trim() },
//               { key: "c_ttype", kind: "multi", label: "Tour type", options: opts(base, (e) => e.tourType), get: (e) => e.tourType },
//               { key: "c_tmonth", kind: "multi", label: "Travel month", options: opts(base, (e) => monthOf(e.travelDate)), get: (e) => monthOf(e.travelDate) },
//               { key: "c_zone", kind: "multi", label: "Zone", options: opts(base, (e) => e.zones || []), get: (e) => (e.zones?.length ? e.zones : ["No zone"]) },
//             ]
//           },
//           fto: { label: "Forwarded to", fields: [{ key: "c_fto", kind: "multi", label: "Forwarded to", search: true, options: opts(base, (e) => splitNames(e.fwdOut)), get: (e) => splitNames(e.fwdOut) }] },
//           fby: { label: "Forwarded by", fields: [{ key: "c_fby", kind: "multi", label: "Forwarded by", search: true, options: opts(base, (e) => splitNames(e.fwdIn)), get: (e) => splitNames(e.fwdIn) }] },
//           with: { label: "Handled by now", fields: [{ key: "c_with", kind: "multi", label: "Currently handled by", search: true, options: opts(base, ownerName), get: ownerName }] },
//           value: {
//             label: "Value", fields: [
//               { key: "c_sales", kind: "multi", label: "Sales value", options: fixed([["yes", "Has sales value"], ["no", "No sales value"]]), get: (e) => (e.salesValue > 0 ? "yes" : "no") },
//               { key: "c_canc", kind: "multi", label: "Cancellation charge", options: fixed([["yes", "Has cancellation charge"], ["no", "No cancellation charge"]]), get: (e) => (e.cancellationCharge > 0 ? "yes" : "no") },
//             ]
//           },
//           stage: { label: "Stage", fields: [{ key: "c_st", kind: "multi", label: "Stage", options: FIT_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (e) => e.stage }] },
//         };
//   // Indha tab la kaattura columns mattum (filter apply aaga)
//   const visibleCols =
//     tab === "tickets" ? ["ticketNo", "ticket", "raisedBy", "raisedTo", "date", "eta", "status"]
//       : tab === "bookings" ? ["tnr", "tour", ...(ALL ? ["by"] : []), "pax", "pay", "canc", "status"]
//         : ["code", "name", "trip", ...(ALL ? ["with"] : view === "fwdBy" ? ["fto", "with"] : view === "fwdTo" ? ["fby", "with"] : ["with"]), "value", "stage"];
//   const activeFields = visibleCols.flatMap((id) => COLS[id]?.fields || []);
//   const localDay = (d) => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("en-CA"); };
//   const passCols = (r) => activeFields.every((f) => {
//     if (f.kind === "range") {
//       const a = cf[f.fromKey], b = cf[f.toKey];
//       if (!a && !b) return true;
//       const day = r.etaDate ? dayStr(r.etaDate) : "";
//       return !!day && (!a || day >= a) && (!b || day <= b);
//     }
//     if (f.kind === "date") {
//       if (!cf.fromDate && !cf.toDate) return true;
//       const day = localDay(f.get(r));
//       return !!day && (!cf.fromDate || day >= cf.fromDate) && (!cf.toDate || day <= cf.toDate);
//     }
//     if (f.kind === "text") {
//       const t = String(cf[f.key] || "").trim().toLowerCase();
//       return !t || String(f.get(r) || "").toLowerCase().includes(t);
//     }
//     const want = String(cf[f.key] || "").split(",").map((x) => x.trim()).filter(Boolean);
//     if (!want.length) return true;
//     return [].concat(f.get(r)).some((v) => want.includes(String(v ?? "").trim()));
//   });
//   const applyCf = (o) => setCf((c) => ({ ...c, ...o }));
//   const head = (id, className = "") => (
//     <th key={id} className={`px-3 py-3 font-semibold ${className}`}>
//       <ColumnFilter label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />
//     </th>
//   );
//   // Mobile — header illa, adhanaala filter chips
//   const mobileFilters = (hideFrom = "md") => (
//     <div className={`flex flex-wrap gap-1.5 border-b border-gray-100 px-4 py-2.5 xl:hidden`}>
//       {visibleCols.map((id) => <ColumnFilter key={id} variant="chip" label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />)}
//     </div>
//   );
//   const anyCol = Object.values(cf).some((v) => String(v || "").trim());
//   // Cards + money — column filter apply aagi (card click / search illaama)
//   const CB = base.filter(passCols);
//   const tCount = (k) => (k ? CB.filter((t) => t.status === k).length : CB.length);
//   const bCount = (k) => (k ? CB.filter((b) => b.state === k).length : CB.length);
//   const fCount = (k) => (k ? CB.filter((e) => e.stage === k).length : CB.length);

//   const rows =
//     tab === "tickets" ? tBase.filter((t) => (!card || t.status === card) && passCols(t) && has(t.ticketNo, t.subject, t.tnr, t.raisedBy, t.raisedTo, t.description)).sort(byEta)
//       : tab === "bookings" ? L.filter((b) => (!card || b.state === card) && passCols(b) && has(b.tnr, b.tour, b.customer, nameOf(b.empKey)))
//         : fBase.filter((e) => (!card || e.stage === card) && passCols(e) && has(e.fitCode, e.name, e.destination));


//   // ─── PDF download — ippo screen la theriyura list (tab / view / card / search / column filters) ───
//   const downloadPdf = () => {
//     if (!rows.length) { toast.error("Nothing to download for these filters"); return; }
//     const who = ALL ? "All employees" : `${me?.name || ""}${me?.employeeId ? ` (${me.employeeId})` : ""}`;
//     const period = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
//     const viewText = tab === "tickets"
//       ? `Tickets · ${(ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS).find((v) => v.key === view)?.label || ""}`.replace(/[🎫✏️]\s?/gu, "")
//       : tab === "bookings" ? "Tour bookings"
//         : `FIT enquiries${ALL ? "" : ` · ${FIT_VIEWS.find((v) => v.key === view)?.label || ""}`}`;
//     const cardList = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : FIT_CARDS;
//     const fp = [];
//     if (card) fp.push(`${tab === "fit" ? "Stage" : "Status"}: ${cardList.find((c) => c.key === card)?.label || card}`);
//     if (q.trim()) fp.push(`Search: ${q.trim()}`);
//     activeFields.forEach((f) => {
//       if (f.kind === "date") return;
//       if (f.kind === "range") { const a = cf[f.fromKey], b = cf[f.toKey]; if (a || b) fp.push(`${f.label}: ${a ? fmtDate(a) : "…"} – ${b ? fmtDate(b) : "…"}`); return; }
//       const v = String(cf[f.key] || "").trim();
//       if (!v) return;
//       const shown = f.kind === "multi" ? v.split(",").map((x) => f.options?.find((o) => o.value === x.trim())?.label || x.trim()).join(", ") : v;
//       fp.push(`${f.label}: ${shown}`);
//     });
//     if (cf.fromDate || cf.toDate) fp.push(`Date: ${cf.fromDate ? fmtDate(cf.fromDate) : "…"} – ${cf.toDate ? fmtDate(cf.toDate) : "…"}`);
//     const count = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
//     const cards = cardList.map((c) => [c.label, count(c.key), cardColor(c.cls)]);
//     const statusTxt = (k) => (STATUS_PILL[k] || [k])[0];
//     let head, body, foot = "", money = [];
//     const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;

//     if (tab === "tickets") {
//       head = [["Ticket no", "10%"], ["Ticket / Description"], ["Raised by", "14%"], ["Raised to", "12%"], ["Raised on", "9%"], ["ETA", "10%"], ["Status", "12%"]];
//       const etaPdf = (t) => { const e = etaOf(t); return e ? `${D(`📅 ${esc(e.date)} <span class="s">· ${esc(e.wd)}</span>`, "b")}${e.rel ? `<span class="pill" style="margin-top:3px;background:${e.c[0]};color:${e.c[1]}">${esc(e.rel)}</span>` : ""}` : `<span class="muted">—</span>`; };
//       const prioPdf = (t) => { const [l, , bg, fg] = PRIO[prioOf(t)]; return `<span class="pill" style="margin-top:4px;background:${bg};color:${fg}">⚑ ${l.toUpperCase()}</span>`; };
//       body = rows.map((t, i) => `<tr><td class="n">${i + 1}</td>
//         <td><span class="chip">${esc(t.ticketNo || "—")}</span></td>
//         <td>${D(esc(t.subject), "b")}${D(`${esc(t.queryType || "")}${t.tnr ? ` · TNR ${esc(t.tnr)}` : ""}`, "s")}${t.description?.trim() ? D(esc(t.description.trim()), "desc") : ""}</td>
//         <td class="b">${esc(t.raisedBy || "—")}</td><td>${esc(t.raisedTo || "—")}</td><td>${esc(fmtDate(t.createdAt))}</td>
//         <td>${etaPdf(t)}</td>
//         <td>${pdfPill(t.status, statusTxt(t.status))}<br>${prioPdf(t)}</td></tr>`);
//     } else if (tab === "bookings") {
//       money = [
//         // [label, amount, colour, keezha line] — page la irukkura adhe colour + sub line
//         ["Advance received", inr(sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`],
//         ["Balance received", inr(sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`],
//         ["GV cancellation", inr(sum(CB, (b) => b.gvCancellation)), "#C2410C"],
//         ["IRCTC cancellation", inr(sum(CB, (b) => b.irctcCancellation)), "#1D4ED8"],
//         ["Refund", inr(sum(CB, (b) => b.refund)), "#7E22CE"],
//       ];
//       const ml = (label, v) => `<span class="kv"><span class="s">${label}</span>${v?.adjusted ? `<span class="s">Adjusted in cancellation</span>` : `<b>${inr(v?.amount)}</b> <span class="${v?.paid ? "g" : "muted"}">${v?.paid ? "Paid" : "Pending"}</span>`}</span>`;
//       const kv = (label, v) => `<span class="kv"><span class="s">${label}</span><b>${v ? inr(v) : "—"}</b></span>`;
//       head = [["TNR", "9%"], ["Tour / Customer"], ...(ALL ? [["Booked by", "13%"]] : []), ["Pax", "8%"], ["Advance / Balance", "18%"], ["Cancellation", "14%"], ["Status", "14%"]];
//       body = rows.map((b, i) => {
//         const p = paxOf(b);
//         return `<tr><td class="n">${i + 1}</td>
//         <td>${D(esc(b.tnr || "—"), "tnr")}${D(esc(fmtDate(b.bookingDate)), "s")}</td>
//         <td>${D(esc(b.tour), "b")}${D(esc(b.customer || "—"), "s")}</td>${ALL ? `<td class="b">${esc(nameOf(b.empKey))}</td>` : ""}
//         <td>${D(p.a, "b")}${p.c ? D(`${p.c} cancelled`, "s amb") : ""}${p.r ? D(`${p.r} rejected`, "s rj") : ""}</td>
//         <td>${ml("Adv", b.advance)}${ml("Bal", b.balance)}</td>
//         <td>${b.gvCancellation || b.irctcCancellation || b.refund ? `${kv("GV", b.gvCancellation)}${kv("IRCTC", b.irctcCancellation)}${kv("Refund", b.refund)}` : `<span class="muted">—</span>`}</td>
//         <td>${pdfPill(b.state, statusTxt(b.state))}${b.requestedTr > 0 ? D(`${b.requestedTr} cancel request`, "s or") : ""}</td></tr>`;
//       });
//       foot = `<tr><td></td><td colspan="${ALL ? 3 : 2}">Total · ${rows.length} bookings<span class="d s">${sum(rows, (b) => paxOf(b).a)} active pax · ${sum(rows, (b) => paxOf(b).c)} cancelled · ${sum(rows, (b) => paxOf(b).r)} rejected</span></td><td>${sum(rows, (b) => paxOf(b).a)}</td>
//         <td><span class="kv"><span class="s">Adv paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0)))}</span></span><span class="kv"><span class="s">Bal paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0)))}</span></span></td>
//         <td><span class="kv"><span class="s">GV</span>${inr(sum(rows, (b) => b.gvCancellation))}</span><span class="kv"><span class="s">IRCTC</span>${inr(sum(rows, (b) => b.irctcCancellation))}</span><span class="kv"><span class="s">Refund</span>${inr(sum(rows, (b) => b.refund))}</span></td><td></td></tr>`;
//     } else {
//       money = [
//         ["Sales value (accepted)", inr(sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)), "#15803D"],
//         ["Cancellation charge", inr(sum(CB, (e) => e.cancellationCharge)), "#BE123C", `${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`],
//         ...(CB.some((e) => "gvVinoth" in e) ? [
//           ["GV share", inr(sum(CB, (e) => e.gvVinoth)), "#4338CA", `${CB.filter((e) => e.gvVinoth > 0).length} enquiries`],
//           ["GV savings", inr(sum(CB, (e) => e.gvGiridhar)), "#4338CA", `${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`],
//         ] : []),
//       ];
//       const fwdCol = !ALL && view === "fwdBy" ? ["Forwarded to", (e) => fwdNames(e.fwdOut)] : !ALL && view === "fwdTo" ? ["Forwarded by", (e) => fwdNames(e.fwdIn)] : null;
//       head = [["Enquiry", "14%"], ["Customer", "14%"], ["Trip"], ...(fwdCol ? [[fwdCol[0], "11%"]] : []), ["Handled by now", "12%"], ["Value", "10%"], ["Stage", "18%"]];
//       body = rows.map((e, i) => `<tr><td class="n">${i + 1}</td>
//         <td><span class="chip">${esc(e.fitCode || "—")}</span>${D(esc(fmtDate(e.createdAt)), "s")}${D(`by <b class="b">${esc(raiserName(e))}</b>`, "s")}</td>
//         <td>${D(esc(e.name || "—"), "b")}${D(esc([e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")), "s")}</td>
//         <td>${D(`<span class="dest">${esc(e.destination || "—")}</span>${duration(e) ? ` <span class="s">· ${esc(duration(e))}</span>` : ""}`)}${D(`✈️ ${esc(e.travelDate ? fmtDate(e.travelDate) : "No date")}${e.pickupDate ? ` · <span class="pk">🚌 ${esc(fmtDate(e.pickupDate))}</span>` : ""}`)}${e.zones?.length ? `<span class="d">${e.zones.map((z) => `<span class="zone">${esc(z)}</span>`).join("")}</span>` : ""}</td>
//         ${fwdCol ? `<td class="b">${esc(fwdCol[1](e))}</td>` : ""}
//         <td>${e.ownerKey ? `<span class="b">${esc(ownerName(e))}</span>` : `<span class="muted">${esc(ownerName(e))}</span>`}</td>
//         <td>${e.salesValue || e.cancellationCharge ? `${e.salesValue > 0 ? D(inr(e.salesValue), "g") : ""}${e.cancellationCharge > 0 ? D(`−${inr(e.cancellationCharge)} <span class="s">cancel</span>`, "red") : ""}` : `<span class="muted">—</span>`}</td>
//         <td>${pdfPill(e.stage, e.stage)}${e.lastBy ? D(`${esc(ACTION_LABEL[e.lastBy.action] || "Updated")} by <b class="b">${esc(e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—")}</b> · ${esc(fmtDate(e.lastBy.at))}`, "s") : ""}</td></tr>`);
//       foot = `<tr><td></td><td colspan="${fwdCol ? 5 : 4}">Total · ${rows.length} enquiries</td>
//         <td>${D(inr(sum(rows.filter(isSale), (e) => e.salesValue)), "g")}${D(`−${inr(sum(rows, (e) => e.cancellationCharge))}`, "red")}</td><td></td></tr>`;
//     }

//     const html = buildPerfPdfHtml({ title, who, period, viewText, filterText: fp.join(" · "), cards, money, head, rows: body, foot });
//     savePdf(html);
//   };

//   // Browser print — A4 landscape, page la theriyura adhe design
//   const savePdf = (html) => {
//     // Blob URL la open — about:blank illaama, Chrome oda print preview (orientation sariyaa) varum
//     const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
//     const w = window.open(url, "_blank");
//     if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
//     setTimeout(() => URL.revokeObjectURL(url), 60000);
//   };

//   // ─── Clear filters / Refresh ───
//   const [refreshKey, setRefreshKey] = useState(0);
//   const filtersOn = emp !== "*" || preset !== "all" || !!from || !!to || !!card || !!q.trim() || Object.values(cf).some((v) => String(v || "").trim());
//   const clearFilters = () => {
//     setEmp("*");
//     setPreset("all");
//     setRange(["", ""]);
//     setCard("");
//     setQ("");
//     setCf({});
//   };
//   const refreshAll = () => {
//     load();
//     setRefreshKey((k) => k + 1); // Edit history um reload
//   };

//   const inputCls = "h-9 rounded-[10px] border border-[#E1E7E3] bg-white px-3 text-[13px] text-slate-800 placeholder:text-[#8A968F] focus:border-[#1F5A40] focus:outline-none focus:ring-2 focus:ring-[#1F5A40]/10";
//   const pill = (on) => `rounded-md px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:text-slate-800"}`;
//   const [q2, setQ2] = useState(""); // employee search
//   const [allEmpOpen, setAllEmpOpen] = useState(false); // first 3 mattum, "Show all" pannaa ellaam

//   // Statistics (dark green card) — ippo irukkura card filters + counts dhaan; click pannaa adhe filter
//   const statCards = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : tab === "fit" ? FIT_CARDS : [];
//   const statCount = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
//   const STAT_DOT = { sky: "#3B82F6", blue: "#3B82F6", violet: "#8B5CF6", purple: "#A855F7", amber: "#F59E0B", yellow: "#EAB308", green: "#22A05B", red: "#EF4444", rose: "#F43F5E", orange: "#F97316", gray: "#94A3B8", slate: "#94A3B8" };
//   const statDot = (c) => STAT_DOT[(c.cls.match(/text-([a-z]+)-/) || [])[1]] || "#CBD5E1";
//   const doneKeys = tab === "tickets" ? ["close"] : tab === "fit" ? ["Accepted", "Closed"] : ["active", "completed"];
//   const doneLabel = tab === "tickets" ? "closed" : tab === "fit" ? "accepted" : "active + completed";
//   const statTotal = statCards.length ? statCount("") : 0;
//   const donePct = statTotal ? Math.round((doneKeys.reduce((n, k) => n + statCount(k), 0) / statTotal) * 100) : 0;
//   const showStats = statCards.length > 0 && !(tab === "tickets" && view === "Edits") && !loading && !!list;
//   const periodText = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
//   const q2s = q2.trim().toLowerCase();
//   const empList = employees.filter((e) => !q2s || [e.name, e.employeeId, e.role].some((x) => String(x || "").toLowerCase().includes(q2s)));
//   const EMP_FIRST = 3;
//   const empHidden = !q2s && !allEmpOpen ? Math.max(0, empList.length - EMP_FIRST) : 0;
//   // Collapse aanaalum select panna employee eppovum theriyanum
//   const empShown = empHidden ? [...empList.slice(0, EMP_FIRST), ...empList.slice(EMP_FIRST).filter((e) => e.key === emp)] : empList;
//   const fieldCls = "block h-9 w-full rounded-[10px] border border-[#E1E7E3] bg-white px-3 text-[13px] text-slate-800 placeholder:text-[#8A968F] focus:border-[#1F5A40] focus:outline-none focus:ring-2 focus:ring-[#1F5A40]/10";

//   return (
//     <div className="w-full min-w-0 max-w-7xl flex-1 p-3 pt-16 sm:p-5 sm:pt-16 lg:pt-6">
//       <style>{FR_CSS}</style>
//       {/* ── Page title ── */}
//       {/* Title center la — mobile la hamburger menu mela overlap aagaadhu */}
//       <header className="relative mb-5 flex flex-col items-center gap-3 text-center lg:block">
//         <div className="mx-auto max-w-xl px-12 lg:px-0">
//           <h1 className="text-[22px] font-bold tracking-tight text-[#16221D] sm:text-2xl">{title}</h1>
//           <p className="mt-1 text-[13.5px] text-[#66736D]">{subtitle}</p>
//         </div>
//         <div className="flex justify-center gap-2 lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2">
//           <button type="button" onClick={clearFilters} disabled={!filtersOn}
//             className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40">
//             Clear filters
//           </button>
//           <button type="button" onClick={refreshAll} disabled={loading}
//             className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2F8F5B] px-4 text-[12.5px] font-semibold text-white hover:bg-[#277A4D] disabled:cursor-not-allowed disabled:opacity-60">
//             <svg viewBox="0 0 24 24" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" /></svg>
//             {loading ? "Refreshing…" : "Refresh"}
//           </button>
//         </div>
//       </header>

//       <div className="grid gap-5">
//         {/* ── Filters bar (mela) ── */}
//         <section className="min-w-0 rounded-2xl border border-[#E4EAE6] bg-white p-4">
//           <div className="flex flex-wrap items-end gap-3">
//             <div className="w-full sm:w-auto">
//               <p className="mb-1.5 text-[11.5px] font-semibold text-[#7A8781]">Period</p>
//               <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[#F2F5F3] p-1 min-[420px]:grid-cols-4" role="radiogroup" aria-label="Period">
//                 {PRESETS.map((p) => (
//                   <button key={p.key} type="button" role="radio" aria-checked={preset === p.key} onClick={() => { setPreset(p.key); setRange(p.range()); }}
//                     className={`whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-semibold transition ${preset === p.key ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(14,59,44,.14)]" : "text-[#56635D] hover:text-[#1F5A40]"}`}>
//                     {p.label}
//                   </button>
//                 ))}
//               </div>
//             </div>
//             <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
//               <label className="min-w-0 text-[11.5px] font-semibold text-[#7A8781] sm:w-36">From
//                 <input type="date" value={from} max={to || undefined} onChange={(e) => { setPreset(""); setRange([e.target.value, to]); }} className={`mt-1.5 px-2 text-xs ${fieldCls}`} />
//               </label>
//               <label className="min-w-0 text-[11.5px] font-semibold text-[#7A8781] sm:w-36">To
//                 <input type="date" value={to} min={from || undefined} onChange={(e) => { setPreset(""); setRange([from, e.target.value]); }} className={`mt-1.5 px-2 text-xs ${fieldCls}`} />
//               </label>
//             </div>
//             <label className="min-w-0 flex-1 text-[11.5px] font-semibold text-[#7A8781] sm:min-w-[12rem]">Employees · {employees.length}
//               <input value={q2} onChange={(e) => setQ2(e.target.value)} placeholder="Find employee" className={`mt-1.5 font-normal ${fieldCls}`} />
//             </label>
//           </div>
//           <div className="mt-3 grid grid-cols-1 gap-1.5 border-t border-[#EEF2EF] pb-0.5 pt-3 xl:flex xl:flex-wrap">
//             {[{ key: "*", name: "All employees", role: "Everyone together", status: "Active" }, ...empShown].map((e) => {
//               const on = emp === e.key;
//               const isAll = e.key === "*";
//               return (
//                 <button key={e.key} type="button" onClick={() => setEmp(e.key)} aria-pressed={on} title={e.name}
//                   className={`flex w-full min-w-0 items-center gap-2.5 rounded-xl border py-1.5 pl-1.5 pr-3.5 text-left transition xl:w-auto xl:shrink-0 ${on ? "border-[#BFE0CC] bg-[#EAF5EE]" : "border-[#EEF2EF] hover:bg-[#F5F8F6] xl:border-transparent"}`}>
//                   <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${isAll ? "bg-[#EEF2EF] text-[#56635D]" : avTone(e.name)}`} aria-hidden="true">{isAll ? "All" : initials(e.name)}</span>
//                   <span className="min-w-0 flex-1 xl:max-w-[12rem]">
//                     <span className={`block truncate text-[13px] font-semibold ${isAll ? "" : "capitalize"} ${on ? "text-[#1F5A40]" : "text-[#16221D]"}`}>{isAll ? e.name : String(e.name || "").toLowerCase()}</span>
//                     <span className="block truncate text-[11px] text-[#83908A]">{isAll ? e.role : [e.employeeId, e.role].filter(Boolean).join(" · ")}{e.status && e.status !== "Active" ? ` · ${e.status}` : ""}</span>
//                   </span>
//                 </button>
//               );
//             })}
//             {!empList.length && q2s && <p className="px-2 py-2 text-xs text-[#83908A]">No employee matches “{q2.trim()}”.</p>}
//             {!q2s && empList.length > EMP_FIRST && (
//               <button type="button" onClick={() => setAllEmpOpen((o) => !o)} aria-expanded={allEmpOpen}
//                 className="flex w-full items-center justify-center gap-1.5 self-center rounded-xl border border-dashed border-[#BFD3C7] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#1F5A40] hover:bg-[#F1F8F4] xl:w-auto xl:shrink-0">
//                 {allEmpOpen ? "Show less" : `Show all · ${empHidden} more`}
//                 <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${allEmpOpen ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
//               </button>
//             )}
//           </div>
//         </section>

//         {/* ── Right side ── */}
//         <main className="min-w-0">
//       {!emp ? null : (
//         <>
//           {/* ── Statistics card ── */}
//           <section className="relative mb-5 overflow-hidden rounded-[20px] border border-[#DCEBE2] bg-[#F1F8F4] px-5 pt-5 text-[#16221D] sm:px-6">
//             <span className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[#CFE6D8]" aria-hidden="true" />
//             <span className="pointer-events-none absolute -top-8 right-8 h-40 w-40 rounded-full border border-[#DCEEE3]" aria-hidden="true" />
//             <div className="relative flex flex-wrap items-center gap-4">
//               <span className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full text-base font-bold ${ALL ? "bg-white text-[#2F6B4F] ring-1 ring-[#CFE6D8]" : "bg-white text-[#2F6B4F] ring-1 ring-[#CFE6D8]"}`} aria-hidden="true">
//                 {ALL ? "All" : initials(me?.name)}
//               </span>
//               <div className="min-w-0 flex-1">
//                 <p className="truncate text-[19px] font-semibold capitalize tracking-tight">{ALL ? <span className="normal-case">All employees</span> : String(me?.name || "").toLowerCase()}</p>
//                 <p className="mt-0.5 truncate text-[12.5px] text-[#5E7268]">{ALL ? "Pick an employee above to see only theirs" : [me?.employeeId, me?.role, me?.status && me.status !== "Active" ? me.status : ""].filter(Boolean).join(" · ")} · {periodText}</p>
//               </div>
//               {tabs.length > 1 && (
//                 <div className="flex w-full flex-wrap gap-1 rounded-xl bg-[#E2EFE7] p-1 sm:w-auto sm:flex-nowrap sm:overflow-x-auto" role="tablist">
//                   {tabs.map((k) => (
//                     <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
//                       className={`flex-1 whitespace-nowrap rounded-[9px] px-3.5 py-1.5 text-[12.5px] font-semibold transition sm:flex-none ${tab === k ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(31,90,64,.15)]" : "text-[#5E7268] hover:text-[#1F5A40]"}`}>
//                       {k === "tickets" ? "Tickets" : k === "bookings" ? "Tour bookings" : k === "tasks" ? "Tasks" : "FIT"}
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>
//             {showStats ? (
//               <div className="relative mt-5 grid grid-cols-2 border-t border-[#DCEBE2] sm:grid-cols-4 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
//                 {statCards.map((c, i) => {
//                   const on = card === c.key;
//                   const first = i === 0;
//                   return (
//                     <button key={c.label} type="button" onClick={() => setCard(c.key)} aria-pressed={on} title={c.label}
//                       className={`relative min-w-0 px-4 pb-4 pt-4 text-left transition hover:bg-white/60 ${first ? "col-span-2 sm:col-span-1 lg:pl-0" : "border-l border-[#DCEBE2]"} ${first ? "" : ""}`}>
//                       <span className="flex items-center gap-1.5 truncate text-xs text-[#5E7268]">
//                         {!first && <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: statDot(c) }} aria-hidden="true" />}
//                         <span className="truncate">{first ? `Total ${tab === "tickets" ? "tickets" : tab === "fit" ? "enquiries" : "bookings"}` : c.label.replace(/\s*\(.*\)$/, "")}</span>
//                       </span>
//                       <span className="mt-1.5 block text-[28px] font-bold leading-tight tracking-tight tabular-nums text-[#16221D]">{statCount(c.key)}</span>
//                       {first && (
//                         <>
//                           <span className="mt-2 block h-1 overflow-hidden rounded-full bg-[#DCEBE2]"><span className="block h-full rounded-full bg-[#4FA77A]" style={{ width: `${donePct}%` }} /></span>
//                           <span className="mt-1.5 block text-[11.5px] text-[#5E7268]">{donePct}% {doneLabel}</span>
//                         </>
//                       )}
//                       {on && <span className={`absolute bottom-0 h-[3px] rounded-t bg-[#2F8F5B] ${first ? "left-4 right-4 lg:left-0" : "left-4 right-4"}`} aria-hidden="true" />}
//                     </button>
//                   );
//                 })}
//               </div>
//             ) : <div className="h-5" />}
//           </section>

//           {/* ── Views (ticket page / FIT page maadhiri) ── */}
//           {((!ALL && (tab === "tickets" || tab === "fit")) || (ALL && tab === "tickets")) && (
//             <div className="mb-3 flex flex-wrap gap-0.5 rounded-[10px] bg-[#E9EEEB] p-1 sm:inline-flex">
//               {(tab === "tickets" ? (ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS) : FIT_VIEWS).map((v) => (
//                 <button key={v.key} type="button" onClick={() => setView(v.key)}
//                   className={`whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-semibold transition ${view === v.key ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-[#66736D] hover:text-[#1F5A40]"}`}>
//                   {String(v.label).replace(/^[^A-Za-z]+/, "")}
//                 </button>
//               ))}
//             </div>
//           )}
//           {!ALL && tab === "fit" && (
//             <p className="-mt-1 mb-3 text-xs text-[#66736D]">{FIT_VIEWS.find((v) => v.key === view)?.hint}</p>
//           )}

//           {/* ── Edit history (oru employee) ── */}
//           {tab === "tasks" ? (
//             <TaskAnalyticsTab
//               backendUrl={backendUrl}
//               aToken={aToken}
//               staffId={ALL ? "" : me?.staffId || ""}
//               staffLabel={me?.name || ""}
//               from={from}
//               to={to}
//               refreshKey={refreshKey}
//               onPickEmployee={(sid) => {
//                 const e = employees.find((x) => String(x.staffId) === String(sid));
//                 if (e) setEmp(e.key);
//                 else toast.info("This employee is not in the list above.");
//               }}
//             />
//           ) : tab === "tickets" && view === "Edits" ? (
//             <EditHistoryPanel backendUrl={backendUrl} aToken={aToken} staffId={ALL ? "" : me?.staffId} all={ALL} from={from} to={to} refreshKey={refreshKey} />
//           ) : loading || !list ? (
//             <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
//           ) : (
//             <>
//               {tab === "bookings" && (
//                 <>
//                   <div className="mb-4 grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden rounded-2xl border border-[#E4EAE6] bg-white lg:grid-cols-5 lg:divide-y-0">
//                     <Money label="Advance received" value={sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`} tone="text-green-700" />
//                     <Money label="Balance received" value={sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`} tone="text-green-700" />
//                     <Money label="GV cancellation" value={sum(CB, (b) => b.gvCancellation)} />
//                     <Money label="IRCTC cancellation" value={sum(CB, (b) => b.irctcCancellation)} />
//                     <Money label="Refund" value={sum(CB, (b) => b.refund)} />
//                   </div>
//                 </>
//               )}
//               {tab === "fit" && (
//                 <>
//                   <div className="mb-4 grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden rounded-2xl border border-[#E4EAE6] bg-white lg:grid-cols-4 lg:divide-y-0">
//                     <Money label="Sales value (accepted)" value={sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)} tone="text-green-700" />
//                     <Money label="Cancellation charge" value={sum(CB, (e) => e.cancellationCharge)} sub={`${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`} tone="text-rose-700" />
//                     {CB.some((e) => "gvVinoth" in e) && (
//                       <>
//                         <Money label="GV share" value={sum(CB, (e) => e.gvVinoth)} sub={`${CB.filter((e) => e.gvVinoth > 0).length} enquiries`} tone="text-indigo-700" />
//                         <Money label="GV savings" value={sum(CB, (e) => e.gvGiridhar)} sub={`${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`} tone="text-indigo-700" />
//                       </>
//                     )}
//                   </div>
//                 </>
//               )}

//               {/* ── List ── */}
//               <div className="overflow-hidden rounded-[18px] border border-[#E4EAE6] bg-white">
//                 <div className="flex flex-wrap items-center gap-3 px-5 py-4">
//                   <p className="mr-1 whitespace-nowrap text-[15px] font-semibold text-[#16221D]">{tab === "tickets" ? "Tickets" : tab === "bookings" ? "Tour bookings" : "FIT enquiries"}</p>
//                   <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "tickets" ? "Search ticket no, subject, TNR, description" : tab === "bookings" ? "Search TNR, tour, customer" : "Search FIT code, name, place"} className={`w-full min-w-0 basis-full sm:basis-0 sm:flex-1 sm:min-w-[14rem] ${inputCls}`} />
//                   {(card || q || anyCol) && <button type="button" onClick={() => { setCard(""); setQ(""); setCf({}); }} className="text-xs font-semibold text-red-600 hover:underline">Clear all</button>}
//                   <span className="text-xs text-gray-500">Showing {rows.length}</span>
//                   <button
//                     type="button"
//                     onClick={downloadPdf}
//                     disabled={!rows.length}
//                     className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-[#1F5A40] hover:text-[#1F5A40] disabled:cursor-not-allowed disabled:opacity-50"
//                   >
//                     <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
//                     Download PDF
//                   </button>
//                 </div>
//                 {rows.length === 0 ? (
//                   <p className="px-4 py-10 text-center text-sm text-gray-500">Nothing here.</p>
//                 ) : tab === "tickets" ? (
//                   <>
//                     {mobileFilters()}
//                     {/* Mobile / tablet — cards */}
//                     <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
//                       {rows.map((t) => {
//                         const open = openId === t._id;
//                         return (
//                           <li key={t._id} onClick={() => toggleCard(t._id)} aria-expanded={open} className={cardCls(open)}>
//                             <div className="flex items-center justify-between gap-2">
//                               <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{t.ticketNo || "—"}</span>
//                               <span className="flex flex-wrap items-center justify-end gap-1.5"><Pill s={t.status} /><PrioBadge t={t} /><Chevron open={open} /></span>
//                             </div>
//                             <p className={`mt-1.5 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{t.subject}</p>
//                             <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-gray-600">
//                               <span><span className="text-gray-500">Raised </span>{fmtDate(t.createdAt)}</span>
//                               <EtaInline t={t} />
//                             </div>
//                             {open && (
//                               <div className="mt-2.5 space-y-1.5 rounded-xl bg-gray-50 p-3 text-xs">
//                                 <p><span className="text-gray-500">Type </span><b>{t.queryType || "—"}</b>{t.tnr ? <> · <span className="text-gray-500">TNR </span><b>{t.tnr}</b></> : null}</p>
//                                 <p><span className="text-gray-500">Raised by </span><b>{t.raisedBy || "—"}</b></p>
//                                 <p><span className="text-gray-500">Raised to </span><b>{t.raisedTo || "—"}</b></p>
//                                 <div>
//                                   <p className="text-gray-500">Description</p>
//                                   <p className="mt-0.5 whitespace-pre-line break-words text-gray-800">{t.description?.trim() || "No description"}</p>
//                                 </div>
//                               </div>
//                             )}
//                           </li>
//                         );
//                       })}
//                     </ul>
//                     {/* Desktop mattum — table */}
//                     <div className="hidden xl:block">
//                       <table className="fr w-full table-fixed text-left text-sm">
//                         <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
//                           {head("date", "w-[84px]")}{head("ticketNo", "w-28")}{head("ticket")}{head("raisedBy", "w-[16%]")}
//                           {head("raisedTo", "w-[12%]")}{head("eta", "w-32")}{head("status", "w-32")}
//                         </tr></thead>
//                         <tbody>
//                           {rows.map((t) => (
//                             <tr key={t._id}>
//                               <td><DateTile d={t.createdAt} /></td>
//                               <td className="px-3 py-3.5"><span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{t.ticketNo || "—"}</span></td>
//                               <td className="px-4"><p className="truncate text-[13.5px] font-semibold text-slate-900">{t.subject}</p><p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500"><span className="truncate">{t.queryType}{t.tnr ? ` · TNR ${t.tnr}` : ""}</span><span className="text-slate-300">·</span><PrioBadge t={t} /></p>{t.description?.trim() && <p className="mt-1 line-clamp-2 whitespace-pre-line break-words text-xs text-gray-700" title={t.description.trim()}>{t.description.trim()}</p>}</td>
//                               <td className="px-3" title={t.raisedBy}>{t.raisedBy ? <span className="flex min-w-0 items-center gap-2"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${avTone(t.raisedBy)}`} aria-hidden="true">{initials(t.raisedBy)}</span><span className="truncate text-[13px] text-slate-800">{t.raisedBy}</span></span> : "—"}</td>
//                               <td className="truncate px-3 text-[13px]" title={t.raisedTo}>{t.raisedTo || "—"}</td>
//                               <td className="px-3"><EtaCell t={t} /></td>
//                               <td className="px-3"><Pill s={t.status} /></td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   </>
//                 ) : tab === "bookings" ? (
//                   <>
//                     {mobileFilters("lg")}
//                     {/* Mobile / tablet — cards */}
//                     <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
//                       {rows.map((b, i) => {
//                         const id = `${b.tnr}-${i}`;
//                         const open = openId === id;
//                         return (
//                           <li key={id} onClick={() => toggleCard(id)} aria-expanded={open} className={cardCls(open)}>
//                             <div className="flex items-center justify-between gap-2">
//                               <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{b.tnr || "—"}</span>
//                               <span className="flex items-center gap-1.5">{b.requestedTr > 0 && <span className="text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</span>}<Pill s={b.state} /><Chevron open={open} /></span>
//                             </div>
//                             <p className={`mt-1 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{b.tour}</p>
//                             <p className="text-xs text-gray-500">{b.customer || "—"} · {paxOf(b).a} pax{paxExtra(paxOf(b)) ? ` (${paxExtra(paxOf(b))})` : ""} · {fmtDate(b.bookingDate)}{ALL ? ` · ${nameOf(b.empKey)}` : ""}</p>
//                             {open && (
//                               <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
//                                 <MoneyLine label="Advance" v={b.advance} />
//                                 <MoneyLine label="Balance" v={b.balance} />
//                                 <Kv label="GV cancel" v={b.gvCancellation} />
//                                 <Kv label="IRCTC cancel" v={b.irctcCancellation} />
//                                 <Kv label="Refund" v={b.refund} />
//                               </div>
//                             )}
//                           </li>
//                         );
//                       })}
//                     </ul>
//                     {/* Desktop — compact table (Advance + Balance oru column; GV / IRCTC / Refund oru column) */}
//                     <div className="hidden xl:block">
//                       <table className="fr w-full table-fixed text-left text-sm">
//                         <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
//                           {head("tnr", "w-40")}
//                           {head("tour")}
//                           {ALL && head("by", "w-[14%]")}
//                           {head("pax", "w-24")}
//                           {head("pay", "w-[20%]")}
//                           {head("canc", "w-[15%]")}
//                           {head("status", "w-36")}
//                         </tr></thead>
//                         <tbody>
//                           {rows.map((b, i) => (
//                             <tr key={`${b.tnr}-${i}`}>
//                               <td className="px-3"><span className="flex items-center gap-2.5"><DateTile d={b.bookingDate} /><span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{b.tnr || "—"}</span></span></td>
//                               <td className="px-3 py-2.5"><p className="truncate font-semibold text-gray-900" title={b.tour}>{b.tour}</p><p className="truncate text-xs text-gray-500" title={b.customer}>{b.customer || "—"}</p></td>
//                               {ALL && <td className="truncate px-3 py-2.5 text-xs font-semibold" title={nameOf(b.empKey)}>{nameOf(b.empKey)}</td>}
//                               <td className="px-3 py-2.5"><p className="font-semibold">{paxOf(b).a}</p>{paxOf(b).c > 0 && <p className="text-[11px] text-amber-700">{paxOf(b).c} cancelled</p>}{paxOf(b).r > 0 && <p className="text-[11px] text-red-600">{paxOf(b).r} rejected</p>}</td>
//                               <td className="px-3 py-2.5 text-xs"><MoneyLine label="Adv" v={b.advance} /><MoneyLine label="Bal" v={b.balance} /></td>
//                               <td className="px-3 py-2.5 text-xs">
//                                 {b.gvCancellation || b.irctcCancellation || b.refund ? (
//                                   <><Kv label="GV" v={b.gvCancellation} /><Kv label="IRCTC" v={b.irctcCancellation} /><Kv label="Refund" v={b.refund} /></>
//                                 ) : <span className="text-gray-400">—</span>}
//                               </td>
//                               <td className="px-3"><Pill s={b.state} />{b.requestedTr > 0 && <p className="mt-1 text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</p>}</td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                     {/* Total — ellaa screen ku um */}
//                     <div className="grid grid-cols-2 gap-x-4 gap-y-1 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-xs sm:grid-cols-3 lg:grid-cols-6">
//                       <p className="col-span-2 text-sm font-bold sm:col-span-3 lg:col-span-1">Total · {rows.length} bookings<span className="block text-xs font-semibold text-gray-600">{sum(rows, (b) => paxOf(b).a)} active pax · {sum(rows, (b) => paxOf(b).c)} cancelled · {sum(rows, (b) => paxOf(b).r)} rejected</span></p>
//                       <Kv label="Advance paid" v={sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} bold />
//                       <Kv label="Balance paid" v={sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} bold />
//                       <Kv label="GV cancel" v={sum(rows, (b) => b.gvCancellation)} bold />
//                       <Kv label="IRCTC cancel" v={sum(rows, (b) => b.irctcCancellation)} bold />
//                       <Kv label="Refund" v={sum(rows, (b) => b.refund)} bold />
//                     </div>
//                   </>
//                 ) : (
//                   <>
//                     {mobileFilters("lg")}
//                     {/* Mobile / tablet — cards */}
//                     <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
//                       {rows.map((e) => {
//                         const open = openId === e._id;
//                         return (
//                           <li key={e._id} onClick={() => toggleCard(e._id)} aria-expanded={open} className={cardCls(open)}>
//                             <div className="flex items-center justify-between gap-2">
//                               <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{e.fitCode || "—"}</span>
//                               <span className="flex items-center gap-1.5"><StagePill s={e.stage} /><Chevron open={open} /></span>
//                             </div>
//                             <p className="mt-1.5 truncate font-semibold text-gray-900">{e.name}</p>
//                             <p className="truncate text-xs text-gray-600"><b className="font-semibold text-slate-800">{e.destination || "—"}</b>{duration(e) ? ` · ${duration(e)}` : ""} · {e.travelDate ? fmtDate(e.travelDate) : "No date"}</p>
//                             {open && (
//                               <>
//                                 {e.mobile && <p className="mt-1.5 text-xs text-gray-500">📞 {e.mobile}</p>}
//                                 <p className="mt-1 text-xs text-gray-600">Raised by <b className="text-gray-900">{raiserName(e)}</b></p>
//                                 <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
//                                   <p><span className="text-gray-500">Enquired </span>{fmtDate(e.createdAt)}</p>
//                                   {e.pickupDate && <p><span className="text-gray-500">Pickup </span><b className="text-red-600">{fmtDate(e.pickupDate)}</b></p>}
//                                   {e.salesValue > 0 && <p><span className="text-gray-500">Sales </span><b className="text-green-700">{inr(e.salesValue)}</b></p>}
//                                   {e.cancellationCharge > 0 && <p><span className="text-gray-500">Cancellation </span><b className="text-rose-700">{inr(e.cancellationCharge)}</b></p>}
//                                   {e.pax > 0 && <p><span className="text-gray-500">Pax </span>{e.pax}</p>}
//                                 </div>
//                                 <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
//                                   <ZoneChips zones={e.zones} />
//                                   {!ALL && view === "fwdBy" && <span>Forwarded to <b>{fwdNames(e.fwdOut)}</b></span>}
//                                   {!ALL && view === "fwdTo" && <span>Forwarded by <b>{fwdNames(e.fwdIn)}</b></span>}
//                                   {fitExtra.length > 0 && <span>Currently handled by <b>{ownerName(e)}</b></span>}
//                                   {e.lastBy && <span className="text-gray-500">{ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-800">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b></span>}
//                                 </div>
//                               </>
//                             )}
//                           </li>
//                         );
//                       })}
//                     </ul>
//                     {/* Desktop mattum — table */}
//                     <div className="hidden xl:block">
//                       <table className="fr w-full table-fixed text-left text-sm">
//                         <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
//                           {head("code", "w-[17%]")}{head("name", "w-[16%]")}{head("trip")}
//                           {visibleCols.filter((id) => ["fto", "fby", "with"].includes(id)).map((id) => head(id, "w-[13%]"))}
//                           {head("value", "w-[11%]")}{head("stage", "w-[16%]")}
//                         </tr></thead>
//                         <tbody>
//                           {rows.map((e) => (
//                             <tr key={e._id}>
//                               <td className="px-3 py-3">
//                                 <span className="flex items-center gap-2.5"><DateTile d={e.createdAt} /><span className="min-w-0"><span className="block text-xs font-medium tabular-nums tracking-wide text-slate-500">{e.fitCode || "—"}</span>
//                                 <span className="block truncate text-[11px] text-gray-500" title={raiserName(e)}>by <b className="text-gray-700">{raiserName(e)}</b></span></span></span>
//                               </td>
//                               <td className="px-3 py-3">
//                                 <p className="truncate font-semibold text-gray-900" title={e.name}>{e.name || "—"}</p>
//                                 <p className="truncate text-xs text-gray-500">{[e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")}</p>
//                               </td>
//                               <td className="px-3 py-3">
//                                 <p className="truncate"><b className="font-semibold text-slate-800">{e.destination || "—"}</b><span className="text-xs text-gray-500">{duration(e) ? ` · ${duration(e)}` : ""}</span></p>
//                                 <p className="truncate text-xs text-gray-600">{e.travelDate ? fmtDate(e.travelDate) : "No date"}{e.pickupDate && <span className="font-semibold text-red-600"> · {fmtDate(e.pickupDate)}</span>}</p>
//                                 {e.zones?.length > 0 && <div className="mt-1"><ZoneChips zones={e.zones} /></div>}
//                               </td>
//                               {!ALL && view === "fwdBy" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdOut)}</td>}
//                               {!ALL && view === "fwdTo" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdIn)}</td>}
//                               {fitExtra.length > 0 && <td className={`truncate px-3 py-3 text-xs font-semibold ${e.ownerKey ? "text-gray-900" : "text-gray-400"}`} title={ownerName(e)}>{ownerName(e)}</td>}
//                               <td className="px-3 py-3 text-xs">
//                                 {e.salesValue || e.cancellationCharge ? (
//                                   <>
//                                     {e.salesValue > 0 && <p className="font-semibold text-green-700">{inr(e.salesValue)}</p>}
//                                     {e.cancellationCharge > 0 && <p className="font-semibold text-rose-700">−{inr(e.cancellationCharge)} <span className="font-normal text-gray-500">cancel</span></p>}
//                                   </>
//                                 ) : <span className="text-gray-400">—</span>}
//                               </td>
//                               <td className="px-3">
//                                 <StagePill s={e.stage} />
//                                 {e.lastBy && (
//                                   <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-gray-500" title={`${ACTION_LABEL[e.lastBy.action] || "Updated"} by ${e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}`}>
//                                     {ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-700">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b> · {fmtDate(e.lastBy.at)}
//                                   </p>
//                                 )}
//                               </td>
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                     <div className="flex flex-wrap justify-between gap-2 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold">
//                       <span>Total · {rows.length} enquiries</span><span className="flex flex-wrap gap-x-4"><span className="text-green-700">Sales value {inr(sum(rows.filter(isSale), (e) => e.salesValue))}</span><span className="text-rose-700">Cancellation {inr(sum(rows, (e) => e.cancellationCharge))}</span></span>
//                     </div>
//                   </>
//                 )}
//               </div>
//             </>
//           )}
//         </>
//       )}
//         </main>
//       </div>
//     </div>
//   );
// };

// export default EmployeePerformance;


// ════════════════════════════════════════════════════════════════
//  EmployeePerformance.jsx — Admin panel (CEO tab) — SIMPLE scorecard
//  Mela oru employee select → avangaludhu mattum:
//    Tickets  : Raise / View Tickets page la varra adhe status cards + tabs
//    Bookings : Tour Bookings maadhiri status + amount cards
//    FIT      : FIT Enquiries page la varra stage cards (FitPerformance.jsx la)
//  Card click pannaa keezha list andha status ku filter aagum.
//  API: GET /api/touradmin/<api>?tab=&employee=&from=&to=
// ════════════════════════════════════════════════════════════════
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { ColumnFilter } from "../../components/TicketFilters"; // ticket page la irukkura header funnel filter
import { toast } from "react-toastify";
import { TourAdminContext } from "../../context/TourAdminContext"; // ⚙️ path check pannunga

// ─── Dates ───
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const PRESETS = [
  { key: "all", label: "All time", range: () => ["", ""] },
  { key: "month", label: "This month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth(), 1)), ymd(t)]; } },
  { key: "last", label: "Last month", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), t.getMonth() - 1, 1)), ymd(new Date(t.getFullYear(), t.getMonth(), 0))]; } },
  { key: "year", label: "This year", range: () => { const t = new Date(); return [ymd(new Date(t.getFullYear(), 0, 1)), ymd(t)]; } },
];
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

// ─── Table style — Zoho / Keka maadhiri ore bordered table, header grey band, row hover ───
const FR_CSS = `
.fr { border-collapse: collapse; }
.fr thead th { background: #FAFBFA; border-top: 1px solid #EEF2EF; border-bottom: 1px solid #EEF2EF; padding-top: 11px; padding-bottom: 11px; font-weight: 600; color: #8A968F; font-size: 11.5px; white-space: nowrap; }
.fr thead th:first-child, .fr tbody td:first-child { padding-left: 20px; }
.fr thead th:last-child, .fr tbody td:last-child { padding-right: 20px; }
.fr tbody td { border-bottom: 1px solid #F1F4F2; padding-top: 15px; padding-bottom: 15px; color: #33413A; vertical-align: middle; }
.fr tbody tr:last-child td { border-bottom: 0; }
.fr tbody tr:hover td { background: #F7FAF8; }
`;
// Status pill — mella background + dot
const TAG_DOT = { red: "bg-rose-500", blue: "bg-blue-500", green: "bg-green-500", amber: "bg-amber-500", violet: "bg-violet-500", gray: "bg-slate-400", orange: "bg-orange-500", yellow: "bg-yellow-500", teal: "bg-teal-500" };
const TAG_BG = { red: "bg-rose-50 text-rose-700", blue: "bg-blue-50 text-blue-700", green: "bg-green-50 text-green-700", amber: "bg-amber-50 text-amber-700", violet: "bg-violet-50 text-violet-700", gray: "bg-slate-100 text-slate-600", orange: "bg-orange-50 text-orange-700", yellow: "bg-yellow-50 text-yellow-800", teal: "bg-teal-50 text-teal-700" };
const Tag = ({ tone = "gray", children, title }) => (
  <span title={title} className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-2 pr-2.5 text-xs font-semibold ${TAG_BG[tone] || TAG_BG.gray}`}>
    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TAG_DOT[tone] || TAG_DOT.gray}`} aria-hidden="true" />{children}
  </span>
);
const STATUS_TONE = {
  open: "blue", pickup: "violet", processing: "amber", close: "green", reject: "red",
  active: "green", unverified: "gray", completed: "yellow", cancelRequested: "orange", cancelled: "red", tripCancelled: "red", rejected: "violet",
  Pending: "gray", "Picked up": "blue", "Rate shared": "yellow", Accepted: "green", Closed: "gray", Cancelled: "red", Rejected: "red",
};

// ─── Status cards (ticket page / FIT page la irukkura adhe colours) ───
const TICKET_CARDS = [
  { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
  { key: "open", label: "Open", cls: "border-sky-300 text-sky-800" },
  { key: "pickup", label: "Picked up", cls: "border-violet-300 text-violet-800" },
  { key: "processing", label: "Processing", cls: "border-amber-300 text-amber-800" },
  { key: "close", label: "Closed", cls: "border-green-400 text-green-800" },
  { key: "reject", label: "Rejected", cls: "border-red-300 text-red-700" },
];
const TICKET_VIEWS = [
  { key: "Assigned", label: "Assigned to them" },
  { key: "Raised", label: "Raised by them" },
  { key: "Forwarded", label: "Forwarded by them" },
  { key: "Edits", label: "✏️ Edit history" }, // avanga panna ticket edits (Raise Ticket → Edit History maadhiri)
];
// All employees → Tickets / ellaa employees oda full edit history
const ALL_TICKET_VIEWS = [
  { key: "Assigned", label: "🎫 All tickets" },
  { key: "Edits", label: "✏️ Edit history (all employees)" },
];
const BOOKING_CARDS = [
  { key: "", label: "Total bookings", cls: "border-slate-300 text-slate-900" },
  { key: "unverified", label: "Unverified", cls: "border-gray-400 text-gray-700" },
  { key: "active", label: "Active (Advance only paid)", cls: "border-green-400 text-green-800" },
  { key: "completed", label: "Completed (Booking completed)", cls: "border-yellow-400 text-yellow-800" },
  { key: "cancelled", label: "Fully cancelled", cls: "border-red-300 text-red-700" },
  { key: "tripCancelled", label: "Trip cancelled", cls: "border-rose-300 text-rose-700" },
  { key: "rejected", label: "Rejected", cls: "border-purple-300 text-purple-700" },
];
const FIT_CARDS = [
  { key: "", label: "Total", cls: "border-slate-300 text-slate-900" },
  { key: "Pending", label: "Pending", cls: "border-orange-300 text-orange-800" },
  { key: "Picked up", label: "Pickup", cls: "border-sky-300 text-sky-800" },
  { key: "Rate shared", label: "Rate shared", cls: "border-yellow-300 text-yellow-800" },
  { key: "Accepted", label: "Accepted", cls: "border-green-400 text-green-800" },
  { key: "Closed", label: "Closed", cls: "border-slate-400 text-slate-700" },
  { key: "Cancelled", label: "Cancelled", cls: "border-rose-300 text-rose-800" },
  { key: "Rejected", label: "Rejected", cls: "border-red-300 text-red-700" },
];
const FIT_VIEWS = [
  { key: "now", label: "Currently handling", hint: "Enquiries with this employee right now." },
  { key: "fwdBy", label: "Forwarded by them", hint: "Enquiries this employee forwarded to someone else." },
  { key: "fwdTo", label: "Forwarded to them", hint: "Enquiries someone else forwarded to this employee." },
];
const STATUS_PILL = {
  open: ["Open", "bg-blue-50 text-blue-700"], pickup: ["Picked up", "bg-violet-50 text-violet-700"], processing: ["Processing", "bg-amber-50 text-amber-800"],
  close: ["Closed", "bg-green-50 text-green-700"], reject: ["Rejected", "bg-red-50 text-red-700"],
  active: ["Active", "bg-green-50 text-green-700"], unverified: ["Unverified", "bg-gray-100 text-gray-700"], completed: ["Completed", "bg-yellow-50 text-yellow-800"],
  cancelRequested: ["Cancellation requested", "bg-orange-50 text-orange-700"], cancelled: ["Fully cancelled", "bg-red-50 text-red-700"], tripCancelled: ["Trip cancelled", "bg-rose-50 text-rose-700"], rejected: ["Rejected", "bg-purple-50 text-purple-700"],
};
// Pax — Active (cancellation request um serthu) / Cancelled (trip cancel um) / Rejected thani thani
const paxOf = (b) => {
  const c = b.cancelledTr || 0, r = b.rejectedTr || 0;
  const a = b.activeTr != null ? (b.activeTr || 0) + (b.requestedTr || 0) : Math.max(0, (b.travellers || 0) - c - r);
  return { a, c, r };
};
const paxExtra = ({ c, r }) => [c ? `${c} cancelled` : "", r ? `${r} rejected` : ""].filter(Boolean).join(" · ");
// FIT — stage pill + "by …" (FIT Enquiries page maadhiri)
const STAGE_PILL = {
  Pending: "bg-gray-100 text-gray-700", "Picked up": "bg-sky-50 text-sky-700", "Rate shared": "bg-yellow-50 text-yellow-800",
  Accepted: "bg-green-50 text-green-700", Closed: "bg-slate-100 text-slate-700", Cancelled: "bg-rose-50 text-rose-700", Rejected: "bg-red-50 text-red-700",
};
const StagePill = ({ s }) => <Tag tone={STATUS_TONE[s]}>{s}</Tag>;
const ACTION_LABEL = { created: "Created", pickedUp: "Picked up", rateShared: "Rate shared", accepted: "Accepted", closed: "Closed", cancelled: "Cancelled", rejected: "Rejected", reopened: "Reopened", forwarded: "Forwarded" };
const duration = (e) => (e.days ? `${e.days}D${e.nights != null ? `/${e.nights}N` : ""}` : "");
const ZoneChips = ({ zones }) => (zones?.length
  ? <div className="flex flex-wrap gap-1">{zones.map((z) => <span key={z} className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">{z}</span>)}</div>
  : <span className="text-gray-400">—</span>);
// Kaasu received — Active bookings mattum
const countsMoney = (b) => b.state === "active" || b.state === "completed"; // Active + Completed mattum
// FIT sales value — Accepted + Closed mattum (mela card maadhiriye; Cancelled / Rejected sales count aagaadhu)
const isSale = (e) => e.stage === "Accepted" || e.stage === "Closed";
// ─── Ticket Priority + ETA (Raise / View Tickets page maadhiri) ───
const PRIO = { low: ["Low", "bg-slate-50 text-slate-600 ring-slate-200", "#F1F5F9", "#475569"], medium: ["Medium", "bg-amber-50 text-amber-700 ring-amber-200", "#FFFBEB", "#B45309"], high: ["High", "bg-rose-50 text-rose-700 ring-rose-200", "#FFF1F2", "#BE123C"] };
const prioOf = (t) => (PRIO[t?.priority] ? t.priority : "low");
const dayStr = (d) => { const x = new Date(d); return isNaN(x) ? "" : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const etaOf = (t) => {
  if (!t?.etaDate) return null;
  const day = dayStr(t.etaDate); if (!day) return null;
  const d0 = new Date(`${day}T00:00:00`);
  const diff = Math.round((d0 - new Date(`${dayStr(new Date())}T00:00:00`)) / 86400000);
  const date = d0.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const wd = d0.toLocaleDateString("en-IN", { weekday: "short" });
  if (["close", "reject"].includes(t.status)) return { date, wd, rel: "", cls: "bg-gray-50 text-gray-500 ring-gray-200", c: ["#F9FAFB", "#6B7280"] };
  if (diff < 0) return { date, wd, rel: `${-diff}d overdue`, cls: "bg-red-600 text-white ring-red-600", c: ["#DC2626", "#FFFFFF"] };
  if (diff === 0) return { date, wd, rel: "Today", cls: "bg-orange-100 text-orange-800 ring-orange-300", c: ["#FFEDD5", "#9A3412"] };
  if (diff === 1) return { date, wd, rel: "Tomorrow", cls: "bg-amber-50 text-amber-800 ring-amber-200", c: ["#FFFBEB", "#92400E"] };
  return { date, wd, rel: `in ${diff}d`, cls: "bg-sky-50 text-sky-700 ring-sky-200", c: ["#F0F9FF", "#0369A1"] };
};
const PRIO_TXT = { low: ["text-slate-400", "bg-slate-300"], medium: ["text-amber-700", "bg-amber-500"], high: ["text-orange-700", "bg-orange-600"] };
const PrioBadge = ({ t }) => {
  const k = prioOf(t);
  return <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${PRIO_TXT[k][0]}`}><span className={`h-1.5 w-1.5 rounded-sm ${PRIO_TXT[k][1]}`} aria-hidden="true" />{PRIO[k][0]}</span>;
};
// Calendar tile — "Dec / 02" (table la date ku)
const DateTile = ({ d }) => {
  const x = d ? new Date(d) : null;
  if (!x || isNaN(x)) return <span className="text-slate-300">—</span>;
  return (
    <span className="inline-flex w-11 shrink-0 flex-col overflow-hidden rounded-lg border border-[#DCEBE2] bg-white text-center leading-none" title={fmtDate(d)}>
      <span className="bg-[#EAF5EE] py-0.5 text-[10px] font-semibold text-[#2F6B4F]">{x.toLocaleDateString("en-IN", { month: "short" })}</span>
      <span className="py-1 text-[15px] font-bold tabular-nums text-[#16221D]">{String(x.getDate()).padStart(2, "0")}</span>
      <span className="pb-0.5 text-[9.5px] text-slate-400">{x.getFullYear()}</span>
    </span>
  );
};
const REL_TXT = (e) => (e.rel.endsWith("overdue") ? "text-rose-600" : e.rel === "Today" ? "text-orange-600" : e.rel === "Tomorrow" ? "text-amber-600" : "text-slate-400");
const EtaCell = ({ t }) => {
  const e = etaOf(t);
  if (!e) return <span className="text-sm text-slate-300">—</span>;
  return (
    <div className="whitespace-nowrap">
      <p className="text-sm text-slate-800">{e.wd}, {e.date}</p>
      {e.rel && <p className={`mt-0.5 text-[11px] font-medium ${REL_TXT(e)}`}>{e.rel}</p>}
    </div>
  );
};
// Mobile / tablet card — ETA ore line la: "ETA Tue, 24 Nov [1d overdue]"
const EtaInline = ({ t }) => {
  const e = etaOf(t);
  if (!e) return null;
  return (
    <span className="whitespace-nowrap text-xs text-slate-500">
      ETA {e.wd}, {e.date}{e.rel && <span className={`font-medium ${REL_TXT(e)}`}> · {e.rel}</span>}
    </span>
  );
};
const Pill = ({ s }) => {
  const [t, c] = STATUS_PILL[s] || [s, "bg-gray-100 text-gray-700"];
  return <Tag tone={STATUS_TONE[s]}>{t}</Tag>;
};

// Clickable count card
// Design: status chip — count oda; select pannaa green fill
const Card = ({ c, count, active, onClick, money }) => {
  const tone = c.cls.split(" ").filter((x) => x.startsWith("text-")).join(" ");
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition ${active ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-800"}`}>
      {c.key && <span className={`h-2 w-2 shrink-0 rounded-full bg-current ${active ? "text-white" : tone}`} aria-hidden="true" />}
      <span>{c.label}</span>
      <span className={`rounded-full px-1.5 text-xs font-semibold tabular-nums ${active ? "bg-white/20 text-white" : count ? "bg-slate-100 text-slate-800" : "bg-slate-50 text-slate-400"}`}>{money ? inr(count) : count}</span>
    </button>
  );
};
// Advance / Balance — amount + Paid / Pending (Cancellation la adjust aanaa adhu)
const MoneyLine = ({ label, v }) => (
  <p className="flex flex-wrap items-baseline gap-x-1">
    <span className="text-gray-500">{label}</span>
    {v?.adjusted ? <span className="text-gray-500">Adjusted in cancellation</span>
      : <><span className="font-semibold tabular-nums text-gray-900">{inr(v?.amount)}</span><span className={`font-semibold ${v?.paid ? "text-green-700" : "text-gray-400"}`}>{v?.paid ? "Paid" : "Pending"}</span></>}
  </p>
);
const Kv = ({ label, v, bold }) => (
  <p className="flex flex-wrap items-baseline gap-x-1">
    <span className="text-gray-500">{label}</span>
    <span className={`tabular-nums ${bold ? "font-bold text-gray-900" : "font-semibold text-gray-800"}`}>{v ? inr(v) : "—"}</span>
  </p>
);
const Money = ({ label, value, sub, tone = "text-gray-900" }) => (
  <div className="min-w-0 px-4 py-3">
    <p className="truncate text-xs text-slate-500">{label}</p>
    <p className={`mt-0.5 text-lg font-semibold tabular-nums ${tone}`}>{inr(value)}</p>
    {sub && <p className="truncate text-[11px] text-slate-500">{sub}</p>}
  </div>
);
// Employee avatar — peyar vachu ore colour eppovum
const AV_TONES = ["bg-indigo-100 text-emerald-700", "bg-emerald-100 text-emerald-800", "bg-orange-100 text-orange-800", "bg-pink-100 text-pink-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800"];
const avTone = (name = "") => AV_TONES[[...String(name)].reduce((n, ch) => n + ch.charCodeAt(0), 0) % AV_TONES.length];
const initials = (name = "") => String(name || "?").split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// ─── Edit history — oru employee panna ticket edits (Admin Raise Ticket → Edit History maadhiri) ───
const EDIT_KIND = {
  query: ["Ticket edited", "bg-blue-50 text-blue-700"],
  "reply-edit": ["Reply edited", "bg-violet-50 text-violet-700"],
  "reply-delete": ["Reply deleted", "bg-red-50 text-red-700"],
};
const fmtDT = (d) =>
  d ? `${new Date(d).toLocaleDateString("en-IN")} ${new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}` : "—";
const byLabel = (e) => e.staffName || (e.by === "touradmin" ? "Tour admin" : "Admin");

const EditHistoryPanel = ({ backendUrl, aToken, staffId, all = false, from, to, refreshKey = 0 }) => {
  const [items, setItems] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [hidden, setHidden] = useState({});

  useEffect(() => { setPage(1); }, [staffId, all, from, to, term]);
  useEffect(() => {
    const t = setTimeout(() => setTerm(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!staffId && !all) return;
    let alive = true;
    setItems(null);
    axios
      .get(`${backendUrl}/api/touradmin/queries/edit-history`, {
        headers: { aToken },
        params: { staff: all ? undefined : staffId, page, limit: 10, search: term || undefined, from: from || undefined, to: to || undefined },
      })
      .then(({ data }) => {
        if (!alive) return;
        if (!data?.success) throw new Error(data?.message || "Failed to load edit history");
        setItems(data.items || []);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);
      })
      .catch((err) => {
        if (!alive) return;
        toast.error(err.response?.data?.message || err.message);
        setItems([]);
      });
    return () => { alive = false; };
  }, [backendUrl, aToken, staffId, all, page, term, from, to, refreshKey]);

  const edits = (items || []).reduce((n, q) => n + (q.edits?.length || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by ticket no (GVTKT001) or subject"
          className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
        <span className="text-xs text-gray-500">{total} ticket{total !== 1 ? "s" : ""}{items ? ` · ${edits} edit${edits !== 1 ? "s" : ""} on this page` : ""}</span>
      </div>

      {!items ? (
        <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-gray-200 bg-white py-10 text-center text-sm text-gray-500">{all ? "No edits by any employee" : "No edits by this employee"}{from || to ? " in this period" : ""}.</p>
      ) : (
        items.map((q) => {
          const isHidden = hidden[q.queryId];
          return (
            <div key={q.queryId} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-start justify-between gap-2 bg-blue-50/60 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold tracking-wide text-blue-800">{q.ticketNo || "—"}</span>
                    <Pill s={q.status} />
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-gray-700">{q.editCount} edit{q.editCount !== 1 ? "s" : ""}</span>
                  </div>
                  <p className="mt-1.5 truncate font-semibold text-gray-900">{q.subject}</p>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <span>Last edit {fmtDT(q.lastEditedAt)}</span>
                  <button type="button" onClick={() => setHidden((h) => ({ ...h, [q.queryId]: !h[q.queryId] }))} className="font-semibold text-blue-600 hover:underline">
                    {isHidden ? "Show" : "Hide"}
                  </button>
                </div>
              </div>
              {!isHidden && (
                <ol className="space-y-4 px-4 py-4">
                  {q.edits.map((e) => {
                    const [kLabel, kCls] = EDIT_KIND[e.kind] || EDIT_KIND.query;
                    return (
                      <li key={e.id} className="relative pl-6">
                        <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-blue-500" aria-hidden="true" />
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-bold text-gray-900">Edit {e.editNo}</span>
                          <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${kCls}`}>{kLabel}</span>
                          <span className="text-gray-500">by <b className="text-gray-800">{byLabel(e)}</b></span>
                          <span className="text-xs text-gray-500">{fmtDT(e.editedAt)}</span>
                        </div>
                        <div className="mt-2 space-y-2 rounded-xl border border-gray-100 p-2">
                          {(e.changes || []).map((c, i) => (
                            <div key={i} className="grid gap-2 md:grid-cols-[10rem_1fr_1fr]">
                              <p className="px-1 py-1 text-sm font-semibold text-gray-700">{c.label}</p>
                              <div className="rounded-lg bg-red-50 px-3 py-2">
                                <p className="text-[11px] font-bold uppercase tracking-wide text-red-700">Before</p>
                                <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.before || "—"}</p>
                              </div>
                              <div className="rounded-lg bg-green-50 px-3 py-2">
                                <p className="text-[11px] font-bold uppercase tracking-wide text-green-700">After</p>
                                <p className="whitespace-pre-line break-words text-sm text-gray-800">{c.after || "—"}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          );
        })
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>
          <span className="text-gray-600">Page {page} of {totalPages}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
};


// ════════════════════════════════════════════════════════════════
//  PDF — screen la theriyura list (filters / card / search apply aagi) appadiye A4 landscape la
//  Employee Performance (Tickets / Bookings) + FIT Performance rendukkum idhe
// ════════════════════════════════════════════════════════════════
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PDF_ROWS = { landscape: 10, portrait: 14 }; // oru page ku max rows (perusa irukkura rows na page la fit aagura alavu)
// Page la irukkura adhe pill colours
const PDF_PILL = {
  open: ["#EFF6FF", "#1D4ED8"], pickup: ["#F5F3FF", "#6D28D9"], processing: ["#FFFBEB", "#92400E"], close: ["#F0FDF4", "#15803D"], reject: ["#FEF2F2", "#B91C1C"],
  active: ["#F0FDF4", "#15803D"], unverified: ["#F3F4F6", "#374151"], completed: ["#FEFCE8", "#854D0E"], cancelRequested: ["#FFF7ED", "#C2410C"],
  cancelled: ["#FEF2F2", "#B91C1C"], tripCancelled: ["#FFF1F2", "#BE123C"], rejected: ["#FAF5FF", "#7E22CE"],
  Pending: ["#F3F4F6", "#374151"], "Picked up": ["#F0F9FF", "#0369A1"], "Rate shared": ["#FEFCE8", "#854D0E"], Accepted: ["#F0FDF4", "#15803D"],
  Closed: ["#F1F5F9", "#334155"], Cancelled: ["#FFF1F2", "#BE123C"], Rejected: ["#FEF2F2", "#B91C1C"],
};
// Page cards oda adhe number colour (Tailwind text-* → hex)
const TW_TEXT = {
  "slate-900": "#0F172A", "slate-700": "#334155", "sky-800": "#075985", "violet-800": "#5B21B6", "amber-800": "#92400E",
  "green-800": "#166534", "red-700": "#B91C1C", "gray-700": "#374151", "yellow-800": "#854D0E", "rose-700": "#BE123C",
  "rose-800": "#9F1239", "purple-700": "#7E22CE", "orange-800": "#9A3412",
};
const cardColor = (cls = "") => TW_TEXT[(cls.match(/text-([a-z]+-\d+)/) || [])[1]] || "#111827";
const pdfPill = (key, label) => {
  const [bg, fg] = PDF_PILL[key] || ["#F3F4F6", "#374151"];
  return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`;
};
const buildPerfPdfHtml = ({ title, who, period, viewText, filterText, cards, money, head, rows, foot, direct = false, orient = "landscape" }) => {
  const P = orient === "portrait";
  const [W, H] = P ? [210, 297] : [297, 210]; // A4 mm
  const now = new Date();
  const gen = `${now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} ${now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}`;
  const colgroup = `<colgroup><col style="width:58px">${head.map((h) => `<col${h[1] ? ` style="width:${h[1]}"` : ""}>`).join("")}</colgroup>`;
  const thead = `<thead><tr><th class="n">S.No</th>${head.map((h) => `<th${h[2] ? ` class="r"` : ""}>${esc(h[0])}</th>`).join("")}</tr></thead>`;
  // 2 rows: mela counts, keezha amounts
  const strip = `<div class="strip">${cards.map((c) => `<div class="card"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span></div>`).join("")}</div>`
    + (money?.length ? `<div class="strip money">${money.map((c) => `<div class="card m"><b style="color:${c[2] || "#111827"}">${esc(c[1])}</b><span>${esc(c[0])}</span>${c[3] ? `<em>${esc(c[3])}</em>` : ""}</div>`).join("")}</div>` : "");
  const pageTpl = `<section class="page">
      <header class="hd">
        <div><h1>${esc(title)}</h1><div class="sub">${esc(viewText)}</div></div>
        <div class="who">${esc(who)}<span>${esc(period)}</span></div>
      </header>
      <div class="first">${filterText ? `<div class="ft"><b>Filters:</b> ${esc(filterText)}</div>` : ""}${strip}</div>
      <div class="tw"><table>${colgroup}${thead}<tbody></tbody></table></div>
      <footer class="pf"><span>Generated on ${esc(gen)}</span><span class="pno"></span></footer>
    </section>`;
  // Rows <template> la — browser la alandhu page page ah pirikkum (10 rows / page la fit aagura alavu)
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)} - ${esc(who)}</title>
<style>
  @page { size: A4 ${P ? "portrait" : "landscape"}; margin: 8mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; font-family: "Segoe UI", Roboto, Arial, sans-serif; color: #111827; background: #EEF1F4; font-size: 13.5px; }
  .bar { position: sticky; top: 0; z-index: 2; display: flex; gap: 8px; justify-content: center; padding: 10px; background: #fff; border-bottom: 1px solid #E5E7EB; }
  .bar button { border: 0; border-radius: 8px; padding: 8px 18px; font-weight: 600; font-size: 13px; cursor: pointer; background: #16A34A; color: #fff; }
  .bar button.sec { background: #E5E7EB; color: #374151; }
  .bar .hint { align-self: center; padding: 8px 14px; border-radius: 8px; background: #FEF3C7; border: 2px solid #F59E0B; color: #92400E; font-size: 15px; font-weight: 700; }
  .bar .hint b { color: #B91C1C; font-weight: 800; text-decoration: underline; }
  .page { width: ${W - 16}mm; height: ${H - 17}mm; overflow: hidden; margin: 14px auto; background: #fff; display: flex; flex-direction: column; }
  @media screen { .page { width: ${W}mm; height: ${H - 1}mm; padding: 8mm; box-shadow: 0 1px 6px rgba(0,0,0,.08); } }
  ${direct ? `body.direct { background: #fff; } body.direct .page { width: ${W}mm; height: ${H}mm; margin: 0; box-shadow: none; }` : ""}
  .page > * { flex-shrink: 0; }
  .hd { display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; border-bottom: 3px solid #16A34A; padding-bottom: 6px; }
  .hd h1 { margin: 0; font-size: 20px; color: #111827; }
  .hd .sub { margin-top: 2px; font-size: 12px; color: #4B5563; }
  .hd .who { text-align: right; font-size: 15px; font-weight: 700; }
  .hd .who span { display: block; margin-top: 1px; font-size: 12px; font-weight: 600; color: #2563EB; }
  .ft { margin-top: 6px; font-size: 11px; color: #4B5563; }
  .strip { display: flex; gap: 10px; margin-top: 10px; }
  .card { flex: 1 1 0; min-width: 0; border: 1px solid #E5E7EB; border-radius: 10px; padding: 8px 8px; text-align: center; }
  .card b { display: block; font-size: 22px; line-height: 1.2; }
  .card span { display: block; margin-top: 3px; font-size: 10.5px; line-height: 1.25; color: #6B7280; font-weight: 600; }
  .strip.money { margin-top: 16px; }
  .card.m { background: #fff; border-color: #E5E7EB; } .card.m b { font-size: 20px; }
  .card.m em { display: block; margin-top: 2px; font-style: normal; font-size: 10.5px; color: #6B7280; }
  .tw { margin-top: 14px; display: flex; flex-direction: column; }
  .page.full .tw { flex: 1 1 auto; } .page.full table { flex: 1 1 auto; height: 100%; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  th { background: #DBEAFE; color: #1E3A8A; font-size: 13.5px; font-weight: 700; text-align: left; padding: 9px 9px; border: 1px solid #94A3B8; }
  td { padding: 8px 9px; border: 1px solid #CBD5E1; vertical-align: middle; text-align: left; word-wrap: break-word; overflow-wrap: anywhere; line-height: 1.35; }
  tbody tr:nth-child(even) td { background: #F8FAFC; }
  th.n, td.n { text-align: center; white-space: nowrap; overflow-wrap: normal; } td.n { color: #6B7280; }
  .r { text-align: left; }
  .d { display: block; }
  .s { color: #4B5563; font-size: 12.5px; } .b { font-weight: 700; color: #111827; }
  .chip { display: inline-block; border-radius: 6px; background: #EFF6FF; color: #1E40AF; font-weight: 700; padding: 2px 8px; font-size: 13px; }
  .tnr { font-family: ui-monospace, Menlo, monospace; font-weight: 700; color: #92400E; }
  .dest { font-weight: 700; color: #6B21A8; } .pk { color: #DC2626; font-weight: 600; }
  .zone { display: inline-block; margin: 3px 3px 0 0; border-radius: 5px; background: #ECFDF5; color: #065F46; font-weight: 600; font-size: 11.5px; padding: 1px 7px; }
  .muted { color: #9CA3AF; font-weight: 600; }
  .desc { margin-top: 3px; font-size: 12.5px; color: #374151; white-space: pre-line; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .g { color: #15803D; font-weight: 700; } .red { color: #BE123C; font-weight: 700; } .amb { color: #B45309; } .rj { color: #DC2626; } .or { color: #C2410C; font-weight: 600; }
  .pill { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; border-radius: 999px; padding: 3px 9px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
  .pill i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
  .kv { display: block; } .kv .s { margin-right: 3px; }
  tfoot td { background: #F1F5F9; font-weight: 700; border-top: 2px solid #64748B; vertical-align: middle; }
  td.empty { text-align: center; color: #6B7280; padding: 20px; }
  .pf { margin-top: auto; padding-top: 5px; display: flex; justify-content: space-between; font-size: 10px; color: #9CA3AF; }
  .pf > span { flex: 1; } .pf > .pno { text-align: right; } .pf > .eor { text-align: center; font-weight: 800; color: #4B5563; }
  ${P ? `/* Portrait — kurugalaana page: font konjam chinna, cards 2 varisai */
  body { font-size: 12px; } th { font-size: 12px; padding: 7px 6px; } td { padding: 6px 6px; }
  .s, .desc { font-size: 11px; } .chip { font-size: 11.5px; } .pill { font-size: 11px; padding: 2px 7px; }
  .strip { flex-wrap: wrap; } .card { flex: 1 1 22%; } .card b { font-size: 19px; } .card.m b { font-size: 17px; }
  .hd h1 { font-size: 18px; }` : ""}
  @media print {
    body { background: #fff; } .bar { display: none; }
    .page { margin: 0; page-break-after: always; break-after: page; }
    .page:last-child { page-break-after: auto; break-after: auto; }
  }
</style></head><body${direct ? ' class="direct"' : ""}>
  ${direct ? "" : `<div class="bar"><button onclick="window.print()">Save as PDF</button><button class="sec" onclick="window.close()">Close</button><span class="hint">⚠️ In the print box, set <b>Orientation → Landscape</b> before saving</span></div>`}
  <div id="pages"></div>
  <template id="tpl">${pageTpl}</template>
  <template id="rows"><table><tbody>${rows.join("") || `<tr><td colspan="${head.length + 1}" class="empty">No records</td></tr>`}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ""}</table></template>
  <script>
  (function () {
    var MAX = ${PDF_ROWS[P ? "portrait" : "landscape"]};
    var holder = document.getElementById("pages");
    var src = document.getElementById("rows").content;
    var rows = Array.prototype.slice.call(src.querySelectorAll("tbody > tr"));
    var tfoot = src.querySelector("tfoot");
    var pages = [];
    function newPage() {
      var pg = document.getElementById("tpl").content.firstElementChild.cloneNode(true);
      if (pages.length) pg.querySelector(".first").remove();
      holder.appendChild(pg); pages.push(pg); return pg;
    }
    function over(pg) { return pg.scrollHeight > pg.clientHeight + 1; }
    var pg = newPage(), body = pg.querySelector("tbody"), n = 0;
    rows.forEach(function (tr) {
      if (n >= MAX) { pg = newPage(); body = pg.querySelector("tbody"); n = 0; }
      body.appendChild(tr); n++;
      if (n > 1 && over(pg)) { body.removeChild(tr); pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(tr); n = 1; }
    });
    if (tfoot) {
      // Total row kadaisi page la; idam illaatti kadaisi row + total pudhu page ku
      var t = pg.querySelector("table"); t.appendChild(tfoot);
      if (over(pg) && body.children.length > 1) {
        var lastRow = body.lastElementChild;
        t.removeChild(tfoot); body.removeChild(lastRow);
        pg = newPage(); body = pg.querySelector("tbody"); body.appendChild(lastRow); pg.querySelector("table").appendChild(tfoot);
      }
    }
    pages.forEach(function (p, i) {
      p.querySelector(".pno").textContent = "Page " + (i + 1) + " of " + pages.length;
      // Report mudiyura page footer la naduvula "End of Report" (adhe font size, bold)
      if (i === pages.length - 1) { var e = document.createElement("span"); e.className = "eor"; e.textContent = "End of Report"; p.querySelector(".pno").before(e); }
      if (p.querySelectorAll("tbody > tr").length >= MAX) p.classList.add("full");
    });
    window.__pdfReady = true;
    ${direct ? "" : "setTimeout(function () { try { window.print(); } catch (e) {} }, 400);"}
  })();
  </script>
</body></html>`;
};


// ════════════════════════════════════════════════════════════════
//  📋 TASKS tab — Task Planner analytics (indha page kulla ye)
//    • Task status  : assign aanadhu · Uncompleted · Pending (overdue / reopened) · Completed · late complete
//    • Requests     : ETA / Forward — ketadhu · approved · rejected · revoked (withdraw) · waiting
//    • Created tasks: yaar, eppo, evlo per ku assign
//    • All employees na — employee wise table (row click → andha employee)
//  API: GET /api/touradmin/task-planner/analytics?staffId=&from=&to=
// ════════════════════════════════════════════════════════════════
const TA_MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const taTripName = (v, d) => {
  const m = /^(\d{4})-(\d{2})/.exec(d || "");
  // Pazhaya tour title la already maasam + varusham irundhaa thirumba podaadhu
  if (/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[-,]?\s*\d{4}\s*$/i.test(String(v || "").trim())) return v;
  return m ? `${v} ${TA_MON[Number(m[2]) - 1]} ${m[1]}` : v || "";
};
const taFmtDay = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const taFmtDayW = (d) => (d ? new Date(`${String(d).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "—");
const taFmtDT = (d) =>
  d ? `${new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}` : "—";
const TA_KIND = { once: "One time", repeat: "Repeat", manual: "Manual", occurrence: "Occurrence basis", dynamic: "Dynamic" };
// Task type (created task) — occurrence basis thani
const tplKind = (t) => t.kind || (t.type === "dynamic" ? "dynamic" : t.type === "manual" ? "manual" : t.mode === "repeat" ? "repeat" : "once");
const TPL_TONE = { manual: "violet", repeat: "blue", once: "green", occurrence: "amber", dynamic: "teal" };
const occText = (t) => (t.kind === "occurrence" ? ` · ${t.repeatEvery === "week" ? "every week" : "every month"}` : "");
const taRemindText = (ds = []) => (!ds.length ? "—" : ds.length > 2 ? `${taFmtDayW(ds[0])} → ${taFmtDayW(ds[ds.length - 1])}` : ds.map(taFmtDayW).join(", "));
const taPct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

// ─── Cards ───
const TA_TASK_CARDS = [
  { key: "all", bar: "bg-slate-500", label: "Tasks assigned", cls: "text-slate-900", ring: "ring-slate-300" },
  { key: "uncompleted", bar: "bg-sky-500", label: "Uncompleted", cls: "text-sky-800", ring: "ring-sky-300" },
  { key: "pending", bar: "bg-orange-500", label: "Pending", sub: "Overdue + reopened", cls: "text-orange-700", ring: "ring-orange-300" },
  { key: "overdue", bar: "bg-red-500", label: "Overdue", cls: "text-red-700", ring: "ring-red-300" },
  { key: "reopened", bar: "bg-amber-500", label: "Reopened", cls: "text-amber-700", ring: "ring-amber-300" },
  { key: "completed", bar: "bg-green-500", label: "Completed", cls: "text-green-700", ring: "ring-green-400" },
  { key: "late", bar: "bg-rose-500", label: "Completed late", sub: "After the due date", cls: "text-rose-700", ring: "ring-rose-300" },
  { key: "tripCancelled", bar: "bg-slate-400", label: "Trip cancelled", sub: "Not counted in tasks assigned", cls: "text-slate-700", ring: "ring-slate-300" },
];
// Status filter (Tasks tab → Requests view) — request oda status
const TA_REQ_STAT_OPTS = [
  { key: "pending", label: "Waiting for approval" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "withdrawn", label: "Revoked", sub: "Withdrawn by staff" },
];
// Oru employee ku — matha staff ivangalukku forward panna requests (ivanga kettadhu illa)
const TA_IN_CARDS = [
  { key: "all", label: "Forwarded to them", sub: "By other staff", cls: "text-violet-800", ring: "ring-violet-300" },
  { key: "approved", label: "Task given to them", sub: "Forward approved", cls: "text-green-700", ring: "ring-green-400" },
  { key: "rejected", label: "Not given", sub: "Forward rejected", cls: "text-red-700", ring: "ring-red-300" },
  { key: "pending", label: "Waiting approval", cls: "text-sky-800", ring: "ring-sky-300" },
  { key: "withdrawn", label: "Revoked", sub: "Withdrawn by sender", cls: "text-gray-700", ring: "ring-gray-300" },
];
const TA_REQ_CARDS = [
  { key: "eta", label: "ETA requests", cls: "text-amber-800", ring: "ring-amber-300" },
  { key: "eta_approved", label: "ETA approved", cls: "text-green-700", ring: "ring-green-400" },
  { key: "eta_rejected", label: "ETA rejected", cls: "text-red-700", ring: "ring-red-300" },
  { key: "fwd", label: "Forward requests", cls: "text-violet-800", ring: "ring-violet-300" },
  { key: "fwd_approved", label: "Forward approved", cls: "text-green-700", ring: "ring-green-400" },
  { key: "fwd_rejected", label: "Forward rejected", cls: "text-red-700", ring: "ring-red-300" },
  { key: "withdrawn", label: "Revoked", sub: "Withdrawn by staff", cls: "text-gray-700", ring: "ring-gray-300" },
  { key: "waiting", label: "Waiting approval", cls: "text-sky-800", ring: "ring-sky-300" },
];
const taTaskMatch = (k, t) =>
  k === "all" ? !t.tripCancelled : k === "tripCancelled" ? !!t.tripCancelled : k === "overdue" ? t.overdue : k === "reopened" ? t.reopened : k === "late" ? t.completedLate : t.state === k;
const taReqMatch = (k, r) =>
  k === "eta" ? r.type === "eta"
    : k === "fwd" ? r.type === "forward"
      : k === "eta_approved" ? r.type === "eta" && r.status === "approved"
        : k === "eta_rejected" ? r.type === "eta" && r.status === "rejected"
          : k === "fwd_approved" ? r.type === "forward" && r.status === "approved"
            : k === "fwd_rejected" ? r.type === "forward" && r.status === "rejected"
              : k === "withdrawn" ? r.status === "withdrawn"
                : k === "waiting" ? r.status === "pending"
                  : true;

// Request panel — mela title + total (click), keezha status rows (click)
const TaPanel = ({ title, hint, accent, total, rows, card, onPick }) => (
  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
    <button
      type="button"
      disabled={!total}
      onClick={() => total && onPick(total.key)}
      aria-pressed={total ? card === total.key : undefined}
      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left ${total ? (card === total.key ? "bg-gray-50" : "hover:bg-gray-50") : "cursor-default"}`}
    >
      <span className="flex items-center gap-2">
        <span className={`h-6 w-1 rounded-full ${accent}`} aria-hidden="true" />
        <span>
          <span className="block text-sm font-bold text-gray-900">{title}</span>
          {hint && <span className="block text-[11px] text-gray-500">{hint}</span>}
        </span>
      </span>
      {total && <span className="text-2xl font-bold tabular-nums text-gray-900">{total.n}</span>}
    </button>
    <ul className="divide-y divide-gray-100 border-t border-gray-100">
      {rows.map((r) => {
        const on = card === r.key;
        return (
          <li key={r.key}>
            <button
              type="button"
              onClick={() => onPick(r.key)}
              aria-pressed={on}
              className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition ${on ? "bg-gray-50 font-semibold" : "hover:bg-gray-50"}`}
            >
              <span className="flex items-center gap-2 text-gray-700">
                <span className={`h-2 w-2 rounded-full ${r.tone}`} aria-hidden="true" />
                {r.label}
              </span>
              <span className={`tabular-nums ${r.n ? "font-bold text-gray-900" : "text-gray-300"}`}>{r.n}</span>
            </button>
          </li>
        );
      })}
    </ul>
  </div>
);

// Task state → colour (row idadhu ora line + status text)
const TA_STATE = {
  late: { tone: "red", label: "Overdue", edge: "border-l-rose-500", text: "text-rose-700", dot: "bg-rose-500" },
  reopen: { tone: "amber", label: "Reopened", edge: "border-l-amber-500", text: "text-amber-700", dot: "bg-amber-500" },
  open: { tone: "blue", label: "Uncompleted", edge: "border-l-sky-400", text: "text-sky-700", dot: "bg-sky-500" },
  done: { tone: "green", label: "Completed", edge: "border-l-emerald-500", text: "text-emerald-700", dot: "bg-emerald-500" },
  cancel: { tone: "gray", label: "Trip cancelled", edge: "border-l-slate-400", text: "text-slate-600", dot: "bg-slate-400" },
};
const taStateKey = (t) => (t.tripCancelled ? "cancel" : t.state === "completed" ? "done" : t.overdue ? "late" : t.reopened ? "reopen" : "open");
const TA_REQ_EDGE = { approved: "border-l-emerald-500", pending: "border-l-sky-400", rejected: "border-l-rose-500", withdrawn: "border-l-slate-300" };
const TA_REQ_TEXT = { approved: "text-emerald-700", pending: "text-sky-700", rejected: "text-rose-700", withdrawn: "text-slate-500" };
const TA_REQ_DOT = { approved: "bg-emerald-500", pending: "bg-sky-500", rejected: "bg-rose-500", withdrawn: "bg-slate-400" };
const TA_REQ_WORD = { approved: "approved", pending: "waiting", rejected: "rejected", withdrawn: "revoked" };
const TA_AV = ["bg-emerald-100 text-emerald-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-800", "bg-teal-100 text-teal-800"];
const taAvTone = (s = "") => TA_AV[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % TA_AV.length];
const taInitials = (n = "") => String(n).trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
// Avatar + peyar + ID
const TaPerson = ({ p }) =>
  !p ? <span className="text-xs text-slate-400">—</span> : (
    <span className="flex w-full min-w-0 max-w-full items-center gap-2 overflow-hidden">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10.5px] font-bold ${taAvTone(p.fullName)}`} aria-hidden="true">{taInitials(p.fullName)}</span>
      <span className="min-w-0 flex-1 overflow-hidden leading-tight">
        <span className="block truncate text-[13px] font-medium capitalize text-slate-800" title={p.fullName}>{String(p.fullName || "").toLowerCase()}</span>
        <span className="block text-[11px] text-slate-400">{p.employeeId}</span>
      </span>
    </span>
  );
// Trips — checkbox list, pala trips select pannalaam; veliya click pannaa close
const TaTripPick = ({ value, onChange, options }) => {
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState("");
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const f = find.trim().toLowerCase();
  const shown = options.filter((o) => !f || `${o.label} ${o.group || ""}`.toLowerCase().includes(f));
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const label = !value.length ? "All trips" : value.length === 1 ? (options.find((o) => o.value === value[0])?.label || value[0]) : `${value.length} trips selected`;
  return (
    <div ref={box} className="relative w-full sm:w-72">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="listbox"
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 text-left text-sm shadow-sm ${open ? "border-emerald-600 ring-2 ring-emerald-100" : "border-slate-200"}`}>
        <span className={`truncate ${value.length ? "font-medium text-slate-900" : "text-slate-700"}`}>{label}</span>
        <span className="flex shrink-0 items-center gap-1.5">
          {value.length > 0 && <span className="rounded-full bg-emerald-50 px-1.5 text-[11px] font-semibold text-emerald-800">{value.length}</span>}
          <svg viewBox="0 0 20 20" className={`h-4 w-4 text-slate-500 transition ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
        </span>
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-full min-w-[18rem] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:w-[28rem]">
          <div className="border-b border-slate-100 p-2">
            <input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search trip code or tour"
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100" />
          </div>
          <div className="flex items-center justify-between px-3 py-1.5 text-xs">
            <button type="button" onClick={() => onChange([...new Set([...value, ...shown.map((o) => o.value)])])} className="font-semibold text-emerald-700 hover:underline">Select all{f ? " shown" : ""}</button>
            <button type="button" onClick={() => onChange([])} disabled={!value.length} className="font-semibold text-slate-500 hover:text-red-600 disabled:opacity-40">Clear</button>
          </div>
          <ul className="max-h-64 overflow-y-auto pb-1" role="listbox" aria-multiselectable="true">
            {shown.map((o, i) => {
              const on = value.includes(o.value);
              return (
                <li key={o.value}>
                  {/* Heading — New trips (Tour Costing) / Old trips (Add Tour) / No trip */}
                  {o.group && o.group !== shown[i - 1]?.group && (
                    <p className="border-y border-slate-100 bg-slate-50 px-3 py-1.5 text-[11.5px] font-bold text-slate-600">
                      {o.group} <span className="font-semibold text-slate-400">· {shown.filter((x) => x.group === o.group).length}</span>
                    </p>
                  )}
                  <label className={`flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm hover:bg-slate-50 ${on ? "text-slate-900" : "text-slate-700"}`}>
                    <input type="checkbox" checked={on} onChange={() => toggle(o.value)} className="h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-700" />
                    <span className="truncate" title={o.label}>{o.label}</span>
                  </label>
                </li>
              );
            })}
            {!shown.length && <li className="px-3 py-3 text-xs text-slate-500">No trip matches “{find.trim()}”.</li>}
          </ul>
        </div>
      )}
    </div>
  );
};
const TaTrip = ({ t }) =>
  t?.tripCode ? (
    <span className="block min-w-0">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><span className="text-[13px] font-medium text-slate-800">{String(t.tripCode).startsWith("OLD-") ? "Old trip" : t.tripCode}</span>{t.tripStartDate && <span className="whitespace-nowrap rounded-md bg-[#EAF5EE] px-1.5 py-px text-[11px] font-semibold text-[#2F6B4F]" title="Trip start date">Starts {taFmtDay(t.tripStartDate)}</span>}</span>
      <span className="mt-0.5 block truncate text-xs capitalize text-slate-500" title={taTripName(t.variantName, t.tripStartDate)}>
        {taTripName(t.variantName || "", t.tripStartDate).trim().toLowerCase()}
      </span>
    </span>
  ) : (
    <span className="text-xs text-slate-400">No trip</span>
  );
const TaDates = ({ ds = [], late }) => {
  if (!ds.length) return <span className="text-xs text-slate-400">—</span>;
  const one = (d) => {
    const x = new Date(`${d}T00:00:00`);
    return (
      <span key={d} className="block leading-tight">
        <span className={`text-sm font-semibold tabular-nums ${late ? "text-rose-700" : "text-slate-900"}`}>{x.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
        <span className="ml-1 text-[11px] text-slate-400">{x.toLocaleDateString("en-IN", { weekday: "short" })}</span>
      </span>
    );
  };
  return ds.length > 2 ? (
    <span className="block">{one(ds[0])}<span className="block text-[11px] text-slate-400">to</span>{one(ds[ds.length - 1])}</span>
  ) : (
    <span className="block space-y-0.5">{ds.map(one)}</span>
  );
};
const TaStatus = ({ t, compact }) => {
  const S = TA_STATE[taStateKey(t)];
  return (
    <span className={compact ? "shrink-0 text-right" : "block"}>
      <Tag tone={S.tone}>{S.label}</Tag>
      {!compact && t.completedAt && (
        <span className="mt-1 block text-[11px] text-slate-500">
          {taFmtDT(t.completedAt)}
          {t.completedLate && <b className="ml-1 font-semibold text-rose-600">· late</b>}
        </span>
      )}
    </span>
  );
};
// Task keezha — andha task oda requests (chinna text lines, pill illa)
const TaReqNotes = ({ rs, t }) =>
  !rs.length && !t.forwardedFrom ? null : (
    <ul className="mt-2 space-y-0.5">
      {rs.map((r) => (
        <li key={r._id} className="flex items-center gap-1.5 text-[11.5px] text-slate-600" title={`${r.requestedBy?.fullName || ""} · ${taFmtDT(r.createdAt)}${r.reason ? ` · “${r.reason}”` : ""}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${TA_REQ_DOT[r.status]}`} aria-hidden="true" />
          {r.type === "eta" ? <>ETA to <b className="font-semibold text-slate-800">{taFmtDay(r.newDate)}</b></> : <>Forward to <b className="font-semibold capitalize text-slate-800">{(r.toStaffs || []).map((x) => String(x.fullName).toLowerCase()).join(", ")}</b></>}
          <span className={`font-semibold ${TA_REQ_TEXT[r.status]}`}>· {TA_REQ_WORD[r.status]}</span>
        </li>
      ))}
      {t.forwardedFrom && (
        <li className="flex items-center gap-1.5 text-[11.5px] text-violet-700">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-500" aria-hidden="true" />
          Came from <b className="font-semibold capitalize">{t.forwardedFrom.name.replace(/\s*\(.*\)$/, "").toLowerCase()}</b>
        </li>
      )}
    </ul>
  );
const TaReqWhat = ({ r }) =>
  r.type === "eta" ? (
    <span className="block">
      <span className="text-[11px] font-semibold text-amber-700">ETA change</span>
      <span className="block text-sm font-semibold text-slate-900">→ {taFmtDay(r.newDate)}</span>
    </span>
  ) : (
    <span className="block min-w-0">
      <span className="text-[11px] font-semibold text-violet-700">Forward</span>
      <span className="mt-1 flex flex-col gap-1">{(r.toStaffs || []).map((x) => <TaPerson key={x._id} p={x} />)}</span>
    </span>
  );
const TaReqResult = ({ r, compact }) => (
  <span className={compact ? "shrink-0 text-right" : "block"}>
    <Tag tone={{ approved: "green", pending: "blue", rejected: "red", withdrawn: "gray" }[r.status]}>{TA_REQ_STATUS[r.status]?.[0] || r.status}</Tag>
    {r.type && <span className={`ml-1.5 text-[11px] font-semibold ${r.type === "eta" ? "text-amber-700" : "text-violet-700"}`}>{r.type === "eta" ? "ETA" : "Forward"}</span>}
    {!compact && r.status !== "pending" && (
      <span className="mt-1 block text-[11px] text-slate-500">
        {r.status === "withdrawn" ? "By the employee" : r.decidedBy ? `By ${r.decidedBy}` : ""} · {taFmtDT(r.decidedAt)}
        {r.decisionNote && <span className="mt-0.5 block italic text-slate-600">“{r.decisionNote}”</span>}
      </span>
    )}
  </span>
);
const TaField = ({ label, children }) => (
  <div className="min-w-0">
    <p className="text-[10.5px] font-semibold text-slate-400">{label}</p>
    <div className="mt-0.5 text-slate-700">{children}</div>
  </div>
);
const TaEmpty = ({ text }) => (
  <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
    </span>
    <p className="text-sm text-slate-500">{text}</p>
  </div>
);

const TaPill = ({ tone, children, dot = true }) => {
  const c = {
    green: "bg-green-50 text-green-700 ring-green-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    sky: "bg-sky-50 text-sky-700 ring-sky-200",
    violet: "bg-violet-50 text-violet-700 ring-violet-200",
    gray: "bg-gray-100 text-gray-700 ring-gray-200",
    orange: "bg-orange-50 text-orange-700 ring-orange-200",
  }[tone || "gray"];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${c}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
};
const TA_REQ_STATUS = { pending: ["Waiting", "sky"], approved: ["Approved", "green"], rejected: ["Rejected", "red"], withdrawn: ["Revoked", "gray"] };

const TA_VIEWS = [
  { key: "tasks", label: "Assigned tasks" },
  { key: "requests", label: "ETA & forward requests" },
  { key: "types", label: "Created tasks" },
];

function TaskAnalyticsTab({ backendUrl, aToken, staffId = "", staffLabel = "", from = "", to = "", refreshKey = 0, onPickEmployee }) {
  const ALL = !staffId;
  const [data, setData] = useState(null);
  const [view, setView] = useState("tasks");
  const [card, setCard] = useState(""); // "t:<key>" / "r:<key>"
  const [q, setQ] = useState("");
  const [trip, setTrip] = useState([]); // pala trips select pannalaam ([] = All trips)
  const [kind, setKind] = useState("");
  const [who, setWho] = useState(""); // requests: mine / toThem (one employee)
  const [stat, setStat] = useState(""); // Status filter — tasks: uncompleted / pending / overdue / reopened / completed / late · requests: pending / approved / rejected / withdrawn

  useEffect(() => {
    let live = true;
    setData((d) => (d && d.key === `${staffId}|${from}|${to}` ? d : null)); // employee / date maarinaa mattum loading
    axios
      .get(`${backendUrl}/api/touradmin/task-planner/analytics`, { headers: { aToken }, params: { staffId: staffId || undefined, from: from || undefined, to: to || undefined } })
      .then(({ data: r }) => {
        if (!live) return;
        if (!r?.success) throw new Error(r?.message || "Could not load task analytics.");
        setData({ ...r, key: `${staffId}|${from}|${to}` });
      })
      .catch((err) => {
        if (!live) return;
        toast.error(err.response?.data?.message || err.message);
        setData({ tasks: [], requests: [], templates: [], key: `${staffId}|${from}|${to}` });
      });
    return () => {
      live = false;
    };
  }, [backendUrl, aToken, staffId, from, to, refreshKey]);
  useEffect(() => {
    setCard("");
    setQ("");
    setTrip([]);
    setKind("");
    setWho("");
    setStat("");
  }, [staffId]);

  const tasks = data?.tasks || [];
  const reqs = data?.requests || [];
  const tpls = data?.templates || [];
  // Ovvoru task ku andha task oda ellaa ETA / Forward requests (approved / waiting / rejected / revoked) — list la badge aa
  const reqsByTask = useMemo(() => {
    const m = new Map();
    reqs.forEach((r) => {
      const k = String(r.task?._id || "");
      if (!k) return;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    });
    m.forEach((list) => list.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt))));
    return m;
  }, [reqs]);
  // Indha employee ketta requests (cards ku) — forward aagi vandhadhu thani
  const myReqs = ALL ? reqs : reqs.filter((r) => r.mine);
  // Matha staff ivangalukku forward panna requests (ellaa status um)
  const fwdToThem = ALL ? [] : reqs.filter((r) => !r.mine && r.type === "forward");

  // Trip dropdown (tasks + requests la irukra trips)
  const tripOpts = useMemo(() => {
    const m = new Map();
    [...tasks, ...reqs.map((r) => r.task).filter(Boolean)].forEach((t) => {
      if (t.tripCode && !m.has(t.tripCode)) m.set(t.tripCode, { code: t.tripCode, name: taTripName(t.variantName, t.tripStartDate), d: t.tripStartDate, old: String(t.tripCode).startsWith("OLD-") });
    });
    return [...m.values()].sort((a, b) => Number(a.old) - Number(b.old) || String(a.d).localeCompare(String(b.d)));
  }, [tasks, reqs]);

  const s = q.trim().toLowerCase();
  const hit = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
  const tripOk = (t) => !trip.length || trip.some((c) => (c === "none" ? !t?.tripCode : t?.tripCode === c));
  const kindOk = (k) => !kind || k === kind;

  // Filters (search / trip / type) — cards um idhu vechu count
  const T = tasks.filter((t) => tripOk(t) && kindOk(t.kind) && hit(t.title, t.assignedTo?.fullName, t.assignedTo?.employeeId));
  const Rbase = (who === "toThem" ? fwdToThem : who === "mine" ? myReqs : ALL ? reqs : reqs).filter(
    (r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)),
  );
  const IC = fwdToThem.filter((r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)));
  const iCount = (k) => IC.filter((r) => k === "all" || r.status === k).length;
  const RC = (ALL ? reqs : myReqs).filter((r) => tripOk(r.task) && kindOk(r.task?.kind) && hit(r.task?.title, r.requestedBy?.fullName, r.requestedBy?.employeeId, ...(r.toStaffs || []).map((x) => x.fullName)));
  const TPL = tpls.filter((t) => kindOk(tplKind(t)) && hit(t.title, t.createdBy, t.rule, t.description));

  const tCount = (k) => T.filter((t) => taTaskMatch(k, t)).length;
  const rCount = (k) => RC.filter((r) => taReqMatch(k, r)).length;

  const [cType, cKey] = card.split(":");
  const taskRows = T.filter((t) => (cType !== "t" || taTaskMatch(cKey, t)) && (!stat || taTaskMatch(stat, t))).sort((a, b) => String((a.remindDates || [])[0] || a.dueDate).localeCompare(String((b.remindDates || [])[0] || b.dueDate))); // timeline — mudhal remind date order
  const reqRows = Rbase.filter((r) => (cType === "r" ? taReqMatch(cKey, r) : cType === "i" ? cKey === "all" || r.status === cKey : true) && (!stat || r.status === stat));
  // Card click → list um adhe card ku match aagum (raised by them card → "Raised by them", forwarded to them card → "Forwarded to them")
  const pickCard = (k) => {
    const off = card === k;
    setCard(off ? "" : k);
    setView(k.startsWith("t:") ? "tasks" : "requests");
    if (!ALL && k.startsWith("r:")) setWho(off ? "" : "mine");
    if (!ALL && k.startsWith("i:")) setWho(off ? "" : "toThem");
  };
  const anyFilter = card || q || trip.length || kind || who || stat;
  const clear = () => {
    setCard("");
    setQ("");
    setTrip([]);
    setKind("");
    setWho("");
    setStat("");
  };

  // ─── PDF download — Tasks tab la ippo screen la theriyura list (view / card / search / trip / type) ───
  const downloadTasksPdf = () => {
    const list = view === "tasks" ? taskRows : view === "requests" ? reqRows : TPL;
    if (!list.length) { toast.error("Nothing to download for these filters"); return; }
    const TONE = { red: ["#FEF2F2", "#B91C1C"], amber: ["#FFFBEB", "#92400E"], blue: ["#EFF6FF", "#1D4ED8"], green: ["#F0FDF4", "#15803D"], gray: ["#F3F4F6", "#374151"], sky: ["#EFF6FF", "#1D4ED8"], violet: ["#F5F3FF", "#6D28D9"] };
    const pill = (tone, label) => { const [bg, fg] = TONE[tone] || TONE.gray; return `<span class="pill" style="background:${bg};color:${fg}"><i style="background:${fg}"></i>${esc(label)}</span>`; };
    const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;
    const person = (x) => (x ? `${D(esc(x.fullName || "—"), "b")}${x.employeeId ? D(esc(x.employeeId), "s") : ""}` : `<span class="muted">—</span>`);
    const tripTxt = (t) => (t?.tripCode ? `${D(`<b class="b">${esc(t.tripCode)}</b>${t.tripStartDate ? ` <span class="s">· starts ${esc(taFmtDay(t.tripStartDate))}</span>` : ""}`)}${D(esc(taTripName(t.variantName, t.tripStartDate)), "s")}` : `<span class="muted">No trip</span>`);
    const ruleTxt = (t) => `${TA_KIND[t.kind] || ""}${occText(t)}${t.kind !== "manual" && t.daysBefore != null ? ` · ${t.daysBefore} days before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}`;
    let head, body, cards;
    if (view === "tasks") {
      head = [["Task"], ["Trip", "22%"], ...(ALL ? [["Employee", "16%"]] : []), ["Remind on", "13%"], ["Status", "12%"]];
      body = list.map((t, i) => {
        const S = TA_STATE[taStateKey(t)];
        const ds = (t.remindDates || []).map((d) => esc(taFmtDayW(d))).join("<br>") || `<span class="muted">—</span>`;
        return `<tr><td class="n">${i + 1}</td><td>${D(esc(t.title), "b")}${D(esc(ruleTxt(t)), "s")}</td><td>${tripTxt(t)}</td>${ALL ? `<td>${person(t.assignedTo)}</td>` : ""}<td${t.overdue ? ' style="color:#B91C1C"' : ""}>${ds}</td><td>${pill(S.tone, S.label)}</td></tr>`;
      });
      cards = TA_TASK_CARDS.map((c) => [c.label, tCount(c.key), "#111827"]);
    } else if (view === "requests") {
      head = [["Task"], ["Asked by", "16%"], ["Request", "18%"], ["Reason", "22%"], ["Result", "12%"]];
      body = list.map((r, i) => {
        const what = r.type === "eta" ? `${D("ETA change", "s")}${D(`→ ${esc(taFmtDay(r.newDate))}`, "b")}` : `${D("Forward to", "s")}${D(esc((r.toStaffs || []).map((x) => x.fullName).join(", ") || "—"), "b")}`;
        const st = TA_REQ_STATUS[r.status] || [r.status, "gray"];
        return `<tr><td class="n">${i + 1}</td><td>${D(esc(r.task?.title || "—"), "b")}${r.task?.tripCode ? tripTxt(r.task) : ""}</td><td>${person(r.requestedBy)}${D(esc(taFmtDT(r.createdAt)), "s")}</td><td>${what}</td><td>${esc(r.reason || "—")}</td><td>${pill(st[1], st[0])}</td></tr>`;
      });
      cards = [["Requests", list.length, "#111827"], ["Waiting", list.filter((r) => r.status === "pending").length, "#1D4ED8"], ["Approved", list.filter((r) => r.status === "approved").length, "#15803D"], ["Rejected", list.filter((r) => r.status === "rejected").length, "#B91C1C"], ["Revoked", list.filter((r) => r.status === "withdrawn").length, "#374151"]];
    } else {
      head = [["Task"], ["When it reminds", "28%"], ["Type", "12%"], [ALL ? "Assigned" : "Assigned to them", "12%"], ["Created", "16%"]];
      body = list.map((t, i) => `<tr><td class="n">${i + 1}</td><td>${D(esc(t.title), "b")}</td><td>${esc(t.rule || "—")}</td><td>${esc(TA_KIND[tplKind(t)] || "")}</td><td>${esc(t.assignedCount ?? "—")}</td><td>${esc(taFmtDay(t.createdAt))}${t.createdBy ? D(`by ${esc(t.createdBy)}`, "s") : ""}</td></tr>`);
      cards = [["Task types", list.length, "#111827"]];
    }
    const fp = [];
    if (card) fp.push(`Card: ${(cType === "t" ? TA_TASK_CARDS : cType === "i" ? TA_IN_CARDS : TA_REQ_CARDS).find((c) => `${cType}:${c.key}` === card)?.label || card}`);
    if (q.trim()) fp.push(`Search: ${q.trim()}`);
    if (trip.length) fp.push(`Trips: ${trip.map((c) => (c === "none" ? "No trip" : c)).join(", ")}`);
    if (kind) fp.push(`Type: ${TA_KIND[kind] || kind}`);
    if (stat) fp.push(`Status: ${(view === "requests" ? TA_REQ_STAT_OPTS : TA_TASK_CARDS).find((x) => x.key === stat)?.label || stat}`);
    const html = buildPerfPdfHtml({
      title: "Employee Performance",
      who: ALL ? "All employees" : staffLabel || "Employee",
      period: from || to ? `${from ? taFmtDay(from) : "Start"} – ${to ? taFmtDay(to) : "Today"}` : "All time",
      viewText: `Tasks · ${TA_VIEWS.find((v) => v.key === view)?.label || ""}`,
      filterText: fp.join(" · "),
      cards, money: [], head, rows: body, foot: "",
    });
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const w = window.open(url, "_blank");
    if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  // All employees — employee wise summary
  const byEmp = useMemo(() => {
    if (!ALL) return [];
    const m = new Map();
    const get = (st) => {
      const k = String(st?._id || "");
      if (!m.has(k)) m.set(k, { st, a: 0, u: 0, p: 0, c: 0, late: 0, eta: 0, fwd: 0, wd: 0 });
      return m.get(k);
    };
    T.forEach((t) => {
      if (t.tripCancelled) return; // trip cancel aanadhu — By employee la serkaadhu
      const g = get(t.assignedTo);
      g.a += 1;
      if (t.state === "uncompleted") g.u += 1;
      if (t.state === "pending") g.p += 1;
      if (t.state === "completed") g.c += 1;
      if (t.completedLate) g.late += 1;
    });
    RC.forEach((r) => {
      const g = get(r.requestedBy);
      if (r.type === "eta") g.eta += 1;
      if (r.type === "forward") g.fwd += 1;
      if (r.status === "withdrawn") g.wd += 1;
    });
    return [...m.values()].filter((g) => g.st).sort((x, y) => y.p - x.p || y.a - x.a || String(x.st.fullName).localeCompare(String(y.st.fullName)));
  }, [ALL, T, RC]);

  const sel = "h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100";
  const pill = (on) => `rounded-md px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:text-slate-800"}`;

  if (!data) return <p className="py-10 text-center text-sm text-gray-500">Loading…</p>;

  const done = tCount("completed");
  return (
    <div className="space-y-5">
      {/* ── Tasks — ore panel: left la total + completion, right la status ── */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="grid lg:grid-cols-[17rem_1fr]">
          <button
            type="button"
            onClick={() => pickCard("t:all")}
            aria-pressed={card === "t:all"}
            className={`flex flex-col justify-center gap-3 border-b border-gray-100 p-5 text-left transition lg:border-b-0 lg:border-r ${card === "t:all" ? "bg-green-50/70" : "hover:bg-gray-50"}`}
          >
            <span className="text-xs font-semibold text-gray-500">Tasks assigned</span>
            <span className="text-4xl font-bold leading-none tabular-nums text-gray-900">{tCount("all")}</span>
            <span>
              <span className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-gray-700">Completion</span>
                <span className="font-bold tabular-nums text-green-700">{taPct(done, tCount("all"))}%</span>
              </span>
              <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${taPct(done, tCount("all"))}% completed`}>
                <span className="block h-full rounded-full bg-green-500 transition-all" style={{ width: `${taPct(done, tCount("all"))}%` }} />
              </span>
              <span className="mt-1 block text-[11px] text-gray-500">{done} of {tCount("all")} done</span>
            </span>
          </button>
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7">
            {TA_TASK_CARDS.filter((c) => c.key !== "all").map((c) => {
              const n = tCount(c.key);
              const on = card === `t:${c.key}`;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => pickCard(`t:${c.key}`)}
                  aria-pressed={on}
                  className={`relative border-b border-r border-gray-100 p-4 text-left transition ${on ? "bg-gray-50" : "hover:bg-gray-50"}`}
                >
                  {on && <span className={`absolute inset-x-0 top-0 h-0.5 ${c.bar}`} aria-hidden="true" />}
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                    <span className={`h-2 w-2 rounded-full ${c.bar}`} aria-hidden="true" />
                    {c.label}
                  </span>
                  <span className={`mt-2 block text-2xl font-bold tabular-nums ${n ? c.cls : "text-gray-300"}`}>{n}</span>
                  <span className="mt-0.5 block text-[11px] text-gray-500">{c.sub || `${taPct(n, tCount("all"))}% of tasks`}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Requests — ETA / Forward / Waiting & revoked (+ oru employee na: avangalukku forward aanadhu) ── */}
      <section>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-bold text-gray-800">{ALL ? "ETA & forward requests" : `Requests raised by ${staffLabel || "this employee"}`}</h2>
          {!ALL && <p className="text-xs text-gray-500">The last panel shows tasks other staff forwarded to them.</p>}
        </div>
        <div className={`grid gap-3 ${ALL ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
          <TaPanel
            title="ETA requests"
            accent="bg-amber-500"
            total={{ key: "r:eta", n: rCount("eta") }}
            rows={[
              { key: "r:eta_approved", label: "Approved", n: rCount("eta_approved"), tone: "bg-green-500" },
              { key: "r:eta_rejected", label: "Rejected", n: rCount("eta_rejected"), tone: "bg-red-500" },
            ]}
            card={card}
            onPick={pickCard}
          />
          <TaPanel
            title="Forward requests"
            accent="bg-violet-500"
            total={{ key: "r:fwd", n: rCount("fwd") }}
            rows={[
              { key: "r:fwd_approved", label: "Approved", n: rCount("fwd_approved"), tone: "bg-green-500" },
              { key: "r:fwd_rejected", label: "Rejected", n: rCount("fwd_rejected"), tone: "bg-red-500" },
            ]}
            card={card}
            onPick={pickCard}
          />
          <TaPanel
            title="Open & revoked"
            accent="bg-sky-500"
            rows={[
              { key: "r:waiting", label: "Waiting approval", n: rCount("waiting"), tone: "bg-sky-500" },
              { key: "r:withdrawn", label: "Revoked by staff", n: rCount("withdrawn"), tone: "bg-gray-400" },
            ]}
            card={card}
            onPick={pickCard}
          />
          {!ALL && (
            <TaPanel
              title={`Forwarded to ${staffLabel ? staffLabel.split(" ")[0] : "them"}`}
              hint="By other staff"
              accent="bg-fuchsia-500"
              total={{ key: "i:all", n: iCount("all") }}
              rows={[
                { key: "i:approved", label: "Task given to them", n: iCount("approved"), tone: "bg-green-500" },
                { key: "i:rejected", label: "Not given", n: iCount("rejected"), tone: "bg-red-500" },
                { key: "i:pending", label: "Waiting approval", n: iCount("pending"), tone: "bg-sky-500" },
                { key: "i:withdrawn", label: "Revoked", n: iCount("withdrawn"), tone: "bg-gray-400" },
              ]}
              card={card}
              onPick={pickCard}
            />
          )}
        </div>
      </section>

      {/* ── All employees — employee wise ── */}
      {ALL && byEmp.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-gray-100 px-4 py-3">
            <h2 className="text-sm font-bold text-gray-800">By employee</h2>
            <p className="text-xs text-gray-500">Click a row to see only that employee.</p>
          </div>
          {/* Mobile / tablet — ovvoru employee um thani card */}
          <ul className="grid grid-cols-1 gap-2 bg-slate-50/70 p-3 xl:hidden">
            {byEmp.map((g) => {
              const p = taPct(g.c, g.a);
              return (
                <li key={g.st._id} className="min-w-0">
                  <button type="button" onClick={() => onPickEmployee?.(g.st._id)} title="Show only this employee"
                    className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-sm active:bg-slate-50">
                    <span className="flex items-center gap-3">
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold ${taAvTone(g.st.fullName)}`} aria-hidden="true">{taInitials(g.st.fullName)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold capitalize text-slate-900">{String(g.st.fullName || "").toLowerCase()}</span>
                        <span className="block text-[11px] text-slate-500">{g.st.employeeId}</span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-lg font-bold leading-none tabular-nums text-slate-900">{g.a}</span>
                        <span className="text-[11px] text-slate-500">assigned</span>
                      </span>
                    </span>
                    <span className="mt-3 flex items-center gap-2">
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${p}% completed`}><span className="block h-full rounded-full bg-green-500" style={{ width: `${p}%` }} /></span>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-700">{p}% done</span>
                    </span>
                    {g.late > 0 && <span className="mt-1 block text-[11px] font-medium text-rose-700">{g.late} completed late</span>}
                    <span className="mt-3 grid grid-cols-3 gap-2 text-center">
                      {[["Uncompleted", g.u, "text-sky-800"], ["Pending", g.p, g.p ? "text-orange-700" : "text-slate-800"], ["Completed", g.c, "text-green-700"], ["ETA req.", g.eta, "text-slate-800"], ["Forward req.", g.fwd, "text-slate-800"], ["Revoked", g.wd, "text-slate-800"]].map(([l, n, c]) => (
                        <span key={l} className="rounded-lg bg-slate-50 px-1 py-2">
                          <span className={`block text-base font-bold leading-tight tabular-nums ${c}`}>{n}</span>
                          <span className="block truncate text-[10.5px] text-slate-500">{l}</span>
                        </span>
                      ))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="hidden overflow-x-auto xl:block">
            <table className="fr w-full min-w-[760px] text-left text-sm">
              <thead className="text-[11.5px] font-semibold text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Employee</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Assigned</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Uncompleted</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Pending</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Completed</th>
                  <th className="w-44 px-3 py-2.5 font-semibold">Completion</th>
                  <th className="px-3 py-2.5 text-right font-semibold">ETA req.</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Forward req.</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Revoked</th>
                </tr>
              </thead>
              <tbody>
                {byEmp.map((g) => {
                  const p = taPct(g.c, g.a);
                  return (
                    <tr key={g.st._id} onClick={() => onPickEmployee?.(g.st._id)} className="cursor-pointer hover:bg-gray-50" title="Show only this employee">
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-gray-900">{g.st.fullName}</p>
                        <p className="text-[11px] text-gray-500">{g.st.employeeId}</p>
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{g.a}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-sky-800">{g.u}</td>
                      <td className={`px-3 py-2.5 text-right tabular-nums ${g.p ? "font-bold text-orange-700" : ""}`}>{g.p}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-green-700">{g.c}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${p}% completed`}>
                            <div className="h-full rounded-full bg-green-500" style={{ width: `${p}%` }} />
                          </div>
                          <span className="w-9 text-right text-xs font-semibold tabular-nums text-gray-700">{p}%</span>
                        </div>
                        {g.late > 0 && <p className="mt-0.5 text-[11px] text-rose-700">{g.late} late</p>}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{g.eta}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{g.fwd}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{g.wd}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ── Lists ── */}
      <section className="rounded-xl border border-slate-200 bg-white [&>*:last-child]:overflow-hidden [&>*:last-child]:rounded-b-xl">
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1" role="tablist">
            {TA_VIEWS.map((v) => (
              <button
                key={v.key}
                type="button"
                role="tab"
                aria-selected={view === v.key}
                onClick={() => {
                  setView(v.key);
                  setCard("");
                  setStat("");
                }}
                className={pill(view === v.key)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={view === "types" ? "Search task name or created by" : "Search task or employee"}
            className={`w-full min-w-0 sm:w-auto sm:min-w-[14rem] sm:flex-1 ${sel}`}
          />
          {view !== "types" && (
            <TaTripPick value={trip} onChange={setTrip} options={[...tripOpts.map((t) => ({ value: t.code, group: t.old ? "Old trips (Add Tour)" : "New trips (Tour Costing)", label: `${t.old ? "" : `${t.code} · `}${t.name}${t.d ? ` · starts ${taFmtDay(t.d)}` : ""}` })), { value: "none", group: "No trip", label: "No trip (manual / occurrence)" }]} />
          )}
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={sel} aria-label="Task type">
            <option value="">All types</option>
            <option value="once">One time</option>
            <option value="repeat">Repeat</option>
            <option value="manual">Manual</option>
            <option value="occurrence">Occurrence basis</option>
            <option value="dynamic">Dynamic</option>
          </select>
          {view !== "types" && (
            <select value={stat} onChange={(e) => setStat(e.target.value)} className={sel} aria-label="Status">
              <option value="">All status</option>
              {(view === "requests" ? TA_REQ_STAT_OPTS : TA_TASK_CARDS.filter((x) => x.key !== "all" && x.key !== "pending")).map((x) => (
                <option key={x.key} value={x.key}>
                  {x.label}
                  {x.sub ? ` (${x.sub.toLowerCase()})` : ""}
                </option>
              ))}
            </select>
          )}
          {view === "requests" && !ALL && (
            <select value={who} onChange={(e) => (setWho(e.target.value), setCard(""))} className={sel} aria-label="Whose requests">
              <option value="">Raised by them + forwarded to them</option>
              <option value="mine">Only raised by them</option>
              <option value="toThem">Only forwarded to them</option>
            </select>
          )}
          {anyFilter && (
            <button type="button" onClick={clear} className="text-xs font-semibold text-red-600 hover:underline">
              Clear all
            </button>
          )}
          <span className="ml-auto text-xs text-gray-500">
            Showing {view === "tasks" ? taskRows.length : view === "requests" ? reqRows.length : TPL.length}
          </span>
          <button type="button" onClick={downloadTasksPdf} disabled={!(view === "tasks" ? taskRows.length : view === "requests" ? reqRows.length : TPL.length)}
            className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-[#1F5A40] hover:text-[#1F5A40] disabled:cursor-not-allowed disabled:opacity-50">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
            Download PDF
          </button>
        </div>
        {card && (
          <p className="border-b border-gray-100 bg-green-50/60 px-4 py-2 text-xs text-green-800">
            Filtered by card: <b>{(cType === "t" ? TA_TASK_CARDS : cType === "i" ? TA_IN_CARDS : TA_REQ_CARDS).find((c) => `${cType}:${c.key}` === card)?.label}
            {cType === "r" && !ALL ? " (raised by them)" : ""}</b>{" "}
            <button type="button" className="ml-1 font-semibold underline" onClick={() => setCard("")}>Remove</button>
          </p>
        )}

        {/* ════ Assigned tasks — table (desktop) / card (mobile) ════ */}
        {view === "tasks" &&
          (!taskRows.length ? (
            <TaEmpty text="No tasks for these filters." />
          ) : (
            <>
              {/* Desktop / tablet */}
              <div className="hidden xl:block">
                <table className="fr w-full table-fixed text-left">
                  <thead>
                    <tr className="text-[11.5px] font-semibold text-slate-500">
                      <th className="w-36 py-2 pl-4 pr-2 font-semibold">Status</th>
                      <th className="py-2 pr-4 font-semibold">Task</th>
                      <th className={`${ALL ? "w-[22%]" : "w-[30%]"} py-2 pr-8 font-semibold`}>Trip</th>
                      {ALL && <th className="w-[19%] py-2 pr-4 font-semibold">Employee</th>}
                      <th className={`${ALL ? "w-[14%]" : "w-[17%]"} py-2 pr-5 font-semibold`}>Remind on</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taskRows.map((t, i) => {
                      const S = TA_STATE[taStateKey(t)];
                      const rs = reqsByTask.get(String(t._id)) || [];
                      return (
                        <tr key={t._id} className="align-top">
                          <td className="py-3.5 pl-4 pr-2">
                            <TaStatus t={t} />
                          </td>
                          <td className="py-3.5 pr-4">
                            <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {TA_KIND[t.kind]}
                              {occText(t)}
                              {t.kind !== "manual" && t.daysBefore != null ? ` · ${t.daysBefore} days before ${t.baseOn === "vendor" ? "vendor start" : "trip start"}` : ""}
                            </p>
                            {t.note && <p className="mt-1.5 whitespace-pre-line rounded-md bg-teal-50 px-2 py-1 text-xs text-teal-900">{t.note}</p>}
                            <TaReqNotes rs={rs} t={t} />
                          </td>
                          <td className="overflow-hidden py-3.5 pr-8">
                            <TaTrip t={t} />
                          </td>
                          {ALL && (
                            <td className="overflow-hidden py-3.5 pr-4">
                              <TaPerson p={t.assignedTo} />
                            </td>
                          )}
                          <td className="py-3.5 pr-5">
                            <TaDates ds={t.remindDates} late={t.overdue} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {/* Mobile */}
              <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
                {taskRows.map((t) => {
                  const S = TA_STATE[taStateKey(t)];
                  return (
                    <li key={t._id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
                        <TaStatus t={t} compact />
                      </div>
                      <div className="mt-2 grid grid-cols-1 gap-y-3 text-xs">
                        <TaField label="Trip"><TaTrip t={t} /></TaField>
                        <TaField label="Remind on"><TaDates ds={t.remindDates} late={t.overdue} /></TaField>
                        {ALL && <TaField label="Employee"><TaPerson p={t.assignedTo} /></TaField>}
                        <TaField label="Type">{TA_KIND[t.kind]}{occText(t)}</TaField>
                      </div>
                      {t.note && <p className="mt-2 whitespace-pre-line rounded-md bg-teal-50 px-2 py-1 text-xs text-teal-900">{t.note}</p>}
                      <TaReqNotes rs={reqsByTask.get(String(t._id)) || []} t={t} />
                    </li>
                  );
                })}
              </ul>
            </>
          ))}

        {/* ════ ETA & forward requests — table (desktop) / card (mobile) ════ */}
        {view === "requests" &&
          (!reqRows.length ? (
            <TaEmpty text="No requests for these filters." />
          ) : (
            <>
              <div className="hidden xl:block">
                <table className="fr w-full table-fixed text-left">
                  <thead>
                    <tr className="text-[11.5px] font-semibold text-slate-500">
                      <th className="w-40 py-2 pl-4 pr-2 font-semibold">Result</th>
                      <th className="py-2 pr-4 font-semibold">Task</th>
                      <th className="w-[19%] py-2 pr-4 font-semibold">Asked by</th>
                      <th className="w-[20%] py-2 pr-4 font-semibold">Request</th>
                      <th className="w-[20%] py-2 pr-5 font-semibold">Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reqRows.map((r, i) => (
                      <tr key={r._id} className="align-top">
                        <td className="py-3.5 pl-4 pr-2">
                          <TaReqResult r={r} />
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{r.task?.title || "Task removed"}</p>
                          {r.task?.tripCode && <div className="mt-1"><TaTrip t={r.task} /></div>}
                        </td>
                        <td className="overflow-hidden py-3.5 pr-4">
                          <TaPerson p={r.requestedBy} />
                          <p className="mt-1.5 pl-9 text-[11px] text-slate-400">{taFmtDT(r.createdAt)}</p>
                          {!ALL && <p className={`mt-1 pl-9 text-[11px] font-semibold ${r.mine ? "text-amber-700" : "text-violet-700"}`}>{r.mine ? "Raised by them" : "Forwarded to them"}</p>}
                        </td>
                        <td className="py-3.5 pr-4">
                          <TaReqWhat r={r} />
                        </td>
                        <td className="py-3.5 pr-5">
                          <p className="line-clamp-3 text-xs leading-relaxed text-slate-600" title={r.reason}>{r.reason || "—"}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
                {reqRows.map((r) => (
                  <li key={r._id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{r.task?.title || "Task removed"}</p>
                      <TaReqResult r={r} compact />
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                      <TaField label="Asked by"><TaPerson p={r.requestedBy} /></TaField>
                      <TaField label="Request"><TaReqWhat r={r} /></TaField>
                      {r.task?.tripCode && <TaField label="Trip"><TaTrip t={r.task} /></TaField>}
                      <TaField label="Asked on">{taFmtDT(r.createdAt)}</TaField>
                    </div>
                    {r.reason && <p className="mt-2 text-xs text-slate-600">“{r.reason}”</p>}
                  </li>
                ))}
              </ul>
            </>
          ))}

        {/* ════ Created tasks — table (desktop) / card (mobile) ════ */}
        {view === "types" &&
          (!TPL.length ? (
            <TaEmpty text={`No tasks created${from || to ? " in this period" : ""}.`} />
          ) : (
            <>
              <div className="hidden xl:block">
                <table className="fr w-full table-fixed text-left">
                  <thead>
                    <tr className="text-[11.5px] font-semibold text-slate-500">
                      <th className="w-44 py-2 pl-4 pr-2 font-semibold">Type</th>
                      <th className="py-2 pr-4 font-semibold">Task</th>
                      <th className="w-[26%] py-2 pr-4 font-semibold">When it reminds</th>
                      <th className="w-[15%] py-2 pr-4 font-semibold">{ALL ? "Assigned" : `Given to ${staffLabel ? staffLabel.split(" ")[0] : "them"}`}</th>
                      <th className="w-[17%] py-2 pr-5 font-semibold">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TPL.map((t, i) => (
                      <tr key={t._id} className={`align-top ${t.active ? "" : "opacity-60"}`}>
                        <td className="py-3.5 pl-4 pr-2">
                          <Tag tone={TPL_TONE[tplKind(t)]}>{TA_KIND[tplKind(t)]}</Tag>
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {TA_KIND[tplKind(t)]}
                            {tplKind(t) === "occurrence" && occText(t)}
                            {!t.active && " · Turned off"}
                          </p>
                          {t.description && <p className="mt-1.5 whitespace-pre-line text-xs text-slate-600">{t.description}</p>}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-600">{t.rule}</td>
                        <td className="py-3.5 pr-4">
                          <p className="text-sm font-semibold tabular-nums text-slate-900">{t.assignedCount}</p>
                          <p className="text-[11px] text-slate-500">{ALL ? `${t.staffCount} employee${t.staffCount === 1 ? "" : "s"}` : `task${t.assignedCount === 1 ? "" : "s"}`}</p>
                        </td>
                        <td className="py-3.5 pr-5 text-xs">
                          <p className="font-medium text-slate-700">{taFmtDay(t.createdAt)}</p>
                          {t.createdBy && <p className="text-[11px] text-slate-500">by {t.createdBy}</p>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="grid grid-cols-1 gap-2 bg-slate-50 p-3 xl:hidden">
                {TPL.map((t) => (
                  <li key={t._id} className={`rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm ${t.active ? "" : "opacity-60"}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="min-w-0 text-sm font-semibold text-slate-900 lowercase first-letter:uppercase">{t.title}</p>
                      <Tag tone={TPL_TONE[tplKind(t)]}>{TA_KIND[tplKind(t)]}</Tag>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {t.rule}
                      {!t.active && " · Turned off"}
                    </p>
                    {t.description && <p className="mt-1.5 whitespace-pre-line text-xs text-slate-600">{t.description}</p>}
                    <p className="mt-2 text-xs text-slate-600">
                      <b className="text-slate-900">{t.assignedCount}</b> assigned · created {taFmtDay(t.createdAt)}
                      {t.createdBy ? ` by ${t.createdBy}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          ))}
      </section>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
const EmployeePerformance = ({
  tabs = ["tickets", "bookings", "tasks"],
  api = "employee-performance",
  title = "Employee Performance",
  subtitle = "All employees together — pick one employee to see only theirs.",
}) => {
  const { aToken, backendUrl } = useContext(TourAdminContext);
  const [tab, setTab] = useState(tabs[0]);
  const [preset, setPreset] = useState("all");
  const [[from, to], setRange] = useState(["", ""]);
  const [employees, setEmployees] = useState([]);
  const [allEmps, setAllEmps] = useState(new Map()); // key → name (Tour admin / Website kooda)
  const [emp, setEmp] = useState("*"); // "*" = ellaa employees um (Tour admin page maadhiri), illa "staff:<id>"
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState(tabs[0] === "fit" ? "now" : "Assigned"); // ticket / FIT view
  const [card, setCard] = useState(""); // card filter
  const [q, setQ] = useState("");

  const get = useCallback(
    async (params) => {
      const { data } = await axios.get(`${backendUrl}/api/touradmin/${api}`, { headers: { aToken }, params });
      if (!data?.success) throw new Error(data?.message || "Failed to load");
      return data;
    },
    [backendUrl, aToken, api],
  );

  // Employee list (staff mattum)
  useEffect(() => {
    get({ tab: tabs[0], from: "2999-01-01" }) // list mattum venum — data illaadha date
      .then((d) => setEmployees((d.employees || []).filter((e) => e.type === "staff" && e.staffId).sort((a, b) => (a.status === "Active" ? 0 : 1) - (b.status === "Active" ? 0 : 1) || a.name.localeCompare(b.name))))
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  }, [get]); // eslint-disable-line react-hooks/exhaustive-deps

  const reqId = useRef(0); // late-aa vandha pazhaya response (vera tab / employee) list-a maathakoodaadhu
  const load = useCallback(async () => {
    const id = ++reqId.current;
    if (!emp) { setList(null); return; }
    if (tab === "tasks") { setList([]); setLoading(false); return; } // Tasks tab — TaskAnalytics thaane load pannum
    setLoading(true);
    setList(null);
    try {
      const d = await get({ tab, employee: emp, from: from || undefined, to: to || undefined });
      if (id !== reqId.current) return;
      setList(d[tab]?.details || []);
      setAllEmps(new Map((d.employees || []).map((e) => [e.key, e.name])));
    } catch (err) {
      if (id !== reqId.current) return;
      toast.error(err.response?.data?.message || err.message);
      setList([]);
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  }, [get, tab, emp, from, to]);
  useEffect(() => { load(); }, [load]);
  const [cf, setCf] = useState({}); // column filters { key: value }
  const [openId, setOpenId] = useState(null); // mobile / tablet card — touch pannaa expand
  const toggleCard = (id) => setOpenId((o) => (o === id ? null : id));
  // Card mela — open / close arrow
  const Chevron = ({ open }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 flex-shrink-0 transition ${open ? "rotate-180 text-green-600" : "text-gray-400"}`} aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
  const cardCls = (open) => `cursor-pointer rounded-2xl border bg-white px-4 py-3 shadow-sm transition ${open ? "border-emerald-300 ring-1 ring-emerald-200" : "border-slate-200 active:bg-slate-50"}`;
  useEffect(() => { setCard(""); setQ(""); setCf({}); setOpenId(null); }, [tab, emp, view]);
  useEffect(() => { setView(tab === "fit" ? "now" : "Assigned"); }, [tab]);

  const me = employees.find((e) => e.key === emp);
  const ALL = emp === "*";
  const nameOf = (k) => allEmps.get(k) || (k ? k.replace(/^name:/, "") : "—");
  const L = list || [];

  // ─── Tickets ───
  const tBase = useMemo(() => (tab === "tickets" ? (ALL ? L : L.filter((t) => (t.roles || []).includes(view))) : []), [L, tab, view, ALL]);

  // ─── Bookings ───

  const sum = (arr, fn) => arr.reduce((a, x) => a + (Number(fn(x)) || 0), 0);
  // ─── FIT ───
  const fBase = useMemo(() => {
    if (tab !== "fit") return [];
    if (ALL) return L;
    if (view === "fwdBy") return L.filter((e) => e.fwdOut?.length);
    if (view === "fwdTo") return L.filter((e) => e.fwdIn?.length);
    return L.filter((e) => e.withMe);
  }, [L, tab, view, ALL]);
  const fwdNames = (arr) => [...new Set((arr || []).map((f) => (f.key ? nameOf(f.key) : f.label) || "—"))].join(", ");
  const fitExtra = ALL ? ["With"] : view === "fwdBy" ? ["Forwarded to", "Now with"] : view === "fwdTo" ? ["Forwarded by", "Now with"] : ["Now with"]; // "Handled by now" column eppavum


  // List — card + search filter
  const s = q.trim().toLowerCase();
  const has = (...xs) => !s || xs.some((x) => String(x || "").toLowerCase().includes(s));
  // ─── Column filters — ticket page maadhiri header la funnel (ColumnFilter) ───
  // Ovvoru field: kind multi (comma string) / text / date + get(row) → value (or array)
  const opts = (arr, fn) => [...new Set(arr.flatMap((x) => [].concat(fn(x))).map((v) => String(v ?? "").trim()).filter(Boolean))]
    .sort((x, y) => x.localeCompare(y)).map((v) => ({ value: v, label: v }));
  const fixed = (pairs) => pairs.map(([value, label]) => ({ value, label }));
  const base = tab === "tickets" ? tBase : tab === "bookings" ? L : fBase;
  const paxTags = (b) => { const p = paxOf(b); return [p.c ? "c" : "", p.r ? "r" : "", !p.c && !p.r ? "none" : ""].filter(Boolean); };
  const cancTags = (b) => { const t = [b.gvCancellation > 0 && "gv", b.irctcCancellation > 0 && "irctc", b.refund > 0 && "refund"].filter(Boolean); return t.length ? t : ["none"]; };
  const monthOf = (d) => { if (!d) return "No date"; const x = new Date(d); return isNaN(x) ? "No date" : x.toLocaleDateString("en-IN", { month: "short", year: "numeric" }); };
  const ownerName = (e) => (e.ownerKey ? nameOf(e.ownerKey) : "Not picked yet");
  const raiserName = (e) => (e.raisedByWho?.key ? nameOf(e.raisedByWho.key) : e.raisedByWho?.name || "—");
  const splitNames = (arr) => fwdNames(arr).split(", ").filter(Boolean);
  // ETA tags — Overdue / Today / Tomorrow / Next 7 days / After 7 days / No ETA
  const etaTags = (t) => {
    if (!t.etaDate) return ["none"];
    const day = dayStr(t.etaDate), today = dayStr(new Date());
    const diff = Math.round((new Date(`${day}T00:00:00`) - new Date(`${today}T00:00:00`)) / 86400000);
    const out = [];
    if (diff < 0 && !["close", "reject"].includes(t.status)) out.push("overdue");
    if (diff === 0) out.push("today");
    if (diff === 1) out.push("tomorrow");
    if (diff >= 0 && diff < 7) out.push("week");
    if (diff >= 7) out.push("later");
    return out.length ? out : ["past"];
  };
  // Tickets — ETA munnaadi irukkuradhu mudhal (Raise / View Tickets maadhiri); ore ETA na munnaadi raise aanadhu;
  // ETA illaadhadhu kadaisila (puthusu mudhal). Screen + PDF rendukkum.
  const byEta = (a, b) => {
    const ea = a.etaDate ? new Date(a.etaDate).getTime() : null, eb = b.etaDate ? new Date(b.etaDate).getTime() : null;
    if (ea !== null && eb !== null) return ea - eb || new Date(a.createdAt) - new Date(b.createdAt);
    if (ea !== null) return -1;
    if (eb !== null) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  };
  const COLS =
    tab === "tickets" ? {
      ticketNo: { label: "Ticket no", fields: [{ key: "c_tno", kind: "text", label: "Ticket no contains", placeholder: "e.g. GVTKT033", get: (t) => t.ticketNo }] },
      ticket: {
        label: "Ticket", fields: [
          { key: "c_subj", kind: "text", label: "Subject / TNR / description contains", placeholder: "e.g. Advance or XQ08ZT", get: (t) => `${t.subject || ""} ${t.tnr || ""} ${t.description || ""}` },
          { key: "c_type", kind: "multi", label: "Ticket type", options: opts(base, (t) => t.queryType), get: (t) => t.queryType },
        ]
      },
      raisedBy: { label: "Raised by", fields: [{ key: "c_by", kind: "multi", label: "Raised by", search: true, options: opts(base, (t) => t.raisedBy), get: (t) => t.raisedBy }] },
      raisedTo: { label: "Raised to", fields: [{ key: "c_to", kind: "multi", label: "Raised to", search: true, options: opts(base, (t) => t.raisedTo), get: (t) => t.raisedTo }] },
      date: { label: "Raised on", fields: [{ key: "date", kind: "date", label: "Raised on", get: (t) => t.createdAt }] },
      eta: { label: "ETA", fields: [
        { key: "c_etaR", kind: "range", fromKey: "c_etaFrom", toKey: "c_etaTo", label: "ETA date" },
        { key: "c_eta", kind: "multi", label: "ETA", options: fixed([["overdue", "Overdue"], ["today", "Today"], ["tomorrow", "Tomorrow"], ["week", "Within a week"], ["later", "More than a week"], ["none", "No ETA"]]), get: etaTags },
      ] },
      status: { label: "Status", fields: [
        { key: "c_st", kind: "multi", label: "Status", options: TICKET_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (t) => t.status },
        { key: "c_prio", kind: "multi", label: "Priority", options: fixed([["low", "Low"], ["medium", "Medium"], ["high", "High"]]), get: (t) => prioOf(t) },
      ] },
    }
      : tab === "bookings" ? {
        tnr: {
          label: "TNR", fields: [
            { key: "c_tnr", kind: "text", label: "TNR contains", placeholder: "e.g. UF08IX", get: (b) => b.tnr },
            { key: "date", kind: "date", label: "Booked on", get: (b) => b.bookingDate },
          ]
        },
        tour: {
          label: "Tour / Customer", fields: [
            { key: "c_tour", kind: "multi", label: "Tour", search: true, options: opts(base, (b) => b.tour), get: (b) => b.tour },
            { key: "c_cust", kind: "text", label: "Customer contains", placeholder: "Customer name", get: (b) => b.customer },
          ]
        },
        by: { label: "Booked by", fields: [{ key: "c_by", kind: "multi", label: "Booked by", search: true, options: opts(base, (b) => nameOf(b.empKey)), get: (b) => nameOf(b.empKey) }] },
        pax: { label: "Pax", fields: [{ key: "c_pax", kind: "multi", label: "Pax", options: fixed([["c", "Has cancelled pax"], ["r", "Has rejected pax"], ["none", "No cancelled / rejected"]]), get: paxTags }] },
        pay: {
          label: "Advance / Balance", fields: [
            { key: "c_adv", kind: "multi", label: "Advance", options: fixed([["paid", "Paid"], ["pending", "Pending"]]), get: (b) => (b.advance?.paid ? "paid" : "pending") },
            { key: "c_bal", kind: "multi", label: "Balance", options: fixed([["paid", "Paid"], ["pending", "Pending"], ["adjusted", "Adjusted in cancellation"]]), get: (b) => (b.balance?.adjusted ? "adjusted" : b.balance?.paid ? "paid" : "pending") },
          ]
        },
        canc: { label: "Cancellation", fields: [{ key: "c_canc", kind: "multi", label: "Cancellation", options: fixed([["gv", "Has GV"], ["irctc", "Has IRCTC"], ["refund", "Has refund"], ["none", "No cancellation"]]), get: cancTags }] },
        status: { label: "Status", fields: [{ key: "c_st", kind: "multi", label: "Status", options: BOOKING_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (b) => b.state }] },
      }
        : {
          code: {
            label: "Enquiry", fields: [
              { key: "c_code", kind: "text", label: "FIT code contains", placeholder: "e.g. GVFIT0030", get: (e) => e.fitCode },
              { key: "date", kind: "date", label: "Enquired on", get: (e) => e.createdAt },
              { key: "c_raised", kind: "multi", label: "Raised by", search: true, options: opts(base, raiserName), get: raiserName },
            ]
          },
          name: {
            label: "Customer", fields: [
              { key: "c_name", kind: "text", label: "Name / mobile contains", placeholder: "Name or mobile", get: (e) => `${e.name || ""} ${e.mobile || ""}` },
            ]
          },
          trip: {
            label: "Trip", fields: [
              { key: "c_dest", kind: "multi", label: "Destination", search: true, options: opts(base, (e) => e.destination), get: (e) => String(e.destination || "").trim() },
              { key: "c_ttype", kind: "multi", label: "Tour type", options: opts(base, (e) => e.tourType), get: (e) => e.tourType },
              { key: "c_tmonth", kind: "multi", label: "Travel month", options: opts(base, (e) => monthOf(e.travelDate)), get: (e) => monthOf(e.travelDate) },
              { key: "c_zone", kind: "multi", label: "Zone", options: opts(base, (e) => e.zones || []), get: (e) => (e.zones?.length ? e.zones : ["No zone"]) },
            ]
          },
          fto: { label: "Forwarded to", fields: [{ key: "c_fto", kind: "multi", label: "Forwarded to", search: true, options: opts(base, (e) => splitNames(e.fwdOut)), get: (e) => splitNames(e.fwdOut) }] },
          fby: { label: "Forwarded by", fields: [{ key: "c_fby", kind: "multi", label: "Forwarded by", search: true, options: opts(base, (e) => splitNames(e.fwdIn)), get: (e) => splitNames(e.fwdIn) }] },
          with: { label: "Handled by now", fields: [{ key: "c_with", kind: "multi", label: "Currently handled by", search: true, options: opts(base, ownerName), get: ownerName }] },
          value: {
            label: "Value", fields: [
              { key: "c_sales", kind: "multi", label: "Sales value", options: fixed([["yes", "Has sales value"], ["no", "No sales value"]]), get: (e) => (e.salesValue > 0 ? "yes" : "no") },
              { key: "c_canc", kind: "multi", label: "Cancellation charge", options: fixed([["yes", "Has cancellation charge"], ["no", "No cancellation charge"]]), get: (e) => (e.cancellationCharge > 0 ? "yes" : "no") },
            ]
          },
          stage: { label: "Stage", fields: [{ key: "c_st", kind: "multi", label: "Stage", options: FIT_CARDS.filter((c) => c.key).map((c) => ({ value: c.key, label: c.label })), get: (e) => e.stage }] },
        };
  // Indha tab la kaattura columns mattum (filter apply aaga)
  const visibleCols =
    tab === "tickets" ? ["ticketNo", "ticket", "raisedBy", "raisedTo", "date", "eta", "status"]
      : tab === "bookings" ? ["tnr", "tour", ...(ALL ? ["by"] : []), "pax", "pay", "canc", "status"]
        : ["code", "name", "trip", ...(ALL ? ["with"] : view === "fwdBy" ? ["fto", "with"] : view === "fwdTo" ? ["fby", "with"] : ["with"]), "value", "stage"];
  const activeFields = visibleCols.flatMap((id) => COLS[id]?.fields || []);
  const localDay = (d) => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? "" : x.toLocaleDateString("en-CA"); };
  const passCols = (r) => activeFields.every((f) => {
    if (f.kind === "range") {
      const a = cf[f.fromKey], b = cf[f.toKey];
      if (!a && !b) return true;
      const day = r.etaDate ? dayStr(r.etaDate) : "";
      return !!day && (!a || day >= a) && (!b || day <= b);
    }
    if (f.kind === "date") {
      if (!cf.fromDate && !cf.toDate) return true;
      const day = localDay(f.get(r));
      return !!day && (!cf.fromDate || day >= cf.fromDate) && (!cf.toDate || day <= cf.toDate);
    }
    if (f.kind === "text") {
      const t = String(cf[f.key] || "").trim().toLowerCase();
      return !t || String(f.get(r) || "").toLowerCase().includes(t);
    }
    const want = String(cf[f.key] || "").split(",").map((x) => x.trim()).filter(Boolean);
    if (!want.length) return true;
    return [].concat(f.get(r)).some((v) => want.includes(String(v ?? "").trim()));
  });
  const applyCf = (o) => setCf((c) => ({ ...c, ...o }));
  const head = (id, className = "") => (
    <th key={id} className={`px-3 py-3 font-semibold ${className}`}>
      <ColumnFilter label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />
    </th>
  );
  // Mobile — header illa, adhanaala filter chips
  const mobileFilters = (hideFrom = "md") => (
    <div className={`flex flex-wrap gap-1.5 border-b border-gray-100 px-4 py-2.5 xl:hidden`}>
      {visibleCols.map((id) => <ColumnFilter key={id} variant="chip" label={COLS[id].label} fields={COLS[id].fields} filters={cf} onApply={applyCf} />)}
    </div>
  );
  const anyCol = Object.values(cf).some((v) => String(v || "").trim());
  // Cards + money — column filter apply aagi (card click / search illaama)
  const CB = base.filter(passCols);
  const tCount = (k) => (k ? CB.filter((t) => t.status === k).length : CB.length);
  const bCount = (k) => (k ? CB.filter((b) => b.state === k).length : CB.length);
  const fCount = (k) => (k ? CB.filter((e) => e.stage === k).length : CB.length);

  const rows =
    tab === "tickets" ? tBase.filter((t) => (!card || t.status === card) && passCols(t) && has(t.ticketNo, t.subject, t.tnr, t.raisedBy, t.raisedTo, t.description)).sort(byEta)
      : tab === "bookings" ? L.filter((b) => (!card || b.state === card) && passCols(b) && has(b.tnr, b.tour, b.customer, nameOf(b.empKey)))
        : fBase.filter((e) => (!card || e.stage === card) && passCols(e) && has(e.fitCode, e.name, e.destination));


  // ─── PDF download — ippo screen la theriyura list (tab / view / card / search / column filters) ───
  const downloadPdf = () => {
    if (!rows.length) { toast.error("Nothing to download for these filters"); return; }
    const who = ALL ? "All employees" : `${me?.name || ""}${me?.employeeId ? ` (${me.employeeId})` : ""}`;
    const period = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
    const viewText = tab === "tickets"
      ? `Tickets · ${(ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS).find((v) => v.key === view)?.label || ""}`.replace(/[🎫✏️]\s?/gu, "")
      : tab === "bookings" ? "Tour bookings"
        : `FIT enquiries${ALL ? "" : ` · ${FIT_VIEWS.find((v) => v.key === view)?.label || ""}`}`;
    const cardList = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : FIT_CARDS;
    const fp = [];
    if (card) fp.push(`${tab === "fit" ? "Stage" : "Status"}: ${cardList.find((c) => c.key === card)?.label || card}`);
    if (q.trim()) fp.push(`Search: ${q.trim()}`);
    activeFields.forEach((f) => {
      if (f.kind === "date") return;
      if (f.kind === "range") { const a = cf[f.fromKey], b = cf[f.toKey]; if (a || b) fp.push(`${f.label}: ${a ? fmtDate(a) : "…"} – ${b ? fmtDate(b) : "…"}`); return; }
      const v = String(cf[f.key] || "").trim();
      if (!v) return;
      const shown = f.kind === "multi" ? v.split(",").map((x) => f.options?.find((o) => o.value === x.trim())?.label || x.trim()).join(", ") : v;
      fp.push(`${f.label}: ${shown}`);
    });
    if (cf.fromDate || cf.toDate) fp.push(`Date: ${cf.fromDate ? fmtDate(cf.fromDate) : "…"} – ${cf.toDate ? fmtDate(cf.toDate) : "…"}`);
    const count = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
    const cards = cardList.map((c) => [c.label, count(c.key), cardColor(c.cls)]);
    const statusTxt = (k) => (STATUS_PILL[k] || [k])[0];
    let head, body, foot = "", money = [];
    const D = (html, cls = "") => `<span class="d ${cls}">${html}</span>`;

    if (tab === "tickets") {
      head = [["Ticket no", "10%"], ["Ticket / Description"], ["Raised by", "14%"], ["Raised to", "12%"], ["Raised on", "9%"], ["ETA", "10%"], ["Status", "12%"]];
      const etaPdf = (t) => { const e = etaOf(t); return e ? `${D(`📅 ${esc(e.date)} <span class="s">· ${esc(e.wd)}</span>`, "b")}${e.rel ? `<span class="pill" style="margin-top:3px;background:${e.c[0]};color:${e.c[1]}">${esc(e.rel)}</span>` : ""}` : `<span class="muted">—</span>`; };
      const prioPdf = (t) => { const [l, , bg, fg] = PRIO[prioOf(t)]; return `<span class="pill" style="margin-top:4px;background:${bg};color:${fg}">⚑ ${l.toUpperCase()}</span>`; };
      body = rows.map((t, i) => `<tr><td class="n">${i + 1}</td>
        <td><span class="chip">${esc(t.ticketNo || "—")}</span></td>
        <td>${D(esc(t.subject), "b")}${D(`${esc(t.queryType || "")}${t.tnr ? ` · TNR ${esc(t.tnr)}` : ""}`, "s")}${t.description?.trim() ? D(esc(t.description.trim()), "desc") : ""}</td>
        <td class="b">${esc(t.raisedBy || "—")}</td><td>${esc(t.raisedTo || "—")}</td><td>${esc(fmtDate(t.createdAt))}</td>
        <td>${etaPdf(t)}</td>
        <td>${pdfPill(t.status, statusTxt(t.status))}<br>${prioPdf(t)}</td></tr>`);
    } else if (tab === "bookings") {
      money = [
        // [label, amount, colour, keezha line] — page la irukkura adhe colour + sub line
        ["Advance received", inr(sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`],
        ["Balance received", inr(sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))), "#15803D", `${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`],
        ["GV cancellation", inr(sum(CB, (b) => b.gvCancellation)), "#C2410C"],
        ["IRCTC cancellation", inr(sum(CB, (b) => b.irctcCancellation)), "#1D4ED8"],
        ["Refund", inr(sum(CB, (b) => b.refund)), "#7E22CE"],
      ];
      const ml = (label, v) => `<span class="kv"><span class="s">${label}</span>${v?.adjusted ? `<span class="s">Adjusted in cancellation</span>` : `<b>${inr(v?.amount)}</b> <span class="${v?.paid ? "g" : "muted"}">${v?.paid ? "Paid" : "Pending"}</span>`}</span>`;
      const kv = (label, v) => `<span class="kv"><span class="s">${label}</span><b>${v ? inr(v) : "—"}</b></span>`;
      head = [["TNR", "9%"], ["Tour / Customer"], ...(ALL ? [["Booked by", "13%"]] : []), ["Pax", "8%"], ["Advance / Balance", "18%"], ["Cancellation", "14%"], ["Status", "14%"]];
      body = rows.map((b, i) => {
        const p = paxOf(b);
        return `<tr><td class="n">${i + 1}</td>
        <td>${D(esc(b.tnr || "—"), "tnr")}${D(esc(fmtDate(b.bookingDate)), "s")}</td>
        <td>${D(esc(b.tour), "b")}${D(esc(b.customer || "—"), "s")}</td>${ALL ? `<td class="b">${esc(nameOf(b.empKey))}</td>` : ""}
        <td>${D(p.a, "b")}${p.c ? D(`${p.c} cancelled`, "s amb") : ""}${p.r ? D(`${p.r} rejected`, "s rj") : ""}</td>
        <td>${ml("Adv", b.advance)}${ml("Bal", b.balance)}</td>
        <td>${b.gvCancellation || b.irctcCancellation || b.refund ? `${kv("GV", b.gvCancellation)}${kv("IRCTC", b.irctcCancellation)}${kv("Refund", b.refund)}` : `<span class="muted">—</span>`}</td>
        <td>${pdfPill(b.state, statusTxt(b.state))}${b.requestedTr > 0 ? D(`${b.requestedTr} cancel request`, "s or") : ""}</td></tr>`;
      });
      foot = `<tr><td></td><td colspan="${ALL ? 3 : 2}">Total · ${rows.length} bookings<span class="d s">${sum(rows, (b) => paxOf(b).a)} active pax · ${sum(rows, (b) => paxOf(b).c)} cancelled · ${sum(rows, (b) => paxOf(b).r)} rejected</span></td><td>${sum(rows, (b) => paxOf(b).a)}</td>
        <td><span class="kv"><span class="s">Adv paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0)))}</span></span><span class="kv"><span class="s">Bal paid</span><span class="g">${inr(sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0)))}</span></span></td>
        <td><span class="kv"><span class="s">GV</span>${inr(sum(rows, (b) => b.gvCancellation))}</span><span class="kv"><span class="s">IRCTC</span>${inr(sum(rows, (b) => b.irctcCancellation))}</span><span class="kv"><span class="s">Refund</span>${inr(sum(rows, (b) => b.refund))}</span></td><td></td></tr>`;
    } else {
      money = [
        ["Sales value (accepted)", inr(sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)), "#15803D"],
        ["Cancellation charge", inr(sum(CB, (e) => e.cancellationCharge)), "#BE123C", `${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`],
        ...(CB.some((e) => "gvVinoth" in e) ? [
          ["GV share", inr(sum(CB, (e) => e.gvVinoth)), "#4338CA", `${CB.filter((e) => e.gvVinoth > 0).length} enquiries`],
          ["GV savings", inr(sum(CB, (e) => e.gvGiridhar)), "#4338CA", `${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`],
        ] : []),
      ];
      const fwdCol = !ALL && view === "fwdBy" ? ["Forwarded to", (e) => fwdNames(e.fwdOut)] : !ALL && view === "fwdTo" ? ["Forwarded by", (e) => fwdNames(e.fwdIn)] : null;
      head = [["Enquiry", "14%"], ["Customer", "14%"], ["Trip"], ...(fwdCol ? [[fwdCol[0], "11%"]] : []), ["Handled by now", "12%"], ["Value", "10%"], ["Stage", "18%"]];
      body = rows.map((e, i) => `<tr><td class="n">${i + 1}</td>
        <td><span class="chip">${esc(e.fitCode || "—")}</span>${D(esc(fmtDate(e.createdAt)), "s")}${D(`by <b class="b">${esc(raiserName(e))}</b>`, "s")}</td>
        <td>${D(esc(e.name || "—"), "b")}${D(esc([e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")), "s")}</td>
        <td>${D(`<span class="dest">${esc(e.destination || "—")}</span>${duration(e) ? ` <span class="s">· ${esc(duration(e))}</span>` : ""}`)}${D(`✈️ ${esc(e.travelDate ? fmtDate(e.travelDate) : "No date")}${e.pickupDate ? ` · <span class="pk">🚌 ${esc(fmtDate(e.pickupDate))}</span>` : ""}`)}${e.zones?.length ? `<span class="d">${e.zones.map((z) => `<span class="zone">${esc(z)}</span>`).join("")}</span>` : ""}</td>
        ${fwdCol ? `<td class="b">${esc(fwdCol[1](e))}</td>` : ""}
        <td>${e.ownerKey ? `<span class="b">${esc(ownerName(e))}</span>` : `<span class="muted">${esc(ownerName(e))}</span>`}</td>
        <td>${e.salesValue || e.cancellationCharge ? `${e.salesValue > 0 ? D(inr(e.salesValue), "g") : ""}${e.cancellationCharge > 0 ? D(`−${inr(e.cancellationCharge)} <span class="s">cancel</span>`, "red") : ""}` : `<span class="muted">—</span>`}</td>
        <td>${pdfPill(e.stage, e.stage)}${e.lastBy ? D(`${esc(ACTION_LABEL[e.lastBy.action] || "Updated")} by <b class="b">${esc(e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—")}</b> · ${esc(fmtDate(e.lastBy.at))}`, "s") : ""}</td></tr>`);
      foot = `<tr><td></td><td colspan="${fwdCol ? 5 : 4}">Total · ${rows.length} enquiries</td>
        <td>${D(inr(sum(rows.filter(isSale), (e) => e.salesValue)), "g")}${D(`−${inr(sum(rows, (e) => e.cancellationCharge))}`, "red")}</td><td></td></tr>`;
    }

    const html = buildPerfPdfHtml({ title, who, period, viewText, filterText: fp.join(" · "), cards, money, head, rows: body, foot });
    savePdf(html);
  };

  // Browser print — A4 landscape, page la theriyura adhe design
  const savePdf = (html) => {
    // Blob URL la open — about:blank illaama, Chrome oda print preview (orientation sariyaa) varum
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const w = window.open(url, "_blank");
    if (!w) { URL.revokeObjectURL(url); toast.error("Allow pop-ups for this site to download the PDF"); return; }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  // ─── Clear filters / Refresh ───
  const [refreshKey, setRefreshKey] = useState(0);
  const filtersOn = emp !== "*" || preset !== "all" || !!from || !!to || !!card || !!q.trim() || Object.values(cf).some((v) => String(v || "").trim());
  const clearFilters = () => {
    setEmp("*");
    setPreset("all");
    setRange(["", ""]);
    setCard("");
    setQ("");
    setCf({});
  };
  const refreshAll = () => {
    load();
    setRefreshKey((k) => k + 1); // Edit history um reload
  };

  const inputCls = "h-9 rounded-[10px] border border-[#E1E7E3] bg-white px-3 text-[13px] text-slate-800 placeholder:text-[#8A968F] focus:border-[#1F5A40] focus:outline-none focus:ring-2 focus:ring-[#1F5A40]/10";
  const pill = (on) => `rounded-md px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:text-slate-800"}`;
  const [q2, setQ2] = useState(""); // employee search
  const [allEmpOpen, setAllEmpOpen] = useState(false); // first 3 mattum, "Show all" pannaa ellaam

  // Statistics (dark green card) — ippo irukkura card filters + counts dhaan; click pannaa adhe filter
  const statCards = tab === "tickets" ? TICKET_CARDS : tab === "bookings" ? BOOKING_CARDS : tab === "fit" ? FIT_CARDS : [];
  const statCount = tab === "tickets" ? tCount : tab === "bookings" ? bCount : fCount;
  const STAT_DOT = { sky: "#3B82F6", blue: "#3B82F6", violet: "#8B5CF6", purple: "#A855F7", amber: "#F59E0B", yellow: "#EAB308", green: "#22A05B", red: "#EF4444", rose: "#F43F5E", orange: "#F97316", gray: "#94A3B8", slate: "#94A3B8" };
  const statDot = (c) => STAT_DOT[(c.cls.match(/text-([a-z]+)-/) || [])[1]] || "#CBD5E1";
  const doneKeys = tab === "tickets" ? ["close"] : tab === "fit" ? ["Accepted", "Closed"] : ["active", "completed"];
  const doneLabel = tab === "tickets" ? "closed" : tab === "fit" ? "accepted" : "active + completed";
  const statTotal = statCards.length ? statCount("") : 0;
  const donePct = statTotal ? Math.round((doneKeys.reduce((n, k) => n + statCount(k), 0) / statTotal) * 100) : 0;
  const showStats = statCards.length > 0 && !(tab === "tickets" && view === "Edits") && !loading && !!list;
  const periodText = from || to ? `${from ? fmtDate(from) : "Start"} – ${to ? fmtDate(to) : "Today"}` : "All time";
  const q2s = q2.trim().toLowerCase();
  const empList = employees.filter((e) => !q2s || [e.name, e.employeeId, e.role].some((x) => String(x || "").toLowerCase().includes(q2s)));
  const EMP_FIRST = 3;
  const empHidden = !q2s && !allEmpOpen ? Math.max(0, empList.length - EMP_FIRST) : 0;
  // Collapse aanaalum select panna employee eppovum theriyanum
  const empShown = empHidden ? [...empList.slice(0, EMP_FIRST), ...empList.slice(EMP_FIRST).filter((e) => e.key === emp)] : empList;
  const fieldCls = "block h-9 w-full rounded-[10px] border border-[#E1E7E3] bg-white px-3 text-[13px] text-slate-800 placeholder:text-[#8A968F] focus:border-[#1F5A40] focus:outline-none focus:ring-2 focus:ring-[#1F5A40]/10";

  return (
    <div className="w-full min-w-0 max-w-7xl flex-1 p-3 pt-16 sm:p-5 sm:pt-16 lg:pt-6">
      <style>{FR_CSS}</style>
      {/* ── Page title ── */}
      {/* Title center la — mobile la hamburger menu mela overlap aagaadhu */}
      <header className="relative mb-5 flex flex-col items-center gap-3 text-center lg:block">
        <div className="mx-auto max-w-xl px-12 lg:px-0">
          <h1 className="text-[22px] font-bold tracking-tight text-[#16221D] sm:text-2xl">{title}</h1>
          <p className="mt-1 text-[13.5px] text-[#66736D]">{subtitle}</p>
        </div>
        <div className="flex justify-center gap-2 lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2">
          <button type="button" onClick={clearFilters} disabled={!filtersOn}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40">
            Clear filters
          </button>
          <button type="button" onClick={refreshAll} disabled={loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#2F8F5B] px-4 text-[12.5px] font-semibold text-white hover:bg-[#277A4D] disabled:cursor-not-allowed disabled:opacity-60">
            <svg viewBox="0 0 24 24" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" /></svg>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </header>

      <div className="grid gap-5">
        {/* ── Filters bar (mela) ── */}
        <section className="min-w-0 rounded-2xl border border-[#E4EAE6] bg-white p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-auto">
              <p className="mb-1.5 text-[11.5px] font-semibold text-[#7A8781]">Period</p>
              <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[#F2F5F3] p-1 min-[420px]:grid-cols-4" role="radiogroup" aria-label="Period">
                {PRESETS.map((p) => (
                  <button key={p.key} type="button" role="radio" aria-checked={preset === p.key} onClick={() => { setPreset(p.key); setRange(p.range()); }}
                    className={`whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-semibold transition ${preset === p.key ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(14,59,44,.14)]" : "text-[#56635D] hover:text-[#1F5A40]"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
              <label className="min-w-0 text-[11.5px] font-semibold text-[#7A8781] sm:w-36">From
                <input type="date" value={from} max={to || undefined} onChange={(e) => { setPreset(""); setRange([e.target.value, to]); }} className={`mt-1.5 px-2 text-xs ${fieldCls}`} />
              </label>
              <label className="min-w-0 text-[11.5px] font-semibold text-[#7A8781] sm:w-36">To
                <input type="date" value={to} min={from || undefined} onChange={(e) => { setPreset(""); setRange([from, e.target.value]); }} className={`mt-1.5 px-2 text-xs ${fieldCls}`} />
              </label>
            </div>
            <label className="min-w-0 flex-1 text-[11.5px] font-semibold text-[#7A8781] sm:min-w-[12rem]">Employees · {employees.length}
              <input value={q2} onChange={(e) => setQ2(e.target.value)} placeholder="Find employee" className={`mt-1.5 font-normal ${fieldCls}`} />
            </label>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-1.5 border-t border-[#EEF2EF] pb-0.5 pt-3 xl:flex xl:flex-wrap">
            {[{ key: "*", name: "All employees", role: "Everyone together", status: "Active" }, ...empShown].map((e) => {
              const on = emp === e.key;
              const isAll = e.key === "*";
              return (
                <button key={e.key} type="button" onClick={() => setEmp(e.key)} aria-pressed={on} title={e.name}
                  className={`flex w-full min-w-0 items-center gap-2.5 rounded-xl border py-1.5 pl-1.5 pr-3.5 text-left transition xl:w-auto xl:shrink-0 ${on ? "border-[#BFE0CC] bg-[#EAF5EE]" : "border-[#EEF2EF] hover:bg-[#F5F8F6] xl:border-transparent"}`}>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${isAll ? "bg-[#EEF2EF] text-[#56635D]" : avTone(e.name)}`} aria-hidden="true">{isAll ? "All" : initials(e.name)}</span>
                  <span className="min-w-0 flex-1 xl:max-w-[12rem]">
                    <span className={`block truncate text-[13px] font-semibold ${isAll ? "" : "capitalize"} ${on ? "text-[#1F5A40]" : "text-[#16221D]"}`}>{isAll ? e.name : String(e.name || "").toLowerCase()}</span>
                    <span className="block truncate text-[11px] text-[#83908A]">{isAll ? e.role : [e.employeeId, e.role].filter(Boolean).join(" · ")}{e.status && e.status !== "Active" ? ` · ${e.status}` : ""}</span>
                  </span>
                </button>
              );
            })}
            {!empList.length && q2s && <p className="px-2 py-2 text-xs text-[#83908A]">No employee matches “{q2.trim()}”.</p>}
            {!q2s && empList.length > EMP_FIRST && (
              <button type="button" onClick={() => setAllEmpOpen((o) => !o)} aria-expanded={allEmpOpen}
                className="flex w-full items-center justify-center gap-1.5 self-center rounded-xl border border-dashed border-[#BFD3C7] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#1F5A40] hover:bg-[#F1F8F4] xl:w-auto xl:shrink-0">
                {allEmpOpen ? "Show less" : `Show all · ${empHidden} more`}
                <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${allEmpOpen ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true"><path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" /></svg>
              </button>
            )}
          </div>
        </section>

        {/* ── Right side ── */}
        <main className="min-w-0">
      {!emp ? null : (
        <>
          {/* ── Statistics card ── */}
          <section className="relative mb-5 overflow-hidden rounded-[20px] border border-[#DCEBE2] bg-[#F1F8F4] px-5 pt-5 text-[#16221D] sm:px-6">
            <span className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[#CFE6D8]" aria-hidden="true" />
            <span className="pointer-events-none absolute -top-8 right-8 h-40 w-40 rounded-full border border-[#DCEEE3]" aria-hidden="true" />
            <div className="relative flex flex-wrap items-center gap-4">
              <span className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full text-base font-bold ${ALL ? "bg-white text-[#2F6B4F] ring-1 ring-[#CFE6D8]" : "bg-white text-[#2F6B4F] ring-1 ring-[#CFE6D8]"}`} aria-hidden="true">
                {ALL ? "All" : initials(me?.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[19px] font-semibold capitalize tracking-tight">{ALL ? <span className="normal-case">All employees</span> : String(me?.name || "").toLowerCase()}</p>
                <p className="mt-0.5 truncate text-[12.5px] text-[#5E7268]">{ALL ? "Pick an employee above to see only theirs" : [me?.employeeId, me?.role, me?.status && me.status !== "Active" ? me.status : ""].filter(Boolean).join(" · ")} · {periodText}</p>
              </div>
              {tabs.length > 1 && (
                <div className="flex w-full flex-wrap gap-1 rounded-xl bg-[#E2EFE7] p-1 sm:w-auto sm:flex-nowrap sm:overflow-x-auto" role="tablist">
                  {tabs.map((k) => (
                    <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                      className={`flex-1 whitespace-nowrap rounded-[9px] px-3.5 py-1.5 text-[12.5px] font-semibold transition sm:flex-none ${tab === k ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(31,90,64,.15)]" : "text-[#5E7268] hover:text-[#1F5A40]"}`}>
                      {k === "tickets" ? "Tickets" : k === "bookings" ? "Tour bookings" : k === "tasks" ? "Tasks" : "FIT"}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {showStats ? (
              <div className="relative mt-5 grid grid-cols-2 border-t border-[#DCEBE2] sm:grid-cols-4 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
                {statCards.map((c, i) => {
                  const on = card === c.key;
                  const first = i === 0;
                  return (
                    <button key={c.label} type="button" onClick={() => setCard(c.key)} aria-pressed={on} title={c.label}
                      className={`relative min-w-0 px-4 pb-4 pt-4 text-left transition hover:bg-white/60 ${first ? "col-span-2 sm:col-span-1 lg:pl-0" : "border-l border-[#DCEBE2]"} ${first ? "" : ""}`}>
                      <span className="flex items-center gap-1.5 truncate text-xs text-[#5E7268]">
                        {!first && <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: statDot(c) }} aria-hidden="true" />}
                        <span className="truncate">{first ? `Total ${tab === "tickets" ? "tickets" : tab === "fit" ? "enquiries" : "bookings"}` : c.label.replace(/\s*\(.*\)$/, "")}</span>
                      </span>
                      <span className="mt-1.5 block text-[28px] font-bold leading-tight tracking-tight tabular-nums text-[#16221D]">{statCount(c.key)}</span>
                      {first && (
                        <>
                          <span className="mt-2 block h-1 overflow-hidden rounded-full bg-[#DCEBE2]"><span className="block h-full rounded-full bg-[#4FA77A]" style={{ width: `${donePct}%` }} /></span>
                          <span className="mt-1.5 block text-[11.5px] text-[#5E7268]">{donePct}% {doneLabel}</span>
                        </>
                      )}
                      {on && <span className={`absolute bottom-0 h-[3px] rounded-t bg-[#2F8F5B] ${first ? "left-4 right-4 lg:left-0" : "left-4 right-4"}`} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            ) : <div className="h-5" />}
          </section>

          {/* ── Views (ticket page / FIT page maadhiri) ── */}
          {((!ALL && (tab === "tickets" || tab === "fit")) || (ALL && tab === "tickets")) && (
            <div className="mb-3 flex flex-wrap gap-0.5 rounded-[10px] bg-[#E9EEEB] p-1 sm:inline-flex">
              {(tab === "tickets" ? (ALL ? ALL_TICKET_VIEWS : TICKET_VIEWS) : FIT_VIEWS).map((v) => (
                <button key={v.key} type="button" onClick={() => setView(v.key)}
                  className={`whitespace-nowrap rounded-[7px] px-3 py-1.5 text-xs font-semibold transition ${view === v.key ? "bg-white text-[#1F5A40] shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-[#66736D] hover:text-[#1F5A40]"}`}>
                  {String(v.label).replace(/^[^A-Za-z]+/, "")}
                </button>
              ))}
            </div>
          )}
          {!ALL && tab === "fit" && (
            <p className="-mt-1 mb-3 text-xs text-[#66736D]">{FIT_VIEWS.find((v) => v.key === view)?.hint}</p>
          )}

          {/* ── Edit history (oru employee) ── */}
          {tab === "tasks" ? (
            <TaskAnalyticsTab
              backendUrl={backendUrl}
              aToken={aToken}
              staffId={ALL ? "" : me?.staffId || ""}
              staffLabel={me?.name || ""}
              from={from}
              to={to}
              refreshKey={refreshKey}
              onPickEmployee={(sid) => {
                const e = employees.find((x) => String(x.staffId) === String(sid));
                if (e) setEmp(e.key);
                else toast.info("This employee is not in the list above.");
              }}
            />
          ) : tab === "tickets" && view === "Edits" ? (
            <EditHistoryPanel backendUrl={backendUrl} aToken={aToken} staffId={ALL ? "" : me?.staffId} all={ALL} from={from} to={to} refreshKey={refreshKey} />
          ) : loading || !list ? (
            <p className="py-10 text-center text-sm text-gray-500">Loading…</p>
          ) : (
            <>
              {tab === "bookings" && (
                <>
                  <div className="mb-4 grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden rounded-2xl border border-[#E4EAE6] bg-white lg:grid-cols-5 lg:divide-y-0">
                    <Money label="Advance received" value={sum(CB, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.advance?.paid).length} bookings · Active + Completed`} tone="text-green-700" />
                    <Money label="Balance received" value={sum(CB, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} sub={`${CB.filter((b) => countsMoney(b) && b.balance?.paid).length} paid · ${CB.filter((b) => countsMoney(b) && !b.balance?.paid && !b.balance?.adjusted).length} pending`} tone="text-green-700" />
                    <Money label="GV cancellation" value={sum(CB, (b) => b.gvCancellation)} />
                    <Money label="IRCTC cancellation" value={sum(CB, (b) => b.irctcCancellation)} />
                    <Money label="Refund" value={sum(CB, (b) => b.refund)} />
                  </div>
                </>
              )}
              {tab === "fit" && (
                <>
                  <div className="mb-4 grid grid-cols-2 divide-x divide-y divide-slate-100 overflow-hidden rounded-2xl border border-[#E4EAE6] bg-white lg:grid-cols-4 lg:divide-y-0">
                    <Money label="Sales value (accepted)" value={sum(CB.filter((e) => ["Accepted", "Closed"].includes(e.stage)), (e) => e.salesValue)} tone="text-green-700" />
                    <Money label="Cancellation charge" value={sum(CB, (e) => e.cancellationCharge)} sub={`${CB.filter((e) => e.cancellationCharge > 0).length} enquiries`} tone="text-rose-700" />
                    {CB.some((e) => "gvVinoth" in e) && (
                      <>
                        <Money label="GV share" value={sum(CB, (e) => e.gvVinoth)} sub={`${CB.filter((e) => e.gvVinoth > 0).length} enquiries`} tone="text-indigo-700" />
                        <Money label="GV savings" value={sum(CB, (e) => e.gvGiridhar)} sub={`${CB.filter((e) => e.gvGiridhar > 0).length} enquiries`} tone="text-indigo-700" />
                      </>
                    )}
                  </div>
                </>
              )}

              {/* ── List ── */}
              <div className="overflow-hidden rounded-[18px] border border-[#E4EAE6] bg-white">
                <div className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <p className="mr-1 whitespace-nowrap text-[15px] font-semibold text-[#16221D]">{tab === "tickets" ? "Tickets" : tab === "bookings" ? "Tour bookings" : "FIT enquiries"}</p>
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "tickets" ? "Search ticket no, subject, TNR, description" : tab === "bookings" ? "Search TNR, tour, customer" : "Search FIT code, name, place"} className={`w-full min-w-0 basis-full sm:basis-0 sm:flex-1 sm:min-w-[14rem] ${inputCls}`} />
                  {(card || q || anyCol) && <button type="button" onClick={() => { setCard(""); setQ(""); setCf({}); }} className="text-xs font-semibold text-red-600 hover:underline">Clear all</button>}
                  <span className="text-xs text-gray-500">Showing {rows.length}</span>
                  <button
                    type="button"
                    onClick={downloadPdf}
                    disabled={!rows.length}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[#DCE3DF] bg-white px-3.5 text-[12.5px] font-semibold text-[#33413A] hover:border-[#1F5A40] hover:text-[#1F5A40] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                    Download PDF
                  </button>
                </div>
                {rows.length === 0 ? (
                  <p className="px-4 py-10 text-center text-sm text-gray-500">Nothing here.</p>
                ) : tab === "tickets" ? (
                  <>
                    {mobileFilters()}
                    {/* Mobile / tablet — cards */}
                    <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
                      {rows.map((t) => {
                        const open = openId === t._id;
                        return (
                          <li key={t._id} onClick={() => toggleCard(t._id)} aria-expanded={open} className={cardCls(open)}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{t.ticketNo || "—"}</span>
                              <span className="flex flex-wrap items-center justify-end gap-1.5"><Pill s={t.status} /><PrioBadge t={t} /><Chevron open={open} /></span>
                            </div>
                            <p className={`mt-1.5 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{t.subject}</p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-gray-600">
                              <span><span className="text-gray-500">Raised </span>{fmtDate(t.createdAt)}</span>
                              <EtaInline t={t} />
                            </div>
                            {open && (
                              <div className="mt-2.5 space-y-1.5 rounded-xl bg-gray-50 p-3 text-xs">
                                <p><span className="text-gray-500">Type </span><b>{t.queryType || "—"}</b>{t.tnr ? <> · <span className="text-gray-500">TNR </span><b>{t.tnr}</b></> : null}</p>
                                <p><span className="text-gray-500">Raised by </span><b>{t.raisedBy || "—"}</b></p>
                                <p><span className="text-gray-500">Raised to </span><b>{t.raisedTo || "—"}</b></p>
                                <div>
                                  <p className="text-gray-500">Description</p>
                                  <p className="mt-0.5 whitespace-pre-line break-words text-gray-800">{t.description?.trim() || "No description"}</p>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    {/* Desktop mattum — table */}
                    <div className="hidden xl:block">
                      <table className="fr w-full table-fixed text-left text-sm">
                        <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
                          {head("date", "w-[84px]")}{head("ticketNo", "w-28")}{head("ticket")}{head("raisedBy", "w-[16%]")}
                          {head("raisedTo", "w-[12%]")}{head("eta", "w-32")}{head("status", "w-32")}
                        </tr></thead>
                        <tbody>
                          {rows.map((t) => (
                            <tr key={t._id}>
                              <td><DateTile d={t.createdAt} /></td>
                              <td className="px-3 py-3.5"><span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{t.ticketNo || "—"}</span></td>
                              <td className="px-4"><p className="truncate text-[13.5px] font-semibold text-slate-900">{t.subject}</p><p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500"><span className="truncate">{t.queryType}{t.tnr ? ` · TNR ${t.tnr}` : ""}</span><span className="text-slate-300">·</span><PrioBadge t={t} /></p>{t.description?.trim() && <p className="mt-1 line-clamp-2 whitespace-pre-line break-words text-xs text-gray-700" title={t.description.trim()}>{t.description.trim()}</p>}</td>
                              <td className="px-3" title={t.raisedBy}>{t.raisedBy ? <span className="flex min-w-0 items-center gap-2"><span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${avTone(t.raisedBy)}`} aria-hidden="true">{initials(t.raisedBy)}</span><span className="truncate text-[13px] text-slate-800">{t.raisedBy}</span></span> : "—"}</td>
                              <td className="truncate px-3 text-[13px]" title={t.raisedTo}>{t.raisedTo || "—"}</td>
                              <td className="px-3"><EtaCell t={t} /></td>
                              <td className="px-3"><Pill s={t.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : tab === "bookings" ? (
                  <>
                    {mobileFilters("lg")}
                    {/* Mobile / tablet — cards */}
                    <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
                      {rows.map((b, i) => {
                        const id = `${b.tnr}-${i}`;
                        const open = openId === id;
                        return (
                          <li key={id} onClick={() => toggleCard(id)} aria-expanded={open} className={cardCls(open)}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{b.tnr || "—"}</span>
                              <span className="flex items-center gap-1.5">{b.requestedTr > 0 && <span className="text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</span>}<Pill s={b.state} /><Chevron open={open} /></span>
                            </div>
                            <p className={`mt-1 font-semibold text-gray-900 ${open ? "" : "truncate"}`}>{b.tour}</p>
                            <p className="text-xs text-gray-500">{b.customer || "—"} · {paxOf(b).a} pax{paxExtra(paxOf(b)) ? ` (${paxExtra(paxOf(b))})` : ""} · {fmtDate(b.bookingDate)}{ALL ? ` · ${nameOf(b.empKey)}` : ""}</p>
                            {open && (
                              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
                                <MoneyLine label="Advance" v={b.advance} />
                                <MoneyLine label="Balance" v={b.balance} />
                                <Kv label="GV cancel" v={b.gvCancellation} />
                                <Kv label="IRCTC cancel" v={b.irctcCancellation} />
                                <Kv label="Refund" v={b.refund} />
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    {/* Desktop — compact table (Advance + Balance oru column; GV / IRCTC / Refund oru column) */}
                    <div className="hidden xl:block">
                      <table className="fr w-full table-fixed text-left text-sm">
                        <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
                          {head("tnr", "w-40")}
                          {head("tour")}
                          {ALL && head("by", "w-[14%]")}
                          {head("pax", "w-24")}
                          {head("pay", "w-[20%]")}
                          {head("canc", "w-[15%]")}
                          {head("status", "w-36")}
                        </tr></thead>
                        <tbody>
                          {rows.map((b, i) => (
                            <tr key={`${b.tnr}-${i}`}>
                              <td className="px-3"><span className="flex items-center gap-2.5"><DateTile d={b.bookingDate} /><span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{b.tnr || "—"}</span></span></td>
                              <td className="px-3 py-2.5"><p className="truncate font-semibold text-gray-900" title={b.tour}>{b.tour}</p><p className="truncate text-xs text-gray-500" title={b.customer}>{b.customer || "—"}</p></td>
                              {ALL && <td className="truncate px-3 py-2.5 text-xs font-semibold" title={nameOf(b.empKey)}>{nameOf(b.empKey)}</td>}
                              <td className="px-3 py-2.5"><p className="font-semibold">{paxOf(b).a}</p>{paxOf(b).c > 0 && <p className="text-[11px] text-amber-700">{paxOf(b).c} cancelled</p>}{paxOf(b).r > 0 && <p className="text-[11px] text-red-600">{paxOf(b).r} rejected</p>}</td>
                              <td className="px-3 py-2.5 text-xs"><MoneyLine label="Adv" v={b.advance} /><MoneyLine label="Bal" v={b.balance} /></td>
                              <td className="px-3 py-2.5 text-xs">
                                {b.gvCancellation || b.irctcCancellation || b.refund ? (
                                  <><Kv label="GV" v={b.gvCancellation} /><Kv label="IRCTC" v={b.irctcCancellation} /><Kv label="Refund" v={b.refund} /></>
                                ) : <span className="text-gray-400">—</span>}
                              </td>
                              <td className="px-3"><Pill s={b.state} />{b.requestedTr > 0 && <p className="mt-1 text-[11px] font-semibold text-orange-700">{b.requestedTr} cancel request</p>}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Total — ellaa screen ku um */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-xs sm:grid-cols-3 lg:grid-cols-6">
                      <p className="col-span-2 text-sm font-bold sm:col-span-3 lg:col-span-1">Total · {rows.length} bookings<span className="block text-xs font-semibold text-gray-600">{sum(rows, (b) => paxOf(b).a)} active pax · {sum(rows, (b) => paxOf(b).c)} cancelled · {sum(rows, (b) => paxOf(b).r)} rejected</span></p>
                      <Kv label="Advance paid" v={sum(rows, (b) => (countsMoney(b) && b.advance?.paid ? b.advance.amount : 0))} bold />
                      <Kv label="Balance paid" v={sum(rows, (b) => (countsMoney(b) && b.balance?.paid ? b.balance.amount : 0))} bold />
                      <Kv label="GV cancel" v={sum(rows, (b) => b.gvCancellation)} bold />
                      <Kv label="IRCTC cancel" v={sum(rows, (b) => b.irctcCancellation)} bold />
                      <Kv label="Refund" v={sum(rows, (b) => b.refund)} bold />
                    </div>
                  </>
                ) : (
                  <>
                    {mobileFilters("lg")}
                    {/* Mobile / tablet — cards */}
                    <ul className="grid grid-cols-1 items-start gap-2 bg-slate-50/70 p-3 xl:hidden">
                      {rows.map((e) => {
                        const open = openId === e._id;
                        return (
                          <li key={e._id} onClick={() => toggleCard(e._id)} aria-expanded={open} className={cardCls(open)}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium tabular-nums tracking-wide text-slate-500">{e.fitCode || "—"}</span>
                              <span className="flex items-center gap-1.5"><StagePill s={e.stage} /><Chevron open={open} /></span>
                            </div>
                            <p className="mt-1.5 truncate font-semibold text-gray-900">{e.name}</p>
                            <p className="truncate text-xs text-gray-600"><b className="font-semibold text-slate-800">{e.destination || "—"}</b>{duration(e) ? ` · ${duration(e)}` : ""} · {e.travelDate ? fmtDate(e.travelDate) : "No date"}</p>
                            {open && (
                              <>
                                {e.mobile && <p className="mt-1.5 text-xs text-gray-500">📞 {e.mobile}</p>}
                                <p className="mt-1 text-xs text-gray-600">Raised by <b className="text-gray-900">{raiserName(e)}</b></p>
                                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-gray-50 p-2.5 text-xs sm:grid-cols-3">
                                  <p><span className="text-gray-500">Enquired </span>{fmtDate(e.createdAt)}</p>
                                  {e.pickupDate && <p><span className="text-gray-500">Pickup </span><b className="text-red-600">{fmtDate(e.pickupDate)}</b></p>}
                                  {e.salesValue > 0 && <p><span className="text-gray-500">Sales </span><b className="text-green-700">{inr(e.salesValue)}</b></p>}
                                  {e.cancellationCharge > 0 && <p><span className="text-gray-500">Cancellation </span><b className="text-rose-700">{inr(e.cancellationCharge)}</b></p>}
                                  {e.pax > 0 && <p><span className="text-gray-500">Pax </span>{e.pax}</p>}
                                </div>
                                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                  <ZoneChips zones={e.zones} />
                                  {!ALL && view === "fwdBy" && <span>Forwarded to <b>{fwdNames(e.fwdOut)}</b></span>}
                                  {!ALL && view === "fwdTo" && <span>Forwarded by <b>{fwdNames(e.fwdIn)}</b></span>}
                                  {fitExtra.length > 0 && <span>Currently handled by <b>{ownerName(e)}</b></span>}
                                  {e.lastBy && <span className="text-gray-500">{ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-800">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b></span>}
                                </div>
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    {/* Desktop mattum — table */}
                    <div className="hidden xl:block">
                      <table className="fr w-full table-fixed text-left text-sm">
                        <thead className="text-[11.5px] font-semibold text-slate-500"><tr>
                          {head("code", "w-[17%]")}{head("name", "w-[16%]")}{head("trip")}
                          {visibleCols.filter((id) => ["fto", "fby", "with"].includes(id)).map((id) => head(id, "w-[13%]"))}
                          {head("value", "w-[11%]")}{head("stage", "w-[16%]")}
                        </tr></thead>
                        <tbody>
                          {rows.map((e) => (
                            <tr key={e._id}>
                              <td className="px-3 py-3">
                                <span className="flex items-center gap-2.5"><DateTile d={e.createdAt} /><span className="min-w-0"><span className="block text-xs font-medium tabular-nums tracking-wide text-slate-500">{e.fitCode || "—"}</span>
                                <span className="block truncate text-[11px] text-gray-500" title={raiserName(e)}>by <b className="text-gray-700">{raiserName(e)}</b></span></span></span>
                              </td>
                              <td className="px-3 py-3">
                                <p className="truncate font-semibold text-gray-900" title={e.name}>{e.name || "—"}</p>
                                <p className="truncate text-xs text-gray-500">{[e.mobile, e.pax ? `${e.pax} pax` : ""].filter(Boolean).join(" · ")}</p>
                              </td>
                              <td className="px-3 py-3">
                                <p className="truncate"><b className="font-semibold text-slate-800">{e.destination || "—"}</b><span className="text-xs text-gray-500">{duration(e) ? ` · ${duration(e)}` : ""}</span></p>
                                <p className="truncate text-xs text-gray-600">{e.travelDate ? fmtDate(e.travelDate) : "No date"}{e.pickupDate && <span className="font-semibold text-red-600"> · {fmtDate(e.pickupDate)}</span>}</p>
                                {e.zones?.length > 0 && <div className="mt-1"><ZoneChips zones={e.zones} /></div>}
                              </td>
                              {!ALL && view === "fwdBy" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdOut)}</td>}
                              {!ALL && view === "fwdTo" && <td className="truncate px-3 py-3 text-xs font-semibold">{fwdNames(e.fwdIn)}</td>}
                              {fitExtra.length > 0 && <td className={`truncate px-3 py-3 text-xs font-semibold ${e.ownerKey ? "text-gray-900" : "text-gray-400"}`} title={ownerName(e)}>{ownerName(e)}</td>}
                              <td className="px-3 py-3 text-xs">
                                {e.salesValue || e.cancellationCharge ? (
                                  <>
                                    {e.salesValue > 0 && <p className="font-semibold text-green-700">{inr(e.salesValue)}</p>}
                                    {e.cancellationCharge > 0 && <p className="font-semibold text-rose-700">−{inr(e.cancellationCharge)} <span className="font-normal text-gray-500">cancel</span></p>}
                                  </>
                                ) : <span className="text-gray-400">—</span>}
                              </td>
                              <td className="px-3">
                                <StagePill s={e.stage} />
                                {e.lastBy && (
                                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-gray-500" title={`${ACTION_LABEL[e.lastBy.action] || "Updated"} by ${e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}`}>
                                    {ACTION_LABEL[e.lastBy.action] || "Updated"} by <b className="text-gray-700">{e.lastBy.key ? nameOf(e.lastBy.key) : e.lastBy.name || "—"}</b> · {fmtDate(e.lastBy.at)}
                                  </p>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 border-t-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold">
                      <span>Total · {rows.length} enquiries</span><span className="flex flex-wrap gap-x-4"><span className="text-green-700">Sales value {inr(sum(rows.filter(isSale), (e) => e.salesValue))}</span><span className="text-rose-700">Cancellation {inr(sum(rows, (e) => e.cancellationCharge))}</span></span>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </>
      )}
        </main>
      </div>
    </div>
  );
};

export default EmployeePerformance;
