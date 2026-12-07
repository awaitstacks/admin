// pages/TaskPlanner/tpShared.jsx — Task Planner pages ku common (API + chinna UI parts)
// Admin panel la aToken header; staff site la staffMode interceptor adha stoken ah maathidum.
// Backend: tourAdminRoute.js → /api/touradmin/task-planner/...
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { X, Search, Check, ChevronDown } from "lucide-react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { TourAdminContext } from "../../context/TourAdminContext";
import { IS_STAFF } from "../../staff/staffMode";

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
export const fmtDateTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
};
export const staffName = (s) => (s ? `${s.employeeId ? s.employeeId + " · " : ""}${s.fullName || ""}` : "—");

// ─── Layout ───
export const Page = ({ title, subtitle, actions, children }) => (
  <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 pl-12 lg:pl-0">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="mt-1 text-[14px] text-gray-500">{subtitle}</p>}
      </div>
      {actions}
    </div>
    {children}
  </div>
);

export const Card = ({ title, right, children, className = "" }) => (
  <section className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm ${className}`}>
    {(title || right) && (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        {title && <h2 className="text-[16px] font-bold text-gray-800">{title}</h2>}
        {right}
      </div>
    )}
    {children}
  </section>
);

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="mb-5 flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1" role="tablist">
    {tabs.map((t) => (
      <button
        key={t.key}
        type="button"
        role="tab"
        aria-selected={value === t.key}
        onClick={() => onChange(t.key)}
        className={`rounded-lg px-4 py-2 text-[14px] font-semibold transition-colors ${
          value === t.key ? "bg-white text-green-700 shadow-sm" : "text-gray-600 hover:text-gray-900"
        }`}
      >
        {t.label}
        {t.count !== undefined && (
          <span className={`ml-2 rounded-full px-2 py-0.5 text-[12px] ${value === t.key ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"}`}>
            {t.count}
          </span>
        )}
      </button>
    ))}
  </div>
);

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1 block text-[13px] font-semibold text-gray-700">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-[12.5px] text-gray-500">{hint}</span>}
  </label>
);

export const inputCls =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-[14px] text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-50 disabled:text-gray-500";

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
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-[14px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:cursor-not-allowed ${k} ${className}`}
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
};
export const Badge = ({ color = "gray", children }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${BADGE[color]}`}>{children}</span>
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
  return <Badge color={s.color}>{s.label}</Badge>;
};

export const Empty = ({ children }) => <div className="rounded-xl border border-dashed border-gray-300 px-4 py-10 text-center text-[14px] text-gray-500">{children}</div>;
export const Loading = () => <div className="py-10 text-center text-[14px] text-gray-500">Loading…</div>;

// ─── Modal ───
export const Modal = ({ title, onClose, children, footer }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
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

// ─── Staff multi-select (search + checkboxes) — ID + name ───
export const StaffMultiSelect = ({ staff, value, onChange, placeholder = "Select employees" }) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef(null);
  useEffect(() => {
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const picked = new Set(value);
  const shown = staff.filter((s) => `${s.employeeId} ${s.fullName} ${s.designation}`.toLowerCase().includes(q.trim().toLowerCase()));
  const toggle = (id) => onChange(picked.has(id) ? value.filter((v) => v !== id) : [...value, id]);
  const names = staff.filter((s) => picked.has(s._id));
  return (
    <div className="relative" ref={box}>
      <button type="button" onClick={() => setOpen((o) => !o)} className={`${inputCls} flex items-center justify-between text-left`} aria-expanded={open}>
        <span className={`truncate ${names.length ? "text-gray-800" : "text-gray-400"}`}>
          {names.length ? `${names.slice(0, 2).map((s) => s.fullName).join(", ")}${names.length > 2 ? ` + ${names.length - 2} more` : ""}` : placeholder}
        </span>
        <ChevronDown size={18} className="shrink-0 text-gray-500" />
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-xl">
          <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
            <Search size={16} className="text-gray-400" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or name" className="w-full text-[14px] outline-none" />
          </div>
          <ul className="max-h-64 overflow-y-auto py-1">
            {shown.map((s) => (
              <li key={s._id}>
                <button type="button" onClick={() => toggle(s._id)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gray-50">
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${picked.has(s._id) ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>
                    {picked.has(s._id) && <Check size={14} />}
                  </span>
                  <span className="w-20 shrink-0 font-mono text-[12.5px] text-gray-500">{s.employeeId || "—"}</span>
                  <span className="min-w-0 flex-1 truncate text-[14px] text-gray-800">{s.fullName}</span>
                  {s.designation && <span className="hidden truncate text-[12px] text-gray-400 sm:block">{s.designation}</span>}
                </button>
              </li>
            ))}
            {!shown.length && <li className="px-3 py-4 text-center text-[13px] text-gray-500">No employees found.</li>}
          </ul>
          <div className="flex items-center justify-between border-t border-gray-100 px-3 py-2 text-[13px]">
            <button type="button" className="font-semibold text-gray-500 hover:text-gray-800" onClick={() => onChange([])}>
              Clear
            </button>
            <span className="text-gray-500">{value.length} selected</span>
            <button type="button" className="font-semibold text-green-700" onClick={() => setOpen(false)}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
