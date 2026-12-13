"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Clock, MapPin, MessageSquareText, ShieldCheck, Timer, X } from "lucide-react";
import { Avatar, Stars, Verified } from "./ui";
import { fmt, ago } from "@/lib/format";
import { catById } from "@/lib/catalog";
import type { Offer, Pro, ServiceRequest } from "@/lib/types";

export type SortKey = "price" | "rating" | "experience" | "arrival";
const SORTS: { k: SortKey; l: string }[] = [
  { k: "price", l: "Lowest price" },
  { k: "rating", l: "Highest rating" },
  { k: "experience", l: "Most experienced" },
  { k: "arrival", l: "Earliest availability" },
];

export function OfferCard({ offer, pro, budget, canAccept, onAccept, state }: {
  offer: Offer; pro: Pro; budget: number | null; canAccept: boolean; onAccept: () => void; state?: "accepted" | "closed";
}) {
  const diff = budget ? offer.price - budget : null;
  return (
    <motion.article layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
      className={`card relative flex flex-col p-5 ${state === "accepted" ? "ring-2 ring-ok" : ""} ${state === "closed" ? "opacity-60" : ""}`}>
      {state === "accepted" && <span className="absolute -top-3 left-5 rounded-full bg-ok px-3 py-1 text-xs font-bold text-white">Your selected professional</span>}
      <div className="flex items-start gap-3">
        <Avatar pro={pro} size={56} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-extrabold text-navy">{pro.business}</p>
          <p className="truncate text-sm text-slate-500">{pro.name} · {catById(pro.category).short}</p>
          <div className="mt-1"><Verified pro={pro} /></div>
        </div>
      </div>
      <div className="mt-4 flex items-end justify-between rounded-xl bg-sky px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Offer price</p>
          <p className="text-3xl font-extrabold text-brand">{fmt(offer.price)}</p>
        </div>
        {diff !== null && (
          <p className="text-right text-xs font-semibold text-slate-500">
            {diff === 0 ? "Matches your budget" : `${fmt(Math.abs(diff))} ${diff < 0 ? "below" : "above"} your budget`}
          </p>
        )}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2"><Stars value={pro.rating} count={pro.reviewCount} /></div>
        <div className="flex items-center gap-2 text-slate-600"><Briefcase className="h-4 w-4 text-brand" />{pro.jobs} jobs</div>
        <div className="flex items-center gap-2 text-slate-600"><ShieldCheck className="h-4 w-4 text-brand" />{pro.experience} yrs experience</div>
        <div className="flex items-center gap-2 font-semibold text-ok"><Clock className="h-4 w-4" />Arrives in {offer.arrivalMin} min</div>
        <div className="col-span-2 flex items-center gap-2 text-slate-600"><Timer className="h-4 w-4 text-brand" />Est. completion {offer.completionHrs} hr{offer.completionHrs === 1 ? "" : "s"}</div>
      </dl>
      <p className="mt-4 flex gap-2 rounded-xl border border-slate-100 bg-canvas p-3 text-sm text-slate-600">
        <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{offer.message}
      </p>
      <p className="mt-2 text-xs text-slate-400">Offered {ago(offer.createdAt)}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link href={`/professionals/${pro.id}`} className="btn-outline">View Profile</Link>
        <button className="btn-primary" disabled={!canAccept} onClick={onAccept}>
          {state === "accepted" ? "Accepted" : state === "closed" ? "Closed" : "Accept Offer"}
        </button>
      </div>
    </motion.article>
  );
}

export function OfferBoard({ req, offers, pros, onAccept }: { req: ServiceRequest; offers: Offer[]; pros: Pro[]; onAccept: (o: Offer) => void }) {
  const [sort, setSort] = useState<SortKey>("price");
  const [confirm, setConfirm] = useState<Offer | null>(null);
  const open = !req.acceptedOfferId && req.status !== "cancelled";
  const live = offers.filter((o) => o.status !== "withdrawn");

  const sorted = useMemo(() => {
    const pro = (o: Offer) => pros.find((p) => p.id === o.proId)!;
    const rank = (o: Offer) => (o.status === "accepted" ? 0 : 1);
    const cmp: Record<SortKey, (a: Offer, b: Offer) => number> = {
      price: (a, b) => a.price - b.price,
      rating: (a, b) => pro(b).rating - pro(a).rating,
      experience: (a, b) => pro(b).experience - pro(a).experience,
      arrival: (a, b) => a.arrivalMin - b.arrivalMin,
    };
    return [...live].sort((a, b) => rank(a) - rank(b) || cmp[sort](a, b));
  }, [live, pros, sort]);

  const cp = confirm ? pros.find((p) => p.id === confirm.proId) : null;
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-navy">{live.length} offer{live.length === 1 ? "" : "s"} received</h2>
          <p className="text-sm text-slate-500">Compare freely. The choice is yours; GharLink never auto-selects for you.</p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Sort offers">
          {SORTS.map((s) => (
            <button key={s.k} role="tab" aria-selected={sort === s.k} onClick={() => setSort(s.k)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${sort === s.k ? "bg-navy text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-brand"}`}>{s.l}</button>
          ))}
        </div>
      </div>
      {live.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
          <span className="live-dot h-3 w-3 rounded-full bg-ok" />
          <p className="font-bold text-navy">Waiting for offers…</p>
          <p className="max-w-sm text-sm text-slate-500">Nearby professionals have been notified. Offers usually start arriving within minutes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((o) => {
            const p = pros.find((x) => x.id === o.proId);
            if (!p) return null;
            return <OfferCard key={o.id} offer={o} pro={p} budget={req.budget} canAccept={open && o.status === "pending"} onAccept={() => setConfirm(o)}
              state={o.status === "accepted" ? "accepted" : !open || o.status === "rejected" ? "closed" : undefined} />;
          })}
        </div>
      )}
      <AnimatePresence>
        {confirm && cp && (
          <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-navy/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} className="card w-full max-w-md p-6">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-extrabold text-navy">Accept this offer?</h3>
                <button onClick={() => setConfirm(null)} aria-label="Close"><X className="h-5 w-5 text-slate-400" /></button>
              </div>
              <div className="mt-4 flex items-center gap-3"><Avatar pro={cp} size={48} /><div><p className="font-bold text-navy">{cp.business}</p><p className="text-sm text-slate-500">{cp.name}</p></div></div>
              <div className="mt-4 rounded-xl bg-sky p-4 text-sm">
                <div className="flex justify-between"><span className="text-slate-600">Agreed price</span><b className="text-brand">{fmt(confirm.price)}</b></div>
                <div className="mt-1 flex justify-between"><span className="text-slate-600">Arrival</span><b>{confirm.arrivalMin} min</b></div>
                <div className="mt-1 flex justify-between"><span className="text-slate-600">Location</span><b className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{req.area}, {req.city}</b></div>
              </div>
              <p className="mt-3 text-xs text-slate-500">Other offers for this request will be closed. You can cancel from your dashboard before the service starts.</p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button className="btn-outline" onClick={() => setConfirm(null)}>Compare more</button>
                <button className="btn-ok" onClick={() => { onAccept(confirm); setConfirm(null); }}>Confirm booking</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
