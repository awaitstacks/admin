// // // pages/TaskPlanner/TourVariants.jsx — /tour-variants
// // // Standard tour name (variant) create + list. Trip code (AV) mudhal costing la set aagum.
// // import { useCallback, useEffect, useState } from "react";
// // import { toast } from "react-toastify";
// // import { Pencil, Search, Layers, Trash2 } from "lucide-react";
// // import { colorOf, initials, useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, fmtDay } from "./tpShared";

// // export default function TourVariants() {
// //   const api = useTpApi();
// //   const [tab, setTab] = useState("create");
// //   const [list, setList] = useState(null);
// //   const [name, setName] = useState("");
// //   const [saving, setSaving] = useState(false);
// //   const [q, setQ] = useState("");
// //   const [edit, setEdit] = useState(null); // { _id, name }
// //   const [del, setDel] = useState(null); // delete confirm — variant
// //   const [deleting, setDeleting] = useState(false);
// //   const doDelete = async () => {
// //     setDeleting(true);
// //     const r = await api.del(`/variants/${del._id}`);
// //     setDeleting(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(r.message || "Variant deleted.");
// //     setDel(null);
// //     load();
// //   };

// //   const load = useCallback(async () => {
// //     const r = await api.get("/variants");
// //     if (r.success) setList(r.data);
// //     else {
// //       setList([]);
// //       toast.error(r.message);
// //     }
// //   }, [api]);
// //   useEffect(() => {
// //     load();
// //   }, [load]);

// //   // Similar name check — "Agra" type pannaa, "Agra Varanasi" already irundhaa confirm kekkanum
// //   const [similar, setSimilar] = useState(null); // [variants] — confirm modal
// //   const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
// //   const similarTo = (n) => {
// //     const a = norm(n);
// //     if (!a) return [];
// //     const aw = a.split(" ")[0];
// //     return (list || []).filter((v) => {
// //       const b = norm(v.name);
// //       if (!b || b === a) return false; // exact same — server "already exists" sollum
// //       const bw = b.split(" ")[0];
// //       return b.startsWith(a) || a.startsWith(b) || (aw.length >= 3 && aw === bw);
// //     });
// //   };
// //   const create = async (e, confirmed = false) => {
// //     e?.preventDefault?.();
// //     if (!name.trim()) return toast.error("Please enter the tour name.");
// //     if (!confirmed) {
// //       const sim = similarTo(name);
// //       if (sim.length) return setSimilar(sim);
// //     }
// //     setSimilar(null);
// //     setSaving(true);
// //     const r = await api.post("/variants", { name });
// //     setSaving(false);
// //     if (!r.success) return toast.error(r.message);
// //     toast.success(`"${r.data.name}" created.`);
// //     setName("");
// //     await load();
// //     setTab("list");
// //   };

// //   const update = async (id, body, msg) => {
// //     const r = await api.put(`/variants/${id}`, body);
// //     if (!r.success) return toast.error(r.message) && false;
// //     toast.success(msg);
// //     await load();
// //     return true;
// //   };

// //   const shown = (list || []).filter((v) => `${v.name} ${v.code || ""}`.toLowerCase().includes(q.trim().toLowerCase()));

// //   return (
// //     <Page icon={Layers} accent="violet" title="Tour Variants" subtitle="Standard tour names. Costing and tasks use these names.">
// //       <PageToasts />
// //       <Tabs
// //         value={tab}
// //         onChange={setTab}
// //         tabs={[
// //           { key: "create", label: "Create variant" },
// //           { key: "list", label: "All variants", count: list ? list.length : undefined },
// //         ]}
// //       />

// //       {tab === "create" && (
// //         <Card className="max-w-xl">
// //           <form onSubmit={create} className="space-y-4">
// //             <Field label="Tour name" hint="Example: Agra Varanasi. The trip code (like AV) is set when you create the first costing.">
// //               <input className={`${inputCls} uppercase placeholder:normal-case`} value={name} onChange={(e) => setName(e.target.value.toUpperCase())} placeholder="Tour name" maxLength={120} autoFocus />
// //             </Field>
// //             <Btn type="submit" disabled={saving}>
// //               {saving ? "Creating…" : "Create variant"}
// //             </Btn>
// //           </form>
// //         </Card>
// //       )}

