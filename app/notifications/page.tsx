"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, CheckCircle2, HandCoins, Info, ThumbsUp, XCircle } from "lucide-react";
import { useStore } from "@/lib/store";
import { Empty, PageHeader } from "@/components/ui";
import { ago } from "@/lib/format";

const ICON = { offer: HandCoins, accepted: ThumbsUp, confirmed: CheckCircle2, completed: CheckCheck, cancelled: XCircle, info: Info };
const COLOR = { offer: "bg-sky text-brand", accepted: "bg-green-50 text-ok", confirmed: "bg-green-50 text-ok", completed: "bg-green-50 text-ok", cancelled: "bg-red-50 text-red-600", info: "bg-slate-100 text-slate-600" };

export default function Page() {
  const { db, user, markRead, markAllRead } = useStore();
  const router = useRouter();
  if (!user) return <div className="container-x py-20 text-center"><p className="font-bold text-navy">Log in to see notifications.</p><Link href="/login" className="btn-primary mt-4">Login</Link></div>;
  const notes = db.notifications.filter((n) => n.userId === user.id).sort((a, b) => b.createdAt - a.createdAt);
  return (
    <>
      <PageHeader title="Notification Center" sub="Offers, bookings and service updates in one place.">
        <button className="btn-outline" onClick={markAllRead}><CheckCheck className="h-4 w-4" />Mark all read</button>
      </PageHeader>
      <div className="container-x max-w-3xl py-8">
        {notes.length === 0 ? <Empty icon={<Bell />} title="You're all caught up" /> : (
          <ul className="space-y-2">
            {notes.map((n) => {
              const I = ICON[n.type];
              return (
                <li key={n.id}>
                  <button onClick={() => { markRead(n.id); if (n.href) router.push(n.href); }} className={`card flex w-full items-start gap-3 p-4 text-left transition hover:shadow-lg ${n.read ? "" : "border-brand/40 bg-sky/40"}`}>
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${COLOR[n.type]}`}><I className="h-5 w-5" /></span>
                    <span className="flex-1"><span className={`block text-sm ${n.read ? "text-slate-600" : "font-bold text-navy"}`}>{n.text}</span><span className="text-xs text-slate-400">{ago(n.createdAt)}</span></span>
                    {!n.read && <span className="mt-2 h-2.5 w-2.5 rounded-full bg-brand" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
