// // // // // // pages/TaskPlanner/tpShared.jsx — Task Planner pages ku common (API + chinna UI parts)
// // // // // // Admin panel la aToken header; staff site la staffMode interceptor adha stoken ah maathidum.
// // // // // // Backend: tourAdminRoute.js → /api/touradmin/task-planner/...
// // // // // import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// // // // // const AccentCtx = createContext("emerald");
// // // // // import axios from "axios";
// // // // // import { X, Search, Check, ChevronDown } from "lucide-react";
// // // // // import { ToastContainer } from "react-toastify";
// // // // // import "react-toastify/dist/ReactToastify.css";
// // // // // import { TourAdminContext } from "../../context/TourAdminContext";
// // // // // import { IS_STAFF } from "../../staff/staffMode";

// // // // // // Staff site la StaffApp la already ToastContainer irukku — rendu thadava varaama
// // // // // export const PageToasts = () => (IS_STAFF ? null : <ToastContainer position="top-right" autoClose={3000} />);

// // // // // // ─── API ───
// // // // // export const useTpApi = () => {
// // // // //   const { backendUrl, aToken } = useContext(TourAdminContext);
// // // // //   const base = `${backendUrl}/api/touradmin/task-planner`;
// // // // //   const call = useCallback(
// // // // //     async (method, path, body, params) => {
// // // // //       try {
// // // // //         const { data } = await axios({ method, url: base + path, data: body, params, headers: { aToken } });
// // // // //         return data;
// // // // //       } catch (e) {
// // // // //         return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
// // // // //       }
// // // // //     },
// // // // //     [base, aToken],
// // // // //   );
// // // // //   return useMemo(
// // // // //     () => ({
// // // // //       get: (p, params) => call("get", p, undefined, params),
// // // // //       post: (p, b) => call("post", p, b),
// // // // //       put: (p, b) => call("put", p, b),
// // // // //       patch: (p, b) => call("patch", p, b),
// // // // //       del: (p) => call("delete", p),
// // // // //     }),
// // // // //     [call],
// // // // //   );
// // // // // };

// // // // // // ─── Dates ("YYYY-MM-DD" IST strings) ───
// // // // // export const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
// // // // // export const fmtDay = (d, withYear = true) => {
// // // // //   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
// // // // //   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
// // // // //   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// // // // // };
// // // // // // "Fri, 15 Jan" — kizhamai (day) serthu
// // // // // export const fmtDayW = (d, withYear = false) => {
// // // // //   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
// // // // //   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
// // // // //   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// // // // // };
// // // // // export const fmtDateTime = (iso) => {
// // // // //   if (!iso) return "";
// // // // //   const d = new Date(iso);
// // // // //   return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
// // // // // };
// // // // // // "AGRA VARANASI FEB 2027" — costing la irundhu varra tour title
// // // // // const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// // // // // export const tripName = (variantName, day) => {
// // // // //   const m = /^(\d{4})-(\d{2})/.exec(day || "");
// // // // //   return m ? `${variantName} ${MON[Number(m[2]) - 1]} ${m[1]}` : variantName || "";
// // // // // };
// // // // // export const staffName = (s) => (s ? `${s.employeeId ? s.employeeId + " · " : ""}${s.fullName || ""}` : "—");

// // // // // // ─── Layout ───
// // // // // // Ovvoru page kum oru colour
// // // // // export const ACCENTS = {
// // // // //   emerald: { banner: "from-emerald-500 via-teal-500 to-cyan-500", tab: "bg-emerald-600", soft: "bg-emerald-50 text-emerald-700" },
// // // // //   violet: { banner: "from-violet-500 via-purple-500 to-fuchsia-500", tab: "bg-violet-600", soft: "bg-violet-50 text-violet-700" },
// // // // //   sky: { banner: "from-sky-500 via-blue-500 to-indigo-500", tab: "bg-blue-600", soft: "bg-blue-50 text-blue-700" },
// // // // //   amber: { banner: "from-amber-400 via-orange-500 to-rose-500", tab: "bg-orange-500", soft: "bg-orange-50 text-orange-700" },
// // // // //   rose: { banner: "from-rose-500 via-pink-500 to-fuchsia-500", tab: "bg-rose-500", soft: "bg-rose-50 text-rose-700" },
// // // // // };

// // // // // // Colourful palette — month / variant / staff ku (Tailwind full class names)
// // // // // export const PALETTE = [
// // // // //   { bar: "bg-sky-500", head: "bg-sky-50 text-sky-800", chip: "bg-sky-100 text-sky-800", ring: "ring-sky-200", text: "text-sky-700" },
// // // // //   { bar: "bg-violet-500", head: "bg-violet-50 text-violet-800", chip: "bg-violet-100 text-violet-800", ring: "ring-violet-200", text: "text-violet-700" },
// // // // //   { bar: "bg-emerald-500", head: "bg-emerald-50 text-emerald-800", chip: "bg-emerald-100 text-emerald-800", ring: "ring-emerald-200", text: "text-emerald-700" },
// // // // //   { bar: "bg-orange-500", head: "bg-orange-50 text-orange-800", chip: "bg-orange-100 text-orange-800", ring: "ring-orange-200", text: "text-orange-700" },
// // // // //   { bar: "bg-pink-500", head: "bg-pink-50 text-pink-800", chip: "bg-pink-100 text-pink-800", ring: "ring-pink-200", text: "text-pink-700" },
// // // // //   { bar: "bg-teal-500", head: "bg-teal-50 text-teal-800", chip: "bg-teal-100 text-teal-800", ring: "ring-teal-200", text: "text-teal-700" },
// // // // //   { bar: "bg-indigo-500", head: "bg-indigo-50 text-indigo-800", chip: "bg-indigo-100 text-indigo-800", ring: "ring-indigo-200", text: "text-indigo-700" },
// // // // //   { bar: "bg-amber-500", head: "bg-amber-50 text-amber-800", chip: "bg-amber-100 text-amber-800", ring: "ring-amber-200", text: "text-amber-700" },
// // // // //   { bar: "bg-rose-500", head: "bg-rose-50 text-rose-800", chip: "bg-rose-100 text-rose-800", ring: "ring-rose-200", text: "text-rose-700" },
// // // // //   { bar: "bg-cyan-500", head: "bg-cyan-50 text-cyan-800", chip: "bg-cyan-100 text-cyan-800", ring: "ring-cyan-200", text: "text-cyan-700" },
// // // // //   { bar: "bg-lime-500", head: "bg-lime-50 text-lime-800", chip: "bg-lime-100 text-lime-800", ring: "ring-lime-200", text: "text-lime-700" },
// // // // //   { bar: "bg-fuchsia-500", head: "bg-fuchsia-50 text-fuchsia-800", chip: "bg-fuchsia-100 text-fuchsia-800", ring: "ring-fuchsia-200", text: "text-fuchsia-700" },
// // // // // ];
// // // // // export const colorOf = (key) => {
// // // // //   const str = String(key || "");
// // // // //   let h = 0;
// // // // //   for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
// // // // //   return PALETTE[h % PALETTE.length];
// // // // // };
// // // // // export const initials = (name) =>
// // // // //   String(name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// // // // // export const Page = ({ title, subtitle, icon: Icon, accent = "emerald", actions, children }) => {
// // // // //   const a = ACCENTS[accent] || ACCENTS.emerald;
// // // // //   return (
// // // // //     <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
// // // // //       <header className={`relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-r ${a.banner} px-5 py-5 text-white shadow-lg sm:mb-6 sm:px-8 sm:py-6`}>
// // // // //         <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
// // // // //         <span className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
// // // // //         <div className="relative flex flex-wrap items-center justify-between gap-4">
// // // // //           <div className="flex min-w-0 items-center gap-3 sm:gap-4">
// // // // //             {Icon && (
// // // // //               <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/40 backdrop-blur sm:h-14 sm:w-14">
// // // // //                 <Icon size={24} className="sm:h-7 sm:w-7" />
// // // // //               </span>
// // // // //             )}
// // // // //             <div className="min-w-0">
// // // // //               <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">{title}</h1>
// // // // //               {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-white/85 sm:text-[14px] sm:leading-normal">{subtitle}</p>}
// // // // //             </div>
// // // // //           </div>
// // // // //           {actions}
// // // // //         </div>
// // // // //       </header>
// // // // //       <AccentCtx.Provider value={accent}>{children}</AccentCtx.Provider>
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // export const Card = ({ title, subtitle, right, children, className = "" }) => (
// // // // //   <section className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:p-6 ${className}`}>
// // // // //     {(title || right) && (
// // // // //       <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
// // // // //         <div>
// // // // //           {title && <h2 className="text-[17px] font-bold text-gray-900">{title}</h2>}
// // // // //           {subtitle && <p className="mt-0.5 text-[13px] text-gray-500">{subtitle}</p>}
// // // // //         </div>
// // // // //         {right}
// // // // //       </div>
// // // // //     )}
// // // // //     {children}
// // // // //   </section>
// // // // // );

// // // // // // Pill tabs — page colour la
// // // // // export const Tabs = ({ tabs, value, onChange }) => {
// // // // //   const a = ACCENTS[useContext(AccentCtx)] || ACCENTS.emerald;
// // // // //   return (
// // // // //     <div className="mb-5 flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-gray-200 sm:mb-6 sm:flex-nowrap sm:gap-2 sm:overflow-x-auto" role="tablist">
// // // // //       {tabs.map((t) => {
// // // // //         const on = value === t.key;
// // // // //         const Icon = t.icon;
// // // // //         return (
// // // // //           <button
// // // // //             key={t.key}
// // // // //             type="button"
// // // // //             role="tab"
// // // // //             aria-selected={on}
// // // // //             onClick={() => onChange(t.key)}
// // // // //             className={`inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors sm:flex-none sm:shrink-0 sm:px-4 sm:text-[14.5px] ${
// // // // //               on ? `${a.tab} text-white shadow-md` : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
// // // // //             }`}
// // // // //           >
// // // // //             {Icon && <Icon size={17} />}
// // // // //             {t.label}
// // // // //             {t.count !== undefined && (
// // // // //               <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold ${on ? "bg-white/25 text-white" : "bg-gray-100 text-gray-600"}`}>{t.count}</span>
// // // // //             )}
// // // // //           </button>
// // // // //         );
// // // // //       })}
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // // Colour stat tile
// // // // // export const Stat = ({ label, value, tone = "sky" }) => {
// // // // //   const t = {
// // // // //     sky: "from-sky-500 to-blue-500",
// // // // //     green: "from-emerald-500 to-green-500",
// // // // //     gray: "from-slate-400 to-slate-500",
// // // // //     red: "from-rose-500 to-red-500",
// // // // //     violet: "from-violet-500 to-purple-500",
// // // // //     amber: "from-amber-400 to-orange-500",
// // // // //   }[tone];
// // // // //   return (
// // // // //     <div className={`rounded-2xl bg-gradient-to-br ${t} px-4 py-3 text-white shadow-sm`}>
// // // // //       <p className="text-[24px] font-bold leading-none">{value}</p>
// // // // //       <p className="mt-1 text-[12.5px] font-medium text-white/90">{label}</p>
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // export const Field = ({ label, hint, children }) => (
// // // // //   <label className="block">
// // // // //     <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
// // // // //     {children}
// // // // //     {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
// // // // //   </label>
// // // // // );

// // // // // export const inputCls =
// // // // //   "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-[14px] text-gray-800 outline-none transition-shadow focus:border-green-500 focus:ring-4 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500";

// // // // // export const Btn = ({ kind = "primary", className = "", ...p }) => {
// // // // //   const k = {
// // // // //     primary: "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300",
// // // // //     light: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:text-gray-400",
// // // // //     danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
// // // // //     ghostDanger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
// // // // //     blue: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
// // // // //   }[kind];
// // // // //   return (
// // // // //     <button
// // // // //       type="button"
// // // // //       {...p}
// // // // //       className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed ${k} ${className}`}
// // // // //     />
// // // // //   );
// // // // // };

// // // // // const BADGE = {
// // // // //   green: "bg-green-50 text-green-700 ring-green-200",
// // // // //   red: "bg-red-50 text-red-700 ring-red-200",
// // // // //   amber: "bg-amber-50 text-amber-800 ring-amber-200",
// // // // //   blue: "bg-blue-50 text-blue-700 ring-blue-200",
// // // // //   gray: "bg-gray-100 text-gray-600 ring-gray-200",
// // // // //   violet: "bg-violet-50 text-violet-700 ring-violet-200",
// // // // // };
// // // // // const DOT = { green: "bg-green-500", red: "bg-red-500", amber: "bg-amber-500", blue: "bg-blue-500", gray: "bg-gray-400", violet: "bg-violet-500" };
// // // // // export const Badge = ({ color = "gray", dot = false, children }) => (
// // // // //   <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${BADGE[color]}`}>
// // // // //     {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT[color]}`} aria-hidden="true" />}
// // // // //     {children}
// // // // //   </span>
// // // // // );

// // // // // // Costing / tour status
// // // // // export const TRIP_STATUS = {
// // // // //   Available: { color: "green", label: "Available" },
// // // // //   "Booking Closed": { color: "blue", label: "Booking closed" },
// // // // //   Unavailable: { color: "amber", label: "Unavailable" },
// // // // //   Cancelled: { color: "red", label: "Cancelled" },
// // // // //   "Not linked": { color: "gray", label: "No tour yet" },
// // // // //   "Tour deleted": { color: "gray", label: "Tour deleted" },
// // // // // };
// // // // // export const TripStatus = ({ status }) => {
// // // // //   const s = TRIP_STATUS[status] || { color: "gray", label: status || "—" };
// // // // //   return <Badge color={s.color} dot>{s.label}</Badge>;
// // // // // };

// // // // // export const Empty = ({ children }) => <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 px-4 py-12 text-center text-[14px] text-gray-500">{children}</div>;
// // // // // export const Loading = () => <div className="py-10 text-center text-[14px] text-gray-500">Loading…</div>;

