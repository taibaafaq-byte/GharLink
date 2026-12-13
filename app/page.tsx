"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CalendarClock, Eye, Handshake, MapPin, Quote, Search, ShieldCheck, Star, Tags, Users, UserCheck, Home } from "lucide-react";
import { CATEGORIES, CITIES } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Faq, ProCard, ServiceCard, STEPS } from "@/components/Sections";
import { Avatar, Photo } from "@/components/ui";
import { fmt } from "@/lib/format";

const WHY = [
  { i: Handshake, t: "Multiple competitive offers", d: "Professionals compete for your job, so you get real choice and better prices." },
  { i: Eye, t: "Freedom to choose", d: "No auto-assignment. You pick based on price, rating, experience or availability." },
  { i: MapPin, t: "Nearby professionals", d: "Requests go to providers working in your sector or locality." },
  { i: Tags, t: "Transparent pricing", d: "Every offer shows the exact price in ₨ up front. No hidden surprises." },
  { i: UserCheck, t: "Professional profiles", d: "Skills, experience, service areas, portfolio and completed jobs, all visible." },
  { i: Star, t: "Customer reviews", d: "Ratings and written reviews from real households in your city." },
  { i: CalendarClock, t: "Convenient scheduling", d: "Need it now or next Friday? Immediate and scheduled bookings both work." },
  { i: Home, t: "Local availability", d: "Built for Islamabad & Rawalpindi first, from F-sectors to Bahria Town." },
];

const TESTIMONIALS = [
  { n: "Ayesha Khan", a: "F-10, Islamabad", t: "I posted a leaking sink request with ₨2,000 and had three plumbers bidding within minutes. I picked the one with the best reviews, not the cheapest.", s: "Plumbing" },
  { n: "Omar Farooq", a: "Bahria Town, Rawalpindi", t: "Before Eid I got four deep-cleaning offers for my portion. Comparing them side by side saved me ₨3,000 and the team was excellent.", s: "Deep Cleaning" },
  { n: "Hina Siddiqui", a: "G-11, Islamabad", t: "Finally an app where I decide the price I'm comfortable with. The AC technician arrived in 40 minutes as promised.", s: "AC Repair" },
];

