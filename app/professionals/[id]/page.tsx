"use client";
import { use, useState } from "react";
import Link from "next/link";
import { Briefcase, CalendarCheck, Flag, ImageIcon, MapPin, ShieldCheck, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { Avatar, Photo, Stars, Verified } from "@/components/ui";
import { catById } from "@/lib/catalog";

export default function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { db, user, toast, fileComplaint } = useStore();
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const p = db.pros.find((x) => x.id === id);
  if (!p) return <div className="container-x py-20 text-center font-bold">Professional not found. <Link href="/services" className="text-brand">Browse services</Link></div>;
  const c = catById(p.category);
  const reviews = db.reviews.filter((r) => r.proId === p.id);
  const open = db.requests.filter((r) => r.customerId === user?.id && r.category === p.category && ["published", "receiving_offers"].includes(r.status));

  return (
    <div className="container-x py-8">
      <div className="card overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-navy to-brand sm:h-40" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4"><div className="rounded-full ring-4 ring-white"><Avatar pro={p} size={96} /></div>
              <div className="pb-1"><h1 className="text-2xl font-extrabold text-navy sm:text-3xl">{p.business}</h1><p className="text-slate-600">{p.name} · {c.name}</p></div></div>
            <div className="flex flex-wrap gap-2">
              {user?.role === "customer" && open.length > 0 ? <Link href={`/requests/${open[0].id}`} className="btn-primary">View my {c.short} request</Link> : <Link href={`/request/new?c=${p.category}`} className="btn-primary">Post a request for {c.short}</Link>}
              <button className="btn-outline" onClick={() => setReporting(!reporting)}><Flag className="h-4 w-4" />Report</button>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">To keep everyone safe, communication happens within GharLink: post a request and this professional can send you an offer.</p>
          {reporting && (
            <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4">
              <label className="label" htmlFor="rs">Why are you reporting this professional?</label>
              <textarea id="rs" className="input" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
              <button className="btn-danger mt-2" onClick={() => { if (reason.trim().length < 5) return toast("Please add a short reason."); fileComplaint(p.business, reason); setReporting(false); setReason(""); toast("Report submitted to GharLink support."); }}>Submit report</button>
            </div>
          )}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[[<Stars key="s" value={p.rating} count={p.reviewCount} />, "Average rating"], [<b key="j" className="flex items-center gap-1.5"><Briefcase className="h-4 w-4 text-brand" />{p.jobs}</b>, "Jobs completed"], [<b key="e" className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand" />{p.experience} years</b>, "Experience"], [<b key="a" className="flex items-center gap-1.5"><CalendarCheck className="h-4 w-4 text-ok" />{p.availability}</b>, "Availability"]].map(([v, l], i) => (
              <div key={i} className="rounded-xl bg-canvas p-4 text-navy"><div className="text-lg">{v}</div><p className="mt-1 text-xs font-semibold text-slate-500">{l as string}</p></div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="card p-6"><h2 className="font-extrabold text-navy">About</h2><p className="mt-2 text-slate-600">{p.bio}</p>
            <h3 className="mt-5 text-sm font-bold text-slate-500">Skills</h3><div className="mt-2 flex flex-wrap gap-2">{p.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div></section>
          <section className="card p-6"><h2 className="flex items-center gap-2 font-extrabold text-navy"><ImageIcon className="h-5 w-5 text-brand" />Portfolio ({p.portfolio})</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{Array.from({ length: Math.min(p.portfolio, 6) }).map((_, i) => <Photo key={i} k={`portfolio/${p.category}-${(i % 3) + 1}`} alt={`${c.name} work sample ${i + 1}`} className="h-28 w-full rounded-xl" fallback={<c.icon className="h-8 w-8" />} />)}{p.portfolio === 0 && <p className="col-span-full text-sm text-slate-400">No portfolio photos yet.</p>}</div></section>
          <section className="card p-6"><h2 className="font-extrabold text-navy">Customer reviews ({reviews.length})</h2>
            <ul className="mt-3 divide-y divide-slate-100">{reviews.length === 0 && <li className="py-3 text-sm text-slate-400">No reviews yet.</li>}{reviews.map((r) => (
              <li key={r.id} className="py-4"><div className="flex items-center justify-between"><b className="text-navy">{r.author}</b><span className="flex text-amber-400">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</span></div><p className="mt-1 text-sm text-slate-600">{r.text}</p><p className="mt-1 text-xs text-slate-400">{r.date}</p></li>
            ))}</ul></section>
        </div>
        <aside className="space-y-6">
          <section className="card p-6"><h2 className="font-extrabold text-navy">Verification</h2><div className="mt-3"><Verified pro={p} /></div><p className="mt-3 text-xs text-slate-500">Demo badge only. In the live product, this reflects CNIC and background verification.</p></section>
          <section className="card p-6"><h2 className="flex items-center gap-2 font-extrabold text-navy"><MapPin className="h-5 w-5 text-brand" />Service areas</h2><p className="mt-1 text-sm text-slate-500">{p.city}</p><div className="mt-3 flex flex-wrap gap-2">{p.areas.map((a) => <span key={a} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{a}</span>)}</div>
            <p className="mt-4 text-sm text-slate-500">Typical {c.short} range: {c.typical}. Exact prices are offered per request.</p></section>
        </aside>
      </div>
    </div>
  );
}
