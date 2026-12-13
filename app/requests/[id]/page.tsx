"use client";
import { use, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Phone, Star, Wallet } from "lucide-react";
import { useStore } from "@/lib/store";
import { OfferBoard } from "@/components/Offers";
import { Avatar, StatusBadge, Verified } from "@/components/ui";
import { catById } from "@/lib/catalog";
import { fmt } from "@/lib/format";
import type { BookingStatus } from "@/lib/types";

const TRACK: { s: BookingStatus; l: string }[] = [
  { s: "confirmed", l: "Offer Accepted" },
  { s: "on_the_way", l: "On The Way" },
  { s: "in_progress", l: "In Progress" },
  { s: "completed", l: "Completed" },
];

export default function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { db, user, acceptOffer, setBookingStatus, cancelRequest, addReview, toast } = useStore();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const req = db.requests.find((r) => r.id === id);

  if (!req) return <div className="container-x py-20 text-center"><p className="font-bold">Request not found.</p><Link href="/dashboard" className="btn-primary mt-4">Back to dashboard</Link></div>;
  if (!user || (user.id !== req.customerId && user.role !== "admin")) {
    return <div className="container-x py-20 text-center"><p className="font-bold text-navy">This request belongs to another customer.</p><p className="mt-1 text-sm text-slate-500">Log in as the customer who posted it. Demo: ayesha@demo.pk / demo123.</p><Link href="/login" className="btn-primary mt-4">Login</Link></div>;
  }

  const cat = catById(req.category);
  const offers = db.offers.filter((o) => o.requestId === id);
  const booking = db.bookings.find((b) => b.requestId === id && b.status !== "cancelled") ?? db.bookings.find((b) => b.requestId === id);
  const pro = booking && db.pros.find((p) => p.id === booking.proId);
  const review = booking && db.reviews.find((r) => r.bookingId === booking.id);
  const isOwner = user.id === req.customerId;
  const step = booking ? TRACK.findIndex((t) => t.s === booking.status) : -1;
  const budgetText = req.budgetMode === "range" ? req.budgetRange : fmt(req.budget);

  return (
    <div className="container-x py-8">
      <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-brand"><ArrowLeft className="h-4 w-4" />Dashboard</Link>
      <div className="card mt-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="chip"><cat.icon className="h-3.5 w-3.5" />{cat.name}</span>
            <h1 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">{req.title}</h1>
          </div>
          <StatusBadge status={req.status} />
        </div>
        <p className="mt-3 max-w-3xl text-slate-600">{req.description}</p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
          <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand" />{req.area}, {req.city}</span>
          <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-brand" />{req.date ?? req.when}</span>
          <span className="flex items-center gap-1.5"><Wallet className="h-4 w-4 text-brand" />Your budget: <b>{budgetText}</b> (indicative)</span>
        </div>
      </div>

      {booking && pro && (
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 overflow-hidden rounded-2xl border border-green-200 bg-green-50/60">
          <div className="flex items-center gap-2 bg-ok px-5 py-3 text-sm font-bold text-white"><CheckCircle2 className="h-5 w-5" />{booking.status === "cancelled" ? "Booking cancelled" : booking.status === "completed" ? "Service completed" : "Booking confirmed"} · Ref {booking.id.toUpperCase().slice(-6)}</div>
          <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="flex items-center gap-3"><Avatar pro={pro} size={64} /><div><p className="text-lg font-extrabold text-navy">{pro.business}</p><p className="text-sm text-slate-600">{pro.name} · {pro.experience} yrs experience</p><div className="mt-1 flex items-center gap-2"><Verified pro={pro} /><span className="flex items-center gap-1 text-sm font-bold"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{pro.rating}</span></div></div></div>
              <div className="mt-4 flex flex-wrap gap-3 text-sm"><span className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 font-semibold"><Wallet className="h-4 w-4 text-brand" />Agreed {fmt(booking.price)}</span><span className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 font-semibold"><Phone className="h-4 w-4 text-brand" />Contact via GharLink in-app</span></div>
              <Link href={`/professionals/${pro.id}`} className="mt-4 inline-block text-sm font-bold text-brand">View full profile →</Link>
            </div>
            <div>
              {booking.status !== "cancelled" && (
                <ol className="space-y-3">
                  {TRACK.map((t, i) => (
                    <li key={t.s} className="flex items-center gap-3 text-sm">
                      <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${i <= step ? "bg-ok text-white" : "bg-white text-slate-400 ring-1 ring-slate-200"}`}>{i <= step ? "✓" : i + 1}</span>
                      <span className={i <= step ? "font-bold text-navy" : "text-slate-400"}>{t.l}</span>
                    </li>
                  ))}
                </ol>
              )}
              {isOwner && booking.status !== "completed" && booking.status !== "cancelled" && (
                <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white p-3">
                  <p className="mb-2 text-xs font-bold uppercase text-slate-400">Demo controls (simulate provider)</p>
                  <div className="flex flex-wrap gap-2">
                    {booking.status === "confirmed" && <button className="btn-outline py-2" onClick={() => { setBookingStatus(booking.id, "on_the_way"); toast("Professional is on the way."); }}>Mark on the way</button>}
                    {booking.status === "on_the_way" && <button className="btn-outline py-2" onClick={() => { setBookingStatus(booking.id, "in_progress"); toast("Service started."); }}>Start service</button>}
                    {booking.status === "in_progress" && <button className="btn-ok py-2" onClick={() => { setBookingStatus(booking.id, "completed"); toast("Service completed. Please leave a review."); }}>Mark completed</button>}
                    {(booking.status === "confirmed" || booking.status === "on_the_way") && <button className="btn-danger py-2" onClick={() => { if (confirm("Cancel this booking?")) { cancelRequest(req.id); toast("Booking cancelled."); } }}>Cancel booking</button>}
                  </div>
                </div>
              )}
            </div>
          </div>
          {booking.status === "completed" && isOwner && (
            <div className="border-t border-green-200 bg-white p-5">
              {review ? <p className="text-sm font-semibold text-ok">Thanks for your review ({review.rating}★).</p> : (
                <div>
                  <p className="font-bold text-navy">Rate {pro.business}</p>
                  <div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}><Star className={`h-7 w-7 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} /></button>)}</div>
                  <textarea className="input mt-3" rows={2} placeholder="Share your experience…" value={text} onChange={(e) => setText(e.target.value)} />
                  <button className="btn-primary mt-3" onClick={() => { addReview(booking.id, rating, text || "Great service."); toast("Review submitted."); }}>Submit review</button>
                </div>
              )}
            </div>
          )}
        </motion.section>
      )}

      {req.status === "cancelled" && !booking && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-600">This request was cancelled.</p>}

      <section className="mt-8">
        <OfferBoard req={req} offers={offers} pros={db.pros} onAccept={(o) => { if (isOwner && acceptOffer(o.id)) toast("Offer accepted. Booking confirmed!"); }} />
        {!req.acceptedOfferId && req.status !== "cancelled" && isOwner && (
          <div className="mt-6 text-right"><button className="btn-danger" onClick={() => { if (confirm("Cancel this request?")) { cancelRequest(req.id); toast("Request cancelled."); } }}>Cancel request</button></div>
        )}
      </section>
    </div>
  );
}