// //       {tab === "list" && (
// //         <Card
// //           right={
// //             <div className="relative w-full sm:w-72">
// //               <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
// //               <input className={`${inputCls} pl-9`} placeholder="Search tour name or code" value={q} onChange={(e) => setQ(e.target.value)} />
// //             </div>
// //           }
// //         >
// //           {!list ? (
// //             <Loading />
// //           ) : !shown.length ? (
// //             <Empty>{list.length ? "No variants match your search." : "No variants yet. Create one in the Create variant tab."}</Empty>
// //           ) : (
// //             <>
// //             {/* Mobile — ovvoru variant um thani card (table idikkaama) */}
// //             <ul className="divide-y divide-gray-100 sm:hidden">
// //               {shown.map((v) => (
// //                 <li key={v._id} className={`py-3.5 ${v.active ? "" : "text-gray-400"}`}>
// //                   <div className="flex items-start gap-3">
// //                     <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[14px] font-bold ${colorOf(v.name).chip}`}>{initials(v.name)}</span>
// //                     <div className="min-w-0 flex-1">
// //                       <p className="break-words font-semibold text-gray-800">{v.name}</p>
// //                       <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-gray-500">
// //                         {v.code ? <span className={`rounded-lg px-2 py-0.5 font-mono text-[12.5px] font-bold ${colorOf(v.name).chip}`}>{v.code}</span> : <span>Code set on first costing</span>}
// //                         <span>{v.tripCount} trip{v.tripCount === 1 ? "" : "s"}</span>
// //                         {v.lastTripDate && <span>Latest {fmtDay(v.lastTripDate)}</span>}
// //                       </p>
// //                     </div>
// //                     <button
// //                       type="button"
// //                       className="shrink-0"
// //                       onClick={() => update(v._id, { active: !v.active }, v.active ? `"${v.name}" is now inactive.` : `"${v.name}" is now active.`)}
// //                       title={v.active ? "Click to make inactive" : "Click to make active"}
// //                     >
// //                       <Badge color={v.active ? "green" : "gray"}>{v.active ? "Active" : "Inactive"}</Badge>
// //                     </button>
// //                   </div>
// //                   <div className="mt-3 grid grid-cols-2 gap-2">
// //                     <Btn kind="light" className="min-w-0 px-2 py-2 text-[13px]" onClick={() => setEdit({ _id: v._id, name: v.name })}>
// //                       <Pencil size={14} /> Rename
// //                     </Btn>
// //                     <span className="flex min-w-0" title={v.tripCount ? "This variant has costings. Make it inactive instead." : "Delete this variant"}>
// //                       <Btn kind="ghostDanger" className="min-w-0 flex-1 px-2 py-2 text-[13px] disabled:cursor-not-allowed disabled:opacity-40" disabled={v.tripCount > 0} onClick={() => setDel(v)}>
// //                         <Trash2 size={14} /> Delete
// //                       </Btn>
// //                     </span>
// //                   </div>
// //                 </li>
// //               ))}
// //             </ul>
// //             <div className="hidden overflow-x-auto sm:block">
// //               <table className="w-full min-w-[640px] text-left text-[14px]">
// //                 <thead className="border-b border-gray-200 text-[12.5px] text-gray-500">
// //                   <tr>
// //                     <th className="py-2 pr-3 font-semibold">Tour name</th>
// //                     <th className="py-2 pr-3 font-semibold">Code</th>
// //                     <th className="py-2 pr-3 font-semibold">Trips</th>
// //                     <th className="py-2 pr-3 font-semibold">Latest trip</th>
// //                     <th className="py-2 pr-3 font-semibold">Status</th>
// //                     <th className="py-2 font-semibold"><span className="sr-only">Actions</span></th>
// //                   </tr>
// //                 </thead>
// //                 <tbody className="divide-y divide-gray-100">
// //                   {shown.map((v) => (
// //                     <tr key={v._id} className={v.active ? "" : "text-gray-400"}>
// //                       <td className="py-3 pr-3">
// //                         <span className="flex items-center gap-3">
// //                           <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[14px] font-bold ${colorOf(v.name).chip}`}>{initials(v.name)}</span>
// //                           <span className="font-semibold text-gray-800">{v.name}</span>
// //                         </span>
// //                       </td>
// //                       <td className="py-3 pr-3">{v.code ? <span className={`rounded-lg px-2 py-0.5 font-mono font-bold ${colorOf(v.name).chip}`}>{v.code}</span> : <span className="text-[13px] text-gray-400">Set on first costing</span>}</td>
// //                       <td className="py-3 pr-3">{v.tripCount}</td>
// //                       <td className="py-3 pr-3">{v.lastTripDate ? fmtDay(v.lastTripDate) : "—"}</td>
// //                       <td className="py-3 pr-3">
// //                         <button
// //                           type="button"
// //                           onClick={() => update(v._id, { active: !v.active }, v.active ? `"${v.name}" is now inactive.` : `"${v.name}" is now active.`)}
// //                           title={v.active ? "Click to make inactive" : "Click to make active"}
// //                         >
// //                           <Badge color={v.active ? "green" : "gray"}>{v.active ? "Active" : "Inactive"}</Badge>
// //                         </button>
// //                       </td>
// //                       <td className="py-3 text-right">
// //                         <span className="inline-flex gap-2">
// //                           <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setEdit({ _id: v._id, name: v.name })}>
// //                             <Pencil size={14} /> Rename
// //                           </Btn>
// //                           {/* Costing illaadha variant mattum delete — costing irundhaa Inactive pannalaam */}
// //                           <span title={v.tripCount ? "This variant has costings. Make it inactive instead." : "Delete this variant"}>
// //                             <Btn kind="ghostDanger" className="px-3 py-1.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-40" disabled={v.tripCount > 0} onClick={() => setDel(v)}>
// //                               <Trash2 size={14} /> Delete
// //                             </Btn>
// //                           </span>
// //                         </span>
// //                       </td>
// //                     </tr>
// //                   ))}
// //                 </tbody>
// //               </table>
// //             </div>
// //             </>
// //           )}
// //         </Card>
// //       )}