// // // // // // ─── Modal ───
// // // // // export const Modal = ({ title, onClose, children, footer }) => {
// // // // //   useEffect(() => {
// // // // //     const onKey = (e) => e.key === "Escape" && onClose();
// // // // //     window.addEventListener("keydown", onKey);
// // // // //     return () => window.removeEventListener("keydown", onKey);
// // // // //   }, [onClose]);
// // // // //   return (
// // // // //     <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
// // // // //       <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
// // // // //         <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
// // // // //           <h3 className="text-[17px] font-bold text-gray-900">{title}</h3>
// // // // //           <button type="button" onClick={onClose} className="rounded-full p-1 text-gray-500 hover:bg-gray-100" aria-label="Close">
// // // // //             <X size={20} />
// // // // //           </button>
// // // // //         </div>
// // // // //         <div className="space-y-4 px-5 py-4">{children}</div>
// // // // //         {footer && <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</div>}
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // // ─── Staff multi-select (search + checkboxes) — ID + name ───
// // // // // export const StaffMultiSelect = ({ staff, value, onChange, placeholder = "Select employees" }) => {
// // // // //   const [open, setOpen] = useState(false);
// // // // //   const [q, setQ] = useState("");
// // // // //   const box = useRef(null);
// // // // //   useEffect(() => {
// // // // //     const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // // // //     document.addEventListener("mousedown", close);
// // // // //     return () => document.removeEventListener("mousedown", close);
// // // // //   }, []);
// // // // //   const picked = new Set(value);
// // // // //   const shown = staff.filter((s) => `${s.employeeId} ${s.fullName} ${s.designation}`.toLowerCase().includes(q.trim().toLowerCase()));
// // // // //   const toggle = (id) => onChange(picked.has(id) ? value.filter((v) => v !== id) : [...value, id]);
// // // // //   const names = staff.filter((s) => picked.has(s._id));
// // // // //   return (
// // // // //     <div className="relative" ref={box}>
// // // // //       <button type="button" onClick={() => setOpen((o) => !o)} className={`${inputCls} flex items-center justify-between text-left`} aria-expanded={open}>
// // // // //         <span className={`truncate ${names.length ? "text-gray-800" : "text-gray-400"}`}>
// // // // //           {names.length ? `${names.slice(0, 2).map((s) => s.fullName).join(", ")}${names.length > 2 ? ` + ${names.length - 2} more` : ""}` : placeholder}
// // // // //         </span>
// // // // //         <ChevronDown size={18} className="shrink-0 text-gray-500" />
// // // // //       </button>
// // // // //       {open && (
// // // // //         <div className="absolute z-30 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-xl">
// // // // //           <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
// // // // //             <Search size={16} className="text-gray-400" />
// // // // //             <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or name" className="w-full text-[14px] outline-none" />
// // // // //           </div>
// // // // //           <ul className="max-h-64 overflow-y-auto py-1">
// // // // //             {shown.map((s) => (
// // // // //               <li key={s._id}>
// // // // //                 <button type="button" onClick={() => toggle(s._id)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gray-50">
// // // // //                   <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${picked.has(s._id) ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>
// // // // //                     {picked.has(s._id) && <Check size={14} />}
// // // // //                   </span>
// // // // //                   <span className="w-20 shrink-0 font-mono text-[12.5px] text-gray-500">{s.employeeId || "—"}</span>
// // // // //                   <span className="min-w-0 flex-1 truncate text-[14px] text-gray-800">{s.fullName}</span>
// // // // //                   {s.designation && <span className="hidden truncate text-[12px] text-gray-400 sm:block">{s.designation}</span>}
// // // // //                 </button>
// // // // //               </li>
// // // // //             ))}
// // // // //             {!shown.length && <li className="px-3 py-4 text-center text-[13px] text-gray-500">No employees found.</li>}
// // // // //           </ul>
// // // // //           <div className="flex items-center justify-between border-t border-gray-100 px-3 py-2 text-[13px]">
// // // // //             <button type="button" className="font-semibold text-gray-500 hover:text-gray-800" onClick={() => onChange([])}>
// // // // //               Clear
// // // // //             </button>
// // // // //             <span className="text-gray-500">{value.length} selected</span>
// // // // //             <button type="button" className="font-semibold text-green-700" onClick={() => setOpen(false)}>
// // // // //               Done
// // // // //             </button>
// // // // //           </div>
// // // // //         </div>
// // // // //       )}
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // // Checkbox dropdown — pala option select pannalaam (Tour Costing filter la)
// // // // // export function CheckPick({ allText, label, options, value, onChange, className = "" }) {
// // // // //   const [open, setOpen] = useState(false);
// // // // //   const box = useRef(null);
// // // // //   useEffect(() => {
// // // // //     if (!open) return undefined;
// // // // //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // // // //     const esc = (e) => e.key === "Escape" && setOpen(false);
// // // // //     document.addEventListener("mousedown", off);
// // // // //     document.addEventListener("keydown", esc);
// // // // //     return () => {
// // // // //       document.removeEventListener("mousedown", off);
// // // // //       document.removeEventListener("keydown", esc);
// // // // //     };
// // // // //   }, [open]);
// // // // //   const picked = options.filter((o) => value.includes(o.value));
// // // // //   const text = !picked.length ? allText : picked.length === 1 ? picked[0].text : `${picked.length} ${label} selected`;
// // // // //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// // // // //   return (
// // // // //     <div className={`relative ${className}`} ref={box}>
// // // // //       <button
// // // // //         type="button"
// // // // //         onClick={() => setOpen(!open)}
// // // // //         aria-haspopup="listbox"
// // // // //         aria-expanded={open}
// // // // //         className={`${inputCls} flex items-center justify-between gap-2 text-left`}
// // // // //       >
// // // // //         <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
// // // // //         <ChevronDown size={16} className="shrink-0 text-gray-500" />
// // // // //       </button>
// // // // //       {open && (
// // // // //         <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[260px] overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
// // // // //           {options.map((o) => (
// // // // //             <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
// // // // //               <input type="checkbox" className="h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// // // // //               {o.text}
// // // // //             </label>
// // // // //           ))}
// // // // //           {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">Nothing to pick.</p>}
// // // // //           <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
// // // // //             <button type="button" className="text-emerald-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
// // // // //             <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
// // // // //           </div>
// // // // //         </div>
// // // // //       )}
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // // Sales dashboard maadhiri — type pannaa list, click pannaa select (keela chip aa varum)
// // // // // export function SearchPick({ options, value, onChange, placeholder = "Search tour...", disabled = false, className = "" }) {
// // // // //   const [q, setQ] = useState("");
// // // // //   const [open, setOpen] = useState(false);
// // // // //   const box = useRef(null);
// // // // //   useEffect(() => {
// // // // //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // // // //     document.addEventListener("mousedown", off);
// // // // //     return () => document.removeEventListener("mousedown", off);
// // // // //   }, []);
// // // // //   const term = q.trim().toLowerCase();
// // // // //   const res = options.filter((o) => !term || `${o.text} ${o.sub || ""}`.toLowerCase().includes(term));
// // // // //   const add = (list) => onChange([...new Set([...value, ...list])]);
// // // // //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// // // // //   const allOn = res.length > 0 && res.every((o) => value.includes(o.value));
// // // // //   return (
// // // // //     <div className={`relative min-w-[220px] flex-1 ${className}`} ref={box}>
// // // // //       <Search size={16} className="pointer-events-none absolute left-3.5 top-[23px] -translate-y-1/2 text-gray-400" />
// // // // //       <input
// // // // //         className={`${inputCls} pl-10`}
// // // // //         placeholder={placeholder}
// // // // //         value={q}
// // // // //         disabled={disabled}
// // // // //         onChange={(e) => (setQ(e.target.value), setOpen(true))}
// // // // //         onFocus={() => setOpen(true)}
// // // // //         onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
// // // // //       />
// // // // //       {open && !disabled && (
// // // // //         <div role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-200">
// // // // //           {!res.length ? (
// // // // //             <p className="px-4 py-3 text-[13px] text-gray-500">Nothing matches.</p>
// // // // //           ) : (
// // // // //             <>
// // // // //               {/* Checkbox — click pannaa tick / untick, list open-aave irukkum (pala select pannalaam) */}
// // // // //               <label className="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-4 py-2 text-[13px] font-semibold text-emerald-700 hover:bg-emerald-50">
// // // // //                 <input
// // // // //                   type="checkbox"
// // // // //                   className="h-4 w-4 shrink-0 accent-emerald-600"
// // // // //                   checked={allOn}
// // // // //                   onChange={() => (allOn ? onChange(value.filter((x) => !res.some((o) => o.value === x))) : add(res.map((o) => o.value)))}
// // // // //                 />
// // // // //                 Select all ({res.length})
// // // // //               </label>
// // // // //               {res.map((o) => (
// // // // //                 <label key={o.value} className={`flex cursor-pointer items-start gap-3 px-4 py-2 hover:bg-gray-50 ${value.includes(o.value) ? "bg-emerald-50/60" : ""}`}>
// // // // //                   <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// // // // //                   <span>
// // // // //                     <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
// // // // //                     {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
// // // // //                   </span>
// // // // //                 </label>
// // // // //               ))}
// // // // //             </>
// // // // //           )}
// // // // //         </div>
// // // // //       )}
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // // Select panna items — chips (× vechu edukkalaam)
// // // // // export function PickChips({ options, value, onChange, allText }) {
// // // // //   if (!value.length)
// // // // //     return (
// // // // //       <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
// // // // //         <ChevronDown size={13} /> {allText}
// // // // //       </span>
// // // // //     );
// // // // //   return value.map((id) => {
// // // // //     const o = options.find((x) => x.value === id);
// // // // //     return (
// // // // //       <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
// // // // //         {o ? o.text : id}
// // // // //         <button type="button" aria-label="Remove" className="grid h-5 w-5 place-items-center rounded-full hover:bg-emerald-100" onClick={() => onChange(value.filter((x) => x !== id))}>
// // // // //           <X size={12} />
// // // // //         </button>
// // // // //       </span>
// // // // //     );
// // // // //   });
// // // // // }


// // // // // pages/TaskPlanner/tpShared.jsx — Task Planner pages ku common (API + chinna UI parts)
// // // // // Admin panel la aToken header; staff site la staffMode interceptor adha stoken ah maathidum.
// // // // // Backend: tourAdminRoute.js → /api/touradmin/task-planner/...
// // // // import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// // // // const AccentCtx = createContext("emerald");
// // // // import axios from "axios";
// // // // import { X, Search, Check, ChevronDown } from "lucide-react";
// // // // import { ToastContainer } from "react-toastify";
// // // // import "react-toastify/dist/ReactToastify.css";
// // // // import { TourAdminContext } from "../../context/TourAdminContext";
// // // // import { IS_STAFF } from "../../staff/staffMode";

// // // // // Staff site la StaffApp la already ToastContainer irukku — rendu thadava varaama
// // // // export const PageToasts = () => (IS_STAFF ? null : <ToastContainer position="top-right" autoClose={3000} />);

// // // // // ─── API ───
// // // // export const useTpApi = () => {
// // // //   const { backendUrl, aToken } = useContext(TourAdminContext);
// // // //   const base = `${backendUrl}/api/touradmin/task-planner`;
// // // //   const call = useCallback(
// // // //     async (method, path, body, params) => {
// // // //       try {
// // // //         const { data } = await axios({ method, url: base + path, data: body, params, headers: { aToken } });
// // // //         return data;
// // // //       } catch (e) {
// // // //         return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
// // // //       }
// // // //     },
// // // //     [base, aToken],
// // // //   );
// // // //   return useMemo(
// // // //     () => ({
// // // //       get: (p, params) => call("get", p, undefined, params),
// // // //       post: (p, b) => call("post", p, b),
// // // //       put: (p, b) => call("put", p, b),
// // // //       patch: (p, b) => call("patch", p, b),
// // // //       del: (p) => call("delete", p),
// // // //     }),
// // // //     [call],
// // // //   );
// // // // };

// // // // // ─── Dates ("YYYY-MM-DD" IST strings) ───
// // // // export const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
// // // // export const fmtDay = (d, withYear = true) => {
// // // //   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
// // // //   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
// // // //   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// // // // };
// // // // // "Fri, 15 Jan" — kizhamai (day) serthu
// // // // export const fmtDayW = (d, withYear = false) => {
// // // //   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
// // // //   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
// // // //   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// // // // };
// // // // export const fmtDateTime = (iso) => {
// // // //   if (!iso) return "";
// // // //   const d = new Date(iso);
// // // //   return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
// // // // };
// // // // // "AGRA VARANASI FEB 2027" — costing la irundhu varra tour title
// // // // const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// // // // export const tripName = (variantName, day) => {
// // // //   const m = /^(\d{4})-(\d{2})/.exec(day || "");
// // // //   // Pazhaya tour title la already maasam + varusham irundhaa (eg. "KASHI YATRA OCT 2026") thirumba podaadhu
// // // //   if (/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[-,]?\s*\d{4}\s*$/i.test(String(variantName || "").trim())) return variantName;
// // // //   return m ? `${variantName} ${MON[Number(m[2]) - 1]} ${m[1]}` : variantName || "";
// // // // };
// // // // export const staffName = (s) => (s ? `${s.employeeId ? s.employeeId + " · " : ""}${s.fullName || ""}` : "—");

// // // // // ─── Layout ───
// // // // // Ovvoru page kum oru colour
// // // // export const ACCENTS = {
// // // //   emerald: { banner: "from-emerald-500 via-teal-500 to-cyan-500", tab: "bg-emerald-600", soft: "bg-emerald-50 text-emerald-700" },
// // // //   violet: { banner: "from-violet-500 via-purple-500 to-fuchsia-500", tab: "bg-violet-600", soft: "bg-violet-50 text-violet-700" },
// // // //   sky: { banner: "from-sky-500 via-blue-500 to-indigo-500", tab: "bg-blue-600", soft: "bg-blue-50 text-blue-700" },
// // // //   amber: { banner: "from-amber-400 via-orange-500 to-rose-500", tab: "bg-orange-500", soft: "bg-orange-50 text-orange-700" },
// // // //   rose: { banner: "from-rose-500 via-pink-500 to-fuchsia-500", tab: "bg-rose-500", soft: "bg-rose-50 text-rose-700" },
// // // // };

// // // // // Colourful palette — month / variant / staff ku (Tailwind full class names)
// // // // export const PALETTE = [
// // // //   { bar: "bg-sky-500", head: "bg-sky-50 text-sky-800", chip: "bg-sky-100 text-sky-800", ring: "ring-sky-200", text: "text-sky-700" },
// // // //   { bar: "bg-violet-500", head: "bg-violet-50 text-violet-800", chip: "bg-violet-100 text-violet-800", ring: "ring-violet-200", text: "text-violet-700" },
// // // //   { bar: "bg-emerald-500", head: "bg-emerald-50 text-emerald-800", chip: "bg-emerald-100 text-emerald-800", ring: "ring-emerald-200", text: "text-emerald-700" },
// // // //   { bar: "bg-orange-500", head: "bg-orange-50 text-orange-800", chip: "bg-orange-100 text-orange-800", ring: "ring-orange-200", text: "text-orange-700" },
// // // //   { bar: "bg-pink-500", head: "bg-pink-50 text-pink-800", chip: "bg-pink-100 text-pink-800", ring: "ring-pink-200", text: "text-pink-700" },
// // // //   { bar: "bg-teal-500", head: "bg-teal-50 text-teal-800", chip: "bg-teal-100 text-teal-800", ring: "ring-teal-200", text: "text-teal-700" },
// // // //   { bar: "bg-indigo-500", head: "bg-indigo-50 text-indigo-800", chip: "bg-indigo-100 text-indigo-800", ring: "ring-indigo-200", text: "text-indigo-700" },
// // // //   { bar: "bg-amber-500", head: "bg-amber-50 text-amber-800", chip: "bg-amber-100 text-amber-800", ring: "ring-amber-200", text: "text-amber-700" },
// // // //   { bar: "bg-rose-500", head: "bg-rose-50 text-rose-800", chip: "bg-rose-100 text-rose-800", ring: "ring-rose-200", text: "text-rose-700" },
// // // //   { bar: "bg-cyan-500", head: "bg-cyan-50 text-cyan-800", chip: "bg-cyan-100 text-cyan-800", ring: "ring-cyan-200", text: "text-cyan-700" },
// // // //   { bar: "bg-lime-500", head: "bg-lime-50 text-lime-800", chip: "bg-lime-100 text-lime-800", ring: "ring-lime-200", text: "text-lime-700" },
// // // //   { bar: "bg-fuchsia-500", head: "bg-fuchsia-50 text-fuchsia-800", chip: "bg-fuchsia-100 text-fuchsia-800", ring: "ring-fuchsia-200", text: "text-fuchsia-700" },
// // // // ];
// // // // export const colorOf = (key) => {
// // // //   const str = String(key || "");
// // // //   let h = 0;
// // // //   for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
// // // //   return PALETTE[h % PALETTE.length];
// // // // };
// // // // export const initials = (name) =>
// // // //   String(name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// // // // export const Page = ({ title, subtitle, icon: Icon, accent = "emerald", actions, children }) => {
// // // //   const a = ACCENTS[accent] || ACCENTS.emerald;
// // // //   return (
// // // //     <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
// // // //       <header className={`relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-r ${a.banner} px-5 py-5 text-white shadow-lg sm:mb-6 sm:px-8 sm:py-6`}>
// // // //         <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
// // // //         <span className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
// // // //         <div className="relative flex flex-wrap items-center justify-between gap-4">
// // // //           <div className="flex min-w-0 items-center gap-3 sm:gap-4">
// // // //             {Icon && (
// // // //               <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/40 backdrop-blur sm:h-14 sm:w-14">
// // // //                 <Icon size={24} className="sm:h-7 sm:w-7" />
// // // //               </span>
// // // //             )}
// // // //             <div className="min-w-0">
// // // //               <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">{title}</h1>
// // // //               {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-white/85 sm:text-[14px] sm:leading-normal">{subtitle}</p>}
// // // //             </div>
// // // //           </div>
// // // //           {actions}
// // // //         </div>
// // // //       </header>
// // // //       <AccentCtx.Provider value={accent}>{children}</AccentCtx.Provider>
// // // //     </div>
// // // //   );
// // // // };

// // // // export const Card = ({ title, subtitle, right, children, className = "" }) => (
// // // //   <section className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:p-6 ${className}`}>
// // // //     {(title || right) && (
// // // //       <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
// // // //         <div>
// // // //           {title && <h2 className="text-[17px] font-bold text-gray-900">{title}</h2>}
// // // //           {subtitle && <p className="mt-0.5 text-[13px] text-gray-500">{subtitle}</p>}
// // // //         </div>
// // // //         {right}
// // // //       </div>
// // // //     )}
// // // //     {children}
// // // //   </section>
// // // // );

// // // // // Pill tabs — page colour la
// // // // export const Tabs = ({ tabs, value, onChange }) => {
// // // //   const a = ACCENTS[useContext(AccentCtx)] || ACCENTS.emerald;
// // // //   return (
// // // //     <div className="mb-5 flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-gray-200 sm:mb-6 sm:flex-nowrap sm:gap-2 sm:overflow-x-auto" role="tablist">
// // // //       {tabs.map((t) => {
// // // //         const on = value === t.key;
// // // //         const Icon = t.icon;
// // // //         return (
// // // //           <button
// // // //             key={t.key}
// // // //             type="button"
// // // //             role="tab"
// // // //             aria-selected={on}
// // // //             onClick={() => onChange(t.key)}
// // // //             className={`inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors sm:flex-none sm:shrink-0 sm:px-4 sm:text-[14.5px] ${
// // // //               on ? `${a.tab} text-white shadow-md` : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
// // // //             }`}
// // // //           >
// // // //             {Icon && <Icon size={17} />}
// // // //             {t.label}
// // // //             {t.count !== undefined && (
// // // //               <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold ${on ? "bg-white/25 text-white" : "bg-gray-100 text-gray-600"}`}>{t.count}</span>
// // // //             )}
// // // //           </button>
// // // //         );
// // // //       })}
// // // //     </div>
// // // //   );
// // // // };

// // // // // Colour stat tile
// // // // export const Stat = ({ label, value, tone = "sky" }) => {
// // // //   const t = {
// // // //     sky: "from-sky-500 to-blue-500",
// // // //     green: "from-emerald-500 to-green-500",
// // // //     gray: "from-slate-400 to-slate-500",
// // // //     red: "from-rose-500 to-red-500",
// // // //     violet: "from-violet-500 to-purple-500",
// // // //     amber: "from-amber-400 to-orange-500",
// // // //   }[tone];
// // // //   return (
// // // //     <div className={`rounded-2xl bg-gradient-to-br ${t} px-4 py-3 text-white shadow-sm`}>
// // // //       <p className="text-[24px] font-bold leading-none">{value}</p>
// // // //       <p className="mt-1 text-[12.5px] font-medium text-white/90">{label}</p>
// // // //     </div>
// // // //   );
// // // // };

// // // // export const Field = ({ label, hint, children }) => (
// // // //   <label className="block">
// // // //     <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
// // // //     {children}
// // // //     {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
// // // //   </label>
// // // // );

// // // // export const inputCls =
// // // //   "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-[14px] text-gray-800 outline-none transition-shadow focus:border-green-500 focus:ring-4 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500";

// // // // export const Btn = ({ kind = "primary", className = "", ...p }) => {
// // // //   const k = {
// // // //     primary: "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300",
// // // //     light: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:text-gray-400",
// // // //     danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
// // // //     ghostDanger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
// // // //     blue: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
// // // //   }[kind];
// // // //   return (
// // // //     <button
// // // //       type="button"
// // // //       {...p}
// // // //       className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed ${k} ${className}`}
// // // //     />
// // // //   );
// // // // };

// // // // const BADGE = {
// // // //   green: "bg-green-50 text-green-700 ring-green-200",
// // // //   red: "bg-red-50 text-red-700 ring-red-200",
// // // //   amber: "bg-amber-50 text-amber-800 ring-amber-200",
// // // //   blue: "bg-blue-50 text-blue-700 ring-blue-200",
// // // //   gray: "bg-gray-100 text-gray-600 ring-gray-200",
// // // //   violet: "bg-violet-50 text-violet-700 ring-violet-200",
// // // // };
// // // // const DOT = { green: "bg-green-500", red: "bg-red-500", amber: "bg-amber-500", blue: "bg-blue-500", gray: "bg-gray-400", violet: "bg-violet-500" };
// // // // export const Badge = ({ color = "gray", dot = false, children }) => (
// // // //   <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${BADGE[color]}`}>
// // // //     {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT[color]}`} aria-hidden="true" />}
// // // //     {children}
// // // //   </span>
// // // // );

