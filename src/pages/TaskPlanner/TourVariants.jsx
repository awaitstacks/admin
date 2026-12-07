// pages/TaskPlanner/TourVariants.jsx — /tour-variants
// Standard tour name (variant) create + list. Trip code (AV) mudhal costing la set aagum.
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Pencil, Search } from "lucide-react";
import { useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, fmtDay } from "./tpShared";

export default function TourVariants() {
  const api = useTpApi();
  const [tab, setTab] = useState("create");
  const [list, setList] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null); // { _id, name }

  const load = useCallback(async () => {
    const r = await api.get("/variants");
    if (r.success) setList(r.data);
    else {
      setList([]);
      toast.error(r.message);
    }
  }, [api]);
  useEffect(() => {
    load();
  }, [load]);

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Please enter the tour name.");
    setSaving(true);
    const r = await api.post("/variants", { name });
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    toast.success(`"${r.data.name}" created.`);
    setName("");
    await load();
    setTab("list");
  };

  const update = async (id, body, msg) => {
    const r = await api.put(`/variants/${id}`, body);
    if (!r.success) return toast.error(r.message) && false;
    toast.success(msg);
    await load();
    return true;
  };

  const shown = (list || []).filter((v) => `${v.name} ${v.code || ""}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Page title="Tour Variants" subtitle="Standard tour names. Costing and tasks use these names.">
      <PageToasts />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: "create", label: "Create variant" },
          { key: "list", label: "All variants", count: list ? list.length : undefined },
        ]}
      />

      {tab === "create" && (
        <Card className="max-w-xl">
          <form onSubmit={create} className="space-y-4">
            <Field label="Tour name" hint="Example: Agra Varanasi. The trip code (like AV) is set when you create the first costing.">
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Tour name" maxLength={120} autoFocus />
            </Field>
            <Btn type="submit" disabled={saving}>
              {saving ? "Creating…" : "Create variant"}
            </Btn>
          </form>
        </Card>
      )}

      {tab === "list" && (
        <Card
          right={
            <div className="relative w-full sm:w-72">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9`} placeholder="Search tour name or code" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          }
        >
          {!list ? (
            <Loading />
          ) : !shown.length ? (
            <Empty>{list.length ? "No variants match your search." : "No variants yet. Create one in the Create variant tab."}</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[14px]">
                <thead className="border-b border-gray-200 text-[12.5px] text-gray-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Tour name</th>
                    <th className="py-2 pr-3 font-semibold">Code</th>
                    <th className="py-2 pr-3 font-semibold">Trips</th>
                    <th className="py-2 pr-3 font-semibold">Latest trip</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 font-semibold"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {shown.map((v) => (
                    <tr key={v._id} className={v.active ? "" : "text-gray-400"}>
                      <td className="py-3 pr-3 font-semibold text-gray-800">{v.name}</td>
                      <td className="py-3 pr-3">{v.code ? <span className="font-mono font-semibold">{v.code}</span> : <span className="text-[13px] text-gray-400">Set on first costing</span>}</td>
                      <td className="py-3 pr-3">{v.tripCount}</td>
                      <td className="py-3 pr-3">{v.lastTripDate ? fmtDay(v.lastTripDate) : "—"}</td>
                      <td className="py-3 pr-3">
                        <button
                          type="button"
                          onClick={() => update(v._id, { active: !v.active }, v.active ? `"${v.name}" is now inactive.` : `"${v.name}" is now active.`)}
                          title={v.active ? "Click to make inactive" : "Click to make active"}
                        >
                          <Badge color={v.active ? "green" : "gray"}>{v.active ? "Active" : "Inactive"}</Badge>
                        </button>
                      </td>
                      <td className="py-3 text-right">
                        <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setEdit({ _id: v._id, name: v.name })}>
                          <Pencil size={14} /> Rename
                        </Btn>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {edit && (
        <Modal
          title="Rename variant"
          onClose={() => setEdit(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setEdit(null)}>Cancel</Btn>
              <Btn onClick={async () => (await update(edit._id, { name: edit.name }, "Variant renamed.")) && setEdit(null)}>Save name</Btn>
            </>
          }
        >
          <Field label="Tour name" hint="Costings and staff tasks will show the new name. Tours already created keep their own title.">
            <input className={inputCls} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} maxLength={120} autoFocus />
          </Field>
        </Modal>
      )}
    </Page>
  );
}