// //       {similar && (
// //         <Modal
// //           title="A similar variant already exists"
// //           onClose={() => setSimilar(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setSimilar(null)}>No, don't create</Btn>
// //               <Btn disabled={saving} onClick={() => create(null, true)}>{saving ? "Creating…" : `Yes, create "${name.trim()}"`}</Btn>
// //             </>
// //           }
// //         >
// //           <p className="text-[14px] text-gray-700">
// //             You're creating <b>{name.trim()}</b>. {similar.length === 1 ? "This variant" : "These variants"} already {similar.length === 1 ? "exists" : "exist"}:
// //           </p>
// //           <ul className="mt-3 space-y-1.5">
// //             {similar.map((v) => (
// //               <li key={v._id} className="flex items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-2.5 text-[14px]">
// //                 <span className="font-semibold text-gray-900">{v.name}</span>
// //                 {v.code && <span className="text-[12px] font-semibold text-amber-800">{v.code}</span>}
// //               </li>
// //             ))}
// //           </ul>
// //           <p className="mt-3 text-[14px] text-gray-700">If it's the same tour, use the existing variant instead. Create a new one only if it's a different tour.</p>
// //         </Modal>
// //       )}

// //       {del && (
// //         <Modal
// //           title="Delete variant?"
// //           onClose={() => setDel(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setDel(null)}>Cancel</Btn>
// //               <Btn kind="danger" disabled={deleting} onClick={doDelete}>
// //                 <Trash2 size={15} /> {deleting ? "Deleting…" : "Delete variant"}
// //               </Btn>
// //             </>
// //           }
// //         >
// //           <p className="text-[14px] text-gray-700">
// //             <b>{del.name}</b> will be removed. It has no costings, so nothing else changes. This can't be undone.
// //           </p>
// //         </Modal>
// //       )}

// //       {edit && (
// //         <Modal
// //           title="Rename variant"
// //           onClose={() => setEdit(null)}
// //           footer={
// //             <>
// //               <Btn kind="light" onClick={() => setEdit(null)}>Cancel</Btn>
// //               <Btn onClick={async () => (await update(edit._id, { name: edit.name }, "Variant renamed.")) && setEdit(null)}>Save name</Btn>
// //             </>
// //           }
// //         >
// //           <Field label="Tour name" hint="Costings and staff tasks will show the new name. Tours already created keep their own title.">
// //             <input className={`${inputCls} uppercase`} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value.toUpperCase() })} maxLength={120} autoFocus />
// //           </Field>
// //         </Modal>
// //       )}
// //     </Page>
// //   );
// // }


