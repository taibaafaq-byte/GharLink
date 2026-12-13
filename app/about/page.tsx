import Link from "next/link";
import { PageHeader, Photo } from "@/components/ui";

export default function Page() {
  return (
    <>
      <PageHeader title="About GharLink" sub="Your Home. Your Services. Your Choice." />
      <div className="container-x grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-2">
        <div className="space-y-4 text-slate-600">
          <h2 className="text-2xl font-extrabold text-navy">Built in Pakistan, for Pakistani households</h2>
          <p>Finding a reliable plumber, electrician or maid usually means asking neighbours, negotiating blindly and hoping the price is fair. GharLink changes that.</p>
          <p>Inspired by ride-hailing bidding models, GharLink lets customers post a request and receive competing offers from nearby professionals, so price, quality and availability are always the customer’s choice.</p>
          <p>We are starting in Islamabad and Rawalpindi, with an interface designed to support Urdu in the future, and a vision of empowering skilled workers across Pakistan with steady, dignified work.</p>
          <div className="grid grid-cols-3 gap-3 pt-2">{[["2", "Launch cities"], ["16", "Service types"], ["100%", "Your choice"]].map(([a, b]) => <div key={b} className="rounded-2xl bg-sky p-4 text-center"><p className="text-2xl font-extrabold text-brand">{a}</p><p className="text-xs font-semibold text-slate-500">{b}</p></div>)}</div>
          <Link href="/request/new" className="btn-primary mt-2">Post your first request</Link>
        </div>
        <Photo k="about" alt="Pakistani family and a service professional" className="h-80 w-full rounded-3xl" fallback={<span className="text-sm font-semibold">Add /public/images/about.jpg</span>} />
      </div>
    </>
  );
}
