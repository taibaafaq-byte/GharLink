"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, ClipboardList, Handshake, Scale, Search, type LucideIcon } from "lucide-react";
import { Photo, Stars, Avatar, Verified } from "./ui";
import { catById, type Category } from "@/lib/catalog";
import type { Pro } from "@/lib/types";

export function ServiceCard({ c, i = 0 }: { c: Category; i?: number }) {
  const Icon = c.icon;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: (i % 4) * 0.05 }}
      className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-40 overflow-hidden">
        <Photo k={`services/${c.id}`} alt={`${c.name} service in a Pakistani home`} className="h-full w-full transition duration-500 group-hover:scale-105" fallback={<Icon className="h-14 w-14 opacity-70" strokeWidth={1.4} />} />
        <span className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-xl bg-white/95 text-brand shadow"><Icon className="h-5 w-5" /></span>
      </div>
      <div className="p-4">
        <h3 className="font-extrabold text-navy">{c.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-500">{c.desc}</p>
        <Link href={`/services?c=${c.id}`} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand hover:gap-2 transition-all">Explore <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </motion.div>
  );
}

export const STEPS: { icon: LucideIcon; t: string; d: string }[] = [
  { icon: Search, t: "Choose a Service", d: "Pick from 16 household and professional services, from plumbing to Eid deep cleaning." },
  { icon: ClipboardList, t: "Post Your Request", d: "Describe the job, add photos, set your area, time and an estimated budget (or stay open to offers)." },
  { icon: Handshake, t: "Receive Multiple Offers", d: "Nearby professionals see your request and each submit their own price, arrival time and message." },
  { icon: Scale, t: "Compare and Hire", d: "Compare price, rating, experience and availability, then accept the offer you prefer. No auto-selection." },
];

export const FAQS = [
  { q: "How does GharLink pricing work?", a: "There are no fixed prices. You post a request with an estimated budget, and verified nearby professionals independently submit their own price offers. You compare and choose." },
  { q: "Is the budget I enter binding?", a: "No. Your budget is only an indication. Professionals may offer below or above it, and you are free to accept any offer, or none." },
  { q: "Does GharLink pick the cheapest professional for me?", a: "Never. You see every offer with ratings, experience, completed jobs and arrival time, and you make the decision." },
  { q: "Can I schedule a service for later?", a: "Yes. Choose As soon as possible, Today, Tomorrow, or pick a specific date and time, which suits events, painting and deep cleaning." },
  { q: "What cities are covered?", a: "GharLink is launching in Islamabad and Rawalpindi, including F, G and I sectors, DHA, Bahria Town and PWD. More cities are planned." },
  { q: "How do I become a service provider?", a: "Register as a provider, build your profile with skills, areas and portfolio, and start submitting offers. Profiles go through a verification review." },
  { q: "What if I need to cancel?", a: "You can cancel before the professional starts the work from your dashboard. Both sides are notified. See our cancellation policy in Trust & Safety." },
  { q: "Are the verification badges real?", a: "In this prototype the badges are demonstration-only. In the live product, they will reflect completed CNIC and background checks." },
];

export function Faq({ limit }: { limit?: number }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {FAQS.slice(0, limit).map((f, i) => (
        <div key={f.q} className="card overflow-hidden">
          <button className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold text-navy" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
            {f.q}<ChevronDown className={`h-5 w-5 shrink-0 text-brand transition ${open === i ? "rotate-180" : ""}`} />
          </button>
          {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{f.a}</p>}
        </div>
      ))}
    </div>
  );
}

export function ProCard({ p }: { p: Pro }) {
  return (
    <Link href={`/professionals/${p.id}`} className="card block p-5 transition hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-center gap-3">
        <Avatar pro={p} size={56} />
        <div className="min-w-0">
          <p className="truncate font-extrabold text-navy">{p.business}</p>
          <p className="text-sm text-slate-500">{p.name} · {catById(p.category).short}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <Stars value={p.rating} count={p.reviewCount} />
        <span className="text-slate-500">{p.experience} yrs · {p.jobs} jobs</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Verified pro={p} />
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.availability === "Available now" ? "bg-green-50 text-ok" : "bg-slate-100 text-slate-500"}`}>{p.availability}</span>
      </div>
      <p className="mt-3 truncate text-xs text-slate-500">{p.city}: {p.areas.slice(0, 4).join(", ")}</p>
    </Link>
  );
}