// // pages/TaskPlanner/TourVariants.jsx — /tour-variants
// // Standard tour name (variant) create + list. Trip code (AV) mudhal costing la set aagum.
// import { useCallback, useEffect, useState } from "react";
// import { toast } from "react-toastify";
// import { Pencil, Search, Layers, Trash2 } from "lucide-react";
// import { colorOf, initials, useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, fmtDay } from "./tpShared";

// export default function TourVariants() {
//   const api = useTpApi();
//   const [tab, setTab] = useState("create");
//   const [list, setList] = useState(null);
//   const [name, setName] = useState("");
//   const [saving, setSaving] = useState(false);
//   const [q, setQ] = useState("");
//   const [edit, setEdit] = useState(null); // { _id, name }
//   const [del, setDel] = useState(null); // delete confirm — variant
//   const [deleting, setDeleting] = useState(false);
//   const doDelete = async () => {
//     setDeleting(true);
//     const r = await api.del(`/variants/${del._id}`);
//     setDeleting(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(r.message || "Variant deleted.");
//     setDel(null);
//     load();
//   };

//   const load = useCallback(async () => {
//     const r = await api.get("/variants");
//     if (r.success) setList(r.data);
//     else {
//       setList([]);
//       toast.error(r.message);
//     }
//   }, [api]);
//   useEffect(() => {
//     load();
//   }, [load]);

//   // Similar name check — "Agra" type pannaa, "Agra Varanasi" already irundhaa confirm kekkanum
//   const [similar, setSimilar] = useState(null); // [variants] — confirm modal
//   const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
//   const similarTo = (n) => {
//     const a = norm(n);
//     if (!a) return [];
//     const aw = a.split(" ")[0];
//     return (list || []).filter((v) => {
//       const b = norm(v.name);
//       if (!b || b === a) return false; // exact same — server "already exists" sollum
//       const bw = b.split(" ")[0];
//       return b.startsWith(a) || a.startsWith(b) || (aw.length >= 3 && aw === bw);
//     });
//   };
//   const create = async (e, confirmed = false) => {
//     e?.preventDefault?.();
//     if (!name.trim()) return toast.error("Please enter the tour name.");
//     if (!confirmed) {
//       const sim = similarTo(name);
//       if (sim.length) return setSimilar(sim);
//     }
//     setSimilar(null);
//     setSaving(true);
//     const r = await api.post("/variants", { name });
//     setSaving(false);
//     if (!r.success) return toast.error(r.message);
//     toast.success(`"${r.data.name}" created.`);
//     setName("");
//     await load();
//     setTab("list");
//   };

//   const update = async (id, body, msg) => {
//     const r = await api.put(`/variants/${id}`, body);
//     if (!r.success) return toast.error(r.message) && false;
//     toast.success(msg);
//     await load();
//     return true;
//   };

//   const shown = (list || []).filter((v) => `${v.name} ${v.code || ""}`.toLowerCase().includes(q.trim().toLowerCase()));

//   return (
//     <Page icon={Layers} accent="violet" title="Tour Variants" subtitle="Standard tour names. Costing and tasks use these names.">
//       <PageToasts />
//       <Tabs
//         value={tab}
//         onChange={setTab}
//         tabs={[
//           { key: "create", label: "Create variant" },
//           { key: "list", label: "All variants", count: list ? list.length : undefined },
//         ]}
//       />

//       {tab === "create" && (
//         <Card className="max-w-xl">
//           <form onSubmit={create} className="space-y-4">
//             <Field label="Tour name" hint="Example: Agra Varanasi. The trip code (like AV) is set when you create the first costing.">
//               <input className={`${inputCls} uppercase placeholder:normal-case`} value={name} onChange={(e) => setName(e.target.value.toUpperCase())} placeholder="Tour name" maxLength={120} autoFocus />
//             </Field>
//             <Btn type="submit" disabled={saving}>
//               {saving ? "Creating…" : "Create variant"}
//             </Btn>
//           </form>
//         </Card>
//       )}

