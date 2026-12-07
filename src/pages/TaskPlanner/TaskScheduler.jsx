// pages/TaskPlanner/TaskScheduler.jsx — /task-scheduler
// 1. Tasks: Manual (fixed date) / Auto one time (X days before trip) / Auto repeat (X and X-1 days before)
// 2. Assign: variant → tasks (checkbox) → employees (multiple)
// 3. All staff tasks (view)
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Pencil, X, Check } from "lucide-react";
import { useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, StaffMultiSelect, fmtDay, staffName, todayIST } from "./tpShared";

const blankTask = { title: "", description: "", type: "auto", mode: "once", daysBefore: "", manualDate: "" };

const rulePreview = (f) => {
  if (f.type === "manual") return f.manualDate ? `Reminds on ${fmtDay(f.manualDate)}.` : "Pick the date to remind.";
  const n = Number(f.daysBefore);
  if (f.daysBefore === "" || !Number.isInteger(n) || n < 0) return "Type how many days before the trip.";
  if (f.mode === "repeat") return n === 0 ? "Reminds on the trip day only." : `Reminds ${n} and ${n - 1} days before every trip.`;
  return `Reminds ${n} day${n === 1 ? "" : "s"} before every trip.`;
};

const Segmented = ({ value, onChange, options, label }) => (
  <div className="inline-flex rounded-lg border border-gray-300 bg-white p-0.5" role="radiogroup" aria-label={label}>
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="radio"
        aria-checked={value === o.value}
        onClick={() => onChange(o.value)}
        className={`rounded-md px-3 py-1.5 text-[13.5px] font-semibold ${value === o.value ? "bg-green-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

const typeBadge = (t) =>
  t.type === "manual" ? <Badge color="violet">Manual</Badge> : t.mode === "repeat" ? <Badge color="blue">Auto · repeat</Badge> : <Badge color="green">Auto · one time</Badge>;

// ════════════════════════ Tasks tab ════════════════════════
function TasksTab({ api, templates, reload }) {
  const [f, setF] = useState(blankTask);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e }));

  const save = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return toast.error("Please enter the task title.");
    setSaving(true);
    const body = { ...f, daysBefore: f.type === "auto" ? Number(f.daysBefore) : undefined };
    const r = editId ? await api.put(`/templates/${editId}`, body) : await api.post("/templates", body);
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    toast.success(editId ? "Task updated." : "Task created.");
    setF(blankTask);
    setEditId(null);
    reload();
  };

  const startEdit = (t) => {
    setEditId(t._id);
    setF({ title: t.title, description: t.description || "", type: t.type, mode: t.mode || "once", daysBefore: t.daysBefore ?? "", manualDate: t.manualDate || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggle = async (t) => {
    const r = await api.put(`/templates/${t._id}`, { active: !t.active });
    if (!r.success) return toast.error(r.message);
    toast.success(t.active ? "Task turned off. It won't be added to new trips." : "Task turned on.");
    reload();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <Card title={editId ? "Edit task" : "New task"} className="self-start">
        <form onSubmit={save} className="space-y-4">
          <Field label="Task title">
            <input className={inputCls} value={f.title} onChange={set("title")} placeholder="e.g. Book hotel rooms" maxLength={150} />
          </Field>
          <Field label="Details (optional)">
            <textarea className={inputCls} rows={2} value={f.description} onChange={set("description")} maxLength={1000} />
          </Field>
          <div>
            <span className="mb-1 block text-[13px] font-semibold text-gray-700">When</span>
            <Segmented
              label="Task type"
              value={f.type}
              onChange={set("type")}
              options={[
                { value: "auto", label: "Before each trip" },
                { value: "manual", label: "Fixed date" },
              ]}
            />
          </div>
          {f.type === "auto" ? (
            <>
              <Segmented
                label="Remind"
                value={f.mode}
                onChange={set("mode")}
                options={[
                  { value: "once", label: "One time" },
                  { value: "repeat", label: "Repeat (2 days)" },
                ]}
              />
              <Field label="Days before trip start">
                <input type="number" min="0" max="365" className={`${inputCls} w-32`} value={f.daysBefore} onChange={set("daysBefore")} placeholder="30" />
              </Field>
            </>
          ) : (
            <Field label="Task date">
              <input type="date" min={todayIST()} className={inputCls} value={f.manualDate} onChange={set("manualDate")} />
            </Field>
          )}
          <p className="rounded-lg bg-green-50 px-3 py-2 text-[13px] text-green-800">{rulePreview(f)}</p>
          {editId && <p className="text-[12.5px] text-gray-500">Date changes apply to new trips. Tasks already given to staff keep their dates.</p>}
          <div className="flex gap-2">
            <Btn type="submit" disabled={saving}>{saving ? "Saving…" : editId ? "Save task" : "Create task"}</Btn>
            {editId && (
              <Btn kind="light" onClick={() => (setEditId(null), setF(blankTask))}>Cancel</Btn>
            )}
          </div>
        </form>
      </Card>

      <Card title="Tasks">
        {!templates ? (
          <Loading />
        ) : !templates.length ? (
          <Empty>No tasks yet. Create your first task on the left.</Empty>
        ) : (
          <ul className="divide-y divide-gray-100">
            {templates.map((t) => (
              <li key={t._id} className={`flex flex-wrap items-center gap-3 py-3 ${t.active ? "" : "opacity-60"}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-gray-900">{t.title}</span>
                    {typeBadge(t)}
                    {!t.active && <Badge>Off</Badge>}
                  </div>
                  <p className="text-[13px] text-gray-500">{t.type === "manual" ? `On ${fmtDay(t.manualDate)}` : t.rule}</p>
                  {t.description && <p className="mt-0.5 text-[13px] text-gray-600">{t.description}</p>}
                </div>
                <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => startEdit(t)}><Pencil size={14} /> Edit</Btn>
                <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => toggle(t)}>{t.active ? "Turn off" : "Turn on"}</Btn>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

