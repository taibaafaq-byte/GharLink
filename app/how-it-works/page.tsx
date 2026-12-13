"use client";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { STEPS } from "@/components/Sections";

export default function Page() {
  return (
    <>
      <PageHeader title="How GharLink Works" sub="A competitive marketplace: you describe the job, professionals bid, you choose." />
      <div className="container-x py-12">
        <ol className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s.t} className="card flex gap-5 p-6">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand text-white"><s.icon className="h-7 w-7" /></span>
              <div><p className="text-xs font-bold text-brand">STEP {i + 1}</p><h2 className="text-xl font-extrabold text-navy">{s.t}</h2><p className="mt-1 text-slate-600">{s.d}</p></div>
            </li>
          ))}
        </ol>
        <section className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="card p-6"><h2 className="text-lg font-extrabold text-navy">The bidding model, explained</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" />Your budget is an <b>indication</b>, not a fixed price.</li>
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" />Nearby professionals independently submit price, arrival time and a message.</li>
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" />Sort offers by price, rating, experience or earliest arrival.</li>
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" />Accept one offer; competing offers close automatically.</li>
              <li className="flex gap-2"><X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />GharLink never auto-selects the cheapest or “recommended” professional.</li>
            </ul></div>
          <div className="card bg-sky p-6"><h2 className="text-lg font-extrabold text-navy">Example: leaking kitchen sink, F-10</h2>
            <p className="mt-1 text-sm text-slate-600">Budget ₨2,000, needed today.</p>
            <table className="mt-4 w-full text-sm"><thead className="text-left text-xs uppercase text-slate-400"><tr><th>Professional</th><th>Offer</th><th>Rating</th><th>Arrives</th></tr></thead><tbody className="divide-y divide-blue-100">
              <tr><td className="py-2 font-semibold">Usman Plumbing</td><td>₨1,300</td><td>4.6</td><td>25 min</td></tr>
              <tr><td className="py-2 font-semibold">Ahmed Plumbing</td><td>₨1,500</td><td>4.8</td><td>30 min</td></tr>
              <tr><td className="py-2 font-semibold">Hassan Repairs</td><td>₨1,800</td><td>4.9</td><td>45 min</td></tr></tbody></table>
            <Link href="/requests/req-demo" className="btn-primary mt-5">Try this scenario live</Link></div>
        </section>
        <div className="mt-12 text-center"><Link href="/request/new" className="btn-primary">Post a Request</Link></div>
      </div>
    </>
  );
}
