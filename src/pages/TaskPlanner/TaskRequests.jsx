// // // pages/TaskPlanner/TaskRequests.jsx — /task-requests
// // // Staff ETA request (pudhu date) / Forward request (vera staff ku) — admin team approve / reject.
// // import { useCallback, useEffect, useState } from "react";
// // import { toast } from "react-toastify";
// // import { ArrowRight, CalendarClock, Forward, ClipboardCheck } from "lucide-react";
// // import { useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, fmtDay, fmtDateTime, staffName, tripName } from "./tpShared";

// // export default function TaskRequests() {
// //   const api = useTpApi();
// //   const [status, setStatus] = useState("pending");
// //   const [type, setType] = useState("");
// //   const [rows, setRows] = useState(null);
// //   const [counts, setCounts] = useState({});
// //   const [deciding, setDeciding] = useState(null); // { req, decision }
// //   const [note, setNote] = useState("");
// //   const [busy, setBusy] = useState(false);

// //   // Tab (status / type) maarinaa mattum loading; approve / reject apram amaidhiyaa refresh
// //   useEffect(() => {
// //     setRows(null);
// //   }, [status, type]);
// //   const load = useCallback(async () => {
// //     const r = await api.get("/requests", { status, ...(type ? { type } : {}) });
// //     if (!r.success) {
// //       setRows([]);
// //       return toast.error(r.message);
// //     }
// //     setRows(r.data);
// //     setCounts(r.counts || {});
// //   }, [api, status, type]);
// //   useEffect(() => {
// //     load();
// //   }, [load]);

// //   const decide = async () => {
// //     if (deciding.decision === "reject" && !note.trim()) return toast.error("Please write why you are rejecting.");
// //     setBusy(true);
// //     const r = await api.patch(`/requests/${deciding.req._id}/${deciding.decision}`, { note });
// //     setBusy(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(r.message);
// //     setDeciding(null);
// //     setNote("");
// //     load();
// //   };

// //   return (
// //     <Page icon={ClipboardCheck} accent="amber" title="Task Requests" subtitle="Approve or reject date changes (ETA) and task forwards asked by staff.">
// //       <PageToasts />
// //       <div className="flex flex-wrap items-end justify-between gap-x-3">
// //         <Tabs
// //           value={status}
// //           onChange={setStatus}
// //           tabs={[
// //             { key: "pending", label: "Waiting", count: counts.pending || 0 },
// //             { key: "approved", label: "Approved", count: counts.approved || 0 },
// //             { key: "rejected", label: "Rejected", count: counts.rejected || 0 },
// //             { key: "withdrawn", label: "Revoked history", count: counts.withdrawn || 0 },
// //           ]}
// //         />
// //         <select className={`${inputCls} mb-5 sm:mb-6 sm:w-56`} value={type} onChange={(e) => setType(e.target.value)} aria-label="Request type">
// //           <option value="">ETA and forward</option>
// //           <option value="eta">ETA only</option>
// //           <option value="forward">Forward only</option>
// //         </select>
// //       </div>