//       {tab === "list" && (
//         <Card
//           right={
//             <div className="relative w-full sm:w-72">
//               <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
//               <input className={`${inputCls} pl-9`} placeholder="Search tour name or code" value={q} onChange={(e) => setQ(e.target.value)} />
//             </div>
//           }
//         >
//           {!list ? (
//             <Loading />
//           ) : !shown.length ? (
//             <Empty>{list.length ? "No variants match your search." : "No variants yet. Create one in the Create variant tab."}</Empty>
//           ) : (
//             <>
//             {/* Mobile + tablet — ovvoru variant um thani card (table idikkaama); tablet la 2 column */}
//             <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 min-[1180px]:hidden">
//               {shown.map((v) => (
//                 <li key={v._id} className={`rounded-xl p-3 ring-1 ${v.active ? "bg-white ring-gray-200" : "bg-gray-50 ring-gray-200"}`}>
//                   <div className="flex items-start gap-2.5">
//                     <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[13px] font-bold ${v.active ? colorOf(v.name).chip : "bg-gray-200 text-gray-500"}`}>{initials(v.name)}</span>
//                     <div className="min-w-0 flex-1">
//                       <p className={`break-words text-[15px] font-semibold leading-snug ${v.active ? "text-gray-900" : "text-gray-500"}`}>{v.name}</p>
//                       <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12.5px] text-gray-500">
//                         {v.code ? <span className={`rounded-md px-1.5 py-0.5 font-mono text-[12px] font-bold ${colorOf(v.name).chip}`}>{v.code}</span> : <span className="whitespace-nowrap">No code yet</span>}
//                         <span className="whitespace-nowrap">· {v.tripCount} trip{v.tripCount === 1 ? "" : "s"}</span>
//                         {v.lastTripDate && <span className="whitespace-nowrap">· Latest {fmtDay(v.lastTripDate)}</span>}
//                       </p>
//                     </div>
//                   </div>
//                   {/* Active / Inactive — switch (thottaa maarum) */}
//                   <button
//                     type="button"
//                     role="switch"
//                     aria-checked={v.active}
//                     onClick={() => update(v._id, { active: !v.active }, v.active ? `"${v.name}" is now inactive.` : `"${v.name}" is now active.`)}
//                     className="mt-3 flex w-full items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-left ring-1 ring-gray-100"
//                   >
//                     <span className="min-w-0">
//                       <span className={`block text-[13px] font-semibold ${v.active ? "text-green-700" : "text-gray-600"}`}>{v.active ? "Active" : "Inactive"}</span>
//                       <span className="block text-[11.5px] text-gray-500">{v.active ? "Tap to turn off" : "Tap to turn on"}</span>
//                     </span>
//                     <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${v.active ? "bg-green-600" : "bg-gray-300"}`}>
//                       <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${v.active ? "left-[22px]" : "left-0.5"}`} />
//                     </span>
//                   </button>
//                   <div className="mt-2 grid grid-cols-2 gap-2">
//                     <Btn kind="light" className="min-w-0 px-2 py-2 text-[13px]" onClick={() => setEdit({ _id: v._id, name: v.name })}>
//                       <Pencil size={14} /> Rename
//                     </Btn>
//                     <span className="flex min-w-0" title={v.tripCount ? "This variant has costings. Make it inactive instead." : "Delete this variant"}>
//                       <Btn kind="ghostDanger" className="min-w-0 flex-1 px-2 py-2 text-[13px] disabled:cursor-not-allowed disabled:opacity-40" disabled={v.tripCount > 0} onClick={() => setDel(v)}>
//                         <Trash2 size={14} /> Delete
//                       </Btn>
//                     </span>
//                   </div>
//                 </li>
//               ))}
//             </ul>
//             <div className="hidden overflow-x-auto min-[1180px]:block">
//               <table className="w-full min-w-[640px] text-left text-[14px]">
//                 <thead className="border-b border-gray-200 text-[12.5px] text-gray-500">
//                   <tr>
//                     <th className="py-2 pr-3 font-semibold">Tour name</th>
//                     <th className="py-2 pr-3 font-semibold">Code</th>
//                     <th className="py-2 pr-3 font-semibold">Trips</th>
//                     <th className="py-2 pr-3 font-semibold">Latest trip</th>
//                     <th className="py-2 pr-3 font-semibold">Status</th>
//                     <th className="py-2 font-semibold"><span className="sr-only">Actions</span></th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-100">
//                   {shown.map((v) => (
//                     <tr key={v._id} className={v.active ? "" : "text-gray-400"}>
//                       <td className="py-3 pr-3">
//                         <span className="flex items-center gap-3">
//                           <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[14px] font-bold ${colorOf(v.name).chip}`}>{initials(v.name)}</span>
//                           <span className="font-semibold text-gray-800">{v.name}</span>
//                         </span>
//                       </td>
//                       <td className="py-3 pr-3">{v.code ? <span className={`rounded-lg px-2 py-0.5 font-mono font-bold ${colorOf(v.name).chip}`}>{v.code}</span> : <span className="text-[13px] text-gray-400">Set on first costing</span>}</td>
//                       <td className="py-3 pr-3">{v.tripCount}</td>
//                       <td className="py-3 pr-3">{v.lastTripDate ? fmtDay(v.lastTripDate) : "—"}</td>
//                       <td className="py-3 pr-3">
//                         <button
//                           type="button"
//                           onClick={() => update(v._id, { active: !v.active }, v.active ? `"${v.name}" is now inactive.` : `"${v.name}" is now active.`)}
//                           title={v.active ? "Click to make inactive" : "Click to make active"}
//                         >
//                           <Badge color={v.active ? "green" : "gray"}>{v.active ? "Active" : "Inactive"}</Badge>
//                         </button>
//                       </td>
//                       <td className="py-3 text-right">
//                         <span className="inline-flex gap-2">
//                           <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setEdit({ _id: v._id, name: v.name })}>
//                             <Pencil size={14} /> Rename
//                           </Btn>
//                           {/* Costing illaadha variant mattum delete — costing irundhaa Inactive pannalaam */}
//                           <span title={v.tripCount ? "This variant has costings. Make it inactive instead." : "Delete this variant"}>
//                             <Btn kind="ghostDanger" className="px-3 py-1.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-40" disabled={v.tripCount > 0} onClick={() => setDel(v)}>
//                               <Trash2 size={14} /> Delete
//                             </Btn>
//                           </span>
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//             </>
//           )}
//         </Card>
//       )}