// // // // // Costing / tour status
// // // // export const TRIP_STATUS = {
// // // //   Available: { color: "green", label: "Available" },
// // // //   "Booking Closed": { color: "blue", label: "Booking closed" },
// // // //   Unavailable: { color: "amber", label: "Unavailable" },
// // // //   Cancelled: { color: "red", label: "Cancelled" },
// // // //   "Not linked": { color: "gray", label: "No tour yet" },
// // // //   "Tour deleted": { color: "gray", label: "Tour deleted" },
// // // // };
// // // // export const TripStatus = ({ status }) => {
// // // //   const s = TRIP_STATUS[status] || { color: "gray", label: status || "—" };
// // // //   return <Badge color={s.color} dot>{s.label}</Badge>;
// // // // };

// // // // export const Empty = ({ children }) => <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 px-4 py-12 text-center text-[14px] text-gray-500">{children}</div>;
// // // // export const Loading = () => <div className="py-10 text-center text-[14px] text-gray-500">Loading…</div>;

// // // // // ─── Modal ───
// // // // // Popup — × button / Cancel la mattum close aagum. Veliya click pannaalum, Esc press pannaalum close aagaadhu (edit pannum podhu thavari pogaama).
// // // // export const Modal = ({ title, onClose, children, footer }) => {
// // // //   return (
// // // //     <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
// // // //       <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
// // // //         <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
// // // //           <h3 className="text-[17px] font-bold text-gray-900">{title}</h3>
// // // //           <button type="button" onClick={onClose} className="rounded-full p-1 text-gray-500 hover:bg-gray-100" aria-label="Close">
// // // //             <X size={20} />
// // // //           </button>
// // // //         </div>
// // // //         <div className="space-y-4 px-5 py-4">{children}</div>
// // // //         {footer && <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</div>}
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // };

// // // // // ─── Staff multi-select (search + checkboxes) — ID + name ───
// // // // export const StaffMultiSelect = ({ staff, value, onChange, placeholder = "Select employees" }) => {
// // // //   const [open, setOpen] = useState(false);
// // // //   const [up, setUp] = useState(false); // keezha idam illana list mela thirakkum (screen keezha ulla button / bar maraikkaama)
// // // //   const [q, setQ] = useState("");
// // // //   const box = useRef(null);
// // // //   const toggleOpen = () => {
// // // //     if (!open && box.current) {
// // // //       const r = box.current.getBoundingClientRect();
// // // //       const below = window.innerHeight - r.bottom;
// // // //       setUp(below < 380 && r.top > below);
// // // //     }
// // // //     setOpen((o) => !o);
// // // //   };
// // // //   useEffect(() => {
// // // //     const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // // //     document.addEventListener("mousedown", close);
// // // //     return () => document.removeEventListener("mousedown", close);
// // // //   }, []);
// // // //   const picked = new Set(value);
// // // //   const shown = staff.filter((s) => `${s.employeeId} ${s.fullName} ${s.designation}`.toLowerCase().includes(q.trim().toLowerCase()));
// // // //   const toggle = (id) => onChange(picked.has(id) ? value.filter((v) => v !== id) : [...value, id]);
// // // //   const names = staff.filter((s) => picked.has(s._id));
// // // //   return (
// // // //     <div className="relative" ref={box}>
// // // //       <button type="button" onClick={toggleOpen} className={`${inputCls} flex items-center justify-between text-left`} aria-expanded={open}>
// // // //         <span className={`truncate ${names.length ? "text-gray-800" : "text-gray-400"}`}>
// // // //           {names.length ? `${names.slice(0, 2).map((s) => s.fullName).join(", ")}${names.length > 2 ? ` + ${names.length - 2} more` : ""}` : placeholder}
// // // //         </span>
// // // //         <ChevronDown size={18} className="shrink-0 text-gray-500" />
// // // //       </button>
// // // //       {open && (
// // // //         <div className={`absolute z-50 w-full rounded-xl border border-gray-200 bg-white shadow-xl ${up ? "bottom-full mb-1" : "mt-1"}`}>
// // // //           <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
// // // //             <Search size={16} className="text-gray-400" />
// // // //             <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or name" className="w-full text-[14px] outline-none" />
// // // //           </div>
// // // //           <ul className="max-h-64 overflow-y-auto py-1">
// // // //             {shown.map((s) => (
// // // //               <li key={s._id}>
// // // //                 <button type="button" onClick={() => toggle(s._id)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gray-50">
// // // //                   <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${picked.has(s._id) ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>
// // // //                     {picked.has(s._id) && <Check size={14} />}
// // // //                   </span>
// // // //                   <span className="w-20 shrink-0 font-mono text-[12.5px] text-gray-500">{s.employeeId || "—"}</span>
// // // //                   <span className="min-w-0 flex-1 truncate text-[14px] text-gray-800">{s.fullName}</span>
// // // //                   {s.designation && <span className="hidden truncate text-[12px] text-gray-400 sm:block">{s.designation}</span>}
// // // //                 </button>
// // // //               </li>
// // // //             ))}
// // // //             {!shown.length && <li className="px-3 py-4 text-center text-[13px] text-gray-500">No employees found.</li>}
// // // //           </ul>
// // // //           <div className="flex items-center justify-between border-t border-gray-100 px-3 py-2 text-[13px]">
// // // //             <button type="button" className="font-semibold text-gray-500 hover:text-gray-800" onClick={() => onChange([])}>
// // // //               Clear
// // // //             </button>
// // // //             <span className="text-gray-500">{value.length} selected</span>
// // // //             <button type="button" className="font-semibold text-green-700" onClick={() => setOpen(false)}>
// // // //               Done
// // // //             </button>
// // // //           </div>
// // // //         </div>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // };

// // // // // Checkbox dropdown — pala option select pannalaam (Tour Costing filter la)
// // // // export function CheckPick({ allText, label, options, value, onChange, className = "" }) {
// // // //   const [open, setOpen] = useState(false);
// // // //   const box = useRef(null);
// // // //   useEffect(() => {
// // // //     if (!open) return undefined;
// // // //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // // //     const esc = (e) => e.key === "Escape" && setOpen(false);
// // // //     document.addEventListener("mousedown", off);
// // // //     document.addEventListener("keydown", esc);
// // // //     return () => {
// // // //       document.removeEventListener("mousedown", off);
// // // //       document.removeEventListener("keydown", esc);
// // // //     };
// // // //   }, [open]);
// // // //   const picked = options.filter((o) => value.includes(o.value));
// // // //   const text = !picked.length ? allText : picked.length === 1 ? picked[0].text : `${picked.length} ${label} selected`;
// // // //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// // // //   return (
// // // //     <div className={`relative ${className}`} ref={box}>
// // // //       <button
// // // //         type="button"
// // // //         onClick={() => setOpen(!open)}
// // // //         aria-haspopup="listbox"
// // // //         aria-expanded={open}
// // // //         className={`${inputCls} flex items-center justify-between gap-2 text-left`}
// // // //       >
// // // //         <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
// // // //         <ChevronDown size={16} className="shrink-0 text-gray-500" />
// // // //       </button>
// // // //       {open && (
// // // //         <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[260px] overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
// // // //           {options.map((o) => (
// // // //             <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
// // // //               <input type="checkbox" className="h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// // // //               {o.text}
// // // //             </label>
// // // //           ))}
// // // //           {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">Nothing to pick.</p>}
// // // //           <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
// // // //             <button type="button" className="text-emerald-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
// // // //             <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
// // // //           </div>
// // // //         </div>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // }

// // // // // Sales dashboard maadhiri — type pannaa list, click pannaa select (keela chip aa varum)
// // // // export function SearchPick({ options, value, onChange, placeholder = "Search tour...", disabled = false, className = "" }) {
// // // //   const [q, setQ] = useState("");
// // // //   const [open, setOpen] = useState(false);
// // // //   const box = useRef(null);
// // // //   useEffect(() => {
// // // //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // // //     document.addEventListener("mousedown", off);
// // // //     return () => document.removeEventListener("mousedown", off);
// // // //   }, []);
// // // //   const term = q.trim().toLowerCase();
// // // //   const res = options.filter((o) => !term || `${o.text} ${o.sub || ""} ${o.group || ""}`.toLowerCase().includes(term));
// // // //   const add = (list) => onChange([...new Set([...value, ...list])]);
// // // //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// // // //   const allOn = res.length > 0 && res.every((o) => value.includes(o.value));
// // // //   return (
// // // //     <div className={`relative min-w-[220px] flex-1 ${className}`} ref={box}>
// // // //       <Search size={16} className="pointer-events-none absolute left-3.5 top-[23px] -translate-y-1/2 text-gray-400" />
// // // //       <input
// // // //         className={`${inputCls} pl-10`}
// // // //         placeholder={placeholder}
// // // //         value={q}
// // // //         disabled={disabled}
// // // //         onChange={(e) => (setQ(e.target.value), setOpen(true))}
// // // //         onFocus={() => setOpen(true)}
// // // //         onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
// // // //       />
// // // //       {open && !disabled && (
// // // //         <div role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-200">
// // // //           {!res.length ? (
// // // //             <p className="px-4 py-3 text-[13px] text-gray-500">Nothing matches.</p>
// // // //           ) : (
// // // //             <>
// // // //               {/* Checkbox — click pannaa tick / untick, list open-aave irukkum (pala select pannalaam) */}
// // // //               <label className="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-4 py-2 text-[13px] font-semibold text-emerald-700 hover:bg-emerald-50">
// // // //                 <input
// // // //                   type="checkbox"
// // // //                   className="h-4 w-4 shrink-0 accent-emerald-600"
// // // //                   checked={allOn}
// // // //                   onChange={() => (allOn ? onChange(value.filter((x) => !res.some((o) => o.value === x))) : add(res.map((o) => o.value)))}
// // // //                 />
// // // //                 Select all ({res.length})
// // // //               </label>
// // // //               {res.map((o, i) => (
// // // //                 <Fragment key={o.value}>
// // // //                 {/* option la "group" irundhaa — group maarumbodhu heading (eg. New trips / Old trips) */}
// // // //                 {o.group && o.group !== res[i - 1]?.group && (
// // // //                   <p className="sticky top-0 z-10 border-y border-gray-100 bg-gray-50 px-4 py-1.5 text-[12px] font-bold text-gray-600">
// // // //                     {o.group} <span className="font-semibold text-gray-400">· {res.filter((x) => x.group === o.group).length}</span>
// // // //                   </p>
// // // //                 )}
// // // //                 <label className={`flex cursor-pointer items-start gap-3 px-4 py-2 hover:bg-gray-50 ${value.includes(o.value) ? "bg-emerald-50/60" : ""}`}>
// // // //                   <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// // // //                   <span>
// // // //                     <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
// // // //                     {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
// // // //                   </span>
// // // //                 </label>
// // // //                 </Fragment>
// // // //               ))}
// // // //             </>
// // // //           )}
// // // //         </div>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // }

// // // // // Select panna items — chips (× vechu edukkalaam)
// // // // export function PickChips({ options, value, onChange, allText }) {
// // // //   if (!value.length)
// // // //     return (
// // // //       <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
// // // //         <ChevronDown size={13} /> {allText}
// // // //       </span>
// // // //     );
// // // //   return value.map((id) => {
// // // //     const o = options.find((x) => x.value === id);
// // // //     return (
// // // //       <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
// // // //         {o ? o.text : id}
// // // //         <button type="button" aria-label="Remove" className="grid h-5 w-5 place-items-center rounded-full hover:bg-emerald-100" onClick={() => onChange(value.filter((x) => x !== id))}>
// // // //           <X size={12} />
// // // //         </button>
// // // //       </span>
// // // //     );
// // // //   });
// // // // }


// // // // pages/TaskPlanner/tpShared.jsx — Task Planner pages ku common (API + chinna UI parts)
// // // // Admin panel la aToken header; staff site la staffMode interceptor adha stoken ah maathidum.
// // // // Backend: tourAdminRoute.js → /api/touradmin/task-planner/...
// // // import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// // // const AccentCtx = createContext("emerald");
// // // import axios from "axios";
// // // import { X, Search, Check, ChevronDown } from "lucide-react";
// // // import { ToastContainer } from "react-toastify";
// // // import "react-toastify/dist/ReactToastify.css";
// // // import { TourAdminContext } from "../../context/TourAdminContext";
// // // import { IS_STAFF } from "../../staff/staffMode";

// // // // Staff site la StaffApp la already ToastContainer irukku — rendu thadava varaama
// // // export const PageToasts = () => (IS_STAFF ? null : <ToastContainer position="top-right" autoClose={3000} />);

// // // // ─── API ───
// // // export const useTpApi = () => {
// // //   const { backendUrl, aToken } = useContext(TourAdminContext);
// // //   const base = `${backendUrl}/api/touradmin/task-planner`;
// // //   const call = useCallback(
// // //     async (method, path, body, params) => {
// // //       try {
// // //         const { data } = await axios({ method, url: base + path, data: body, params, headers: { aToken } });
// // //         return data;
// // //       } catch (e) {
// // //         return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
// // //       }
// // //     },
// // //     [base, aToken],
// // //   );
// // //   return useMemo(
// // //     () => ({
// // //       get: (p, params) => call("get", p, undefined, params),
// // //       post: (p, b) => call("post", p, b),
// // //       put: (p, b) => call("put", p, b),
// // //       patch: (p, b) => call("patch", p, b),
// // //       del: (p) => call("delete", p),
// // //     }),
// // //     [call],
// // //   );
// // // };

// // // // ─── Dates ("YYYY-MM-DD" IST strings) ───
// // // export const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
// // // export const fmtDay = (d, withYear = true) => {
// // //   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
// // //   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
// // //   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// // // };
// // // // "Fri, 15 Jan" — kizhamai (day) serthu
// // // export const fmtDayW = (d, withYear = false) => {
// // //   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
// // //   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
// // //   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// // // };
// // // export const fmtDateTime = (iso) => {
// // //   if (!iso) return "";
// // //   const d = new Date(iso);
// // //   return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
// // // };
// // // // "AGRA VARANASI FEB 2027" — costing la irundhu varra tour title
// // // const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// // // export const tripName = (variantName, day) => {
// // //   const m = /^(\d{4})-(\d{2})/.exec(day || "");
// // //   // Pazhaya tour title la already maasam + varusham irundhaa (eg. "KASHI YATRA OCT 2026") thirumba podaadhu
// // //   if (/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[-,]?\s*\d{4}\s*$/i.test(String(variantName || "").trim())) return variantName;
// // //   return m ? `${variantName} ${MON[Number(m[2]) - 1]} ${m[1]}` : variantName || "";
// // // };
// // // export const staffName = (s) => (s ? `${s.employeeId ? s.employeeId + " · " : ""}${s.fullName || ""}` : "—");

// // // // ─── Layout ───
// // // // Ovvoru page kum oru colour
// // // export const ACCENTS = {
// // //   emerald: { banner: "from-emerald-500 via-teal-500 to-cyan-500", tab: "bg-emerald-600", soft: "bg-emerald-50 text-emerald-700" },
// // //   violet: { banner: "from-violet-500 via-purple-500 to-fuchsia-500", tab: "bg-violet-600", soft: "bg-violet-50 text-violet-700" },
// // //   sky: { banner: "from-sky-500 via-blue-500 to-indigo-500", tab: "bg-blue-600", soft: "bg-blue-50 text-blue-700" },
// // //   amber: { banner: "from-amber-400 via-orange-500 to-rose-500", tab: "bg-orange-500", soft: "bg-orange-50 text-orange-700" },
// // //   rose: { banner: "from-rose-500 via-pink-500 to-fuchsia-500", tab: "bg-rose-500", soft: "bg-rose-50 text-rose-700" },
// // // };

// // // // Colourful palette — month / variant / staff ku (Tailwind full class names)
// // // export const PALETTE = [
// // //   { bar: "bg-sky-500", head: "bg-sky-50 text-sky-800", chip: "bg-sky-100 text-sky-800", ring: "ring-sky-200", text: "text-sky-700" },
// // //   { bar: "bg-violet-500", head: "bg-violet-50 text-violet-800", chip: "bg-violet-100 text-violet-800", ring: "ring-violet-200", text: "text-violet-700" },
// // //   { bar: "bg-emerald-500", head: "bg-emerald-50 text-emerald-800", chip: "bg-emerald-100 text-emerald-800", ring: "ring-emerald-200", text: "text-emerald-700" },
// // //   { bar: "bg-orange-500", head: "bg-orange-50 text-orange-800", chip: "bg-orange-100 text-orange-800", ring: "ring-orange-200", text: "text-orange-700" },
// // //   { bar: "bg-pink-500", head: "bg-pink-50 text-pink-800", chip: "bg-pink-100 text-pink-800", ring: "ring-pink-200", text: "text-pink-700" },
// // //   { bar: "bg-teal-500", head: "bg-teal-50 text-teal-800", chip: "bg-teal-100 text-teal-800", ring: "ring-teal-200", text: "text-teal-700" },
// // //   { bar: "bg-indigo-500", head: "bg-indigo-50 text-indigo-800", chip: "bg-indigo-100 text-indigo-800", ring: "ring-indigo-200", text: "text-indigo-700" },
// // //   { bar: "bg-amber-500", head: "bg-amber-50 text-amber-800", chip: "bg-amber-100 text-amber-800", ring: "ring-amber-200", text: "text-amber-700" },
// // //   { bar: "bg-rose-500", head: "bg-rose-50 text-rose-800", chip: "bg-rose-100 text-rose-800", ring: "ring-rose-200", text: "text-rose-700" },
// // //   { bar: "bg-cyan-500", head: "bg-cyan-50 text-cyan-800", chip: "bg-cyan-100 text-cyan-800", ring: "ring-cyan-200", text: "text-cyan-700" },
// // //   { bar: "bg-lime-500", head: "bg-lime-50 text-lime-800", chip: "bg-lime-100 text-lime-800", ring: "ring-lime-200", text: "text-lime-700" },
// // //   { bar: "bg-fuchsia-500", head: "bg-fuchsia-50 text-fuchsia-800", chip: "bg-fuchsia-100 text-fuchsia-800", ring: "ring-fuchsia-200", text: "text-fuchsia-700" },
// // // ];
// // // export const colorOf = (key) => {
// // //   const str = String(key || "");
// // //   let h = 0;
// // //   for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
// // //   return PALETTE[h % PALETTE.length];
// // // };
// // // export const initials = (name) =>
// // //   String(name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// // // export const Page = ({ title, subtitle, icon: Icon, accent = "emerald", actions, children }) => {
// // //   const a = ACCENTS[accent] || ACCENTS.emerald;
// // //   return (
// // //     <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
// // //       <header className={`relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-r ${a.banner} px-5 py-5 text-white shadow-lg sm:mb-6 sm:px-8 sm:py-6`}>
// // //         <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
// // //         <span className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
// // //         <div className="relative flex flex-wrap items-center justify-between gap-4">
// // //           <div className="flex min-w-0 items-center gap-3 sm:gap-4">
// // //             {Icon && (
// // //               <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/40 backdrop-blur sm:h-14 sm:w-14">
// // //                 <Icon size={24} className="sm:h-7 sm:w-7" />
// // //               </span>
// // //             )}
// // //             <div className="min-w-0">
// // //               <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">{title}</h1>
// // //               {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-white/85 sm:text-[14px] sm:leading-normal">{subtitle}</p>}
// // //             </div>
// // //           </div>
// // //           {actions}
// // //         </div>
// // //       </header>
// // //       <AccentCtx.Provider value={accent}>{children}</AccentCtx.Provider>
// // //     </div>
// // //   );
// // // };