// //       {!rows ? (
// //         <Loading />
// //       ) : !rows.length ? (
// //         <Empty>{status === "pending" ? "No requests waiting. All caught up." : status === "withdrawn" ? "No staff has withdrawn a request." : "No requests here."}</Empty>
// //       ) : (
// //         <ul className="space-y-3">
// //           {rows.map((r) => {
// //             const t = r.task || {};
// //             return (
// //               <li key={r._id} className={`overflow-hidden rounded-2xl border-l-[6px] ${r.type === "eta" ? "border-amber-400" : "border-blue-500"}`}>
// //                 <Card className="rounded-l-none !p-4 sm:!p-6">
// //                   <div className="flex flex-wrap items-start gap-3 sm:gap-4">
// //                     <div className={`hidden h-10 w-10 shrink-0 place-items-center rounded-full sm:grid ${r.type === "eta" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700"}`}>
// //                       {r.type === "eta" ? <CalendarClock size={20} /> : <Forward size={20} />}
// //                     </div>
// //                     <div className="min-w-0 flex-1 basis-full space-y-1.5 sm:basis-0">
// //                       <div className="flex flex-wrap items-center gap-2">
// //                         <Badge color={r.type === "eta" ? "amber" : "blue"}>{r.type === "eta" ? "ETA request" : "Forward request"}</Badge>
// //                         <span className="basis-full font-semibold text-gray-900 sm:basis-auto">{t.title || "Task removed"}</span>
// //                         {t.tripCode && <span className="font-mono text-[13px] text-gray-600">{t.tripCode}</span>}
// //                         {t.variantName && <span className="text-[13px] text-gray-500">{tripName(t.variantName, t.tripStartDate)}{t.tripStartDate ? ` · starts ${fmtDay(t.tripStartDate)}` : ""}</span>}
// //                       </div>
// //                       <p className="break-words text-[14px] text-gray-700">
// //                         <b>{staffName(r.requestedBy)}</b>
// //                         {r.type === "eta" ? (
// //                           <>
// //                             {" "}wants to move the date{" "}
// //                             <span className="inline-flex flex-wrap items-center gap-1 font-semibold">
// //                               {fmtDay(t.dueDate)} <ArrowRight size={14} /> {fmtDay(r.newDate)}
// //                             </span>
// //                           </>
// //                         ) : (
// //                           <>
// //                             {" "}wants to give this task to <b>{(r.toStaffs?.length ? r.toStaffs : [r.toStaff]).map(staffName).join(", ")}</b>
// //                           </>
// //                         )}
// //                       </p>
// //                       <p className="rounded-lg bg-gray-50 px-3 py-2 text-[13.5px] text-gray-700">“{r.reason}”</p>
// //                       <p className="text-[12.5px] text-gray-500">
// //                         Asked {fmtDateTime(r.createdAt)}
// //                         {r.status === "withdrawn" ? (
// //                           <>
// //                             {" "}· <b className="text-gray-700">Withdrawn by {r.decidedBy?.name || staffName(r.requestedBy)}</b> {fmtDateTime(r.decidedAt)}
// //                           </>
// //                         ) : (
// //                           r.status !== "pending" && (
// //                             <>
// //                               {" "}· {r.status === "approved" ? "Approved" : "Rejected"} by {r.decidedBy?.name || "—"} {fmtDateTime(r.decidedAt)}
// //                               {r.decisionNote ? ` · “${r.decisionNote}”` : ""}
// //                             </>
// //                           )
// //                         )}
// //                       </p>
// //                     </div>
// //                     {r.status === "pending" ? (
// //                       <div className="flex w-full gap-2 sm:w-auto">
// //                         <Btn kind="ghostDanger" className="flex-1 sm:flex-none" onClick={() => (setNote(""), setDeciding({ req: r, decision: "reject" }))}>Reject</Btn>
// //                         <Btn className="flex-1 sm:flex-none" onClick={() => (setNote(""), setDeciding({ req: r, decision: "approve" }))}>Approve</Btn>
// //                       </div>
// //                     ) : (
// //                       <span className="order-first sm:order-none"><Badge color={r.status === "approved" ? "green" : r.status === "withdrawn" ? "gray" : "red"}>
// //                         {r.status === "approved" ? "Approved" : r.status === "withdrawn" ? "Withdrawn" : "Rejected"}
// //                       </Badge></span>
// //                     )}
// //                   </div>
// //                 </Card>
// //               </li>
// //             );
// //           })}
// //         </ul>
// //       )}