//       {similar && (
//         <Modal
//           title="A similar variant already exists"
//           onClose={() => setSimilar(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setSimilar(null)}>No, don't create</Btn>
//               <Btn disabled={saving} onClick={() => create(null, true)}>{saving ? "Creating…" : `Yes, create "${name.trim()}"`}</Btn>
//             </>
//           }
//         >
//           <p className="text-[14px] text-gray-700">
//             You're creating <b>{name.trim()}</b>. {similar.length === 1 ? "This variant" : "These variants"} already {similar.length === 1 ? "exists" : "exist"}:
//           </p>
//           <ul className="mt-3 space-y-1.5">
//             {similar.map((v) => (
//               <li key={v._id} className="flex items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-2.5 text-[14px]">
//                 <span className="font-semibold text-gray-900">{v.name}</span>
//                 {v.code && <span className="text-[12px] font-semibold text-amber-800">{v.code}</span>}
//               </li>
//             ))}
//           </ul>
//           <p className="mt-3 text-[14px] text-gray-700">If it's the same tour, use the existing variant instead. Create a new one only if it's a different tour.</p>
//         </Modal>
//       )}

//       {del && (
//         <Modal
//           title="Delete variant?"
//           onClose={() => setDel(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setDel(null)}>Cancel</Btn>
//               <Btn kind="danger" disabled={deleting} onClick={doDelete}>
//                 <Trash2 size={15} /> {deleting ? "Deleting…" : "Delete variant"}
//               </Btn>
//             </>
//           }
//         >
//           <p className="text-[14px] text-gray-700">
//             <b>{del.name}</b> will be removed. It has no costings, so nothing else changes. This can't be undone.
//           </p>
//         </Modal>
//       )}

//       {edit && (
//         <Modal
//           title="Rename variant"
//           onClose={() => setEdit(null)}
//           footer={
//             <>
//               <Btn kind="light" onClick={() => setEdit(null)}>Cancel</Btn>
//               <Btn onClick={async () => (await update(edit._id, { name: edit.name }, "Variant renamed.")) && setEdit(null)}>Save name</Btn>
//             </>
//           }
//         >
//           <Field label="Tour name" hint="Costings and staff tasks will show the new name. Tours already created keep their own title.">
//             <input className={`${inputCls} uppercase`} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value.toUpperCase() })} maxLength={120} autoFocus />
//           </Field>
//         </Modal>
//       )}
//     </Page>
//   );
// }


// pages/TaskPlanner/TourVariants.jsx — /tour-variants
// Standard tour name (variant) create + list. Trip code (AV) mudhal costing la set aagum.
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Pencil, Search, Layers, Trash2 } from "lucide-react";
import { colorOf, initials, useTpApi, Page, Card, Tabs, Field, inputCls, Btn, Badge, Empty, Loading, Modal, PageToasts, fmtDay, useLeaveGuard } from "./tpShared";