// // // export const Card = ({ title, subtitle, right, children, className = "" }) => (
// // //   <section className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:p-6 ${className}`}>
// // //     {(title || right) && (
// // //       <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
// // //         <div>
// // //           {title && <h2 className="text-[17px] font-bold text-gray-900">{title}</h2>}
// // //           {subtitle && <p className="mt-0.5 text-[13px] text-gray-500">{subtitle}</p>}
// // //         </div>
// // //         {right}
// // //       </div>
// // //     )}
// // //     {children}
// // //   </section>
// // // );

// // // // Pill tabs — page colour la
// // // export const Tabs = ({ tabs, value, onChange }) => {
// // //   const a = ACCENTS[useContext(AccentCtx)] || ACCENTS.emerald;
// // //   return (
// // //     <div className="mb-5 flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-gray-200 sm:mb-6 sm:flex-nowrap sm:gap-2 sm:overflow-x-auto" role="tablist">
// // //       {tabs.map((t) => {
// // //         const on = value === t.key;
// // //         const Icon = t.icon;
// // //         return (
// // //           <button
// // //             key={t.key}
// // //             type="button"
// // //             role="tab"
// // //             aria-selected={on}
// // //             onClick={() => onChange(t.key)}
// // //             className={`inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors sm:flex-none sm:shrink-0 sm:px-4 sm:text-[14.5px] ${
// // //               on ? `${a.tab} text-white shadow-md` : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
// // //             }`}
// // //           >
// // //             {Icon && <Icon size={17} />}
// // //             {t.label}
// // //             {t.count !== undefined && (
// // //               <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold ${on ? "bg-white/25 text-white" : "bg-gray-100 text-gray-600"}`}>{t.count}</span>
// // //             )}
// // //           </button>
// // //         );
// // //       })}
// // //     </div>
// // //   );
// // // };

// // // // Colour stat tile
// // // export const Stat = ({ label, value, tone = "sky" }) => {
// // //   const t = {
// // //     sky: "from-sky-500 to-blue-500",
// // //     green: "from-emerald-500 to-green-500",
// // //     gray: "from-slate-400 to-slate-500",
// // //     red: "from-rose-500 to-red-500",
// // //     violet: "from-violet-500 to-purple-500",
// // //     amber: "from-amber-400 to-orange-500",
// // //   }[tone];
// // //   return (
// // //     <div className={`rounded-2xl bg-gradient-to-br ${t} px-4 py-3 text-white shadow-sm`}>
// // //       <p className="text-[24px] font-bold leading-none">{value}</p>
// // //       <p className="mt-1 text-[12.5px] font-medium text-white/90">{label}</p>
// // //     </div>
// // //   );
// // // };

// // // export const Field = ({ label, hint, children }) => (
// // //   <label className="block">
// // //     <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
// // //     {children}
// // //     {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
// // //   </label>
// // // );

// // // export const inputCls =
// // //   "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-[14px] text-gray-800 outline-none transition-shadow focus:border-green-500 focus:ring-4 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500";

// // // export const Btn = ({ kind = "primary", className = "", ...p }) => {
// // //   const k = {
// // //     primary: "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300",
// // //     light: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:text-gray-400",
// // //     danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
// // //     ghostDanger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
// // //     blue: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
// // //   }[kind];
// // //   return (
// // //     <button
// // //       type="button"
// // //       {...p}
// // //       className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed ${k} ${className}`}
// // //     />
// // //   );
// // // };

// // // const BADGE = {
// // //   green: "bg-green-50 text-green-700 ring-green-200",
// // //   red: "bg-red-50 text-red-700 ring-red-200",
// // //   amber: "bg-amber-50 text-amber-800 ring-amber-200",
// // //   blue: "bg-blue-50 text-blue-700 ring-blue-200",
// // //   gray: "bg-gray-100 text-gray-600 ring-gray-200",
// // //   violet: "bg-violet-50 text-violet-700 ring-violet-200",
// // // };
// // // const DOT = { green: "bg-green-500", red: "bg-red-500", amber: "bg-amber-500", blue: "bg-blue-500", gray: "bg-gray-400", violet: "bg-violet-500" };
// // // export const Badge = ({ color = "gray", dot = false, children }) => (
// // //   <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${BADGE[color]}`}>
// // //     {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT[color]}`} aria-hidden="true" />}
// // //     {children}
// // //   </span>
// // // );

// // // // Costing / tour status
// // // export const TRIP_STATUS = {
// // //   Available: { color: "green", label: "Available" },
// // //   "Booking Closed": { color: "blue", label: "Booking closed" },
// // //   Unavailable: { color: "amber", label: "Unavailable" },
// // //   Cancelled: { color: "red", label: "Cancelled" },
// // //   "Not linked": { color: "gray", label: "No tour yet" },
// // //   "Tour deleted": { color: "gray", label: "Tour deleted" },
// // // };
// // // export const TripStatus = ({ status }) => {
// // //   const s = TRIP_STATUS[status] || { color: "gray", label: status || "—" };
// // //   return <Badge color={s.color} dot>{s.label}</Badge>;
// // // };

// // // export const Empty = ({ children }) => <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 px-4 py-12 text-center text-[14px] text-gray-500">{children}</div>;
// // // export const Loading = () => <div className="py-10 text-center text-[14px] text-gray-500">Loading…</div>;

// // // // ─── Modal ───
// // // // Popup — × button / Cancel la mattum close aagum. Veliya click pannaalum, Esc press pannaalum close aagaadhu (edit pannum podhu thavari pogaama).
// // // export const Modal = ({ title, onClose, children, footer }) => {
// // //   return (
// // //     <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
// // //       <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
// // //         <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
// // //           <h3 className="text-[17px] font-bold text-gray-900">{title}</h3>
// // //           <button type="button" onClick={onClose} className="rounded-full p-1 text-gray-500 hover:bg-gray-100" aria-label="Close">
// // //             <X size={20} />
// // //           </button>
// // //         </div>
// // //         <div className="space-y-4 px-5 py-4">{children}</div>
// // //         {footer && <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</div>}
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // // ─── Staff multi-select (search + checkboxes) — ID + name ───
// // // // size="sm" — sinna box (Assign la ovvoru task row right side); list right la align, agalamaa
// // // export const StaffMultiSelect = ({ staff, value, onChange, placeholder = "Select employees", size = "" }) => {
// // //   const sm = size === "sm";
// // //   const [open, setOpen] = useState(false);
// // //   const [up, setUp] = useState(false); // keezha idam illana list mela thirakkum (screen keezha ulla button / bar maraikkaama)
// // //   const [q, setQ] = useState("");
// // //   const box = useRef(null);
// // //   const toggleOpen = () => {
// // //     if (!open && box.current) {
// // //       const r = box.current.getBoundingClientRect();
// // //       const below = window.innerHeight - r.bottom;
// // //       setUp(below < 380 && r.top > below);
// // //     }
// // //     setOpen((o) => !o);
// // //   };
// // //   useEffect(() => {
// // //     const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // //     document.addEventListener("mousedown", close);
// // //     return () => document.removeEventListener("mousedown", close);
// // //   }, []);
// // //   const picked = new Set(value);
// // //   const shown = staff.filter((s) => `${s.employeeId} ${s.fullName} ${s.designation}`.toLowerCase().includes(q.trim().toLowerCase()));
// // //   const toggle = (id) => onChange(picked.has(id) ? value.filter((v) => v !== id) : [...value, id]);
// // //   const names = staff.filter((s) => picked.has(s._id));
// // //   return (
// // //     <div className="relative" ref={box}>
// // //       <button
// // //         type="button"
// // //         onClick={toggleOpen}
// // //         className={sm ? `flex h-9 w-full items-center justify-between gap-1 rounded-lg border bg-white px-2.5 text-left text-[13px] ${names.length ? "border-gray-300" : "border-amber-300 bg-amber-50"}` : `${inputCls} flex items-center justify-between text-left`}
// // //         aria-expanded={open}
// // //       >
// // //         <span className={`truncate ${names.length ? (sm ? "font-semibold text-gray-900" : "text-gray-800") : sm ? "text-amber-800" : "text-gray-400"}`}>
// // //           {names.length ? `${names.slice(0, 2).map((s) => s.fullName).join(", ")}${names.length > 2 ? ` + ${names.length - 2} more` : ""}` : placeholder}
// // //         </span>
// // //         <ChevronDown size={sm ? 15 : 18} className="shrink-0 text-gray-500" />
// // //       </button>
// // //       {open && (
// // //         <div className={`absolute z-50 rounded-xl border border-gray-200 bg-white shadow-xl ${sm ? "right-0 w-[min(22rem,85vw)]" : "w-full"} ${up ? "bottom-full mb-1" : "mt-1"}`}>
// // //           <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
// // //             <Search size={16} className="text-gray-400" />
// // //             <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or name" className="w-full text-[14px] outline-none" />
// // //           </div>
// // //           <ul className="max-h-64 overflow-y-auto py-1">
// // //             {shown.map((s) => (
// // //               <li key={s._id}>
// // //                 <button type="button" onClick={() => toggle(s._id)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gray-50">
// // //                   <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${picked.has(s._id) ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>
// // //                     {picked.has(s._id) && <Check size={14} />}
// // //                   </span>
// // //                   <span className="w-20 shrink-0 font-mono text-[12.5px] text-gray-500">{s.employeeId || "—"}</span>
// // //                   <span className="min-w-0 flex-1 truncate text-[14px] text-gray-800">{s.fullName}</span>
// // //                   {s.designation && <span className="hidden truncate text-[12px] text-gray-400 sm:block">{s.designation}</span>}
// // //                 </button>
// // //               </li>
// // //             ))}
// // //             {!shown.length && <li className="px-3 py-4 text-center text-[13px] text-gray-500">No employees found.</li>}
// // //           </ul>
// // //           <div className="flex items-center justify-between border-t border-gray-100 px-3 py-2 text-[13px]">
// // //             <button type="button" className="font-semibold text-gray-500 hover:text-gray-800" onClick={() => onChange([])}>
// // //               Clear
// // //             </button>
// // //             <span className="text-gray-500">{value.length} selected</span>
// // //             <button type="button" className="font-semibold text-green-700" onClick={() => setOpen(false)}>
// // //               Done
// // //             </button>
// // //           </div>
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // };

// // // // Checkbox dropdown — pala option select pannalaam (Tour Costing filter la)
// // // export function CheckPick({ allText, label, options, value, onChange, className = "" }) {
// // //   const [open, setOpen] = useState(false);
// // //   const box = useRef(null);
// // //   useEffect(() => {
// // //     if (!open) return undefined;
// // //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // //     const esc = (e) => e.key === "Escape" && setOpen(false);
// // //     document.addEventListener("mousedown", off);
// // //     document.addEventListener("keydown", esc);
// // //     return () => {
// // //       document.removeEventListener("mousedown", off);
// // //       document.removeEventListener("keydown", esc);
// // //     };
// // //   }, [open]);
// // //   const picked = options.filter((o) => value.includes(o.value));
// // //   const text = !picked.length ? allText : picked.length === 1 ? picked[0].text : `${picked.length} ${label} selected`;
// // //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// // //   return (
// // //     <div className={`relative ${className}`} ref={box}>
// // //       <button
// // //         type="button"
// // //         onClick={() => setOpen(!open)}
// // //         aria-haspopup="listbox"
// // //         aria-expanded={open}
// // //         className={`${inputCls} flex items-center justify-between gap-2 text-left`}
// // //       >
// // //         <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
// // //         <ChevronDown size={16} className="shrink-0 text-gray-500" />
// // //       </button>
// // //       {open && (
// // //         <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[260px] overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
// // //           {options.map((o) => (
// // //             <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
// // //               <input type="checkbox" className="h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// // //               {o.text}
// // //             </label>
// // //           ))}
// // //           {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">Nothing to pick.</p>}
// // //           <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
// // //             <button type="button" className="text-emerald-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
// // //             <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
// // //           </div>
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // }

// // // // Sales dashboard maadhiri — type pannaa list, click pannaa select (keela chip aa varum)
// // // export function SearchPick({ options, value, onChange, placeholder = "Search tour...", disabled = false, className = "" }) {
// // //   const [q, setQ] = useState("");
// // //   const [open, setOpen] = useState(false);
// // //   const box = useRef(null);
// // //   useEffect(() => {
// // //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// // //     document.addEventListener("mousedown", off);
// // //     return () => document.removeEventListener("mousedown", off);
// // //   }, []);
// // //   const term = q.trim().toLowerCase();
// // //   const res = options.filter((o) => !term || `${o.text} ${o.sub || ""} ${o.group || ""}`.toLowerCase().includes(term));
// // //   const add = (list) => onChange([...new Set([...value, ...list])]);
// // //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// // //   const allOn = res.length > 0 && res.every((o) => value.includes(o.value));
// // //   return (
// // //     <div className={`relative min-w-[220px] flex-1 ${className}`} ref={box}>
// // //       <Search size={16} className="pointer-events-none absolute left-3.5 top-[23px] -translate-y-1/2 text-gray-400" />
// // //       <input
// // //         className={`${inputCls} pl-10`}
// // //         placeholder={placeholder}
// // //         value={q}
// // //         disabled={disabled}
// // //         onChange={(e) => (setQ(e.target.value), setOpen(true))}
// // //         onFocus={() => setOpen(true)}
// // //         onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
// // //       />
// // //       {open && !disabled && (
// // //         <div role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-200">
// // //           {!res.length ? (
// // //             <p className="px-4 py-3 text-[13px] text-gray-500">Nothing matches.</p>
// // //           ) : (
// // //             <>
// // //               {/* Checkbox — click pannaa tick / untick, list open-aave irukkum (pala select pannalaam) */}
// // //               <label className="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-4 py-2 text-[13px] font-semibold text-emerald-700 hover:bg-emerald-50">
// // //                 <input
// // //                   type="checkbox"
// // //                   className="h-4 w-4 shrink-0 accent-emerald-600"
// // //                   checked={allOn}
// // //                   onChange={() => (allOn ? onChange(value.filter((x) => !res.some((o) => o.value === x))) : add(res.map((o) => o.value)))}
// // //                 />
// // //                 Select all ({res.length})
// // //               </label>
// // //               {res.map((o, i) => (
// // //                 <Fragment key={o.value}>
// // //                 {/* option la "group" irundhaa — group maarumbodhu heading (eg. New trips / Old trips) */}
// // //                 {o.group && o.group !== res[i - 1]?.group && (
// // //                   <p className="sticky top-0 z-10 border-y border-gray-100 bg-gray-50 px-4 py-1.5 text-[12px] font-bold text-gray-600">
// // //                     {o.group} <span className="font-semibold text-gray-400">· {res.filter((x) => x.group === o.group).length}</span>
// // //                   </p>
// // //                 )}
// // //                 <label className={`flex cursor-pointer items-start gap-3 px-4 py-2 hover:bg-gray-50 ${value.includes(o.value) ? "bg-emerald-50/60" : ""}`}>
// // //                   <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// // //                   <span>
// // //                     <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
// // //                     {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
// // //                   </span>
// // //                 </label>
// // //                 </Fragment>
// // //               ))}
// // //             </>
// // //           )}
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // }

// // // // Select panna items — chips (× vechu edukkalaam)
// // // export function PickChips({ options, value, onChange, allText }) {
// // //   if (!value.length)
// // //     return (
// // //       <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
// // //         <ChevronDown size={13} /> {allText}
// // //       </span>
// // //     );
// // //   return value.map((id) => {
// // //     const o = options.find((x) => x.value === id);
// // //     return (
// // //       <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
// // //         {o ? o.text : id}
// // //         <button type="button" aria-label="Remove" className="grid h-5 w-5 place-items-center rounded-full hover:bg-emerald-100" onClick={() => onChange(value.filter((x) => x !== id))}>
// // //           <X size={12} />
// // //         </button>
// // //       </span>
// // //     );
// // //   });
// // // }


// // // pages/TaskPlanner/tpShared.jsx — Task Planner pages ku common (API + chinna UI parts)
// // // Admin panel la aToken header; staff site la staffMode interceptor adha stoken ah maathidum.
// // // Backend: tourAdminRoute.js → /api/touradmin/task-planner/...
// // import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// // const AccentCtx = createContext("emerald");
// // import { createPortal } from "react-dom";
// // import axios from "axios";
// // import { X, Search, Check, ChevronDown } from "lucide-react";
// // import { ToastContainer } from "react-toastify";
// // import "react-toastify/dist/ReactToastify.css";
// // import { TourAdminContext } from "../../context/TourAdminContext";
// // import { IS_STAFF } from "../../staff/staffMode";

// // // Staff site la StaffApp la already ToastContainer irukku — rendu thadava varaama
// // export const PageToasts = () => (IS_STAFF ? null : <ToastContainer position="top-right" autoClose={3000} />);

// // // ─── API ───
// // export const useTpApi = () => {
// //   const { backendUrl, aToken } = useContext(TourAdminContext);
// //   const base = `${backendUrl}/api/touradmin/task-planner`;
// //   const call = useCallback(
// //     async (method, path, body, params) => {
// //       try {
// //         const { data } = await axios({ method, url: base + path, data: body, params, headers: { aToken } });
// //         return data;
// //       } catch (e) {
// //         return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
// //       }
// //     },
// //     [base, aToken],
// //   );
// //   return useMemo(
// //     () => ({
// //       get: (p, params) => call("get", p, undefined, params),
// //       post: (p, b) => call("post", p, b),
// //       put: (p, b) => call("put", p, b),
// //       patch: (p, b) => call("patch", p, b),
// //       del: (p) => call("delete", p),
// //     }),
// //     [call],
// //   );
// // };

