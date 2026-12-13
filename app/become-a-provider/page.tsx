import Link from "next/link";
import { Bell, HandCoins, TrendingUp, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/ui";

const PERKS = [
  [UserPlus, "Create your profile", "Add skills, experience, service areas and portfolio photos in minutes."],
  [Bell, "Get nearby requests", "See customer requests in your area and filter by category, sector and date."],
  [HandCoins, "Name your price", "Submit your own offer with price, arrival time and a personal message."],
  [TrendingUp, "Grow your business", "Earn reviews, build a rating and track your earnings and jobs."],
] as const;

export default function Page() {
  return (
    <>
      <PageHeader title="Turn Your Skills Into Opportunities." sub="Join GharLink, connect with customers in your area, receive service requests and grow your business.">
        <Link href="/register?role=provider" className="btn-primary">Join GharLink</Link>
      </PageHeader>
      <div className="container-x py-12">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{PERKS.map(([I, t, d]) => <div key={t} className="card p-6"><span className="grid h-12 w-12 place-items-center rounded-xl bg-sky text-brand"><I className="h-6 w-6" /></span><h2 className="mt-4 font-extrabold text-navy">{t}</h2><p className="mt-1 text-sm text-slate-600">{d}</p></div>)}</div>
        <div className="mt-10 rounded-3xl bg-navy p-8 text-white sm:p-12"><h2 className="text-2xl font-extrabold">No fixed commissions in this prototype</h2><p className="mt-2 max-w-2xl text-slate-300">Pricing and fees for providers will be announced at launch. In this demo you can register, submit offers and manage jobs freely. Try the demo provider account: ahmed@demo.pk / demo123.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href="/register?role=provider" className="btn bg-white text-navy hover:bg-sky">Register as provider</Link><Link href="/login" className="btn border border-white/30 text-white hover:bg-white/10">Login to dashboard</Link></div></div>
      </div>
    </>
  );
}
