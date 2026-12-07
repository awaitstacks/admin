// staff/MyTasks.jsx — Staff login → My Tasks (/my-tasks)
// Pending: Mark complete · ETA request (date + reason) · Forward request (staff + reason)
// Completed: Reopen. ETA / Forward admin team approve pannaa dhaan maarum.
import { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { BellRing, CalendarClock, CheckCircle2, Forward, RotateCcw } from "lucide-react";
import { StaffContext } from "./StaffContext";
import { fetchMyTasks, dueInfo, TASKS_CHANGED, desktopAlertsSupported, playChime } from "./taskReminders";
import { Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, fmtDay, fmtDateTime, staffName } from "../pages/TaskPlanner/tpShared";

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

function TaskCard({ t, today, onAction }) {
  const pending = t.status === "pending";
  const isToday = (t.remindDates || []).includes(today);
  const late = pending && t.dueDate < today && !isToday;
  const req = t.pendingRequest;
  const lastRejected = t.lastDecision?.status === "rejected" && !req ? t.lastDecision : null;

  return (
    <li className={`rounded-2xl border bg-white p-4 shadow-sm ${late ? "border-red-200" : isToday && pending ? "border-green-300" : "border-gray-200"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15.5px] font-bold text-gray-900">{t.title}</h3>
            {pending && isToday && <Badge color="green">Today</Badge>}
            {late && <Badge color="red">Overdue</Badge>}
            {t.etaChanged && <Badge color="amber">New date approved</Badge>}
          </div>
          <p className="mt-0.5 text-[13.5px] text-gray-600">
            {t.tripCode ? (
              <>
                <span className="font-mono font-semibold text-gray-800">{t.tripCode}</span> · {t.variantName} · trip starts {fmtDay(t.tripStartDate)}
              </>
            ) : (
              <>{t.variantName}</>
            )}
          </p>
          {t.description && <p className="mt-1 text-[13.5px] text-gray-700">{t.description}</p>}
          <p className="mt-1 text-[13px] text-gray-500">
            {pending ? (
              <>Remind on {(t.remindDates || []).map((d) => fmtDay(d, false)).join(" and ")}</>
            ) : (
              <>Completed {fmtDateTime(t.completedAt)}</>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {pending ? (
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
            <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => onAction("reopen", t)}>
              <RotateCcw size={15} /> Reopen
            </Btn>
          )}
        </div>
      </div>

      {req && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[13px] text-amber-900">
          <span>
            Waiting for approval:{" "}
            {req.type === "eta" ? <>move to <b>{fmtDay(req.newDate)}</b></> : <>forward to <b>{staffName(req.toStaff)}</b></>} · “{req.reason}”
          </span>
          <button type="button" className="font-semibold underline underline-offset-2" onClick={() => onAction("withdraw", t)}>
            Withdraw request
          </button>
        </div>
      )}
      {lastRejected && (
        <div className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-800">
          Your {lastRejected.type === "eta" ? "ETA" : "forward"} request was rejected{lastRejected.note ? `: “${lastRejected.note}”` : "."}
        </div>
      )}
    </li>
  );
}

export default function MyTasks() {
  const { staff: me } = useContext(StaffContext);
  const [tab, setTab] = useState("pending");
  const [data, setData] = useState(null);
  const [today, setToday] = useState("");
  const [staffOpts, setStaffOpts] = useState([]);
  const [dialog, setDialog] = useState(null); // { kind, task }
  const [form, setForm] = useState({ newDate: "", reason: "", toStaffId: "" });
  const [busy, setBusy] = useState(false);
  const [perm, setPerm] = useState(desktopAlertsSupported() ? Notification.permission : "unsupported");

  const load = useCallback(async () => {
    const r = await fetchMyTasks();
    if (!r?.success) {
      setData([]);
      return toast.error(r?.message || "Could not load your tasks.");
    }
    setToday(r.today);
    setData(r.data);
  }, []);
  useEffect(() => {
    load();
    api("get", "/my/staff-options").then((r) => r.success && setStaffOpts(r.data));
  }, [load]);

  const afterChange = async (msg) => {
    toast.success(msg);
    setDialog(null);
    await load();
    changed();
  };

  const onAction = async (kind, task) => {
    if (kind === "complete" || kind === "reopen") {
      const r = await api("patch", `/my/tasks/${task._id}/${kind}`, {});
      return r.success ? afterChange(r.message) : toast.error(r.message);
    }
    if (kind === "withdraw") {
      const r = await api("delete", `/my/requests/${task.pendingRequest._id}`);
      return r.success ? afterChange(r.message) : toast.error(r.message);
    }
    setForm({ newDate: "", reason: "", toStaffId: "" });
    setDialog({ kind, task });
  };

  const send = async () => {
    const { kind, task } = dialog;
    if (kind === "eta" && !form.newDate) return toast.error("Please select the new date.");
    if (kind === "forward" && !form.toStaffId) return toast.error("Please select the employee.");
    if (!form.reason.trim()) return toast.error("Please enter the reason.");
    setBusy(true);
    const r =
      kind === "eta"
        ? await api("post", `/my/tasks/${task._id}/eta-request`, { newDate: form.newDate, reason: form.reason })
        : await api("post", `/my/tasks/${task._id}/forward-request`, { toStaffId: form.toStaffId, reason: form.reason });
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

  const pending = (data || []).filter((t) => t.status === "pending");
  const done = (data || []).filter((t) => t.status === "completed").sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)));
  const { count } = dueInfo(data, today);
  const list = tab === "pending" ? pending : done;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-16 sm:px-6 lg:pt-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 pl-12 lg:pl-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
          <p className="mt-1 text-[14px] text-gray-500">
            {data ? (count ? `${count} task${count === 1 ? "" : "s"} need${count === 1 ? "s" : ""} your attention today.` : "Nothing due today.") : " "}
          </p>
        </div>
        {perm === "default" && (
          <Btn kind="light" onClick={askPermission}>
            <BellRing size={16} /> Turn on desktop alerts
          </Btn>
        )}
        {perm === "denied" && <span className="text-[12.5px] text-gray-500">Desktop alerts are blocked in this browser.</span>}
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "pending", label: "Pending", count: data ? pending.length : undefined },
          { key: "completed", label: "Completed", count: data ? done.length : undefined },
        ]}
      />

      {!data ? (
        <Loading />
      ) : !list.length ? (
        <Empty>{tab === "pending" ? "No pending tasks. Nice work." : "Completed tasks will show here."}</Empty>
      ) : (
        <ul className="space-y-3">
          {list.map((t) => (
            <TaskCard key={t._id} t={t} today={today} onAction={onAction} />
          ))}
        </ul>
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
          <Card className="!p-3 !shadow-none">
            <p className="text-[14px] font-semibold text-gray-900">{dialog.task.title}</p>
            <p className="text-[13px] text-gray-500">
              {dialog.task.tripCode ? `${dialog.task.tripCode} · ` : ""}current date {fmtDay(dialog.task.dueDate)}
            </p>
          </Card>
          {dialog.kind === "eta" ? (
            <Field label="New date">
              <input type="date" min={today} className={inputCls} value={form.newDate} onChange={(e) => setForm({ ...form, newDate: e.target.value })} />
            </Field>
          ) : (
            <Field label="Forward to" hint="The task stays with you until the admin team approves.">
              <select className={inputCls} value={form.toStaffId} onChange={(e) => setForm({ ...form, toStaffId: e.target.value })}>
                <option value="">Select employee</option>
                {staffOpts.filter((s) => String(s._id) !== String(me?._id)).map((s) => (
                  <option key={s._id} value={s._id}>{staffName(s)}</option>
                ))}
              </select>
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