// // // ─── Dates ("YYYY-MM-DD" IST strings) ───
// // export const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
// // export const fmtDay = (d, withYear = true) => {
// //   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
// //   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
// //   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// // };
// // // "Fri, 15 Jan" — kizhamai (day) serthu
// // export const fmtDayW = (d, withYear = false) => {
// //   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
// //   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
// //   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// // };
// // export const fmtDateTime = (iso) => {
// //   if (!iso) return "";
// //   const d = new Date(iso);
// //   return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
// // };
// // // "AGRA VARANASI FEB 2027" — costing la irundhu varra tour title
// // const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// // export const tripName = (variantName, day) => {
// //   const m = /^(\d{4})-(\d{2})/.exec(day || "");
// //   // Pazhaya tour title la already maasam + varusham irundhaa (eg. "KASHI YATRA OCT 2026") thirumba podaadhu
// //   if (/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[-,]?\s*\d{4}\s*$/i.test(String(variantName || "").trim())) return variantName;
// //   return m ? `${variantName} ${MON[Number(m[2]) - 1]} ${m[1]}` : variantName || "";
// // };
// // export const staffName = (s) => (s ? `${s.employeeId ? s.employeeId + " · " : ""}${s.fullName || ""}` : "—");

// // // ─── Layout ───
// // // Ovvoru page kum oru colour
// // export const ACCENTS = {
// //   emerald: { banner: "from-emerald-500 via-teal-500 to-cyan-500", tab: "bg-emerald-600", soft: "bg-emerald-50 text-emerald-700" },
// //   violet: { banner: "from-violet-500 via-purple-500 to-fuchsia-500", tab: "bg-violet-600", soft: "bg-violet-50 text-violet-700" },
// //   sky: { banner: "from-sky-500 via-blue-500 to-indigo-500", tab: "bg-blue-600", soft: "bg-blue-50 text-blue-700" },
// //   amber: { banner: "from-amber-400 via-orange-500 to-rose-500", tab: "bg-orange-500", soft: "bg-orange-50 text-orange-700" },
// //   rose: { banner: "from-rose-500 via-pink-500 to-fuchsia-500", tab: "bg-rose-500", soft: "bg-rose-50 text-rose-700" },
// // };

// // // Colourful palette — month / variant / staff ku (Tailwind full class names)
// // export const PALETTE = [
// //   { bar: "bg-sky-500", head: "bg-sky-50 text-sky-800", chip: "bg-sky-100 text-sky-800", ring: "ring-sky-200", text: "text-sky-700" },
// //   { bar: "bg-violet-500", head: "bg-violet-50 text-violet-800", chip: "bg-violet-100 text-violet-800", ring: "ring-violet-200", text: "text-violet-700" },
// //   { bar: "bg-emerald-500", head: "bg-emerald-50 text-emerald-800", chip: "bg-emerald-100 text-emerald-800", ring: "ring-emerald-200", text: "text-emerald-700" },
// //   { bar: "bg-orange-500", head: "bg-orange-50 text-orange-800", chip: "bg-orange-100 text-orange-800", ring: "ring-orange-200", text: "text-orange-700" },
// //   { bar: "bg-pink-500", head: "bg-pink-50 text-pink-800", chip: "bg-pink-100 text-pink-800", ring: "ring-pink-200", text: "text-pink-700" },
// //   { bar: "bg-teal-500", head: "bg-teal-50 text-teal-800", chip: "bg-teal-100 text-teal-800", ring: "ring-teal-200", text: "text-teal-700" },
// //   { bar: "bg-indigo-500", head: "bg-indigo-50 text-indigo-800", chip: "bg-indigo-100 text-indigo-800", ring: "ring-indigo-200", text: "text-indigo-700" },
// //   { bar: "bg-amber-500", head: "bg-amber-50 text-amber-800", chip: "bg-amber-100 text-amber-800", ring: "ring-amber-200", text: "text-amber-700" },
// //   { bar: "bg-rose-500", head: "bg-rose-50 text-rose-800", chip: "bg-rose-100 text-rose-800", ring: "ring-rose-200", text: "text-rose-700" },
// //   { bar: "bg-cyan-500", head: "bg-cyan-50 text-cyan-800", chip: "bg-cyan-100 text-cyan-800", ring: "ring-cyan-200", text: "text-cyan-700" },
// //   { bar: "bg-lime-500", head: "bg-lime-50 text-lime-800", chip: "bg-lime-100 text-lime-800", ring: "ring-lime-200", text: "text-lime-700" },
// //   { bar: "bg-fuchsia-500", head: "bg-fuchsia-50 text-fuchsia-800", chip: "bg-fuchsia-100 text-fuchsia-800", ring: "ring-fuchsia-200", text: "text-fuchsia-700" },
// // ];
// // export const colorOf = (key) => {
// //   const str = String(key || "");
// //   let h = 0;
// //   for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
// //   return PALETTE[h % PALETTE.length];
// // };
// // export const initials = (name) =>
// //   String(name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// // export const Page = ({ title, subtitle, icon: Icon, accent = "emerald", actions, children }) => {
// //   const a = ACCENTS[accent] || ACCENTS.emerald;
// //   return (
// //     <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
// //       <header className={`relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-r ${a.banner} px-5 py-5 text-white shadow-lg sm:mb-6 sm:px-8 sm:py-6`}>
// //         <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
// //         <span className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
// //         <div className="relative flex flex-wrap items-center justify-between gap-4">
// //           <div className="flex min-w-0 items-center gap-3 sm:gap-4">
// //             {Icon && (
// //               <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/40 backdrop-blur sm:h-14 sm:w-14">
// //                 <Icon size={24} className="sm:h-7 sm:w-7" />
// //               </span>
// //             )}
// //             <div className="min-w-0">
// //               <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">{title}</h1>
// //               {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-white/85 sm:text-[14px] sm:leading-normal">{subtitle}</p>}
// //             </div>
// //           </div>
// //           {actions}
// //         </div>
// //       </header>
// //       <AccentCtx.Provider value={accent}>{children}</AccentCtx.Provider>
// //     </div>
// //   );
// // };

// // export const Card = ({ title, subtitle, right, children, className = "" }) => (
// //   <section className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:p-6 ${className}`}>
// //     {(title || right) && (
// //       <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
// //         <div>
// //           {title && <h2 className="text-[17px] font-bold text-gray-900">{title}</h2>}
// //           {subtitle && <p className="mt-0.5 text-[13px] text-gray-500">{subtitle}</p>}
// //         </div>
// //         {right}
// //       </div>
// //     )}
// //     {children}
// //   </section>
// // );

// // // Pill tabs — page colour la
// // export const Tabs = ({ tabs, value, onChange }) => {
// //   const a = ACCENTS[useContext(AccentCtx)] || ACCENTS.emerald;
// //   return (
// //     <div className="mb-5 flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-gray-200 sm:mb-6 sm:flex-nowrap sm:gap-2 sm:overflow-x-auto" role="tablist">
// //       {tabs.map((t) => {
// //         const on = value === t.key;
// //         const Icon = t.icon;
// //         return (
// //           <button
// //             key={t.key}
// //             type="button"
// //             role="tab"
// //             aria-selected={on}
// //             onClick={() => onChange(t.key)}
// //             className={`inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors sm:flex-none sm:shrink-0 sm:px-4 sm:text-[14.5px] ${
// //               on ? `${a.tab} text-white shadow-md` : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
// //             }`}
// //           >
// //             {Icon && <Icon size={17} />}
// //             {t.label}
// //             {t.count !== undefined && (
// //               <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold ${on ? "bg-white/25 text-white" : "bg-gray-100 text-gray-600"}`}>{t.count}</span>
// //             )}
// //           </button>
// //         );
// //       })}
// //     </div>
// //   );
// // };

// // // Colour stat tile
// // export const Stat = ({ label, value, tone = "sky" }) => {
// //   const t = {
// //     sky: "from-sky-500 to-blue-500",
// //     green: "from-emerald-500 to-green-500",
// //     gray: "from-slate-400 to-slate-500",
// //     red: "from-rose-500 to-red-500",
// //     violet: "from-violet-500 to-purple-500",
// //     amber: "from-amber-400 to-orange-500",
// //   }[tone];
// //   return (
// //     <div className={`rounded-2xl bg-gradient-to-br ${t} px-4 py-3 text-white shadow-sm`}>
// //       <p className="text-[24px] font-bold leading-none">{value}</p>
// //       <p className="mt-1 text-[12.5px] font-medium text-white/90">{label}</p>
// //     </div>
// //   );
// // };

// // export const Field = ({ label, hint, children }) => (
// //   <label className="block">
// //     <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
// //     {children}
// //     {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
// //   </label>
// // );

// // export const inputCls =
// //   "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-[14px] text-gray-800 outline-none transition-shadow focus:border-green-500 focus:ring-4 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500";

// // export const Btn = ({ kind = "primary", className = "", ...p }) => {
// //   const k = {
// //     primary: "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300",
// //     light: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:text-gray-400",
// //     danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
// //     ghostDanger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
// //     blue: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
// //   }[kind];
// //   return (
// //     <button
// //       type="button"
// //       {...p}
// //       className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed ${k} ${className}`}
// //     />
// //   );
// // };

// // const BADGE = {
// //   green: "bg-green-50 text-green-700 ring-green-200",
// //   red: "bg-red-50 text-red-700 ring-red-200",
// //   amber: "bg-amber-50 text-amber-800 ring-amber-200",
// //   blue: "bg-blue-50 text-blue-700 ring-blue-200",
// //   gray: "bg-gray-100 text-gray-600 ring-gray-200",
// //   violet: "bg-violet-50 text-violet-700 ring-violet-200",
// //   teal: "bg-teal-50 text-teal-700 ring-teal-200",
// // };
// // const DOT = { green: "bg-green-500", red: "bg-red-500", amber: "bg-amber-500", blue: "bg-blue-500", gray: "bg-gray-400", violet: "bg-violet-500", teal: "bg-teal-500" };
// // export const Badge = ({ color = "gray", dot = false, children }) => (
// //   <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${BADGE[color]}`}>
// //     {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT[color]}`} aria-hidden="true" />}
// //     {children}
// //   </span>
// // );

// // // Costing / tour status
// // export const TRIP_STATUS = {
// //   Available: { color: "green", label: "Available" },
// //   "Booking Closed": { color: "blue", label: "Booking closed" },
// //   Unavailable: { color: "amber", label: "Unavailable" },
// //   Cancelled: { color: "red", label: "Cancelled" },
// //   "Not linked": { color: "gray", label: "No tour yet" },
// //   "Tour deleted": { color: "gray", label: "Tour deleted" },
// // };
// // export const TripStatus = ({ status }) => {
// //   const s = TRIP_STATUS[status] || { color: "gray", label: status || "—" };
// //   return <Badge color={s.color} dot>{s.label}</Badge>;
// // };

// // export const Empty = ({ children }) => <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 px-4 py-12 text-center text-[14px] text-gray-500">{children}</div>;
// // export const Loading = () => <div className="py-10 text-center text-[14px] text-gray-500">Loading…</div>;

// // // ─── Modal ───
// // // Popup — × button / Cancel la mattum close aagum. Veliya click pannaalum, Esc press pannaalum close aagaadhu (edit pannum podhu thavari pogaama).
// // export const Modal = ({ title, onClose, children, footer }) => {
// //   return (
// //     <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
// //       <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
// //         <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
// //           <h3 className="text-[17px] font-bold text-gray-900">{title}</h3>
// //           <button type="button" onClick={onClose} className="rounded-full p-1 text-gray-500 hover:bg-gray-100" aria-label="Close">
// //             <X size={20} />
// //           </button>
// //         </div>
// //         <div className="space-y-4 px-5 py-4">{children}</div>
// //         {footer && <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</div>}
// //       </div>
// //     </div>
// //   );
// // };

// // // ─── Staff multi-select (search + checkboxes) — ID + name ───
// // // size="sm" — sinna box (Assign la ovvoru task row right side); list right la align, agalamaa
// // export const StaffMultiSelect = ({ staff, value, onChange, placeholder = "Select employees", size = "" }) => {
// //   const sm = size === "sm";
// //   const [open, setOpen] = useState(false);
// //   const [q, setQ] = useState("");
// //   const box = useRef(null);
// //   const panel = useRef(null);
// //   // List page mela thani ah (portal) — scroll box kulla irundhaalum maraiyaadhu, list mattum scroll aagum.
// //   // Keezha idam illana mela thirakkum.
// //   const [pos, setPos] = useState(null);
// //   const place = useCallback(() => {
// //     if (!box.current) return;
// //     const r = box.current.getBoundingClientRect();
// //     const vh = window.innerHeight;
// //     const below = vh - r.bottom;
// //     const up = below < 380 && r.top > below;
// //     const w = sm ? Math.min(352, window.innerWidth * 0.85) : r.width;
// //     const left = Math.max(8, Math.min(sm ? r.right - w : r.left, window.innerWidth - w - 8));
// //     const room = (up ? r.top : below) - 12;
// //     setPos({ left, width: w, list: Math.max(120, Math.min(256, room - 110)), ...(up ? { bottom: vh - r.top + 4 } : { top: r.bottom + 4 }) });
// //   }, [sm]);
// //   const toggleOpen = () => {
// //     if (!open) place();
// //     setOpen((o) => !o);
// //   };
// //   useEffect(() => {
// //     const close = (e) => box.current && !box.current.contains(e.target) && !(panel.current && panel.current.contains(e.target)) && setOpen(false);
// //     document.addEventListener("mousedown", close);
// //     return () => document.removeEventListener("mousedown", close);
// //   }, []);
// //   useEffect(() => {
// //     if (!open) return undefined;
// //     // Page / box scroll aanaa — button kooda nagarum
// //     const move = (e) => (panel.current && panel.current.contains(e.target) ? null : place());
// //     window.addEventListener("scroll", move, true);
// //     window.addEventListener("resize", place);
// //     return () => {
// //       window.removeEventListener("scroll", move, true);
// //       window.removeEventListener("resize", place);
// //     };
// //   }, [open, place]);
// //   const picked = new Set(value);
// //   const shown = staff.filter((s) => `${s.employeeId} ${s.fullName} ${s.designation}`.toLowerCase().includes(q.trim().toLowerCase()));
// //   const toggle = (id) => onChange(picked.has(id) ? value.filter((v) => v !== id) : [...value, id]);
// //   const names = staff.filter((s) => picked.has(s._id));
// //   return (
// //     <div className="relative" ref={box}>
// //       <button
// //         type="button"
// //         onClick={toggleOpen}
// //         className={sm ? `flex h-9 w-full items-center justify-between gap-1 rounded-lg border bg-white px-2.5 text-left text-[13px] ${names.length ? "border-gray-300" : "border-amber-300 bg-amber-50"}` : `${inputCls} flex items-center justify-between text-left`}
// //         aria-expanded={open}
// //       >
// //         <span className={`truncate ${names.length ? (sm ? "font-semibold text-gray-900" : "text-gray-800") : sm ? "text-amber-800" : "text-gray-400"}`}>
// //           {names.length ? `${names.slice(0, 2).map((s) => s.fullName).join(", ")}${names.length > 2 ? ` + ${names.length - 2} more` : ""}` : placeholder}
// //         </span>
// //         <ChevronDown size={sm ? 15 : 18} className="shrink-0 text-gray-500" />
// //       </button>
// //       {open && pos && createPortal(
// //         <div ref={panel} style={{ position: "fixed", left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom }} className="z-[1000] rounded-xl border border-gray-200 bg-white shadow-xl">
// //           <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
// //             <Search size={16} className="text-gray-400" />
// //             <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or name" className="w-full text-[14px] outline-none" />
// //           </div>
// //           <ul style={{ maxHeight: pos.list }} className="overflow-y-auto overscroll-contain py-1">
// //             {shown.map((s) => (
// //               <li key={s._id}>
// //                 <button type="button" onClick={() => toggle(s._id)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gray-50">
// //                   <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${picked.has(s._id) ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>
// //                     {picked.has(s._id) && <Check size={14} />}
// //                   </span>
// //                   <span className="w-20 shrink-0 font-mono text-[12.5px] text-gray-500">{s.employeeId || "—"}</span>
// //                   <span className="min-w-0 flex-1 truncate text-[14px] text-gray-800">{s.fullName}</span>
// //                   {s.designation && <span className="hidden truncate text-[12px] text-gray-400 sm:block">{s.designation}</span>}
// //                 </button>
// //               </li>
// //             ))}
// //             {!shown.length && <li className="px-3 py-4 text-center text-[13px] text-gray-500">No employees found.</li>}
// //           </ul>
// //           <div className="flex items-center justify-between border-t border-gray-100 px-3 py-2 text-[13px]">
// //             <button type="button" className="font-semibold text-gray-500 hover:text-gray-800" onClick={() => onChange([])}>
// //               Clear
// //             </button>
// //             <span className="text-gray-500">{value.length} selected</span>
// //             <button type="button" className="font-semibold text-green-700" onClick={() => setOpen(false)}>
// //               Done
// //             </button>
// //           </div>
// //         </div>,
// //         document.body,
// //       )}
// //     </div>
// //   );
// // };

