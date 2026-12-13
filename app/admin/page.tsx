"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, BadgeCheck, Briefcase, ClipboardList, Users, UserCheck, Wrench, CheckCircle2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { catById } from "@/lib/catalog";

export default function Admin() {
  const { db, user, decideApplication, resolveComplaint, toast, resetDemo } = useStore();
  if (!user || user.role !== "admin") return <div className="container-x py-20 text-center"><p className="font-bold text-navy">Admin access only.</p><p className="mt-1 text-sm text-slate-500">Demo: admin@gharlink.pk / admin123</p><Link href="/login" className="btn-primary mt-4">Login</Link></div>;

  const customers = db.users.filter((u) => u.role === "customer").length;
  const activeBk = db.bookings.filter((b) => ["confirmed", "on_the_way", "in_progress"].includes(b.status)).length;
  const completed = db.bookings.filter((b) => b.status === "completed").length;
  const pendingApps = db.applications.filter((a) => a.status === "pending");
  const openCmp = db.complaints.filter((c) => c.status === "open").length;
  const stats = [["Total customers", customers + 1240, Users], ["Total professionals", db.pros.length + 412, Wrench], ["Service requests", db.requests.length + 3180, ClipboardList], ["Active bookings", activeBk + 86, Briefcase], ["Completed jobs", completed + 2764, CheckCircle2], ["Pending verifications", pendingApps.length, UserCheck], ["Open complaints", openCmp, AlertTriangle]] as const;

  // demo series + live counts per category
  const pop = db.requests.reduce<Record<string, number>>((m, r) => ((m[r.category] = (m[r.category] ?? 0) + 1), m), {});
  const seeded: Record<string, number> = { plumbing: 540, electrical: 470, cleaning: 390, ac: 360, deepclean: 310, painting: 240 };
  const popular = Object.entries(seeded).map(([k, v]) => [k, v + (pop[k] ?? 0)] as const).sort((a, b) => b[1] - a[1]);
  const maxPop = popular[0][1];
  const weekly = [220, 260, 245, 310, 342, 398, 431];
  const maxW = Math.max(...weekly);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const split = [["Islamabad", 62, "#2563EB"], ["Rawalpindi", 38, "#16A34A"]] as const;

  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-extrabold text-navy">Admin Dashboard</h1><p className="text-sm text-slate-500">Platform overview · figures include fictional demonstration data</p></div>
        <button className="btn-outline" onClick={() => { if (confirm("Reset all demo data to the original seed?")) { resetDemo(); toast("Demo data reset."); } }}>Reset demo data</button></div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([l, n, I]) => <div key={l} className="card p-5"><I className="h-5 w-5 text-brand" /><p className="mt-3 text-2xl font-extrabold text-navy">{n.toLocaleString("en-PK")}</p><p className="text-xs font-semibold text-slate-500">{l}</p></div>)}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-extrabold text-navy">Requests this week</h2>
          <div className="mt-6 flex h-52 items-end gap-3" role="img" aria-label="Requests per day">
            {weekly.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2"><span className="text-xs font-bold text-slate-500">{v}</span><motion.div initial={{ height: 0 }} animate={{ height: `${(v / maxW) * 150}px` }} transition={{ delay: i * 0.05 }} className="w-full rounded-t-lg bg-brand" /><span className="text-xs text-slate-500">{days[i]}</span></div>)}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-extrabold text-navy">Requests by city</h2>
          <div className="mt-4 flex items-center gap-5">
            <svg viewBox="0 0 42 42" className="h-32 w-32 -rotate-90" role="img" aria-label="City split">
              <circle cx="21" cy="21" r="15.9" fill="none" stroke="#EFF6FF" strokeWidth="6" />
              {split.map(([n, v, c], i) => <circle key={n} cx="21" cy="21" r="15.9" fill="none" stroke={c} strokeWidth="6" strokeDasharray={`${v} ${100 - v}`} strokeDashoffset={-(i === 0 ? 0 : split[0][1])} />)}
            </svg>
            <ul className="space-y-2 text-sm">{split.map(([n, v, c]) => <li key={n} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: c }} /><b className="text-navy">{n}</b> {v}%</li>)}</ul>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6"><h2 className="font-extrabold text-navy">Popular services</h2>
          <ul className="mt-4 space-y-3">{popular.map(([k, v]) => { const c = catById(k); return <li key={k}><div className="flex justify-between text-sm"><span className="flex items-center gap-2 font-semibold text-navy"><c.icon className="h-4 w-4 text-brand" />{c.name}</span><b>{v}</b></div><div className="mt-1 h-2 rounded-full bg-sky"><motion.div initial={{ width: 0 }} animate={{ width: `${(v / maxPop) * 100}%` }} className="h-2 rounded-full bg-brand" /></div></li>; })}</ul></div>
        <div className="card overflow-x-auto p-6"><h2 className="flex items-center gap-2 font-extrabold text-navy"><BadgeCheck className="h-5 w-5 text-ok" />Verification applications</h2>
          <table className="mt-3 w-full min-w-[420px] text-left text-sm"><thead className="text-xs uppercase text-slate-400"><tr><th className="py-2">Applicant</th><th>Trade</th><th>City</th><th>Status</th><th /></tr></thead>
            <tbody className="divide-y divide-slate-100">{db.applications.map((a) => <tr key={a.id}><td className="py-3 font-semibold text-navy">{a.name}<span className="block text-xs font-normal text-slate-400">{a.submitted}</span></td><td>{catById(a.category).short}</td><td>{a.city}</td>
              <td><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${a.status === "approved" ? "bg-green-50 text-ok" : a.status === "rejected" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}`}>{a.status}</span></td>
              <td className="space-x-1 text-right">{a.status === "pending" && <><button className="btn-ok px-3 py-1.5 text-xs" onClick={() => { decideApplication(a.id, "approved"); toast(`${a.name} approved (demo).`); }}>Approve</button><button className="btn-danger px-3 py-1.5 text-xs" onClick={() => { decideApplication(a.id, "rejected"); toast(`${a.name} rejected.`); }}>Reject</button></>}</td></tr>)}</tbody></table></div>
      </div>

      <div className="card mt-6 overflow-x-auto p-6"><h2 className="flex items-center gap-2 font-extrabold text-navy"><AlertTriangle className="h-5 w-5 text-amber-500" />Customer complaints</h2>
        <table className="mt-3 w-full min-w-[560px] text-left text-sm"><thead className="text-xs uppercase text-slate-400"><tr><th className="py-2">Against</th><th>Reported by</th><th>Reason</th><th>Date</th><th>Status</th><th /></tr></thead>
          <tbody className="divide-y divide-slate-100">{db.complaints.map((c) => <tr key={c.id}><td className="py-3 font-semibold text-navy">{c.against}</td><td>{c.by}</td><td className="max-w-xs">{c.reason}</td><td className="text-slate-500">{c.date}</td><td><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${c.status === "open" ? "bg-red-50 text-red-600" : "bg-green-50 text-ok"}`}>{c.status}</span></td><td className="text-right">{c.status === "open" && <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => { resolveComplaint(c.id); toast("Complaint marked resolved."); }}>Resolve</button>}</td></tr>)}</tbody></table></div>
    </div>
  );
}
