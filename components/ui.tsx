"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { initials, STATUS_LABEL, STATUS_STYLE } from "@/lib/format";
import { catById } from "@/lib/catalog";
import type { Pro } from "@/lib/types";

export function Logo({ light = false, size = 36 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
        <rect width="40" height="40" rx="11" fill="#2563EB" />
        {/* house */}
        <path d="M8.5 19.5 20 9.5l11.5 10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 18.5V30h16V18.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        {/* link */}
        <path d="M17 24.5h6" stroke="#86EFAC" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="16" cy="24.5" r="1.8" fill="#86EFAC" />
        <circle cx="24" cy="24.5" r="1.8" fill="#86EFAC" />
      </svg>
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-navy"}`}>
        Ghar<span className={light ? "text-sky" : "text-brand"}>Link</span>
      </span>
    </span>
  );
}

/** Photo with graceful fallback. Drop real photographs into /public/images/<key>.jpg (see public/images/README.md). */
export function Photo({ k, alt, className = "", fallback }: { k: string; alt: string; className?: string; fallback?: ReactNode }) {
  const [bad, setBad] = useState(false);
  if (bad) {
    // Brand-blue tile with a subtle geometric (jali-style) pattern; hue varies per image key.
    const hue = 205 + ([...k].reduce((s, c) => s + c.charCodeAt(0), 0) % 35);
    return (
      <div className={`relative grid place-items-center overflow-hidden ${className}`} role="img" aria-label={alt}
        style={{ background: `linear-gradient(135deg, hsl(${hue} 90% 96%), hsl(${hue} 80% 86%))`, color: `hsl(${hue} 70% 38%)` }}>
        <svg className="absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden>
          <defs>
            <pattern id={`p-${k.replace(/\W/g, "")}`} width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M14 2 26 14 14 26 2 14Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="14" cy="14" r="2" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#p-${k.replace(/\W/g, "")})`} />
        </svg>
        <span className="relative">{fallback}</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/images/${k}.jpg`} alt={alt} className={`object-cover ${className}`} loading="lazy" onError={() => setBad(true)} />;
}

export function Avatar({ pro, size = 48 }: { pro: Pick<Pro, "id" | "name" | "gender">; size?: number }) {
  const [bad, setBad] = useState(false);
  const hue = (pro.name.charCodeAt(0) * 37) % 360;
  if (!bad) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/images/pros/${pro.id}.jpg`} alt={pro.name} width={size} height={size} onError={() => setBad(true)} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, fontSize: size * 0.36, background: `hsl(${hue} 55% 42%)` }} aria-label={pro.name}>
      {initials(pro.name)}
    </span>
  );
}

export function Stars({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold text-navy">
      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
      {value ? value.toFixed(1) : "New"}
      {count != null && <span className="font-medium text-slate-500">({count})</span>}
    </span>
  );
}

export function Verified({ pro }: { pro: Pick<Pro, "verified"> }) {
  return pro.verified ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-ok" title="Demo badge: not a real identity verification">
      <BadgeCheck className="h-3.5 w-3.5" /> Verified (demo)
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">Pending verification</span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[status] ?? "bg-slate-100"}`}>{STATUS_LABEL[status] ?? status}</span>;
}

export function ProMini({ pro }: { pro: Pro }) {
  const c = catById(pro.category);
  return (
    <Link href={`/professionals/${pro.id}`} className="flex items-center gap-3">
      <Avatar pro={pro} />
      <span>
        <span className="block font-bold text-navy">{pro.business}</span>
        <span className="text-xs text-slate-500">{pro.name} · {c.short}</span>
      </span>
    </Link>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="container-x flex flex-wrap items-end justify-between gap-4 py-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">{title}</h1>
          {sub && <p className="mt-2 max-w-2xl text-slate-600">{sub}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ icon, title, sub, action }: { icon: ReactNode; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-sky text-brand">{icon}</div>
      <p className="font-bold text-navy">{title}</p>
      {sub && <p className="mt-1 max-w-sm text-sm text-slate-500">{sub}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