export default function TourVariants() {
  const api = useTpApi();
  const [tab, setTab] = useState("create");
  const [list, setList] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null); // { _id, name }
  const [del, setDel] = useState(null); // delete confirm — variant
  const [deleting, setDeleting] = useState(false);
  const doDelete = async () => {
    setDeleting(true);
    const r = await api.del(`/variants/${del._id}`);
    setDeleting(false);
    if (!r.success) return toast.error(r.message);
    toast.success(r.message || "Variant deleted.");
    setDel(null);
    load();
  };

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

  // Similar name check — "Agra" type pannaa, "Agra Varanasi" already irundhaa confirm kekkanum
  const [similar, setSimilar] = useState(null); // [variants] — confirm modal
  const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  const similarTo = (n) => {
    const a = norm(n);
    if (!a) return [];
    const aw = a.split(" ")[0];
    return (list || []).filter((v) => {
      const b = norm(v.name);
      if (!b || b === a) return false; // exact same — server "already exists" sollum
      const bw = b.split(" ")[0];
      return b.startsWith(a) || a.startsWith(b) || (aw.length >= 3 && aw === bw);
    });
  };
  const create = async (e, confirmed = false) => {
    e?.preventDefault?.();
    if (!name.trim()) return toast.error("Please enter the tour name.");
    if (!confirmed) {
      const sim = similarTo(name);
      if (sim.length) return setSimilar(sim);
    }
    setSimilar(null);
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
  // Pudhu variant peyar type pannirundhaa / Edit open la irundhaa — page vittu pogumbodhu kekkum
  const { leaveModal, guardTab } = useLeaveGuard(!!name.trim() || !!edit, "Tour Variants");

  return (
    <Page icon={Layers} accent="violet" title="Tour Variants" subtitle="Standard tour names. Costing and tasks use these names.">
      <PageToasts />
      <Tabs
        value={tab}
        onChange={(k) => guardTab(() => setTab(k), tab === "create" && !!name.trim())}
        tabs={[
          { key: "create", label: "Create variant" },
          { key: "list", label: "All variants", count: list ? list.length : undefined },
        ]}
      />

      {tab === "create" && (
        <Card className="max-w-xl">
          <form onSubmit={create} className="space-y-4">
            <Field label="Tour name" hint="Example: Agra Varanasi. The trip code (like AV) is set when you create the first costing.">
              <input className={`${inputCls} uppercase placeholder:normal-case`} value={name} onChange={(e) => setName(e.target.value.toUpperCase())} placeholder="Tour name" maxLength={120} autoFocus />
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
            <>
            {/* Mobile + tablet — ovvoru variant um thani card (table idikkaama); tablet la 2 column */}
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 min-[1180px]:hidden">
              {shown.map((v) => (
                <li key={v._id} className={`rounded-xl p-3 ring-1 ${v.active ? "bg-white ring-gray-200" : "bg-gray-50 ring-gray-200"}`}>
                  <div className="flex items-start gap-2.5">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[13px] font-bold ${v.active ? colorOf(v.name).chip : "bg-gray-200 text-gray-500"}`}>{initials(v.name)}</span>
                    <div className="min-w-0 flex-1">
                      <p className={`break-words text-[15px] font-semibold leading-snug ${v.active ? "text-gray-900" : "text-gray-500"}`}>{v.name}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12.5px] text-gray-500">
                        {v.code ? <span className={`rounded-md px-1.5 py-0.5 font-mono text-[12px] font-bold ${colorOf(v.name).chip}`}>{v.code}</span> : <span className="whitespace-nowrap">No code yet</span>}
                        <span className="whitespace-nowrap">· {v.tripCount} trip{v.tripCount === 1 ? "" : "s"}</span>
                        {v.lastTripDate && <span className="whitespace-nowrap">· Latest {fmtDay(v.lastTripDate)}</span>}
                      </p>
                    </div>
                  </div>
                  {/* Active / Inactive — switch (thottaa maarum) */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={v.active}
                    onClick={() => update(v._id, { active: !v.active }, v.active ? `"${v.name}" is now inactive.` : `"${v.name}" is now active.`)}
                    className="mt-3 flex w-full items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-left ring-1 ring-gray-100"
                  >
                    <span className="min-w-0">
                      <span className={`block text-[13px] font-semibold ${v.active ? "text-green-700" : "text-gray-600"}`}>{v.active ? "Active" : "Inactive"}</span>
                      <span className="block text-[11.5px] text-gray-500">{v.active ? "Tap to turn off" : "Tap to turn on"}</span>
                    </span>
                    <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${v.active ? "bg-green-600" : "bg-gray-300"}`}>
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${v.active ? "left-[22px]" : "left-0.5"}`} />
                    </span>
                  </button>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Btn kind="light" className="min-w-0 px-2 py-2 text-[13px]" onClick={() => setEdit({ _id: v._id, name: v.name })}>
                      <Pencil size={14} /> Rename
                    </Btn>
                    <span className="flex min-w-0" title={v.tripCount ? "This variant has costings. Make it inactive instead." : "Delete this variant"}>
                      <Btn kind="ghostDanger" className="min-w-0 flex-1 px-2 py-2 text-[13px] disabled:cursor-not-allowed disabled:opacity-40" disabled={v.tripCount > 0} onClick={() => setDel(v)}>
                        <Trash2 size={14} /> Delete
                      </Btn>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto min-[1180px]:block">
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
                      <td className="py-3 pr-3">
                        <span className="flex items-center gap-3">
                          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[14px] font-bold ${colorOf(v.name).chip}`}>{initials(v.name)}</span>
                          <span className="font-semibold text-gray-800">{v.name}</span>
                        </span>
                      </td>
                      <td className="py-3 pr-3">{v.code ? <span className={`rounded-lg px-2 py-0.5 font-mono font-bold ${colorOf(v.name).chip}`}>{v.code}</span> : <span className="text-[13px] text-gray-400">Set on first costing</span>}</td>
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
                        <span className="inline-flex gap-2">
                          <Btn kind="light" className="px-3 py-1.5 text-[13px]" onClick={() => setEdit({ _id: v._id, name: v.name })}>
                            <Pencil size={14} /> Rename
                          </Btn>
                          {/* Costing illaadha variant mattum delete — costing irundhaa Inactive pannalaam */}
                          <span title={v.tripCount ? "This variant has costings. Make it inactive instead." : "Delete this variant"}>
                            <Btn kind="ghostDanger" className="px-3 py-1.5 text-[13px] disabled:cursor-not-allowed disabled:opacity-40" disabled={v.tripCount > 0} onClick={() => setDel(v)}>
                              <Trash2 size={14} /> Delete
                            </Btn>
                          </span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </Card>
      )}

      {similar && (
        <Modal
          title="A similar variant already exists"
          onClose={() => setSimilar(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setSimilar(null)}>No, don't create</Btn>
              <Btn disabled={saving} onClick={() => create(null, true)}>{saving ? "Creating…" : `Yes, create "${name.trim()}"`}</Btn>
            </>
          }
        >
          <p className="text-[14px] text-gray-700">
            You're creating <b>{name.trim()}</b>. {similar.length === 1 ? "This variant" : "These variants"} already {similar.length === 1 ? "exists" : "exist"}:
          </p>
          <ul className="mt-3 space-y-1.5">
            {similar.map((v) => (
              <li key={v._id} className="flex items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-2.5 text-[14px]">
                <span className="font-semibold text-gray-900">{v.name}</span>
                {v.code && <span className="text-[12px] font-semibold text-amber-800">{v.code}</span>}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[14px] text-gray-700">If it's the same tour, use the existing variant instead. Create a new one only if it's a different tour.</p>
        </Modal>
      )}

      {del && (
        <Modal
          title="Delete variant?"
          onClose={() => setDel(null)}
          footer={
            <>
              <Btn kind="light" onClick={() => setDel(null)}>Cancel</Btn>
              <Btn kind="danger" disabled={deleting} onClick={doDelete}>
                <Trash2 size={15} /> {deleting ? "Deleting…" : "Delete variant"}
              </Btn>
            </>
          }
        >
          <p className="text-[14px] text-gray-700">
            <b>{del.name}</b> will be removed. It has no costings, so nothing else changes. This can't be undone.
          </p>
        </Modal>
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
            <input className={`${inputCls} uppercase`} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value.toUpperCase() })} maxLength={120} autoFocus />
          </Field>
        </Modal>
      )}
      {leaveModal}
    </Page>
  );
}