// ════════════════════════ Assign tab ════════════════════════
function AssignTab({ api, variants, templates, staff }) {
  const [variantId, setVariantId] = useState("");
  const [picked, setPicked] = useState([]);
  const [people, setPeople] = useState([]);
  const [saving, setSaving] = useState(false);
  const [current, setCurrent] = useState(null);
  const [removing, setRemoving] = useState(null);

  const loadCurrent = useCallback(async () => {
    if (!variantId) return setCurrent(null);
    const r = await api.get("/assignments", { variantId });
    setCurrent(r.success ? r.data : []);
  }, [api, variantId]);
  useEffect(() => {
    loadCurrent();
  }, [loadCurrent]);

  const active = (templates || []).filter((t) => t.active);
  const togglePick = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const assign = async () => {
    if (!variantId) return toast.error("Please select a variant.");
    if (!picked.length) return toast.error("Please tick at least one task.");
    if (!people.length) return toast.error("Please select at least one employee.");
    setSaving(true);
    const r = await api.post("/assignments", { variantId, templateIds: picked, staffIds: people });
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setPicked([]);
    setPeople([]);
    loadCurrent();
  };

  const remove = async () => {
    const r = await api.del(`/assignments/${removing._id}`);
    if (!r.success) return toast.error(r.message);
    toast.success(r.removedTasks ? `Removed. ${r.removedTasks} pending task(s) taken back.` : "Removed.");
    setRemoving(null);
    loadCurrent();
  };

  // current assignments → task wise group
  const byTask = useMemo(() => {
    const m = new Map();
    (current || []).forEach((a) => {
      const k = String(a.template._id);
      if (!m.has(k)) m.set(k, { template: a.template, rows: [] });
      m.get(k).rows.push(a);
    });
    return [...m.values()];
  }, [current]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <Card title="Assign tasks" className="self-start">
        <div className="space-y-5">
          <Field label="1. Variant (tour name)">
            <select className={inputCls} value={variantId} onChange={(e) => setVariantId(e.target.value)}>
              <option value="">Select variant</option>
              {variants.filter((v) => v.active).map((v) => (
                <option key={v._id} value={v._id}>{v.name}{v.code ? ` (${v.code})` : ""}</option>
              ))}
            </select>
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
              <Empty>No tasks yet. Create tasks in the Tasks tab.</Empty>
            ) : (
              <ul className="max-h-72 space-y-1 overflow-y-auto rounded-xl border border-gray-200 p-1">
                {active.map((t) => {
                  const on = picked.includes(t._id);
                  return (
                    <li key={t._id}>
                      <button type="button" onClick={() => togglePick(t._id)} aria-pressed={on} className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left ${on ? "bg-green-50" : "hover:bg-gray-50"}`}>
                        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${on ? "border-green-600 bg-green-600 text-white" : "border-gray-300"}`}>{on && <Check size={14} />}</span>
                        <span className="min-w-0">
                          <span className="block text-[14px] font-semibold text-gray-800">{t.title}</span>
                          <span className="block text-[12.5px] text-gray-500">{t.type === "manual" ? `On ${fmtDay(t.manualDate)}` : t.rule}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <Field label="3. Employees">
            <StaffMultiSelect staff={staff} value={people} onChange={setPeople} />
          </Field>

          <Btn onClick={assign} disabled={saving} className="w-full">
            {saving ? "Assigning…" : `Assign${picked.length ? ` ${picked.length} task(s)` : ""}${people.length ? ` to ${people.length} employee(s)` : ""}`}
          </Btn>
        </div>
      </Card>

      <Card title="Already assigned for this variant">
        {!variantId ? (
          <Empty>Select a variant to see who has which task.</Empty>
        ) : !current ? (
          <Loading />
        ) : !byTask.length ? (
          <Empty>Nothing assigned for this variant yet.</Empty>
        ) : (
          <ul className="space-y-4">
            {byTask.map((g) => (
              <li key={g.template._id}>
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-900">{g.template.title}</span>
                  {typeBadge(g.template)}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {g.rows.map((a) => (
                    <span key={a._id} className="inline-flex items-center gap-1 rounded-full bg-gray-100 py-1 pl-3 pr-1 text-[13px] text-gray-700">
                      {staffName(a.staff)}
                      <button type="button" onClick={() => setRemoving(a)} className="rounded-full p-0.5 text-gray-500 hover:bg-red-100 hover:text-red-600" aria-label={`Remove ${a.staff.fullName}`}>
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {removing && (
        <Modal
          title="Remove assignment?"
          onClose={() => setRemoving(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setRemoving(null)}>Cancel</Btn>
              <Btn kind="danger" onClick={remove}>Remove</Btn>
            </>
          }
        >
          <p className="text-[14px] text-gray-700">
            <b>{removing.staff.fullName}</b> will stop getting <b>{removing.template.title}</b> for new trips. Their pending tasks for it will be taken back. Completed tasks stay.
          </p>
        </Modal>
      )}
    </div>
  );
}

// ════════════════════════ All staff tasks tab ════════════════════════
function AllTasksTab({ api, variants, staff }) {
  const [f, setF] = useState({ variantId: "", staffId: "", status: "pending" });
  const [rows, setRows] = useState(null);
  const today = todayIST();

  useEffect(() => {
    let live = true;
    setRows(null);
    api.get("/all-tasks", Object.fromEntries(Object.entries(f).filter(([, v]) => v))).then((r) => {
      if (!live) return;
      setRows(r.success ? r.data : []);
      if (!r.success) toast.error(r.message);
    });
    return () => {
      live = false;
    };
  }, [api, f]);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  return (
    <Card
      right={
        <div className="flex flex-wrap gap-2">
          <select className={`${inputCls} w-auto`} value={f.variantId} onChange={set("variantId")} aria-label="Variant">
            <option value="">All variants</option>
            {variants.map((v) => <option key={v._id} value={v._id}>{v.name}</option>)}
          </select>
          <select className={`${inputCls} w-auto`} value={f.staffId} onChange={set("staffId")} aria-label="Employee">
            <option value="">All employees</option>
            {staff.map((s) => <option key={s._id} value={s._id}>{staffName(s)}</option>)}
          </select>
          <select className={`${inputCls} w-auto`} value={f.status} onChange={set("status")} aria-label="Status">
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="">All</option>
          </select>
        </div>
      }
    >
      {!rows ? (
        <Loading />
      ) : !rows.length ? (
        <Empty>No tasks for these filters.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[14px]">
            <thead className="border-b border-gray-200 text-[12.5px] text-gray-500">
              <tr>
                <th className="py-2 pr-3 font-semibold">Task</th>
                <th className="py-2 pr-3 font-semibold">Trip</th>
                <th className="py-2 pr-3 font-semibold">Remind on</th>
                <th className="py-2 pr-3 font-semibold">Employee</th>
                <th className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((t) => {
                const late = t.status === "pending" && t.dueDate < today;
                return (
                  <tr key={t._id}>
                    <td className="py-3 pr-3 font-semibold text-gray-800">{t.title}</td>
                    <td className="py-3 pr-3">
                      {t.tripCode ? (
                        <>
                          <span className="font-mono font-semibold">{t.tripCode}</span>
                          <span className="block text-[12.5px] text-gray-500">{t.variantName} · starts {fmtDay(t.tripStartDate)}</span>
                        </>
                      ) : (
                        <span className="text-gray-500">{t.variantName} · fixed date</span>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      {(t.remindDates || []).map((d) => fmtDay(d, false)).join(", ")}
                      {t.etaChanged && <span className="ml-1"><Badge color="amber">ETA changed</Badge></span>}
                    </td>
                    <td className="py-3 pr-3">{staffName(t.assignedTo)}</td>
                    <td className="py-3">
                      {t.status === "completed" ? <Badge color="green">Completed</Badge> : late ? <Badge color="red">Overdue</Badge> : <Badge color="amber">Pending</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// ════════════════════════ Page ════════════════════════
export default function TaskScheduler() {
  const api = useTpApi();
  const [tab, setTab] = useState("tasks");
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
    <Page title="Task Scheduler" subtitle="Create tasks, then assign them to employees for each tour variant.">
      <PageToasts />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "tasks", label: "Tasks", count: templates ? templates.length : undefined },
          { key: "assign", label: "Assign" },
          { key: "all", label: "All staff tasks" },
        ]}
      />
      {tab === "tasks" && <TasksTab api={api} templates={templates} reload={loadTemplates} />}
      {tab === "assign" && <AssignTab api={api} variants={variants} templates={templates} staff={staff} />}
      {tab === "all" && <AllTasksTab api={api} variants={variants} staff={staff} />}
    </Page>
  );
}
