"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Calendar, Camera, CheckCircle2, HandCoins, MapPin, Star, UserCog, Wallet, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { Avatar, Empty, StatusBadge, Verified } from "@/components/ui";
import { CATEGORIES, CITIES, catById } from "@/lib/catalog";
import { ago, fmt } from "@/lib/format";
import type { Availability, Offer, ServiceRequest } from "@/lib/types";

const TABS = ["Nearby requests", "My offers", "Accepted jobs", "Completed", "Reviews & earnings", "Profile"] as const;

function OfferModal({ req, existing, onClose }: { req: ServiceRequest; existing?: Offer; onClose: () => void }) {
  const { submitOffer, toast } = useStore();
  const [price, setPrice] = useState(String(existing?.price ?? req.budget ?? ""));
  const [arr, setArr] = useState(String(existing?.arrivalMin ?? 30));
  const [hrs, setHrs] = useState(String(existing?.completionHrs ?? 1));
  const [msg, setMsg] = useState(existing?.message ?? "");
  const [err, setErr] = useState("");
  const submit = () => {
    if (!(Number(price) > 0)) return setErr("Enter your price in PKR.");
    if (msg.trim().length < 5) return setErr("Add a short message to the customer.");
    submitOffer(req.id, { price: Number(price), arrivalMin: Number(arr), completionHrs: Number(hrs), message: msg.trim() });
    toast(existing ? "Offer updated." : "Offer submitted! The customer has been notified.");
    onClose();
  };
  return (
    <motion.div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-navy/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="card w-full max-w-lg p-6">
        <div className="flex items-start justify-between"><div><h3 className="text-xl font-extrabold text-navy">{existing ? "Edit your offer" : "Submit Your Offer"}</h3><p className="text-sm text-slate-500">{req.title} · {req.area}</p></div><button onClick={onClose} aria-label="Close"><X className="h-5 w-5 text-slate-400" /></button></div>
        <p className="mt-3 rounded-xl bg-sky p-3 text-sm text-slate-700">Customer’s estimated budget: <b>{req.budgetMode === "range" ? req.budgetRange : fmt(req.budget)}</b>. You are free to offer your own price.</p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3"><label className="label" htmlFor="pp">Proposed price (₨)</label><input id="pp" inputMode="numeric" className="input text-lg font-bold" value={price} onChange={(e) => { setPrice(e.target.value.replace(/\D/g, "")); setErr(""); }} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="ar">Estimated arrival (minutes)</label><input id="ar" type="number" min={5} className="input" value={arr} onChange={(e) => setArr(e.target.value)} /></div>
          <div><label className="label" htmlFor="hr">Completion (hrs)</label><input id="hr" type="number" min={0.5} step={0.5} className="input" value={hrs} onChange={(e) => setHrs(e.target.value)} /></div>
          <div className="sm:col-span-3"><label className="label" htmlFor="ms">Message to customer</label><textarea id="ms" rows={3} className="input" placeholder="Introduce yourself and what the price includes…" value={msg} onChange={(e) => { setMsg(e.target.value); setErr(""); }} /></div>
        </div>
        {err && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">{err}</p>}
        <button className="btn-primary mt-5 w-full" onClick={submit}>{existing ? "Update offer" : "Send offer"}</button>
      </motion.div>
    </motion.div>
  );
}

export default function ProviderDashboard() {
  const { db, user, pro, updatePro, withdrawOffer, setBookingStatus, toast } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Nearby requests");
  const [fc, setFc] = useState("mine");
  const [fa, setFa] = useState("");
  const [fd, setFd] = useState("");
  const [modal, setModal] = useState<{ req: ServiceRequest; offer?: Offer } | null>(null);
  const [skills, setSkills] = useState<string | null>(null);

  if (!user || !pro) return <div className="container-x py-20 text-center"><p className="font-bold text-navy">Log in with a provider account.</p><p className="mt-1 text-sm text-slate-500">Demo: ahmed@demo.pk / demo123</p><div className="mt-4 flex justify-center gap-2"><Link href="/login" className="btn-primary">Login</Link><Link href="/register?role=provider" className="btn-outline">Register as provider</Link></div></div>;

  const myOffers = db.offers.filter((o) => o.proId === pro.id);
  const offerFor = (rid: string) => myOffers.find((o) => o.requestId === rid && o.status === "pending");
  const open = db.requests.filter((r) => !r.acceptedOfferId && ["published", "receiving_offers"].includes(r.status));
  const nearby = open.filter((r) => (fc === "mine" ? r.category === pro.category : fc === "all" || r.category === fc)).filter((r) => !fa || r.area === fa).filter((r) => !fd || (fd === "today" ? /today|soon/i.test(r.when) : fd === "tomorrow" ? /tomorrow/i.test(r.when) : !!r.date)).sort((a, b) => b.createdAt - a.createdAt);
  const jobs = db.bookings.filter((b) => b.proId === pro.id);
  const active = jobs.filter((b) => ["confirmed", "on_the_way", "in_progress"].includes(b.status));
  const done = jobs.filter((b) => b.status === "completed");
  const earned = done.reduce((s, b) => s + b.price, 0);
  const reviews = db.reviews.filter((r) => r.proId === pro.id);
  const won = myOffers.filter((o) => o.status === "accepted").length;
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hist = [14200, 18600, 16900, 22400, 25100, 0].map((v, i, a) => (i === a.length - 1 ? earned + 9800 : v));
  const max = Math.max(...hist);

  const reqOf = (id: string) => db.requests.find((r) => r.id === id)!;

  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4"><Avatar pro={pro} size={64} /><div><h1 className="text-2xl font-extrabold text-navy">{pro.business}</h1><p className="text-sm text-slate-500">{pro.name} · {catById(pro.category).name}</p><div className="mt-1"><Verified pro={pro} /></div></div></div>
        <div className="flex gap-2"><Link href={`/professionals/${pro.id}`} className="btn-outline">View public profile</Link></div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[["Open requests nearby", open.filter((r) => r.category === pro.category).length, MapPin], ["Offers pending", myOffers.filter((o) => o.status === "pending").length, HandCoins], ["Active jobs", active.length, Briefcase], ["Total earnings", fmt(earned), Wallet]].map(([l, n, I]) => { const Ic = I as typeof MapPin; return <div key={l as string} className="card flex items-center gap-4 p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-sky text-brand"><Ic className="h-5 w-5" /></span><div><p className="text-2xl font-extrabold text-navy">{n as string}</p><p className="text-xs font-semibold text-slate-500">{l as string}</p></div></div>; })}
      </div>

      <div className="mt-8 flex gap-1.5 overflow-x-auto pb-2">{TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${tab === t ? "bg-navy text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-brand"}`}>{t}{t === "Accepted jobs" && active.length > 0 ? ` (${active.length})` : ""}</button>)}</div>

      <div className="mt-3">
        {tab === "Nearby requests" && (
          <>
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select className="input" value={fc} onChange={(e) => setFc(e.target.value)} aria-label="Category"><option value="mine">My profession ({catById(pro.category).short})</option><option value="all">All categories</option>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select className="input" value={fa} onChange={(e) => setFa(e.target.value)} aria-label="Area"><option value="">All areas</option>{[...new Set(Object.values(CITIES).flat())].map((a) => <option key={a}>{a}</option>)}</select>
              <select className="input" value={fd} onChange={(e) => setFd(e.target.value)} aria-label="Date"><option value="">Any date</option><option value="today">Today / ASAP</option><option value="tomorrow">Tomorrow</option><option value="date">Scheduled date</option></select>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {nearby.length === 0 && <div className="md:col-span-2"><Empty icon={<MapPin />} title="No matching requests right now" sub="New requests appear here instantly. Try All categories." /></div>}
              {nearby.map((r) => {
                const c = catById(r.category); const mine = offerFor(r.id);
                const count = db.offers.filter((o) => o.requestId === r.id && o.status === "pending").length;
                return (
                  <div key={r.id} className="card p-5">
                    <div className="flex items-start justify-between gap-3"><span className="chip"><c.icon className="h-3.5 w-3.5" />{c.short}</span><span className="text-xs text-slate-400">{ago(r.createdAt)}</span></div>
                    <h3 className="mt-2 font-extrabold text-navy">{r.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{r.description}</p>
                    {r.extra && <p className="mt-1 text-xs text-slate-500">Extra: {r.extra}</p>}
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500"><span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{r.area}, {r.city}</span><span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{r.date ?? r.when}</span><span>{count} offer{count === 1 ? "" : "s"} so far</span></div>
                    <div className="mt-4 flex items-center justify-between"><div><p className="text-xs text-slate-400">Customer budget</p><p className="font-extrabold text-brand">{r.budgetMode === "range" ? r.budgetRange : fmt(r.budget)}</p></div>
                      {mine ? <button className="btn-outline" onClick={() => setModal({ req: r, offer: mine })}>Edit my offer ({fmt(mine.price)})</button> : <button className="btn-primary" onClick={() => setModal({ req: r })}>Submit offer</button>}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === "My offers" && (
          <div className="space-y-3">
            {myOffers.length === 0 && <Empty icon={<HandCoins />} title="No offers yet" sub="Browse nearby requests and submit your first offer." />}
            {[...myOffers].sort((a, b) => b.createdAt - a.createdAt).map((o) => { const r = reqOf(o.requestId); return (
              <div key={o.id} className="card flex flex-wrap items-center gap-4 p-4">
                <div className="min-w-0 flex-1"><p className="font-extrabold text-navy">{r.title}</p><p className="text-xs text-slate-500">{r.area} · offered {ago(o.createdAt)} · arrival {o.arrivalMin} min</p></div>
                <p className="text-lg font-extrabold text-brand">{fmt(o.price)}</p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${o.status === "accepted" ? "bg-green-50 text-ok" : o.status === "pending" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>{o.status === "pending" ? "Awaiting customer" : o.status[0].toUpperCase() + o.status.slice(1)}</span>
                {o.status === "pending" && <div className="flex gap-2"><button className="btn-outline py-2" onClick={() => setModal({ req: r, offer: o })}>Edit</button><button className="btn-danger py-2" onClick={() => { withdrawOffer(o.id); toast("Offer withdrawn."); }}>Withdraw</button></div>}
              </div>); })}
          </div>
        )}

        {tab === "Accepted jobs" && (
          <div className="space-y-3">
            {active.length === 0 && <Empty icon={<CheckCircle2 />} title="No active jobs" sub="When a customer accepts your offer it appears here with a booking notification." />}
            {active.map((b) => { const r = reqOf(b.requestId); return (
              <div key={b.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-extrabold text-navy">{r.title}</p><p className="text-sm text-slate-500">{r.customerName} · {r.address}</p><p className="text-xs text-slate-400">{r.date ?? r.when}</p></div><div className="text-right"><StatusBadge status={b.status} /><p className="mt-1 text-lg font-extrabold text-brand">{fmt(b.price)}</p></div></div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {b.status === "confirmed" && <button className="btn-primary py-2" onClick={() => { setBookingStatus(b.id, "on_the_way"); toast("Customer notified: on the way."); }}>I’m on the way</button>}
                  {b.status === "on_the_way" && <button className="btn-primary py-2" onClick={() => { setBookingStatus(b.id, "in_progress"); toast("Service started."); }}>Start service</button>}
                  {b.status === "in_progress" && <button className="btn-ok py-2" onClick={() => { setBookingStatus(b.id, "completed"); toast("Job completed. Earnings updated."); }}>Mark completed</button>}
                </div>
              </div>); })}
          </div>
        )}

        {tab === "Completed" && (
          <div className="space-y-3">
            {done.length === 0 && <Empty icon={<CheckCircle2 />} title="No completed jobs yet" />}
            {done.map((b) => { const r = reqOf(b.requestId); return <div key={b.id} className="card flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-bold text-navy">{r.title}</p><p className="text-xs text-slate-500">{r.customerName} · {r.area}</p></div><p className="font-extrabold text-ok">{fmt(b.price)}</p></div>; })}
          </div>
        )}

        {tab === "Reviews & earnings" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="font-extrabold text-navy">Earnings (last 6 months)</h2>
              <div className="mt-6 flex h-48 items-end gap-3" role="img" aria-label="Monthly earnings bar chart">
                {hist.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2"><span className="text-[10px] font-bold text-slate-500">{(v / 1000).toFixed(1)}k</span><motion.div initial={{ height: 0 }} animate={{ height: `${(v / max) * 130}px` }} className={`w-full rounded-t-lg ${i === 5 ? "bg-brand" : "bg-blue-200"}`} /><span className="text-xs text-slate-500">{months[i]}</span></div>)}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center"><div className="rounded-xl bg-canvas p-3"><p className="font-extrabold text-navy">{pro.jobs}</p><p className="text-xs text-slate-500">Jobs</p></div><div className="rounded-xl bg-canvas p-3"><p className="font-extrabold text-navy">{myOffers.length ? Math.round((won / myOffers.length) * 100) : 0}%</p><p className="text-xs text-slate-500">Offer win rate</p></div><div className="rounded-xl bg-canvas p-3"><p className="font-extrabold text-navy">{pro.rating || "New"}</p><p className="text-xs text-slate-500">Rating</p></div></div>
            </div>
            <div className="card p-6"><h2 className="font-extrabold text-navy">Customer reviews ({reviews.length})</h2><ul className="mt-3 divide-y divide-slate-100">{reviews.length === 0 && <li className="py-3 text-sm text-slate-400">No reviews yet.</li>}{reviews.map((r) => <li key={r.id} className="py-3"><div className="flex justify-between"><b className="text-sm text-navy">{r.author}</b><span className="flex items-center gap-1 text-sm font-bold"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{r.rating}</span></div><p className="text-sm text-slate-600">{r.text}</p></li>)}</ul></div>
          </div>
        )}

        {tab === "Profile" && (
          <div className="card max-w-3xl p-6">
            <h2 className="flex items-center gap-2 font-extrabold text-navy"><UserCog className="h-5 w-5 text-brand" />Edit profile</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div><span className="label">Profile photo</span><label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 p-3 text-sm text-slate-500 hover:border-brand"><Camera className="h-5 w-5" />Upload photo (demo)<input type="file" accept="image/*" className="hidden" onChange={() => toast("Photo selected (stored locally in this demo).")} /></label></div>
              <div><span className="label">Portfolio photos</span><label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 p-3 text-sm text-slate-500 hover:border-brand"><Camera className="h-5 w-5" />Add work samples ({pro.portfolio})<input type="file" accept="image/*" className="hidden" onChange={() => { updatePro({ portfolio: pro.portfolio + 1 }); toast("Portfolio photo added."); }} /></label></div>
              <div><label className="label">Profession</label><select className="input" value={pro.category} onChange={(e) => updatePro({ category: e.target.value })}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="label">Years of experience</label><input type="number" min={0} className="input" value={pro.experience} onChange={(e) => updatePro({ experience: Number(e.target.value) })} /></div>
              <div className="sm:col-span-2"><label className="label">Availability</label><div className="flex flex-wrap gap-2">{(["Available now", "Available today", "Booked this week"] as Availability[]).map((a) => <button key={a} onClick={() => { updatePro({ availability: a }); toast(`Availability: ${a}`); }} className={`rounded-full px-4 py-2 text-sm font-semibold ${pro.availability === a ? "bg-brand text-white" : "bg-white ring-1 ring-slate-200 hover:ring-brand"}`}>{a}</button>)}</div></div>
              <div className="sm:col-span-2"><label className="label">Service areas</label><div className="flex flex-wrap gap-2">{CITIES[pro.city]?.map((a) => <button key={a} onClick={() => updatePro({ areas: pro.areas.includes(a) ? pro.areas.filter((x) => x !== a) : [...pro.areas, a] })} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${pro.areas.includes(a) ? "bg-brand text-white" : "bg-white ring-1 ring-slate-200"}`}>{a}</button>)}</div></div>
              <div className="sm:col-span-2"><label className="label">Skills (comma separated)</label><input className="input" value={skills ?? pro.skills.join(", ")} onChange={(e) => setSkills(e.target.value)} onBlur={() => { if (skills !== null) { updatePro({ skills: skills.split(",").map((s) => s.trim()).filter(Boolean) }); toast("Skills saved."); } }} /></div>
              <div className="sm:col-span-2"><label className="label">About</label><textarea rows={3} className="input" value={pro.bio} onChange={(e) => updatePro({ bio: e.target.value })} /></div>
            </div>
            <p className="mt-4 text-xs text-slate-400">Changes save automatically.</p>
          </div>
        )}
      </div>
      <AnimatePresence>{modal && <OfferModal req={modal.req} existing={modal.offer} onClose={() => setModal(null)} />}</AnimatePresence>
    </div>
  );
}