// // // Checkbox dropdown — pala option select pannalaam (Tour Costing filter la)
// // export function CheckPick({ allText, label, options, value, onChange, className = "" }) {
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
// //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// //   return (
// //     <div className={`relative ${className}`} ref={box}>
// //       <button
// //         type="button"
// //         onClick={() => setOpen(!open)}
// //         aria-haspopup="listbox"
// //         aria-expanded={open}
// //         className={`${inputCls} flex items-center justify-between gap-2 text-left`}
// //       >
// //         <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
// //         <ChevronDown size={16} className="shrink-0 text-gray-500" />
// //       </button>
// //       {open && (
// //         <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[260px] overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
// //           {options.map((o) => (
// //             <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
// //               <input type="checkbox" className="h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// //               {o.text}
// //             </label>
// //           ))}
// //           {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">Nothing to pick.</p>}
// //           <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
// //             <button type="button" className="text-emerald-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
// //             <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // // Sales dashboard maadhiri — type pannaa list, click pannaa select (keela chip aa varum)
// // export function SearchPick({ options, value, onChange, placeholder = "Search tour...", disabled = false, className = "" }) {
// //   const [q, setQ] = useState("");
// //   const [open, setOpen] = useState(false);
// //   const box = useRef(null);
// //   useEffect(() => {
// //     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
// //     document.addEventListener("mousedown", off);
// //     return () => document.removeEventListener("mousedown", off);
// //   }, []);
// //   const term = q.trim().toLowerCase();
// //   const res = options.filter((o) => !term || `${o.text} ${o.sub || ""} ${o.group || ""}`.toLowerCase().includes(term));
// //   const add = (list) => onChange([...new Set([...value, ...list])]);
// //   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
// //   const allOn = res.length > 0 && res.every((o) => value.includes(o.value));
// //   return (
// //     <div className={`relative min-w-[min(220px,100%)] flex-1 ${className}`} ref={box}>
// //       <Search size={16} className="pointer-events-none absolute left-3.5 top-[23px] -translate-y-1/2 text-gray-400" />
// //       <input
// //         className={`${inputCls} pl-10`}
// //         placeholder={placeholder}
// //         value={q}
// //         disabled={disabled}
// //         onChange={(e) => (setQ(e.target.value), setOpen(true))}
// //         onFocus={() => setOpen(true)}
// //         onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
// //       />
// //       {open && !disabled && (
// //         <div role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-200">
// //           {!res.length ? (
// //             <p className="px-4 py-3 text-[13px] text-gray-500">Nothing matches.</p>
// //           ) : (
// //             <>
// //               {/* Checkbox — click pannaa tick / untick, list open-aave irukkum (pala select pannalaam) */}
// //               <label className="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-4 py-2 text-[13px] font-semibold text-emerald-700 hover:bg-emerald-50">
// //                 <input
// //                   type="checkbox"
// //                   className="h-4 w-4 shrink-0 accent-emerald-600"
// //                   checked={allOn}
// //                   onChange={() => (allOn ? onChange(value.filter((x) => !res.some((o) => o.value === x))) : add(res.map((o) => o.value)))}
// //                 />
// //                 Select all ({res.length})
// //               </label>
// //               {res.map((o, i) => (
// //                 <Fragment key={o.value}>
// //                 {/* option la "group" irundhaa — group maarumbodhu heading (eg. New trips / Old trips) */}
// //                 {o.group && o.group !== res[i - 1]?.group && (
// //                   <p className="sticky top-0 z-10 border-y border-gray-100 bg-gray-50 px-4 py-1.5 text-[12px] font-bold text-gray-600">
// //                     {o.group} <span className="font-semibold text-gray-400">· {res.filter((x) => x.group === o.group).length}</span>
// //                   </p>
// //                 )}
// //                 <label className={`flex cursor-pointer items-start gap-3 px-4 py-2 hover:bg-gray-50 ${value.includes(o.value) ? "bg-emerald-50/60" : ""}`}>
// //                   <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
// //                   <span>
// //                     <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
// //                     {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
// //                   </span>
// //                 </label>
// //                 </Fragment>
// //               ))}
// //             </>
// //           )}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // // Select panna items — chips (× vechu edukkalaam)
// // export function PickChips({ options, value, onChange, allText }) {
// //   if (!value.length)
// //     return (
// //       <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
// //         <ChevronDown size={13} /> {allText}
// //       </span>
// //     );
// //   return value.map((id) => {
// //     const o = options.find((x) => x.value === id);
// //     return (
// //       <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
// //         {o ? o.text : id}
// //         <button type="button" aria-label="Remove" className="grid h-5 w-5 place-items-center rounded-full hover:bg-emerald-100" onClick={() => onChange(value.filter((x) => x !== id))}>
// //           <X size={12} />
// //         </button>
// //       </span>
// //     );
// //   });
// // }


// // pages/TaskPlanner/tpShared.jsx — Task Planner pages ku common (API + chinna UI parts)
// // Admin panel la aToken header; staff site la staffMode interceptor adha stoken ah maathidum.
// // Backend: tourAdminRoute.js → /api/touradmin/task-planner/...
// import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// const AccentCtx = createContext("emerald");
// import { createPortal } from "react-dom";
// import axios from "axios";
// import { X, Search, Check, ChevronDown } from "lucide-react";
// import { ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { TourAdminContext } from "../../context/TourAdminContext";
// import { IS_STAFF } from "../../staff/staffMode";
// import LeaveGuard from "../../components/LeaveGuard";

// // Staff site la StaffApp la already ToastContainer irukku — rendu thadava varaama
// export const PageToasts = () => (IS_STAFF ? null : <ToastContainer position="top-right" autoClose={3000} />);

// // ─── API ───
// export const useTpApi = () => {
//   const { backendUrl, aToken } = useContext(TourAdminContext);
//   const base = `${backendUrl}/api/touradmin/task-planner`;
//   const call = useCallback(
//     async (method, path, body, params) => {
//       try {
//         const { data } = await axios({ method, url: base + path, data: body, params, headers: { aToken } });
//         return data;
//       } catch (e) {
//         return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
//       }
//     },
//     [base, aToken],
//   );
//   return useMemo(
//     () => ({
//       get: (p, params) => call("get", p, undefined, params),
//       post: (p, b) => call("post", p, b),
//       put: (p, b) => call("put", p, b),
//       patch: (p, b) => call("patch", p, b),
//       del: (p) => call("delete", p),
//     }),
//     [call],
//   );
// };

// // ─── Dates ("YYYY-MM-DD" IST strings) ───
// export const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
// export const fmtDay = (d, withYear = true) => {
//   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
//   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
//   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// };
// // "Fri, 15 Jan" — kizhamai (day) serthu
// export const fmtDayW = (d, withYear = false) => {
//   if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
//   const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
//   return new Date(y, m - 1, day).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
// };
// export const fmtDateTime = (iso) => {
//   if (!iso) return "";
//   const d = new Date(iso);
//   return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
// };
// // "AGRA VARANASI FEB 2027" — costing la irundhu varra tour title
// const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// // ─── Sunday — task date Sunday la vandhaa sivappu tag + confirm ───
// export const isSunday = (d) => !!d && new Date(`${d}T00:00:00Z`).getUTCDay() === 0;
// export const offDay = (d) => (isSunday(d) ? { label: "Sunday" } : null);
// // Chinna sivappu "Sunday" tag
// export const OffTag = ({ d, className = "" }) =>
//   isSunday(d) ? (
//     <span className={`inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11.5px] font-bold text-red-700 ${className}`}>
//       <span className="h-1.5 w-1.5 rounded-full bg-red-600" aria-hidden="true" />
//       Sunday
//     </span>
//   ) : null;

// export const tripName = (variantName, day) => {
//   const m = /^(\d{4})-(\d{2})/.exec(day || "");
//   // Pazhaya tour title la already maasam + varusham irundhaa (eg. "KASHI YATRA OCT 2026") thirumba podaadhu
//   if (/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[-,]?\s*\d{4}\s*$/i.test(String(variantName || "").trim())) return variantName;
//   return m ? `${variantName} ${MON[Number(m[2]) - 1]} ${m[1]}` : variantName || "";
// };
// export const staffName = (s) => (s ? `${s.employeeId ? s.employeeId + " · " : ""}${s.fullName || ""}` : "—");

// // ─── Layout ───
// // Ovvoru page kum oru colour
// export const ACCENTS = {
//   emerald: { banner: "from-emerald-500 via-teal-500 to-cyan-500", tab: "bg-emerald-600", soft: "bg-emerald-50 text-emerald-700" },
//   violet: { banner: "from-violet-500 via-purple-500 to-fuchsia-500", tab: "bg-violet-600", soft: "bg-violet-50 text-violet-700" },
//   sky: { banner: "from-sky-500 via-blue-500 to-indigo-500", tab: "bg-blue-600", soft: "bg-blue-50 text-blue-700" },
//   amber: { banner: "from-amber-400 via-orange-500 to-rose-500", tab: "bg-orange-500", soft: "bg-orange-50 text-orange-700" },
//   rose: { banner: "from-rose-500 via-pink-500 to-fuchsia-500", tab: "bg-rose-500", soft: "bg-rose-50 text-rose-700" },
// };

// // Colourful palette — month / variant / staff ku (Tailwind full class names)
// export const PALETTE = [
//   { bar: "bg-sky-500", head: "bg-sky-50 text-sky-800", chip: "bg-sky-100 text-sky-800", ring: "ring-sky-200", text: "text-sky-700" },
//   { bar: "bg-violet-500", head: "bg-violet-50 text-violet-800", chip: "bg-violet-100 text-violet-800", ring: "ring-violet-200", text: "text-violet-700" },
//   { bar: "bg-emerald-500", head: "bg-emerald-50 text-emerald-800", chip: "bg-emerald-100 text-emerald-800", ring: "ring-emerald-200", text: "text-emerald-700" },
//   { bar: "bg-orange-500", head: "bg-orange-50 text-orange-800", chip: "bg-orange-100 text-orange-800", ring: "ring-orange-200", text: "text-orange-700" },
//   { bar: "bg-pink-500", head: "bg-pink-50 text-pink-800", chip: "bg-pink-100 text-pink-800", ring: "ring-pink-200", text: "text-pink-700" },
//   { bar: "bg-teal-500", head: "bg-teal-50 text-teal-800", chip: "bg-teal-100 text-teal-800", ring: "ring-teal-200", text: "text-teal-700" },
//   { bar: "bg-indigo-500", head: "bg-indigo-50 text-indigo-800", chip: "bg-indigo-100 text-indigo-800", ring: "ring-indigo-200", text: "text-indigo-700" },
//   { bar: "bg-amber-500", head: "bg-amber-50 text-amber-800", chip: "bg-amber-100 text-amber-800", ring: "ring-amber-200", text: "text-amber-700" },
//   { bar: "bg-rose-500", head: "bg-rose-50 text-rose-800", chip: "bg-rose-100 text-rose-800", ring: "ring-rose-200", text: "text-rose-700" },
//   { bar: "bg-cyan-500", head: "bg-cyan-50 text-cyan-800", chip: "bg-cyan-100 text-cyan-800", ring: "ring-cyan-200", text: "text-cyan-700" },
//   { bar: "bg-lime-500", head: "bg-lime-50 text-lime-800", chip: "bg-lime-100 text-lime-800", ring: "ring-lime-200", text: "text-lime-700" },
//   { bar: "bg-fuchsia-500", head: "bg-fuchsia-50 text-fuchsia-800", chip: "bg-fuchsia-100 text-fuchsia-800", ring: "ring-fuchsia-200", text: "text-fuchsia-700" },
// ];
// export const colorOf = (key) => {
//   const str = String(key || "");
//   let h = 0;
//   for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
//   return PALETTE[h % PALETTE.length];
// };
// export const initials = (name) =>
//   String(name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// // Mobile / tab la (touch screen) input font 16px ku keezha irundhaa, type panna click pannumbodhu browser page ah zoom pannidum.
// // Adhanaala touch screen la mattum input / select / textarea 16px. Desktop la design maaradhu.
// const TOUCH_FIT_CSS = `@media (pointer: coarse) { .tp-page input:not([type="checkbox"]):not([type="radio"]), .tp-page select, .tp-page textarea { font-size: 16px !important; } }`;

// export const Page = ({ title, subtitle, icon: Icon, accent = "emerald", actions, children }) => {
//   const a = ACCENTS[accent] || ACCENTS.emerald;
//   return (
//     <div className="tp-page mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
//       <style>{TOUCH_FIT_CSS}</style>
//       <header className={`relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-r ${a.banner} px-5 py-5 text-white shadow-lg sm:mb-6 sm:px-8 sm:py-6`}>
//         <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
//         <span className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
//         <div className="relative flex flex-wrap items-center justify-between gap-4">
//           <div className="flex min-w-0 items-center gap-3 sm:gap-4">
//             {Icon && (
//               <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/40 backdrop-blur sm:h-14 sm:w-14">
//                 <Icon size={24} className="sm:h-7 sm:w-7" />
//               </span>
//             )}
//             <div className="min-w-0">
//               <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">{title}</h1>
//               {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-white/85 sm:text-[14px] sm:leading-normal">{subtitle}</p>}
//             </div>
//           </div>
//           {actions}
//         </div>
//       </header>
//       <AccentCtx.Provider value={accent}>{children}</AccentCtx.Provider>
//     </div>
//   );
// };

// export const Card = ({ title, subtitle, right, children, className = "" }) => (
//   <section className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:p-6 ${className}`}>
//     {(title || right) && (
//       <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
//         <div>
//           {title && <h2 className="text-[17px] font-bold text-gray-900">{title}</h2>}
//           {subtitle && <p className="mt-0.5 text-[13px] text-gray-500">{subtitle}</p>}
//         </div>
//         {right}
//       </div>
//     )}
//     {children}
//   </section>
// );

// // Pill tabs — page colour la
// export const Tabs = ({ tabs, value, onChange }) => {
//   const a = ACCENTS[useContext(AccentCtx)] || ACCENTS.emerald;
//   return (
//     <div className="mb-5 flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-gray-200 sm:mb-6 sm:flex-nowrap sm:gap-2 sm:overflow-x-auto" role="tablist">
//       {tabs.map((t) => {
//         const on = value === t.key;
//         const Icon = t.icon;
//         return (
//           <button
//             key={t.key}
//             type="button"
//             role="tab"
//             aria-selected={on}
//             onClick={() => onChange(t.key)}
//             className={`inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors sm:flex-none sm:shrink-0 sm:px-4 sm:text-[14.5px] ${
//               on ? `${a.tab} text-white shadow-md` : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
//             }`}
//           >
//             {Icon && <Icon size={17} />}
//             {t.label}
//             {t.count !== undefined && (
//               <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold ${on ? "bg-white/25 text-white" : "bg-gray-100 text-gray-600"}`}>{t.count}</span>
//             )}
//           </button>
//         );
//       })}
//     </div>
//   );
// };

// // Colour stat tile
// export const Stat = ({ label, value, tone = "sky" }) => {
//   const t = {
//     sky: "from-sky-500 to-blue-500",
//     green: "from-emerald-500 to-green-500",
//     gray: "from-slate-400 to-slate-500",
//     red: "from-rose-500 to-red-500",
//     violet: "from-violet-500 to-purple-500",
//     amber: "from-amber-400 to-orange-500",
//   }[tone];
//   return (
//     <div className={`rounded-2xl bg-gradient-to-br ${t} px-4 py-3 text-white shadow-sm`}>
//       <p className="text-[24px] font-bold leading-none">{value}</p>
//       <p className="mt-1 text-[12.5px] font-medium text-white/90">{label}</p>
//     </div>
//   );
// };

// export const Field = ({ label, hint, children }) => (
//   <label className="block">
//     <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
//     {children}
//     {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
//   </label>
// );

// export const inputCls =
//   "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-[14px] text-gray-800 outline-none transition-shadow focus:border-green-500 focus:ring-4 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500";

// export const Btn = ({ kind = "primary", className = "", ...p }) => {
//   const k = {
//     primary: "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300",
//     light: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:text-gray-400",
//     danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
//     ghostDanger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
//     blue: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
//   }[kind];
//   return (
//     <button
//       type="button"
//       {...p}
//       className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed ${k} ${className}`}
//     />
//   );
// };

// const BADGE = {
//   green: "bg-green-50 text-green-700 ring-green-200",
//   red: "bg-red-50 text-red-700 ring-red-200",
//   amber: "bg-amber-50 text-amber-800 ring-amber-200",
//   blue: "bg-blue-50 text-blue-700 ring-blue-200",
//   gray: "bg-gray-100 text-gray-600 ring-gray-200",
//   violet: "bg-violet-50 text-violet-700 ring-violet-200",
//   teal: "bg-teal-50 text-teal-700 ring-teal-200",
// };
// const DOT = { green: "bg-green-500", red: "bg-red-500", amber: "bg-amber-500", blue: "bg-blue-500", gray: "bg-gray-400", violet: "bg-violet-500", teal: "bg-teal-500" };
// export const Badge = ({ color = "gray", dot = false, children }) => (
//   <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${BADGE[color]}`}>
//     {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT[color]}`} aria-hidden="true" />}
//     {children}
//   </span>
// );

// // Costing / tour status
// export const TRIP_STATUS = {
//   Available: { color: "green", label: "Available" },
//   "Booking Closed": { color: "blue", label: "Booking closed" },
//   Unavailable: { color: "amber", label: "Unavailable" },
//   Cancelled: { color: "red", label: "Cancelled" },
//   "Not linked": { color: "gray", label: "No tour yet" },
//   "Tour deleted": { color: "gray", label: "Tour deleted" },
// };
// export const TripStatus = ({ status }) => {
//   const s = TRIP_STATUS[status] || { color: "gray", label: status || "—" };
//   return <Badge color={s.color} dot>{s.label}</Badge>;
// };

// export const Empty = ({ children }) => <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 px-4 py-12 text-center text-[14px] text-gray-500">{children}</div>;
// export const Loading = () => <div className="py-10 text-center text-[14px] text-gray-500">Loading…</div>;

// // ─── Modal ───
// // Popup — × button / Cancel la mattum close aagum. Veliya click pannaalum, Esc press pannaalum close aagaadhu (edit pannum podhu thavari pogaama).
// export const Modal = ({ title, onClose, children, footer, wide = false }) => {
//   return (
//     <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
//       <div role="dialog" aria-modal="true" aria-label={title} className={`max-h-[90vh] w-full ${wide ? "max-w-3xl" : "max-w-lg"} overflow-y-auto rounded-2xl bg-white shadow-2xl`}>
//         <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
//           <h3 className="text-[17px] font-bold text-gray-900">{title}</h3>
//           <button type="button" onClick={onClose} className="rounded-full p-1 text-gray-500 hover:bg-gray-100" aria-label="Close">
//             <X size={20} />
//           </button>
//         </div>
//         <div className="space-y-4 px-5 py-4">{children}</div>
//         {footer && <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</div>}
//       </div>
//     </div>
//   );
// };

// // ─── Save pannaadha maatram irundhaa — page / tab vittu pogumbodhu confirm ───
// //  • Vera page / back / swipe / tab close → Sales Analytics la irukra adhe LeaveGuard (adhe popup, adhe behaviour)
// //  • Page kulla vera tab → guardTab(() => setTab(k), when) → "Switch tab?" popup (adhe design)
// // Page la: const { leaveModal, guardTab } = useLeaveGuard(dirty, "Task Scheduler"); … {leaveModal}
// export const useLeaveGuard = (dirty, pageName = "this page") => {
//   const [tabAsk, setTabAsk] = useState(null); // { fn } — tab maathanum
//   const dirtyRef = useRef(dirty);
//   dirtyRef.current = dirty;

