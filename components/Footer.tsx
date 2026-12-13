import Link from "next/link";
import { Logo } from "./ui";

const COLS = [
  { t: "Services", l: [["Plumbing", "/services?c=plumbing"], ["Electrical", "/services?c=electrical"], ["Home Cleaning", "/services?c=cleaning"], ["All services", "/services"]] },
  { t: "Company", l: [["About Us", "/about"], ["How It Works", "/how-it-works"], ["Become a Provider", "/become-a-provider"], ["Contact", "/contact"]] },
  { t: "Support", l: [["Help & Support", "/support"], ["FAQ", "/faq"], ["Trust & Safety", "/safety"], ["Privacy Policy", "/privacy"], ["Terms & Conditions", "/terms"]] },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-navy text-slate-300">
      <div className="container-x grid grid-cols-1 gap-10 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Your Home. Your Services. Your Choice. Pakistan’s competitive home-services marketplace: post a request, compare offers, hire the professional you prefer.</p>
          <p className="mt-4 text-sm">Serving Islamabad &amp; Rawalpindi · Prices in PKR (₨)</p>
        </div>
        {COLS.map((c) => (
          <div key={c.t}>
            <p className="mb-3 text-sm font-bold text-white">{c.t}</p>
            <ul className="space-y-2 text-sm">{c.l.map(([n, h]) => <li key={n}><Link href={h} className="hover:text-white">{n}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap justify-between gap-2 py-5 text-xs text-slate-400">
          <span>© 2026 GharLink. Prototype for demonstration: all profiles, reviews, badges and prices are fictional.</span>
          <span>اردو interface coming soon</span>
        </div>
      </div>
    </footer>
  );
}