// //       {deciding && (
// //         <Modal
// //           title={deciding.decision === "approve" ? "Approve request" : "Reject request"}
// //           onClose={() => setDeciding(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setDeciding(null)}>Cancel</Btn>
// //               <Btn kind={deciding.decision === "approve" ? "primary" : "danger"} onClick={decide} disabled={busy}>
// //                 {busy ? "Saving…" : deciding.decision === "approve" ? "Approve" : "Reject"}
// //               </Btn>
// //             </>
// //           }
// //         >
// //           <p className="text-[14px] text-gray-700">
// //             {deciding.decision === "approve"
// //               ? deciding.req.type === "eta"
// //                 ? `The task date will change to ${fmtDay(deciding.req.newDate)}.`
// //                 : (deciding.req.toStaffs?.length || 0) > 1
// //                   ? `The task will move to ${deciding.req.toStaffs.map((x) => x?.fullName).join(", ")} (each gets their own copy) and leave ${deciding.req.requestedBy?.fullName || "the current employee"}'s list.`
// //                   : `The task will move to ${deciding.req.toStaff?.fullName || "the new employee"} and leave ${deciding.req.requestedBy?.fullName || "the current employee"}'s list.`
// //               : "The employee will see that the request was rejected, with your note."}
// //           </p>
// //           <Field label={deciding.decision === "approve" ? "Note (optional)" : "Reason for rejecting"}>
// //             <textarea className={inputCls} rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} autoFocus />
// //           </Field>
// //         </Modal>
// //       )}
// //     </Page>
// //   );
// // }


// // pages/TaskPlanner/TaskRequests.jsx — /task-requests
// // Staff ETA request (pudhu date) / Forward request (vera staff ku) — admin team approve / reject.
// import { useCallback, useEffect, useRef, useState } from "react";
// import { toast } from "react-toastify";
// import { ArrowRight, CalendarClock, Forward, ClipboardCheck, RefreshCw } from "lucide-react";
// import { useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, fmtDay, fmtDateTime, staffName, tripName } from "./tpShared";

// export default function TaskRequests() {
//   const api = useTpApi();
//   const [status, setStatus] = useState("pending");
//   const [type, setType] = useState("");
//   const [rows, setRows] = useState(null);
//   const [counts, setCounts] = useState({});
//   const [deciding, setDeciding] = useState(null); // { req, decision }
//   const [note, setNote] = useState("");
//   const [busy, setBusy] = useState(false);

//   // Tab (status / type) maarinaa mattum loading; approve / reject apram amaidhiyaa refresh
//   useEffect(() => {
//     setRows(null);
//   }, [status, type]);
//   const [refreshing, setRefreshing] = useState(false);
//   const [lastAt, setLastAt] = useState(null);
//   const load = useCallback(
//     async (quiet = false) => {
//       const r = await api.get("/requests", { status, ...(type ? { type } : {}) });
//       if (!r.success) {
//         if (!quiet) {
//           setRows([]);
//           toast.error(r.message);
//         }
//         return;
//       }
//       setRows(r.data);
//       setCounts(r.counts || {});
//       setLastAt(new Date());
//     },
//     [api, status, type],
//   );
//   useEffect(() => {
//     load();
//   }, [load]);

//   // Refresh button
//   const refresh = async () => {
//     setRefreshing(true);
//     await load();
//     setRefreshing(false);
//   };
//   // Thaane refresh — ovvoru 30 second um, window ku thirumba vandhaalum (page open la irundhaa mattum; Approve / Reject popup open la irundhaa illa)
//   const openRef = useRef(false);
//   openRef.current = !!deciding;
//   useEffect(() => {
//     const tick = () => document.visibilityState === "visible" && !openRef.current && load(true);
//     const id = setInterval(tick, 30000);
//     window.addEventListener("focus", tick);
//     document.addEventListener("visibilitychange", tick);
//     return () => {
//       clearInterval(id);
//       window.removeEventListener("focus", tick);
//       document.removeEventListener("visibilitychange", tick);
//     };
//   }, [load]);

//   const decide = async () => {
//     if (deciding.decision === "reject" && !note.trim()) return toast.error("Please write why you are rejecting.");
//     setBusy(true);
//     const r = await api.patch(`/requests/${deciding.req._id}/${deciding.decision}`, { note });
//     setBusy(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message);
//     setDeciding(null);
//     setNote("");
//     load();
//   };

