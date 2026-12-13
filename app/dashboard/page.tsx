"use client";
import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, ClipboardList, History, Inbox, MapPin, Plus, Star, XCircle } from "lucide-react";
import { useStore } from "@/lib/store";
import { Empty, StatusBadge } from "@/components/ui";
import { catById } from "@/lib/catalog";
import { ago, fmt } from "@/lib/format";
import type { ServiceRequest } from "@/lib/types";

const TABS = [
  { id: "active", l: "Active requests", i: ClipboardList },
  { id: "accepted", l: "Accepted bookings", i: CheckCircle2 },
  { id: "completed", l: "Completed", i: Star },
  { id: "cancelled", l: "Cancelled", i: XCircle },
  { id: "history", l: "Booking history", i: History },
  { id: "reviews", l: "My reviews", i: Star },
] as const;

export default function Dashboard() {
  const { db, user } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("active");

  if (!user) return <div className="container-x py-20 text-center"><p className="font-bold text-navy">Please log in to see your dashboard.</p><Link href="/login" className="btn-primary mt-4">Login</Link></div>;
  if (user.role !== "customer") return <div className="container-x py-20 text-center"><p className="font-bold text-navy">This dashboard is for customers.</p><Link href={user.role === "admin" ? "/admin" : "/provider"} className="btn-primary mt-4">Go to your dashboard</Link></div>;

  const mine = db.requests.filter((r) => r.customerId === user.id).sort((a, b) => b.createdAt - a.createdAt);
  const pending = (r: ServiceRequest) => db.offers.filter((o) => o.requestId === r.id && o.status === "pending").length;
  const incoming = mine.filter((r) => ["published", "receiving_offers"].includes(r.status));
  const accepted = mine.filter((r) => ["accepted", "on_the_way", "in_progress"].includes(r.status));
  const completed = mine.filter((r) => r.status === "completed");
  const cancelled = mine.filter((r) => r.status === "cancelled");
  const notes = db.notifications.filter((n) => n.userId === user.id).sort((a, b) => b.createdAt - a.createdAt);
  const myReviews = db.reviews.filter((r) => r.author === user.name);
  const totalOffers = incoming.reduce((s, r) => s + pending(r), 0);

  const lists = { active: incoming, accepted, completed, cancelled, history: mine, reviews: [] as ServiceRequest[] };
  const list = lists[tab];

  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">Assalam o Alaikum,</p>
          <h1 className="text-3xl font-extrabold text-navy">Welcome, {user.name.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-sm text-slate-500">{user.email} · {user.phone} · {user.city}</p>
        </div>
        <Link href="/request/new" className="btn-primary"><Plus className="h-4 w-4" />Post New Request</Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[["Incoming offers", totalOffers, Inbox], ["Active requests", incoming.length, ClipboardList], ["Accepted bookings", accepted.length, CheckCircle2], ["Completed", completed.length, Star]].map(([l, n, I]) => {
          const Ic = I as typeof Inbox;
          return <div key={l as string} className="card flex items-center gap-4 p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-sky text-brand"><Ic className="h-5 w-5" /></span><div><p className="text-2xl font-extrabold text-navy">{n as number}</p><p className="text-xs font-semibold text-slate-500">{l as string}</p></div></div>;
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="flex gap-1.5 overflow-x-auto pb-2">
            {TABS.map((t) => <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${tab === t.id ? "bg-navy text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-brand"}`}><t.i className="h-4 w-4" />{t.l}</button>)}
          </div>
          <div className="mt-3 space-y-3">
            {tab === "reviews" ? (
              myReviews.length ? myReviews.map((r) => (
                <div key={r.id} className="card p-4"><div className="flex items-center justify-between"><b className="text-navy">{db.pros.find((p) => p.id === r.proId)?.business}</b><span className="text-amber-500">{"★".repeat(r.rating)}</span></div><p className="mt-1 text-sm text-slate-600">{r.text}</p><p className="mt-1 text-xs text-slate-400">{r.date}</p></div>
              )) : <Empty icon={<Star />} title="No reviews yet" sub="Complete a booking to rate your professional." />
            ) : list.length === 0 ? (
              <Empty icon={<ClipboardList />} title="Nothing here yet" sub="Post a request and compare offers from nearby professionals." action={<Link href="/request/new" className="btn-primary">Post a Request</Link>} />
            ) : list.map((r) => {
              const c = catById(r.category);
              const n = pending(r);
              const bk = db.bookings.find((b) => b.requestId === r.id);
              return (
                <Link key={r.id} href={`/requests/${r.id}`} className="card flex flex-wrap items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-sky text-brand"><c.icon className="h-6 w-6" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold text-navy">{r.title}</p>
                    <p className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500"><span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{r.area}, {r.city}</span><span>{r.date ?? r.when}</span><span>{ago(r.createdAt)}</span></p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={r.status} />
                    <p className="mt-1 text-xs font-semibold text-slate-500">{bk ? `Booked ${fmt(bk.price)}` : n > 0 ? `${n} offer${n > 1 ? "s" : ""} to compare` : r.status === "cancelled" ? "" : "Awaiting offers"}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
        <aside className="card h-fit p-5">
          <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-extrabold text-navy"><Bell className="h-4 w-4 text-brand" />Notifications</h2><Link href="/notifications" className="text-xs font-bold text-brand">View all</Link></div>
          <ul className="mt-3 divide-y divide-slate-100">
            {notes.slice(0, 5).map((n) => (
              <li key={n.id}><Link href={n.href ?? "/notifications"} className="block py-2.5 text-sm"><span className={n.read ? "text-slate-500" : "font-semibold text-navy"}>{n.text}</span><span className="mt-0.5 block text-xs text-slate-400">{ago(n.createdAt)}</span></Link></li>
            ))}
            {notes.length === 0 && <li className="py-3 text-sm text-slate-400">No notifications yet.</li>}
          </ul>
        </aside>
      </div>
    </div>
  );
}
