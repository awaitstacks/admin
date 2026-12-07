// pages/TaskPlanner/TourCosting.jsx — /tour-costing
// Variant + trip start date + vendor start date → trip code (mudhal manual, apram auto).
// Inga create aana trip, Add Tour page la dropdown la varum.
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Pencil, Search, SkipForward } from "lucide-react";
import { useTpApi, Page, Card, Field, inputCls, Btn, Badge, TripStatus, TRIP_STATUS, Empty, Loading, Modal, PageToasts, fmtDay } from "./tpShared";

export default function TourCosting() {
  const api = useTpApi();
  const [variants, setVariants] = useState([]);
  const [form, setForm] = useState({ variantId: "", tripStartDate: "", vendorStartDate: "", manualCode: "" });
  const [skip, setSkip] = useState(false);
  const [next, setNext] = useState(null); // next-code response
  const [saving, setSaving] = useState(false);
  const [trips, setTrips] = useState(null);
  const [filter, setFilter] = useState({ variantId: "", status: "", q: "" });
  const [edit, setEdit] = useState(null);

  const loadVariants = useCallback(async () => {
    const r = await api.get("/variants");
    if (r.success) setVariants(r.data);
    else toast.error(r.message);
  }, [api]);

  const loadTrips = useCallback(async () => {
    const r = await api.get("/costings", filter.variantId ? { variantId: filter.variantId } : undefined);
    if (r.success) setTrips(r.data);
    else {
      setTrips([]);
      toast.error(r.message);
    }
  }, [api, filter.variantId]);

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
  }, [loadTrips]);
  useEffect(() => {
    setSkip(false);
    loadNext(form.variantId);
  }, [form.variantId, loadNext]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const canSkip = next && !next.needsManual && next.skipCode !== next.normalCode;
  const code = next ? (next.needsManual ? form.manualCode.trim().toUpperCase() : skip && canSkip ? next.skipCode : next.normalCode) : "";

  const create = async (e) => {
    e.preventDefault();
    if (!form.variantId) return toast.error("Please select a variant.");
    if (!form.tripStartDate) return toast.error("Please select the trip start date.");
    if (next?.needsManual && !form.manualCode.trim()) return toast.error("Please enter the first trip code, e.g. AV001.");
    setSaving(true);
    const r = await api.post("/costings", { ...form, skipSerial: skip && canSkip });
    setSaving(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message);
    setForm((f) => ({ ...f, tripStartDate: "", vendorStartDate: "", manualCode: "" }));
    loadNext(form.variantId);
    loadTrips();
    loadVariants();
  };

  const saveEdit = async () => {
    const r = await api.patch(`/costings/${edit._id}`, { tripStartDate: edit.tripStartDate, vendorStartDate: edit.vendorStartDate || "" });
    if (!r.success) return toast.error(r.message);
    toast.success("Costing updated.");
    setEdit(null);
    loadTrips();
  };

  const activeVariants = variants.filter((v) => v.active);
  const shown = (trips || [])
    .filter((t) => !filter.status || t.status === filter.status)
    .filter((t) => `${t.tripCode} ${t.variantName}`.toLowerCase().includes(filter.q.trim().toLowerCase()));

  return (
    <Page title="Tour Costing" subtitle="Create a trip for a variant. Its trip code and start date are used when you add the tour.">
      <PageToasts />

      <Card title="New costing" className="mb-6">
        <form onSubmit={create} className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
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
            </div>
            <Field label="Trip start date">
              <input type="date" className={inputCls} value={form.tripStartDate} onChange={set("tripStartDate")} />
            </Field>
            <Field label="Vendor start date">
              <input type="date" className={inputCls} value={form.vendorStartDate} onChange={set("vendorStartDate")} />
            </Field>
          </div>

          {/* Trip code panel */}
          <div className="flex flex-col rounded-xl border border-gray-200 bg-gray-50 p-4">
            <span className="text-[13px] font-semibold text-gray-600">Trip code</span>
            {!form.variantId ? (
              <p className="mt-2 text-[13.5px] text-gray-500">Select a variant to see the next trip code.</p>
            ) : !next ? (
              <p className="mt-2 text-[13.5px] text-gray-500">Loading…</p>
            ) : next.needsManual ? (
              <div className="mt-2 space-y-2">
                <input
                  className={`${inputCls} font-mono uppercase`}
                  value={form.manualCode}
                  onChange={set("manualCode")}
                  placeholder="e.g. AV012"
                  maxLength={10}
                  aria-label="First trip code"
                />
                <p className="text-[12.5px] text-gray-500">First trip for this variant. Type the letters and the number. Next trips will continue automatically.</p>
              </div>
            ) : (
              <div className="mt-1">
                <p className="font-mono text-[34px] font-bold leading-tight text-gray-900">{code}</p>
                <p className="text-[12.5px] text-gray-500">
                  {next.lastTrip ? (
                    <>
                      Last trip {next.lastTrip.tripCode} · {TRIP_STATUS[next.lastTrip.status]?.label || next.lastTrip.status}
                    </>
                  ) : (
                    "First auto code"
                  )}
                </p>
                {canSkip && (
                  <button
                    type="button"
                    onClick={() => setSkip((s) => !s)}
                    aria-pressed={skip}
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-semibold ${
                      skip ? "border-amber-400 bg-amber-50 text-amber-800" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <SkipForward size={14} />
                    {skip ? `Skipping serial (use ${next.normalCode} instead)` : `Skip serial → ${next.skipCode}`}
                  </button>
                )}
              </div>
            )}
            <Btn type="submit" className="mt-4 w-full" disabled={saving || !form.variantId}>
              {saving ? "Creating…" : code ? `Create costing ${code}` : "Create costing"}
            </Btn>
          </div>
        </form>
      </Card>

      <Card
        title="All costings"
        right={
          <div className="flex flex-wrap gap-2">
            <select className={`${inputCls} w-auto`} value={filter.variantId} onChange={(e) => setFilter((f) => ({ ...f, variantId: e.target.value }))} aria-label="Filter by variant">
              <option value="">All variants</option>
              {variants.map((v) => (
                <option key={v._id} value={v._id}>{v.name}</option>
              ))}
            </select>
            <select className={`${inputCls} w-auto`} value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))} aria-label="Filter by status">
              <option value="">All status</option>
              {Object.entries(TRIP_STATUS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} w-48 pl-9`} placeholder="Trip code" value={filter.q} onChange={(e) => setFilter((f) => ({ ...f, q: e.target.value }))} />
            </div>
          </div>
        }
      >
        {!trips ? (
          <Loading />
        ) : !shown.length ? (
          <Empty>{trips.length ? "No costings match these filters." : "No costings yet."}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[14px]">
              <thead className="border-b border-gray-200 text-[12.5px] text-gray-500">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Trip code</th>
                  <th className="py-2 pr-3 font-semibold">Tour name</th>
                  <th className="py-2 pr-3 font-semibold">Trip start</th>
                  <th className="py-2 pr-3 font-semibold">Vendor start</th>
                  <th className="py-2 pr-3 font-semibold">Tour status</th>
                  <th className="py-2 font-semibold"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {shown.map((t) => (
                  <tr key={t._id}>
                    <td className="py-3 pr-3">
                      <span className="font-mono font-bold text-gray-900">{t.tripCode}</span>
                      {t.manualCode && <span className="ml-2"><Badge color="violet">First</Badge></span>}
                      {t.skippedSerial && <span className="ml-2"><Badge color="amber">Skipped</Badge></span>}
                    </td>
                    <td className="py-3 pr-3 text-gray-800">{t.variantName}</td>
                    <td className="py-3 pr-3">{fmtDay(t.tripStartDate)}</td>
                    <td className="py-3 pr-3">{fmtDay(t.vendorStartDate)}</td>
                    <td className="py-3 pr-3"><TripStatus status={t.status} /></td>
                    <td className="py-3 text-right">
                      <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setEdit({ _id: t._id, tripCode: t.tripCode, tripStartDate: t.tripStartDate, vendorStartDate: t.vendorStartDate || "" })}>
                        <Pencil size={14} /> Dates
                      </Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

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
          <Field label="Trip start date" hint="The tour's Trip Start Date and staff reminder dates change too.">
            <input type="date" className={inputCls} value={edit.tripStartDate} onChange={(e) => setEdit({ ...edit, tripStartDate: e.target.value })} />
          </Field>
          <Field label="Vendor start date">
            <input type="date" className={inputCls} value={edit.vendorStartDate} onChange={(e) => setEdit({ ...edit, vendorStartDate: e.target.value })} />
          </Field>
        </Modal>
      )}
    </Page>
  );
}