//   return (
//     <Page
//       icon={ClipboardCheck}
//       accent="amber"
//       title="Task Requests"
//       subtitle="Approve or reject date changes (ETA) and task forwards asked by staff."
//       actions={
//         <div className="flex flex-col items-start gap-1 sm:items-end">
//           <button
//             type="button"
//             onClick={refresh}
//             disabled={refreshing}
//             className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-[14px] font-semibold text-white ring-1 ring-white/50 transition-colors hover:bg-white/30 disabled:opacity-70"
//           >
//             <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
//             {refreshing ? "Refreshing…" : "Refresh"}
//           </button>
//           {lastAt && <span className="text-[12px] text-white/85">Updated {lastAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })} · refreshes every 30 seconds</span>}
//         </div>
//       }
//     >
//       <PageToasts />
//       <div className="flex flex-wrap items-end justify-between gap-x-3">
//         <Tabs
//           value={status}
//           onChange={setStatus}
//           tabs={[
//             { key: "pending", label: "Waiting", count: counts.pending || 0 },
//             { key: "approved", label: "Approved", count: counts.approved || 0 },
//             { key: "rejected", label: "Rejected", count: counts.rejected || 0 },
//             { key: "withdrawn", label: "Revoked history", count: counts.withdrawn || 0 },
//           ]}
//         />
//         <select className={`${inputCls} mb-5 sm:mb-6 sm:w-56`} value={type} onChange={(e) => setType(e.target.value)} aria-label="Request type">
//           <option value="">ETA and forward</option>
//           <option value="eta">ETA only</option>
//           <option value="forward">Forward only</option>
//         </select>
//       </div>

//       {!rows ? (
//         <Loading />
//       ) : !rows.length ? (
//         <Empty>{status === "pending" ? "No requests waiting. All caught up." : status === "withdrawn" ? "No staff has withdrawn a request." : "No requests here."}</Empty>
//       ) : (
//         <ul className="space-y-3">
//           {rows.map((r) => {
//             const t = r.task || {};
//             return (
//               <li key={r._id} className={`overflow-hidden rounded-2xl border-l-[6px] ${r.type === "eta" ? "border-amber-400" : "border-blue-500"}`}>
//                 <Card className="rounded-l-none !p-4 sm:!p-6">
//                   <div className="flex flex-wrap items-start gap-3 sm:gap-4">
//                     <div className={`hidden h-10 w-10 shrink-0 place-items-center rounded-full sm:grid ${r.type === "eta" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700"}`}>
//                       {r.type === "eta" ? <CalendarClock size={20} /> : <Forward size={20} />}
//                     </div>
//                     <div className="min-w-0 flex-1 basis-full space-y-1.5 sm:basis-0">
//                       <div className="flex flex-wrap items-center gap-2">
//                         <Badge color={r.type === "eta" ? "amber" : "blue"}>{r.type === "eta" ? "ETA request" : "Forward request"}</Badge>
//                         <span className="basis-full font-semibold text-gray-900 sm:basis-auto">{t.title || "Task removed"}</span>
//                         {t.tripCode && <span className="font-mono text-[13px] text-gray-600">{t.tripCode}</span>}
//                         {t.variantName && <span className="text-[13px] text-gray-500">{tripName(t.variantName, t.tripStartDate)}{t.tripStartDate ? ` · starts ${fmtDay(t.tripStartDate)}` : ""}</span>}
//                       </div>
//                       <p className="break-words text-[14px] text-gray-700">
//                         <b>{staffName(r.requestedBy)}</b>
//                         {r.type === "eta" ? (
//                           <>
//                             {" "}wants to move the date{" "}
//                             <span className="inline-flex flex-wrap items-center gap-1 font-semibold">
//                               {fmtDay(t.dueDate)} <ArrowRight size={14} /> {fmtDay(r.newDate)}
//                             </span>
//                           </>
//                         ) : (
//                           <>
//                             {" "}wants to give this task to <b>{(r.toStaffs?.length ? r.toStaffs : [r.toStaff]).map(staffName).join(", ")}</b>
//                           </>
//                         )}
//                       </p>
//                       <p className="rounded-lg bg-gray-50 px-3 py-2 text-[13.5px] text-gray-700">“{r.reason}”</p>
//                       <p className="text-[12.5px] text-gray-500">
//                         Asked {fmtDateTime(r.createdAt)}
//                         {r.status === "withdrawn" ? (
//                           <>
//                             {" "}· <b className="text-gray-700">Withdrawn by {r.decidedBy?.name || staffName(r.requestedBy)}</b> {fmtDateTime(r.decidedAt)}
//                           </>
//                         ) : (
//                           r.status !== "pending" && (
//                             <>
//                               {" "}· {r.status === "approved" ? "Approved" : "Rejected"} by {r.decidedBy?.name || "—"} {fmtDateTime(r.decidedAt)}
//                               {r.decisionNote ? ` · “${r.decisionNote}”` : ""}
//                             </>
//                           )
//                         )}
//                       </p>
//                     </div>
//                     {r.status === "pending" ? (
//                       <div className="flex w-full gap-2 sm:w-auto">
//                         <Btn kind="ghostDanger" className="flex-1 sm:flex-none" onClick={() => (setNote(""), setDeciding({ req: r, decision: "reject" }))}>Reject</Btn>
//                         <Btn className="flex-1 sm:flex-none" onClick={() => (setNote(""), setDeciding({ req: r, decision: "approve" }))}>Approve</Btn>
//                       </div>
//                     ) : (
//                       <span className="order-first sm:order-none"><Badge color={r.status === "approved" ? "green" : r.status === "withdrawn" ? "gray" : "red"}>
//                         {r.status === "approved" ? "Approved" : r.status === "withdrawn" ? "Withdrawn" : "Rejected"}
//                       </Badge></span>
//                     )}
//                   </div>
//                 </Card>
//               </li>
//             );
//           })}
//         </ul>
//       )}

