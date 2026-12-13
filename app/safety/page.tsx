"use client";
import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, ClipboardCheck, FileText, Flag, Headset, ShieldCheck, Star, CalendarX } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";

const ITEMS = [
  [BadgeCheck, "Professional identity verification", "At launch, providers will submit CNIC and contact details for review before receiving a verified badge."],
  [ShieldCheck, "Profile checks", "Skills, service areas and experience are reviewed for completeness and consistency."],
  [Star, "Reviews & ratings", "Only customers with a completed booking can rate a professional."],
  [ClipboardCheck, "Booking records", "Every accepted offer creates a record with price, time and professional details."],
  [Headset, "Customer support", "Reach our team for disputes, safety concerns or help with a booking."],
  [CalendarX, "Cancellation policy", "Cancel free of charge before the professional is on the way. After that, a fair call-out fee may apply."],
] as const;

export default function Page() {
  const { db, user, fileComplaint, toast } = useStore();
  const [who, setWho] = useState("");
  const [why, setWhy] = useState("");
  return (
    <>
      <PageHeader title="Trust & Safety" sub="How GharLink helps households and professionals feel secure." />
      <div className="container-x py-12">
        <div className="mb-8 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><FileText className="mt-0.5 h-5 w-5 shrink-0" /><p><b>Demonstration notice:</b> “Verified (demo)” badges in this prototype are illustrative. They are not real identity or background checks. Real verification will be introduced before public launch.</p></div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{ITEMS.map(([I, t, d]) => <div key={t} className="card p-6"><I className="h-7 w-7 text-ok" /><h2 className="mt-3 font-extrabold text-navy">{t}</h2><p className="mt-1 text-sm text-slate-600">{d}</p></div>)}</div>
        <section className="card mx-auto mt-12 max-w-xl p-6">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-navy"><Flag className="h-5 w-5 text-red-500" />Report a Professional</h2>
          <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); fileComplaint(who, why); setWho(""); setWhy(""); toast("Report received. Our team will review it."); }}>
            <select required className="input" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Professional"><option value="">Select professional</option>{db.pros.slice(0, 40).map((p) => <option key={p.id} value={p.business}>{p.business}</option>)}</select>
            <textarea required minLength={10} rows={3} className="input" placeholder="What happened?" value={why} onChange={(e) => setWhy(e.target.value)} />
            <button className="btn-danger w-full">Submit report</button>
            {!user && <p className="text-xs text-slate-400">Reporting anonymously. <Link href="/login" className="text-brand">Log in</Link> to track your report.</p>}
          </form>
        </section>
      </div>
    </>
  );
}