//   // Save pannaadha maatram irukku nu staff portal auto-refresh ku theriyanum (versionWatch)
//   useEffect(() => {
//     if (!dirty) return undefined;
//     window.__tpUnsaved = (window.__tpUnsaved || 0) + 1;
//     return () => {
//       window.__tpUnsaved = Math.max(0, (window.__tpUnsaved || 1) - 1);
//     };
//   }, [dirty]);

//   // when kudukkalanna page oda dirty
//   const guardTab = useCallback((fn, when) => {
//     if (when ?? dirtyRef.current) setTabAsk({ fn });
//     else fn();
//   }, []);

//   const stay = () => setTabAsk(null);
//   const switchTab = () => {
//     const cur = tabAsk;
//     setTabAsk(null);
//     cur?.fn();
//   };

//   const leaveModal = (
//     <>
//       <LeaveGuard
//         when={!!dirty}
//         title={`Leave ${pageName}?`}
//         message={
//           <>
//             You have changes on this page that are not saved yet.
//             <br />
//             Leaving will discard these changes.
//             <br />
//             Are you sure you want to leave?
//           </>
//         }
//       />
//       {tabAsk && (
//         <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4" onClick={stay}>
//           <div role="alertdialog" aria-modal="true" aria-labelledby="tp-tab-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white px-6 py-7 text-center shadow-2xl sm:px-10">
//             <h3 id="tp-tab-title" className="text-[22px] font-bold text-gray-900 sm:text-[26px]">Switch tab?</h3>
//             <p className="mt-4 text-[15px] leading-relaxed text-gray-700">
//               You have changes on this tab that are not saved yet.
//               <br />
//               They will stay here until you come back.
//               <br />
//               Do you want to switch?
//             </p>
//             <div className="mt-6 flex flex-wrap justify-center gap-3">
//               <button type="button" autoFocus onClick={stay} className="rounded-lg bg-gray-200 px-6 py-3 text-[15px] font-semibold text-gray-900 hover:bg-gray-300">
//                 Cancel (Stay)
//               </button>
//               <button type="button" onClick={switchTab} className="rounded-lg bg-red-600 px-6 py-3 text-[15px] font-semibold text-white hover:bg-red-700">
//                 Yes, Switch
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );

//   return { leaveModal, guardTab };
// };

// // ─── Staff multi-select (search + checkboxes) — ID + name ───
// // size="sm" — sinna box (Assign la ovvoru task row right side); list right la align, agalamaa
// export const StaffMultiSelect = ({ staff, value, onChange, placeholder = "Select employees", size = "" }) => {
//   const sm = size === "sm";
//   const [open, setOpen] = useState(false);
//   const [q, setQ] = useState("");
//   const box = useRef(null);
//   const panel = useRef(null);
//   // List page mela thani ah (portal) — scroll box kulla irundhaalum maraiyaadhu, list mattum scroll aagum.
//   // Keezha idam illana mela thirakkum.
//   const [pos, setPos] = useState(null);
//   const place = useCallback(() => {
//     if (!box.current) return;
//     const r = box.current.getBoundingClientRect();
//     const vh = window.innerHeight;
//     const below = vh - r.bottom;
//     const up = below < 380 && r.top > below;
//     const w = sm ? Math.min(352, window.innerWidth * 0.85) : r.width;
//     const left = Math.max(8, Math.min(sm ? r.right - w : r.left, window.innerWidth - w - 8));
//     const room = (up ? r.top : below) - 12;
//     setPos({ left, width: w, list: Math.max(120, Math.min(256, room - 110)), ...(up ? { bottom: vh - r.top + 4 } : { top: r.bottom + 4 }) });
//   }, [sm]);
//   const toggleOpen = () => {
//     if (!open) place();
//     setOpen((o) => !o);
//   };
//   useEffect(() => {
//     const close = (e) => box.current && !box.current.contains(e.target) && !(panel.current && panel.current.contains(e.target)) && setOpen(false);
//     document.addEventListener("mousedown", close);
//     return () => document.removeEventListener("mousedown", close);
//   }, []);
//   useEffect(() => {
//     if (!open) return undefined;
//     // Page / box scroll aanaa — button kooda nagarum
//     const move = (e) => (panel.current && panel.current.contains(e.target) ? null : place());
//     window.addEventListener("scroll", move, true);
//     window.addEventListener("resize", place);
//     return () => {
//       window.removeEventListener("scroll", move, true);
//       window.removeEventListener("resize", place);
//     };
//   }, [open, place]);
//   const picked = new Set(value);
//   const shown = staff.filter((s) => `${s.employeeId} ${s.fullName} ${s.designation}`.toLowerCase().includes(q.trim().toLowerCase()));
//   const toggle = (id) => onChange(picked.has(id) ? value.filter((v) => v !== id) : [...value, id]);
//   const names = staff.filter((s) => picked.has(s._id));
//   return (
//     <div className="relative" ref={box}>
//       <button
//         type="button"
//         onClick={toggleOpen}
//         className={sm ? `flex h-9 w-full items-center justify-between gap-1 rounded-lg border bg-white px-2.5 text-left text-[13px] ${names.length ? "border-gray-300" : "border-amber-300 bg-amber-50"}` : `${inputCls} flex items-center justify-between text-left`}
//         aria-expanded={open}
//       >
//         <span className={`truncate ${names.length ? (sm ? "font-semibold text-gray-900" : "text-gray-800") : sm ? "text-amber-800" : "text-gray-400"}`}>
//           {names.length ? `${names.slice(0, 2).map((s) => s.fullName).join(", ")}${names.length > 2 ? ` + ${names.length - 2} more` : ""}` : placeholder}
//         </span>
//         <ChevronDown size={sm ? 15 : 18} className="shrink-0 text-gray-500" />
//       </button>
//       {open && pos && createPortal(
//         <div ref={panel} style={{ position: "fixed", left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom }} className="tp-page z-[1000] rounded-xl border border-gray-200 bg-white shadow-xl">
//           <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
//             <Search size={16} className="text-gray-400" />
//             <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or name" className="w-full text-[14px] outline-none" />
//           </div>
//           <ul style={{ maxHeight: pos.list }} className="overflow-y-auto overscroll-contain py-1">
//             {shown.map((s) => (
//               <li key={s._id}>
//                 <button type="button" onClick={() => toggle(s._id)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gray-50">
//                   <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${picked.has(s._id) ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>
//                     {picked.has(s._id) && <Check size={14} />}
//                   </span>
//                   <span className="w-20 shrink-0 font-mono text-[12.5px] text-gray-500">{s.employeeId || "—"}</span>
//                   <span className="min-w-0 flex-1 truncate text-[14px] text-gray-800">{s.fullName}</span>
//                   {s.designation && <span className="hidden truncate text-[12px] text-gray-400 sm:block">{s.designation}</span>}
//                 </button>
//               </li>
//             ))}
//             {!shown.length && <li className="px-3 py-4 text-center text-[13px] text-gray-500">No employees found.</li>}
//           </ul>
//           <div className="flex items-center justify-between border-t border-gray-100 px-3 py-2 text-[13px]">
//             <button type="button" className="font-semibold text-gray-500 hover:text-gray-800" onClick={() => onChange([])}>
//               Clear
//             </button>
//             <span className="text-gray-500">{value.length} selected</span>
//             <button type="button" className="font-semibold text-green-700" onClick={() => setOpen(false)}>
//               Done
//             </button>
//           </div>
//         </div>,
//         document.body,
//       )}
//     </div>
//   );
// };

// // Checkbox dropdown — pala option select pannalaam (Tour Costing filter la)
// export function CheckPick({ allText, label, options, value, onChange, className = "" }) {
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
//   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
//   return (
//     <div className={`relative ${className}`} ref={box}>
//       <button
//         type="button"
//         onClick={() => setOpen(!open)}
//         aria-haspopup="listbox"
//         aria-expanded={open}
//         className={`${inputCls} flex items-center justify-between gap-2 text-left`}
//       >
//         <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
//         <ChevronDown size={16} className="shrink-0 text-gray-500" />
//       </button>
//       {open && (
//         <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[260px] overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
//           {options.map((o) => (
//             <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
//               <input type="checkbox" className="h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
//               {o.text}
//             </label>
//           ))}
//           {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">Nothing to pick.</p>}
//           <div className="mt-1 flex justify-between border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
//             <button type="button" className="text-emerald-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
//             <button type="button" className="text-gray-600 hover:underline" onClick={() => onChange([])}>Clear</button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // Sales dashboard maadhiri — type pannaa list, click pannaa select (keela chip aa varum)
// export function SearchPick({ options, value, onChange, placeholder = "Search tour...", disabled = false, className = "" }) {
//   const [q, setQ] = useState("");
//   const [open, setOpen] = useState(false);
//   const box = useRef(null);
//   useEffect(() => {
//     const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
//     document.addEventListener("mousedown", off);
//     return () => document.removeEventListener("mousedown", off);
//   }, []);
//   const term = q.trim().toLowerCase();
//   const res = options.filter((o) => !term || `${o.text} ${o.sub || ""} ${o.group || ""}`.toLowerCase().includes(term));
//   const add = (list) => onChange([...new Set([...value, ...list])]);
//   const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
//   const allOn = res.length > 0 && res.every((o) => value.includes(o.value));
//   return (
//     <div className={`relative min-w-[min(220px,100%)] flex-1 ${className}`} ref={box}>
//       <Search size={16} className="pointer-events-none absolute left-3.5 top-[23px] -translate-y-1/2 text-gray-400" />
//       <input
//         className={`${inputCls} pl-10`}
//         placeholder={placeholder}
//         value={q}
//         disabled={disabled}
//         onChange={(e) => (setQ(e.target.value), setOpen(true))}
//         onFocus={() => setOpen(true)}
//         onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
//       />
//       {open && !disabled && (
//         <div role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-auto rounded-xl bg-white py-1 shadow-xl ring-1 ring-gray-200">
//           {!res.length ? (
//             <p className="px-4 py-3 text-[13px] text-gray-500">Nothing matches.</p>
//           ) : (
//             <>
//               {/* Checkbox — click pannaa tick / untick, list open-aave irukkum (pala select pannalaam) */}
//               <label className="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-4 py-2 text-[13px] font-semibold text-emerald-700 hover:bg-emerald-50">
//                 <input
//                   type="checkbox"
//                   className="h-4 w-4 shrink-0 accent-emerald-600"
//                   checked={allOn}
//                   onChange={() => (allOn ? onChange(value.filter((x) => !res.some((o) => o.value === x))) : add(res.map((o) => o.value)))}
//                 />
//                 Select all ({res.length})
//               </label>
//               {res.map((o, i) => (
//                 <Fragment key={o.value}>
//                 {/* option la "group" irundhaa — group maarumbodhu heading (eg. New trips / Old trips) */}
//                 {o.group && o.group !== res[i - 1]?.group && (
//                   <p className="sticky top-0 z-10 border-y border-gray-100 bg-gray-50 px-4 py-1.5 text-[12px] font-bold text-gray-600">
//                     {o.group} <span className="font-semibold text-gray-400">· {res.filter((x) => x.group === o.group).length}</span>
//                   </p>
//                 )}
//                 <label className={`flex cursor-pointer items-start gap-3 px-4 py-2 hover:bg-gray-50 ${value.includes(o.value) ? "bg-emerald-50/60" : ""}`}>
//                   <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
//                   <span>
//                     <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
//                     {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
//                   </span>
//                 </label>
//                 </Fragment>
//               ))}
//             </>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// // Select panna items — chips (× vechu edukkalaam)
// export function PickChips({ options, value, onChange, allText }) {
//   if (!value.length)
//     return (
//       <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
//         <ChevronDown size={13} /> {allText}
//       </span>
//     );
//   return value.map((id) => {
//     const o = options.find((x) => x.value === id);
//     return (
//       <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
//         {o ? o.text : id}
//         <button type="button" aria-label="Remove" className="grid h-5 w-5 place-items-center rounded-full hover:bg-emerald-100" onClick={() => onChange(value.filter((x) => x !== id))}>
//           <X size={12} />
//         </button>
//       </span>
//     );
//   });
// }


// pages/TaskPlanner/tpShared.jsx — Task Planner pages ku common (API + chinna UI parts)
// Admin panel la aToken header; staff site la staffMode interceptor adha stoken ah maathidum.
// Backend: tourAdminRoute.js → /api/touradmin/task-planner/...
import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const AccentCtx = createContext("emerald");
import { createPortal } from "react-dom";
import axios from "axios";
import { X, Search, Check, ChevronDown } from "lucide-react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { TourAdminContext } from "../../context/TourAdminContext";
import { IS_STAFF } from "../../staff/staffMode";
import LeaveGuard from "../../components/LeaveGuard";

// Staff site la StaffApp la already ToastContainer irukku — rendu thadava varaama
export const PageToasts = () => (IS_STAFF ? null : <ToastContainer position="top-right" autoClose={3000} />);

// ─── API ───
export const useTpApi = () => {
  const { backendUrl, aToken } = useContext(TourAdminContext);
  const base = `${backendUrl}/api/touradmin/task-planner`;
  const call = useCallback(
    async (method, path, body, params) => {
      try {
        const { data } = await axios({ method, url: base + path, data: body, params, headers: { aToken } });
        return data;
      } catch (e) {
        return e.response?.data?.message ? e.response.data : { success: false, message: "Could not reach the server. Please try again." };
      }
    },
    [base, aToken],
  );
  return useMemo(
    () => ({
      get: (p, params) => call("get", p, undefined, params),
      post: (p, b) => call("post", p, b),
      put: (p, b) => call("put", p, b),
      patch: (p, b) => call("patch", p, b),
      del: (p) => call("delete", p),
    }),
    [call],
  );
};

// ─── Dates ("YYYY-MM-DD" IST strings) ───
export const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
export const fmtDay = (d, withYear = true) => {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
  const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
};
// "Fri, 15 Jan" — kizhamai (day) serthu
export const fmtDayW = (d, withYear = false) => {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(String(d).slice(0, 10))) return "—";
  const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
};
export const fmtDateTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
};
// "AGRA VARANASI FEB 2027" — costing la irundhu varra tour title
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
// ─── Sunday — task date Sunday la vandhaa sivappu tag + confirm ───
export const isSunday = (d) => !!d && new Date(`${d}T00:00:00Z`).getUTCDay() === 0;
export const offDay = (d) => (isSunday(d) ? { label: "Sunday" } : null);
// Chinna sivappu "Sunday" tag
export const OffTag = ({ d, className = "" }) =>
  isSunday(d) ? (
    <span className={`inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11.5px] font-bold text-red-700 ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-red-600" aria-hidden="true" />
      Sunday
    </span>
  ) : null;

export const tripName = (variantName, day) => {
  const m = /^(\d{4})-(\d{2})/.exec(day || "");
  // Pazhaya tour title la already maasam + varusham irundhaa (eg. "KASHI YATRA OCT 2026") thirumba podaadhu
  if (/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s*[-,]?\s*\d{4}\s*$/i.test(String(variantName || "").trim())) return variantName;
  return m ? `${variantName} ${MON[Number(m[2]) - 1]} ${m[1]}` : variantName || "";
};
export const staffName = (s) => (s ? `${s.employeeId ? s.employeeId + " · " : ""}${s.fullName || ""}` : "—");

// ─── Layout ───
// Ovvoru page kum oru colour
export const ACCENTS = {
  emerald: { banner: "from-emerald-500 via-teal-500 to-cyan-500", tab: "bg-emerald-600", soft: "bg-emerald-50 text-emerald-700" },
  violet: { banner: "from-violet-500 via-purple-500 to-fuchsia-500", tab: "bg-violet-600", soft: "bg-violet-50 text-violet-700" },
  sky: { banner: "from-sky-500 via-blue-500 to-indigo-500", tab: "bg-blue-600", soft: "bg-blue-50 text-blue-700" },
  amber: { banner: "from-amber-400 via-orange-500 to-rose-500", tab: "bg-orange-500", soft: "bg-orange-50 text-orange-700" },
  rose: { banner: "from-rose-500 via-pink-500 to-fuchsia-500", tab: "bg-rose-500", soft: "bg-rose-50 text-rose-700" },
};

// Colourful palette — month / variant / staff ku (Tailwind full class names)
export const PALETTE = [
  { bar: "bg-sky-500", head: "bg-sky-50 text-sky-800", chip: "bg-sky-100 text-sky-800", ring: "ring-sky-200", text: "text-sky-700" },
  { bar: "bg-violet-500", head: "bg-violet-50 text-violet-800", chip: "bg-violet-100 text-violet-800", ring: "ring-violet-200", text: "text-violet-700" },
  { bar: "bg-emerald-500", head: "bg-emerald-50 text-emerald-800", chip: "bg-emerald-100 text-emerald-800", ring: "ring-emerald-200", text: "text-emerald-700" },
  { bar: "bg-orange-500", head: "bg-orange-50 text-orange-800", chip: "bg-orange-100 text-orange-800", ring: "ring-orange-200", text: "text-orange-700" },
  { bar: "bg-pink-500", head: "bg-pink-50 text-pink-800", chip: "bg-pink-100 text-pink-800", ring: "ring-pink-200", text: "text-pink-700" },
  { bar: "bg-teal-500", head: "bg-teal-50 text-teal-800", chip: "bg-teal-100 text-teal-800", ring: "ring-teal-200", text: "text-teal-700" },
  { bar: "bg-indigo-500", head: "bg-indigo-50 text-indigo-800", chip: "bg-indigo-100 text-indigo-800", ring: "ring-indigo-200", text: "text-indigo-700" },
  { bar: "bg-amber-500", head: "bg-amber-50 text-amber-800", chip: "bg-amber-100 text-amber-800", ring: "ring-amber-200", text: "text-amber-700" },
  { bar: "bg-rose-500", head: "bg-rose-50 text-rose-800", chip: "bg-rose-100 text-rose-800", ring: "ring-rose-200", text: "text-rose-700" },
  { bar: "bg-cyan-500", head: "bg-cyan-50 text-cyan-800", chip: "bg-cyan-100 text-cyan-800", ring: "ring-cyan-200", text: "text-cyan-700" },
  { bar: "bg-lime-500", head: "bg-lime-50 text-lime-800", chip: "bg-lime-100 text-lime-800", ring: "ring-lime-200", text: "text-lime-700" },
  { bar: "bg-fuchsia-500", head: "bg-fuchsia-50 text-fuchsia-800", chip: "bg-fuchsia-100 text-fuchsia-800", ring: "ring-fuchsia-200", text: "text-fuchsia-700" },
];
export const colorOf = (key) => {
  const str = String(key || "");
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
};
export const initials = (name) =>
  String(name || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

// Mobile / tab la (touch screen) input font 16px ku keezha irundhaa, type panna click pannumbodhu browser page ah zoom pannidum.
// Adhanaala touch screen la mattum input / select / textarea 16px. Desktop la design maaradhu.
const TOUCH_FIT_CSS = `@media (pointer: coarse) { .tp-page input:not([type="checkbox"]):not([type="radio"]), .tp-page select, .tp-page textarea { font-size: 16px !important; } }`;

export const Page = ({ title, subtitle, icon: Icon, accent = "emerald", actions, children }) => {
  const a = ACCENTS[accent] || ACCENTS.emerald;
  return (
    <div className="tp-page mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
      <style>{TOUCH_FIT_CSS}</style>
      <header className={`relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-r ${a.banner} px-5 py-5 text-white shadow-lg sm:mb-6 sm:px-8 sm:py-6`}>
        <span className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            {Icon && (
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/40 backdrop-blur sm:h-14 sm:w-14">
                <Icon size={24} className="sm:h-7 sm:w-7" />
              </span>
            )}
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold leading-tight sm:text-[28px]">{title}</h1>
              {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-white/85 sm:text-[14px] sm:leading-normal">{subtitle}</p>}
            </div>
          </div>
          {actions}
        </div>
      </header>
      <AccentCtx.Provider value={accent}>{children}</AccentCtx.Provider>
    </div>
  );
};

export const Card = ({ title, subtitle, right, children, className = "" }) => (
  <section className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.06)] sm:p-6 ${className}`}>
    {(title || right) && (
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          {title && <h2 className="text-[17px] font-bold text-gray-900">{title}</h2>}
          {subtitle && <p className="mt-0.5 text-[13px] text-gray-500">{subtitle}</p>}
        </div>
        {right}
      </div>
    )}
    {children}
  </section>
);