//       {deciding && (
//         <Modal
//           title={deciding.decision === "approve" ? "Approve request" : "Reject request"}
//           onClose={() => setDeciding(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setDeciding(null)}>Cancel</Btn>
//               <Btn kind={deciding.decision === "approve" ? "primary" : "danger"} onClick={decide} disabled={busy}>
//                 {busy ? "Saving…" : deciding.decision === "approve" ? "Approve" : "Reject"}
//               </Btn>
//             </>
//           }
//         >
//           <p className="text-[14px] text-gray-700">
//             {deciding.decision === "approve"
//               ? deciding.req.type === "eta"
//                 ? `The task date will change to ${fmtDay(deciding.req.newDate)}.`
//                 : (deciding.req.toStaffs?.length || 0) > 1
//                   ? `The task will move to ${deciding.req.toStaffs.map((x) => x?.fullName).join(", ")} (each gets their own copy) and leave ${deciding.req.requestedBy?.fullName || "the current employee"}'s list.`
//                   : `The task will move to ${deciding.req.toStaff?.fullName || "the new employee"} and leave ${deciding.req.requestedBy?.fullName || "the current employee"}'s list.`
//               : "The employee will see that the request was rejected, with your note."}
//           </p>
//           <Field label={deciding.decision === "approve" ? "Note (optional)" : "Reason for rejecting"}>
//             <textarea className={inputCls} rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} autoFocus />
//           </Field>
//         </Modal>
//       )}
//     </Page>
//   );
// }


// pages/TaskPlanner/TaskRequests.jsx — /task-requests
// Staff ETA request (pudhu date) / Forward request (vera staff ku) — admin team approve / reject.
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { ArrowRight, CalendarClock, Forward, ClipboardCheck, RefreshCw } from "lucide-react";
import { useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, fmtDay, fmtDateTime, staffName, tripName } from "./tpShared";

