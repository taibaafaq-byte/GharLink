"use client";
import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { CATEGORIES, CITIES, catById } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Empty, PageHeader } from "@/components/ui";
import { ProCard } from "@/components/Sections";
import { fmt } from "@/lib/format";
import type { Pro } from "@/lib/types";

const BASE: Record<string, number> = { plumbing: 1000, electrical: 800, cleaning: 2500, painting: 8000, gardening: 1500, maid: 10000, carpentry: 1500, ac: 1500, appliance: 1000, pest: 3000, shifting: 6000, events: 3000, deepclean: 6000, laundry: 800, tank: 3000, handyman: 800 };
const startPrice = (p: Pro) => Math.round((BASE[p.category] * (0.8 + ((p.id.length * 7 + p.jobs) % 5) / 10)) / 50) * 50;

function Page_() {
  const sp = useSearchParams();
  const { db } = useStore();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cat, setCat] = useState(sp.get("c") ?? "");
  const [city, setCity] = useState(sp.get("city") ?? "");
  const [area, setArea] = useState(sp.get("area") ?? "");
  const [rating, setRating] = useState(0);
  const [exp, setExp] = useState(0);
  const [price, setPrice] = useState(0);
  const [avail, setAvail] = useState(false);
  const [sort, setSort] = useState("rating");
  const [show, setShow] = useState(false);

  const res = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return db.pros.filter((p) => {
      const c = catById(p.category);
      if (cat && p.category !== cat) return false;
      if (ql && !`${c.name} ${p.name} ${p.business} ${p.skills.join(" ")}`.toLowerCase().includes(ql)) return false;
      if (city && p.city !== city && !p.areas.some((a) => CITIES[city]?.includes(a))) return false;
      if (area && !p.areas.includes(area)) return false;
      if (rating && p.rating < rating) return false;
      if (exp && p.experience < exp) return false;
      if (price && startPrice(p) > price) return false;
      if (avail && p.availability !== "Available now") return false;
      return true;
    }).sort((a, b) => (sort === "rating" ? b.rating - a.rating : sort === "exp" ? b.experience - a.experience : sort === "price" ? startPrice(a) - startPrice(b) : b.jobs - a.jobs));
  }, [db.pros, q, cat, city, area, rating, exp, price, avail, sort]);

  const clear = () => { setQ(""); setCat(""); setCity(""); setArea(""); setRating(0); setExp(0); setPrice(0); setAvail(false); };
  const active = cat ? catById(cat) : null;

  const filters = (
    <div className="space-y-5">
      <div><label className="label">City</label><select className="input" value={city} onChange={(e) => { setCity(e.target.value); setArea(""); }}><option value="">All cities</option>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></div>
      <div><label className="label">Area</label><select className="input" value={area} onChange={(e) => setArea(e.target.value)}><option value="">Any area</option>{(city ? CITIES[city] : [...new Set(Object.values(CITIES).flat())]).map((a) => <option key={a}>{a}</option>)}</select></div>
      <div><label className="label">Starting price up to</label><select className="input" value={price} onChange={(e) => setPrice(+e.target.value)}><option value={0}>Any price</option>{[1000, 2000, 5000, 10000].map((n) => <option key={n} value={n}>{fmt(n)}</option>)}</select></div>
      <div><label className="label">Minimum rating</label><select className="input" value={rating} onChange={(e) => setRating(+e.target.value)}><option value={0}>Any</option><option value={4.5}>4.5+</option><option value={4.7}>4.7+</option><option value={4.9}>4.9</option></select></div>
      <div><label className="label">Experience</label><select className="input" value={exp} onChange={(e) => setExp(+e.target.value)}><option value={0}>Any</option><option value={3}>3+ years</option><option value={5}>5+ years</option><option value={8}>8+ years</option></select></div>
      <label className="flex items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" className="h-4 w-4 accent-brand" checked={avail} onChange={(e) => setAvail(e.target.checked)} />Available now</label>
      <button className="btn-outline w-full" onClick={clear}>Clear filters</button>
    </div>
  );

  return (
    <>
      <PageHeader title={active ? active.name : "Explore Services"} sub={active ? `${active.desc} Typical range ${active.typical}.` : "Browse professionals across Islamabad and Rawalpindi, or post a request and let them come to you."}>
        <Link href={`/request/new${cat ? `?c=${cat}` : ""}`} className="btn-primary">Post a Request{active ? ` for ${active.short}` : ""}</Link>
      </PageHeader>
      <div className="container-x py-8">
        <div className="flex gap-2 overflow-x-auto pb-3">
          <button onClick={() => setCat("")} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${!cat ? "bg-navy text-white" : "bg-white ring-1 ring-slate-200"}`}>All</button>
          {CATEGORIES.map((c) => <button key={c.id} onClick={() => setCat(c.id)} className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${cat === c.id ? "bg-navy text-white" : "bg-white ring-1 ring-slate-200 hover:ring-brand"}`}><c.icon className="h-4 w-4" />{c.short}</button>)}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
          <aside className={`card h-fit p-5 ${show ? "" : "hidden lg:block"}`}>{filters}</aside>
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <label className="flex min-w-60 flex-1 items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-slate-200 focus-within:ring-brand"><Search className="h-4 w-4 text-slate-400" /><input className="w-full bg-transparent py-2.5 text-sm outline-none" placeholder="Search by service, name or skill" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" /></label>
              <button className="btn-outline lg:hidden" onClick={() => setShow(!show)}><SlidersHorizontal className="h-4 w-4" />Filters</button>
              <select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="rating">Top rated</option><option value="exp">Most experienced</option><option value="jobs">Most jobs</option><option value="price">Lowest starting price</option></select>
            </div>
            <p className="mb-4 text-sm text-slate-500">{res.length} professional{res.length === 1 ? "" : "s"} found. <span className="text-slate-400">Starting prices are indicative; real prices come as offers on your request.</span></p>
            {res.length === 0 ? <Empty icon={<Search />} title="No professionals match" sub="Try removing some filters, or post a request and let professionals come to you." action={<button className="btn-primary" onClick={clear}>Clear filters</button>} /> : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{res.map((p) => (
                <div key={p.id} className="relative"><ProCard p={p} /><span className="absolute right-4 top-4 rounded-full bg-sky px-2.5 py-1 text-xs font-bold text-brand">from {fmt(startPrice(p))}</span></div>
              ))}</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
export default function Page() { return <Suspense><Page_ /></Suspense>; }