export default function Home_() {
  const { db } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("Islamabad");
  const [area, setArea] = useState("");
  const featured = [...db.pros].filter((p) => p.verified).sort((a, b) => b.rating * 1000 + b.jobs - (a.rating * 1000 + a.jobs)).slice(0, 4);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    p.set("city", city);
    if (area) p.set("area", area);
    router.push(`/services?${p}`);
  };

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy">
        <Photo k="hero" alt="Pakistani family at home with a service professional" className="absolute inset-0 h-full w-full opacity-35" fallback={<span />} />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/40" />
        <div className="container-x relative grid grid-cols-1 items-center gap-10 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-sky ring-1 ring-white/20">
              <span className="live-dot h-2 w-2 rounded-full bg-green-400" /> Now live in Islamabad &amp; Rawalpindi
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">Every Home Needs a Helping Hand.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">From everyday repairs to special occasions, find trusted professionals near you. Post your request, receive multiple offers and choose the service that fits your budget.</p>
            <form onSubmit={search} className="mt-8 rounded-2xl bg-white p-2 shadow-2xl">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
                <label className="flex items-center gap-2 rounded-xl px-3 ring-1 ring-slate-100 focus-within:ring-brand">
                  <Search className="h-4 w-4 text-slate-400" />
                  <input list="svc" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What do you need? e.g. plumber" className="w-full bg-transparent py-3 text-sm text-navy outline-none" aria-label="Search service" />
                  <datalist id="svc">{CATEGORIES.map((c) => <option key={c.id} value={c.name} />)}</datalist>
                </label>
                <label className="flex items-center gap-2 rounded-xl px-3 ring-1 ring-slate-100 focus-within:ring-brand">
                  <MapPin className="h-4 w-4 text-brand" />
                  <select value={city} onChange={(e) => { setCity(e.target.value); setArea(""); }} className="w-full bg-transparent py-3 text-sm text-navy outline-none" aria-label="City">
                    {Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2 rounded-xl px-3 ring-1 ring-slate-100 focus-within:ring-brand">
                  <select value={area} onChange={(e) => setArea(e.target.value)} className="w-full bg-transparent py-3 text-sm text-navy outline-none" aria-label="Area">
                    <option value="">Any area</option>
                    {CITIES[city].map((a) => <option key={a}>{a}</option>)}
                  </select>
                </label>
                <button className="btn-primary py-3">Find Services</button>
              </div>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/request/new" className="btn bg-white text-navy hover:bg-sky">Post a Request <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/become-a-provider" className="btn border border-white/30 text-white hover:bg-white/10">Become a Provider</Link>
            </div>
          </motion.div>

          {/* live bidding preview */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative mx-auto w-full max-w-md">
            <div className="rounded-3xl bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Your request · F-10, Islamabad</p>
                  <p className="font-extrabold text-navy">Fix leaking kitchen sink</p>
                </div>
                <span className="rounded-full bg-sky px-3 py-1 text-xs font-bold text-brand">Budget ₨2,000</span>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-ok"><span className="live-dot h-2 w-2 rounded-full bg-ok" />3 offers received</div>
              <div className="mt-3 space-y-2.5">
                {[["pro-usman", "Usman Plumbing Solutions", 1300, "4.6", "25 min"], ["pro-ahmed", "Ahmed Plumbing Services", 1500, "4.8", "30 min"], ["pro-hassan", "Hassan Home Repairs", 1800, "4.9", "45 min"]].map(([id, n, p, r, e], i) => {
                  const pro = db.pros.find((x) => x.id === id)!;
                  return (
                    <motion.div key={id as string} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.25 }} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
                      <Avatar pro={pro} size={40} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-navy">{n}</p>
                        <p className="text-xs text-slate-500">★ {r} · arrives {e}</p>
                      </div>
                      <p className="font-extrabold text-brand">{fmt(p as number)}</p>
                    </motion.div>
                  );
                })}
              </div>
              <Link href="/requests/req-demo" className="btn-primary mt-4 w-full">See live demo of comparing offers</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* stats strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-6 text-center md:grid-cols-4">
          {[["16", "Service categories"], [`${db.pros.length}+`, "Local professionals"], ["2", "Cities: ISB & RWP"], ["₨ PKR", "Transparent pricing"]].map(([a, b]) => (
            <div key={b}><p className="text-2xl font-extrabold text-brand">{a}</p><p className="text-sm text-slate-500">{b}</p></div>
          ))}
        </div>
      </section>

      {/* POPULAR SERVICES */}
      <section className="container-x pt-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm font-bold uppercase tracking-wider text-brand">Popular services</p><h2 className="h-section mt-1">Whatever your home needs</h2></div>
          <Link href="/services" className="btn-outline">View all services <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">{CATEGORIES.map((c, i) => <ServiceCard key={c.id} c={c} i={i} />)}</div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mt-24 bg-white py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-wider text-brand">How GharLink works</p><h2 className="h-section mt-1">You set the request. Professionals compete.</h2>
            <p className="mt-3 text-slate-600">Unlike fixed-price booking sites, GharLink lets multiple nearby professionals bid for your job, so you stay in control of price and quality.</p></div>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <motion.div key={s.t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="relative rounded-2xl bg-sky p-6">
                <span className="absolute right-5 top-4 text-5xl font-extrabold text-brand/10">{i + 1}</span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white"><s.icon className="h-6 w-6" /></span>
                <h3 className="mt-4 text-lg font-extrabold text-navy">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.d}</p>
              </motion.div>
            ))}
          </div>
          <div className="mt-8 text-center"><Link href="/how-it-works" className="btn-outline">Learn more about bidding</Link></div>
        </div>
      </section>

      {/* WHY */}
      <section className="container-x py-20">
        <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-wider text-brand">Why choose GharLink?</p><h2 className="h-section mt-1">Built for Pakistani households</h2></div>
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (
            <div key={w.t} className="card p-5 transition hover:-translate-y-1">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky text-brand"><w.i className="h-5 w-5" /></span>
              <h3 className="mt-4 font-extrabold text-navy">{w.t}</h3><p className="mt-1.5 text-sm text-slate-600">{w.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROVIDER CTA */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-14 text-white sm:px-14">
          <Photo k="provider-cta" alt="Pakistani service professional at work" className="absolute inset-y-0 right-0 hidden h-full w-1/2 opacity-30 md:block" fallback={<span />} />
          <div className="relative max-w-xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl">Turn Your Skills Into Opportunities.</h2>
            <p className="mt-3 text-blue-100">Join GharLink, connect with customers in your area, receive service requests and grow your business.</p>
            <Link href="/register?role=provider" className="btn mt-6 bg-white text-brand hover:bg-sky">Join GharLink <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* FEATURED PROS */}
      <section className="container-x pt-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm font-bold uppercase tracking-wider text-brand">Featured professionals</p><h2 className="h-section mt-1">Top-rated in your city</h2></div>
          <Link href="/services" className="btn-outline">Browse all</Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{featured.map((p) => <ProCard key={p.id} p={p} />)}</div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mt-20 bg-white py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-wider text-brand">Customer stories</p><h2 className="h-section mt-1">Households that chose their own price</h2></div>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.n} className="card p-6">
                <Quote className="h-7 w-7 text-brand/30" />
                <blockquote className="mt-3 text-sm leading-relaxed text-slate-700">{t.t}</blockquote>
                <figcaption className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span><b className="block text-navy">{t.n}</b><span className="text-xs text-slate-500">{t.a}</span></span>
                  <span className="chip">{t.s}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">Demonstration testimonials with fictional customers.</p>
        </div>
      </section>

      {/* TRUST */}
      <section className="container-x py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand">Trust &amp; safety</p>
            <h2 className="h-section mt-1">Hire with confidence</h2>
            <p className="mt-3 text-slate-600">Profiles, ratings, booking records and a clear report process help every household feel secure.</p>
            <Link href="/safety" className="btn-primary mt-6">Read our safety approach</Link>
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Prototype note: verification badges in this demo are illustrative and do not represent real identity checks.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[[BadgeCheck, "Identity verification", "CNIC-based checks (planned for launch)"], [ShieldCheck, "Profile checks", "Skills and area review before approval"], [Star, "Ratings & reviews", "Only after a completed booking"], [Users, "Customer support", "Report a professional anytime"]].map(([I, t, d]) => {
              const Ic = I as typeof BadgeCheck;
              return <div key={t as string} className="card p-5"><Ic className="h-6 w-6 text-ok" /><p className="mt-3 font-bold text-navy">{t as string}</p><p className="text-sm text-slate-500">{d as string}</p></div>;
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x pb-4">
        <div className="mb-8 text-center"><p className="text-sm font-bold uppercase tracking-wider text-brand">FAQ</p><h2 className="h-section mt-1">Questions, answered</h2></div>
        <Faq limit={5} />
        <div className="mt-6 text-center"><Link href="/faq" className="btn-outline">See all FAQs</Link></div>
      </section>
    </>
  );
}