export default function TaskRequests() {
  const api = useTpApi();
  const [status, setStatus] = useState("pending");
  const [type, setType] = useState("");
  const [rows, setRows] = useState(null);
  const [counts, setCounts] = useState({});
  const [deciding, setDeciding] = useState(null); // { req, decision }
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  // Tab (status / type) maarinaa mattum loading; approve / reject apram amaidhiyaa refresh
  useEffect(() => {
    setRows(null);
  }, [status, type]);
  const [refreshing, setRefreshing] = useState(false);
  const [lastAt, setLastAt] = useState(null);
  const load = useCallback(
    async (quiet = false) => {
      const r = await api.get("/requests", { status, ...(type ? { type } : {}) });
      if (!r.success) {
        if (!quiet) {
          setRows([]);
          toast.error(r.message);
        }
        return;
      }
      setRows(r.data);
      setCounts(r.counts || {});
      setLastAt(new Date());
    },
    [api, status, type],
  );
  useEffect(() => {
    load();
  }, [load]);

  // Refresh button
  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };
  // Thaane refresh — ovvoru 30 second um, window ku thirumba vandhaalum (page open la irundhaa mattum; Approve / Reject popup open la irundhaa illa)
  const openRef = useRef(false);
  openRef.current = !!deciding;
  useEffect(() => {
    const tick = () => document.visibilityState === "visible" && !openRef.current && load(true);
    const id = setInterval(tick, 30000);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [load]);

  const decide = async () => {
    if (deciding.decision === "reject" && !note.trim()) return toast.error("Please write why you are rejecting.");
    setBusy(true);
    const r = await api.patch(`/requests/${deciding.req._id}/${deciding.decision}`, { note });
    setBusy(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setDeciding(null);
    setNote("");
    load();
  };

  return (
    <Page
      icon={ClipboardCheck}
      accent="amber"
      title="Task Requests"
      subtitle="Approve or reject date changes (ETA) and task forwards asked by staff."
      actions={
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-[14px] font-semibold text-white ring-1 ring-white/50 transition-colors hover:bg-white/30 disabled:opacity-70"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
          {lastAt && <span className="text-[12px] text-white/85">Updated {lastAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })} · refreshes every 30 seconds</span>}
        </div>
      }
    >
      <PageToasts />
      <div className="flex flex-wrap items-end justify-between gap-x-3">
        <Tabs
          value={status}
          onChange={setStatus}
          tabs={[
            { key: "pending", label: "Waiting", count: counts.pending || 0 },
            { key: "approved", label: "Approved", count: counts.approved || 0 },
            { key: "rejected", label: "Rejected", count: counts.rejected || 0 },
            { key: "withdrawn", label: "Revoked history", count: counts.withdrawn || 0 },
          ]}
        />
        <select className={`${inputCls} mb-5 sm:mb-6 sm:w-56`} value={type} onChange={(e) => setType(e.target.value)} aria-label="Request type">
          <option value="">ETA and forward</option>
          <option value="eta">ETA only</option>
          <option value="forward">Forward only</option>
        </select>
      </div>

      {!rows ? (
        <Loading />
      ) : !rows.length ? (
        <Empty>{status === "pending" ? "No requests waiting. All caught up." : status === "withdrawn" ? "No staff has withdrawn a request." : "No requests here."}</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => {
            const t = r.task || {};
            return (
              <li key={r._id} className={`overflow-hidden rounded-2xl border-l-[6px] ${r.type === "eta" ? "border-amber-400" : "border-blue-500"}`}>
                <Card className="rounded-l-none !p-4 sm:!p-6">
                  <div className="flex flex-wrap items-start gap-3 sm:gap-4">
                    <div className={`hidden h-10 w-10 shrink-0 place-items-center rounded-full sm:grid ${r.type === "eta" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700"}`}>
                      {r.type === "eta" ? <CalendarClock size={20} /> : <Forward size={20} />}
                    </div>
                    <div className="min-w-0 flex-1 basis-full space-y-1.5 sm:basis-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge color={r.type === "eta" ? "amber" : "blue"}>{r.type === "eta" ? "ETA request" : "Forward request"}</Badge>
                        <span className="basis-full font-semibold text-gray-900 sm:basis-auto">{t.title || "Task removed"}</span>
                        {t.tripCode && <span className="font-mono text-[13px] text-gray-600">{t.tripCode}</span>}
                        {t.variantName && <span className="text-[13px] text-gray-500">{tripName(t.variantName, t.tripStartDate)}{t.tripStartDate ? ` · starts ${fmtDay(t.tripStartDate)}` : ""}</span>}
                      </div>
                      <p className="break-words text-[14px] text-gray-700">
                        <b>{staffName(r.requestedBy)}</b>
                        {r.type === "eta" ? (
                          <>
                            {" "}wants to move the date{" "}
                            <span className="inline-flex flex-wrap items-center gap-1 font-semibold">
                              {fmtDay(t.dueDate)} <ArrowRight size={14} /> {fmtDay(r.newDate)}
                            </span>
                          </>
                        ) : (
                          <>
                            {" "}wants to give this task to <b>{(r.toStaffs?.length ? r.toStaffs : [r.toStaff]).map(staffName).join(", ")}</b>
                          </>
                        )}
                      </p>
                      <p className="rounded-lg bg-gray-50 px-3 py-2 text-[13.5px] text-gray-700">“{r.reason}”</p>
                      <p className="text-[12.5px] text-gray-500">
                        Asked {fmtDateTime(r.createdAt)}
                        {r.status === "withdrawn" ? (
                          <>
                            {" "}· <b className="text-gray-700">Withdrawn by {r.decidedBy?.name || staffName(r.requestedBy)}</b> {fmtDateTime(r.decidedAt)}
                          </>
                        ) : (
                          r.status !== "pending" && (
                            <>
                              {" "}· {r.status === "approved" ? "Approved" : "Rejected"} by {r.decidedBy?.name || "—"} {fmtDateTime(r.decidedAt)}
                              {r.decisionNote ? ` · “${r.decisionNote}”` : ""}
                            </>
                          )
                        )}
                      </p>
                    </div>
                    {r.status === "pending" ? (
                      <div className="flex w-full gap-2 sm:w-auto">
                        <Btn kind="ghostDanger" className="flex-1 sm:flex-none" onClick={() => (setNote(""), setDeciding({ req: r, decision: "reject" }))}>Reject</Btn>
                        <Btn className="flex-1 sm:flex-none" onClick={() => (setNote(""), setDeciding({ req: r, decision: "approve" }))}>Approve</Btn>
                      </div>
                    ) : (
                      <span className="order-first sm:order-none"><Badge color={r.status === "approved" ? "green" : r.status === "withdrawn" ? "gray" : "red"}>
                        {r.status === "approved" ? "Approved" : r.status === "withdrawn" ? "Withdrawn" : "Rejected"}
                      </Badge></span>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {deciding && (
        <Modal
          title={deciding.decision === "approve" ? "Approve request" : "Reject request"}
          onClose={() => setDeciding(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setDeciding(null)}>Cancel</Btn>
              <Btn kind={deciding.decision === "approve" ? "primary" : "danger"} onClick={decide} disabled={busy}>
                {busy ? "Saving…" : deciding.decision === "approve" ? "Approve" : "Reject"}
              </Btn>
            </>
          }
        >
          <p className="text-[14px] text-gray-700">
            {deciding.decision === "approve"
              ? deciding.req.type === "eta"
                ? `The task date will change to ${fmtDay(deciding.req.newDate)}.`
                : (deciding.req.toStaffs?.length || 0) > 1
                  ? `The task will move to ${deciding.req.toStaffs.map((x) => x?.fullName).join(", ")} (each gets their own copy) and leave ${deciding.req.requestedBy?.fullName || "the current employee"}'s list.`
                  : `The task will move to ${deciding.req.toStaff?.fullName || "the new employee"} and leave ${deciding.req.requestedBy?.fullName || "the current employee"}'s list.`
              : "The employee will see that the request was rejected, with your note."}
          </p>
          <Field label={deciding.decision === "approve" ? "Note (optional)" : "Reason for rejecting"}>
            <textarea className={inputCls} rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} autoFocus />
          </Field>
        </Modal>
      )}
    </Page>
  );
}