// Pill tabs — page colour la
export const Tabs = ({ tabs, value, onChange }) => {
  const a = ACCENTS[useContext(AccentCtx)] || ACCENTS.emerald;
  return (
    <div className="mb-5 flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-gray-200 sm:mb-6 sm:flex-nowrap sm:gap-2 sm:overflow-x-auto" role="tablist">
      {tabs.map((t) => {
        const on = value === t.key;
        const Icon = t.icon;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.key)}
            className={`inline-flex flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors sm:flex-none sm:shrink-0 sm:px-4 sm:text-[14.5px] ${
              on ? `${a.tab} text-white shadow-md` : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
          >
            {Icon && <Icon size={17} />}
            {t.label}
            {t.count !== undefined && (
              <span className={`rounded-full px-2 py-0.5 text-[12px] font-bold ${on ? "bg-white/25 text-white" : "bg-gray-100 text-gray-600"}`}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

// Colour stat tile
export const Stat = ({ label, value, tone = "sky" }) => {
  const t = {
    sky: "from-sky-500 to-blue-500",
    green: "from-emerald-500 to-green-500",
    gray: "from-slate-400 to-slate-500",
    red: "from-rose-500 to-red-500",
    violet: "from-violet-500 to-purple-500",
    amber: "from-amber-400 to-orange-500",
  }[tone];
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${t} px-4 py-3 text-white shadow-sm`}>
      <p className="text-[24px] font-bold leading-none">{value}</p>
      <p className="mt-1 text-[12.5px] font-medium text-white/90">{label}</p>
    </div>
  );
};

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
  </label>
);

export const inputCls =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-[14px] text-gray-800 outline-none transition-shadow focus:border-green-500 focus:ring-4 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500";

export const Btn = ({ kind = "primary", className = "", ...p }) => {
  const k = {
    primary: "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300",
    light: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:text-gray-400",
    danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
    ghostDanger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
    blue: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
  }[kind];
  return (
    <button
      type="button"
      {...p}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed ${k} ${className}`}
    />
  );
};

const BADGE = {
  green: "bg-green-50 text-green-700 ring-green-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  gray: "bg-gray-100 text-gray-600 ring-gray-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  teal: "bg-teal-50 text-teal-700 ring-teal-200",
};
const DOT = { green: "bg-green-500", red: "bg-red-500", amber: "bg-amber-500", blue: "bg-blue-500", gray: "bg-gray-400", violet: "bg-violet-500", teal: "bg-teal-500" };
export const Badge = ({ color = "gray", dot = false, children }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${BADGE[color]}`}>
    {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT[color]}`} aria-hidden="true" />}
    {children}
  </span>
);

// Costing / tour status
export const TRIP_STATUS = {
  Available: { color: "green", label: "Available" },
  "Booking Closed": { color: "blue", label: "Booking closed" },
  Unavailable: { color: "amber", label: "Unavailable" },
  Cancelled: { color: "red", label: "Cancelled" },
  "Not linked": { color: "gray", label: "No tour yet" },
  "Tour deleted": { color: "gray", label: "Tour deleted" },
};
export const TripStatus = ({ status }) => {
  const s = TRIP_STATUS[status] || { color: "gray", label: status || "—" };
  return <Badge color={s.color} dot>{s.label}</Badge>;
};

export const Empty = ({ children }) => <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 px-4 py-12 text-center text-[14px] text-gray-500">{children}</div>;
export const Loading = () => <div className="py-10 text-center text-[14px] text-gray-500">Loading…</div>;

// ─── Modal ───
// Popup — × button / Cancel la mattum close aagum. Veliya click pannaalum, Esc press pannaalum close aagaadhu (edit pannum podhu thavari pogaama).
export const Modal = ({ title, onClose, children, footer, wide = false }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4">
      <div role="dialog" aria-modal="true" aria-label={title} className={`max-h-[90vh] w-full ${wide ? "max-w-3xl" : "max-w-lg"} overflow-y-auto rounded-2xl bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h3 className="text-[17px] font-bold text-gray-900">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-gray-500 hover:bg-gray-100" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4 px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
};

// ─── Save pannaadha maatram irundhaa — page / tab vittu pogumbodhu confirm ───
//  • Vera page / back / swipe / tab close → Sales Analytics la irukra adhe LeaveGuard (adhe popup, adhe behaviour)
//  • Page kulla vera tab → guardTab(() => setTab(k), when) → "Switch tab?" popup (adhe design)
// Page la: const { leaveModal, guardTab } = useLeaveGuard(dirty, "Task Scheduler"); … {leaveModal}
export const useLeaveGuard = (dirty, pageName = "this page") => {
  const [tabAsk, setTabAsk] = useState(null); // { fn } — tab maathanum
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  // Save pannaadha maatram irukku nu staff portal auto-refresh ku theriyanum (versionWatch)
  useEffect(() => {
    if (!dirty) return undefined;
    window.__tpUnsaved = (window.__tpUnsaved || 0) + 1;
    return () => {
      window.__tpUnsaved = Math.max(0, (window.__tpUnsaved || 1) - 1);
    };
  }, [dirty]);

  // when kudukkalanna page oda dirty
  const guardTab = useCallback((fn, when) => {
    if (when ?? dirtyRef.current) setTabAsk({ fn });
    else fn();
  }, []);

  const stay = () => setTabAsk(null);
  const switchTab = () => {
    const cur = tabAsk;
    setTabAsk(null);
    cur?.fn();
  };

  const leaveModal = (
    <>
      <LeaveGuard
        when={!!dirty}
        title={`Leave ${pageName}?`}
        message={
          <>
            You have changes on this page that are not saved yet.
            <br />
            Leaving will discard these changes.
            <br />
            Are you sure you want to leave?
          </>
        }
      />
      {tabAsk && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4" onClick={stay}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="tp-tab-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white px-6 py-7 text-center shadow-2xl sm:px-10">
            <h3 id="tp-tab-title" className="text-[22px] font-bold text-gray-900 sm:text-[26px]">Switch tab?</h3>
            <p className="mt-4 text-[15px] leading-relaxed text-gray-700">
              You have changes on this tab that are not saved yet.
              <br />
              They will stay here until you come back.
              <br />
              Do you want to switch?
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" autoFocus onClick={stay} className="rounded-lg bg-gray-200 px-6 py-3 text-[15px] font-semibold text-gray-900 hover:bg-gray-300">
                Cancel (Stay)
              </button>
              <button type="button" onClick={switchTab} className="rounded-lg bg-red-600 px-6 py-3 text-[15px] font-semibold text-white hover:bg-red-700">
                Yes, Switch
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return { leaveModal, guardTab };
};

// ─── Staff multi-select (search + checkboxes) — ID + name ───
// size="sm" — sinna box (Assign la ovvoru task row right side); list right la align, agalamaa
export const StaffMultiSelect = ({ staff, value, onChange, placeholder = "Select employees", size = "" }) => {
  const sm = size === "sm";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef(null);
  const panel = useRef(null);
  // List page mela thani ah (portal) — scroll box kulla irundhaalum maraiyaadhu, list mattum scroll aagum.
  // Keezha idam illana mela thirakkum.
  const [pos, setPos] = useState(null);
  const place = useCallback(() => {
    if (!box.current) return;
    const r = box.current.getBoundingClientRect();
    const vh = window.innerHeight;
    const below = vh - r.bottom;
    const up = below < 380 && r.top > below;
    // Peyar muzhusa theriyanum — box sinnadhaa irundhaalum list konjam agalamaa (max screen width)
    const w = Math.min(window.innerWidth - 16, Math.max(sm ? 320 : r.width, 320));
    const left = Math.max(8, Math.min(sm ? r.right - w : r.left, window.innerWidth - w - 8));
    const room = (up ? r.top : below) - 12;
    setPos({ left, width: w, list: Math.max(120, Math.min(256, room - 110)), ...(up ? { bottom: vh - r.top + 4 } : { top: r.bottom + 4 }) });
  }, [sm]);
  const toggleOpen = () => {
    if (!open) place();
    setOpen((o) => !o);
  };
  useEffect(() => {
    const close = (e) => box.current && !box.current.contains(e.target) && !(panel.current && panel.current.contains(e.target)) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    // Page / box scroll aanaa — button kooda nagarum
    const move = (e) => (panel.current && panel.current.contains(e.target) ? null : place());
    window.addEventListener("scroll", move, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", move, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);
  const picked = new Set(value);
  const shown = staff.filter((s) => `${s.employeeId} ${s.fullName} ${s.designation}`.toLowerCase().includes(q.trim().toLowerCase()));
  const toggle = (id) => onChange(picked.has(id) ? value.filter((v) => v !== id) : [...value, id]);
  const names = staff.filter((s) => picked.has(s._id));
  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        onClick={toggleOpen}
        className={sm ? `flex h-9 w-full items-center justify-between gap-1 rounded-lg border bg-white px-2.5 text-left text-[13px] ${names.length ? "border-gray-300" : "border-amber-300 bg-amber-50"}` : `${inputCls} flex items-center justify-between text-left`}
        aria-expanded={open}
      >
        <span className={`truncate ${names.length ? (sm ? "font-semibold text-gray-900" : "text-gray-800") : sm ? "text-amber-800" : "text-gray-400"}`}>
          {names.length ? `${names.slice(0, 2).map((s) => s.fullName).join(", ")}${names.length > 2 ? ` + ${names.length - 2} more` : ""}` : placeholder}
        </span>
        <ChevronDown size={sm ? 15 : 18} className="shrink-0 text-gray-500" />
      </button>
      {open && pos && createPortal(
        <div ref={panel} style={{ position: "fixed", left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom }} className="tp-page z-[1000] rounded-xl border border-gray-200 bg-white shadow-xl">
          <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
            <Search size={16} className="text-gray-400" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or name" className="w-full text-[14px] outline-none" />
          </div>
          <ul style={{ maxHeight: pos.list }} className="overflow-y-auto overscroll-contain py-1">
            {shown.map((s) => (
              <li key={s._id}>
                <button type="button" onClick={() => toggle(s._id)} className={`flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gray-50 ${picked.has(s._id) ? "bg-green-50/60" : ""}`}>
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${picked.has(s._id) ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>
                    {picked.has(s._id) && <Check size={14} />}
                  </span>
                  {/* Peyar mela muzhusa (wrap aagum), keezha ID · designation */}
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-[14px] font-semibold leading-snug text-gray-900">{s.fullName || "Unnamed"}</span>
                    <span className="block truncate text-[12px] text-gray-500">
                      <span className="font-mono">{s.employeeId || "—"}</span>
                      {s.designation ? ` · ${s.designation}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {!shown.length && <li className="px-3 py-4 text-center text-[13px] text-gray-500">No employees found.</li>}
          </ul>
          <div className="flex items-center justify-between border-t border-gray-100 px-3 py-2 text-[13px]">
            <button type="button" className="font-semibold text-gray-500 hover:text-gray-800" onClick={() => (value.length ? onChange([]) : setOpen(false))}>
              Clear
            </button>
            <span className="text-gray-500">{value.length} selected</span>
            <button type="button" className="font-semibold text-green-700" onClick={() => setOpen(false)}>
              Done
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
};

// Checkbox dropdown — pala option select pannalaam (Tour Costing filter la)
export function CheckPick({ allText, label, options, value, onChange, className = "" }) {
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
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div className={`relative ${className}`} ref={box}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${inputCls} flex items-center justify-between gap-2 text-left`}
      >
        <span className={`truncate ${picked.length ? "font-semibold" : ""}`}>{text}</span>
        <ChevronDown size={16} className="shrink-0 text-gray-500" />
      </button>
      {open && (
        <div role="listbox" aria-multiselectable="true" className="absolute left-0 z-30 mt-2 max-h-80 w-full min-w-[290px] overflow-auto rounded-2xl bg-white p-2 shadow-xl ring-1 ring-gray-200">
          {options.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-gray-800 hover:bg-gray-50">
              <input type="checkbox" className="h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
              {o.text}
            </label>
          ))}
          {!options.length && <p className="px-2.5 py-2 text-[13px] text-gray-500">Nothing to pick.</p>}
          <div className="mt-1 flex items-center justify-between gap-3 whitespace-nowrap border-t border-gray-100 px-2.5 pt-2 text-[13px] font-semibold">
            <span className="flex gap-3">
              <button type="button" className="text-emerald-700 hover:underline" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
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

// Sales dashboard maadhiri — type pannaa list, click pannaa select (keela chip aa varum)
export function SearchPick({ options, value, onChange, placeholder = "Search tour...", disabled = false, className = "" }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    const off = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, []);
  const term = q.trim().toLowerCase();
  const res = options.filter((o) => !term || `${o.text} ${o.sub || ""} ${o.group || ""}`.toLowerCase().includes(term));
  const add = (list) => onChange([...new Set([...value, ...list])]);
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const allOn = res.length > 0 && res.every((o) => value.includes(o.value));
  return (
    <div className={`relative min-w-[min(220px,100%)] flex-1 ${className}`} ref={box}>
      <Search size={16} className="pointer-events-none absolute left-3.5 top-[23px] -translate-y-1/2 text-gray-400" />
      <input
        className={`${inputCls} pl-10`}
        placeholder={placeholder}
        value={q}
        disabled={disabled}
        onChange={(e) => (setQ(e.target.value), setOpen(true))}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      />
      {open && !disabled && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-xl bg-white shadow-xl ring-1 ring-gray-200">
          <div role="listbox" className="max-h-64 overflow-auto overscroll-contain py-1">
          {!res.length ? (
            <p className="px-4 py-3 text-[13px] text-gray-500">Nothing matches.</p>
          ) : (
            <>
              {/* Checkbox — click pannaa tick / untick, list open-aave irukkum (pala select pannalaam) */}
              <label className="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-4 py-2 text-[13px] font-semibold text-emerald-700 hover:bg-emerald-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 shrink-0 accent-emerald-600"
                  checked={allOn}
                  onChange={() => (allOn ? onChange(value.filter((x) => !res.some((o) => o.value === x))) : add(res.map((o) => o.value)))}
                />
                Select all ({res.length})
              </label>
              {res.map((o, i) => (
                <Fragment key={o.value}>
                {/* option la "group" irundhaa — group maarumbodhu heading (eg. New trips / Old trips) */}
                {o.group && o.group !== res[i - 1]?.group && (
                  <p className="sticky top-0 z-10 border-y border-gray-100 bg-gray-50 px-4 py-1.5 text-[12px] font-bold text-gray-600">
                    {o.group} <span className="font-semibold text-gray-400">· {res.filter((x) => x.group === o.group).length}</span>
                  </p>
                )}
                <label className={`flex cursor-pointer items-start gap-3 px-4 py-2 hover:bg-gray-50 ${value.includes(o.value) ? "bg-emerald-50/60" : ""}`}>
                  <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
                  <span>
                    <span className="block text-[13.5px] font-semibold text-gray-900">{o.text}</span>
                    {o.sub && <span className="block text-[12px] text-gray-500">{o.sub}</span>}
                  </span>
                </label>
                </Fragment>
              ))}
            </>
          )}
          </div>
          {/* Keezha — employee picker maadhiriye: Clear · evvalavu select · Done */}
          <div className="flex items-center justify-between rounded-b-xl border-t border-gray-100 px-4 py-2 text-[13px]">
            <button type="button" className="font-semibold text-gray-500 hover:text-gray-800" onClick={() => (value.length ? onChange([]) : setOpen(false))}>
              Clear
            </button>
            <span className="text-gray-500">{value.length} selected</span>
            <button
              type="button"
              className="font-semibold text-green-700"
              onClick={() => {
                setOpen(false);
                setQ("");
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Select panna items — chips (× vechu edukkalaam)
export function PickChips({ options, value, onChange, allText }) {
  if (!value.length)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[12.5px] font-semibold text-gray-500">
        <ChevronDown size={13} /> {allText}
      </span>
    );
  return value.map((id) => {
    const o = options.find((x) => x.value === id);
    return (
      <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 py-1 pl-3 pr-1.5 text-[12.5px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
        {o ? o.text : id}
        <button type="button" aria-label="Remove" className="grid h-5 w-5 place-items-center rounded-full hover:bg-emerald-100" onClick={() => onChange(value.filter((x) => x !== id))}>
          <X size={12} />
        </button>
      </span>
    );
  });
}
