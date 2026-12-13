"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/ui";
import { useStore } from "@/lib/store";

const DEMOS = [
  { l: "Customer", sub: "Ayesha Khan", e: "ayesha@demo.pk", p: "demo123" },
  { l: "Provider", sub: "Ahmed Plumbing", e: "ahmed@demo.pk", p: "demo123" },
  { l: "Admin", sub: "GharLink Admin", e: "admin@gharlink.pk", p: "admin123" },
];

function Form() {
  const { login, toast } = useStore();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const go = (e: string, p: string) => {
    const r = login(e, p);
    if (!r.ok) return setErr(r.error!);
    toast(`Welcome back, ${r.user!.name.split(" ")[0]}!`);
    router.push(next ?? (r.user!.role === "admin" ? "/admin" : r.user!.role === "provider" ? "/provider" : "/dashboard"));
  };

  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-12">
      <div className="card w-full max-w-md p-7">
        <Logo />
        <h1 className="mt-6 text-2xl font-extrabold text-navy">Welcome back</h1>
        <p className="text-sm text-slate-500">Log in to manage your requests and offers.</p>
        <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); go(email, pw); }}>
          <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" required className="input" value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} /></div>
          <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" required className="input" value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} /></div>
          {err && <p className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600" role="alert">{err}</p>}
          <button className="btn-primary w-full">Login</button>
          <div className="flex justify-between text-sm"><Link href="/forgot-password" className="font-semibold text-brand">Forgot password?</Link><Link href="/register" className="font-semibold text-brand">Create account</Link></div>
        </form>
        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Demo accounts: one click</p>
          <div className="grid grid-cols-3 gap-2">
            {DEMOS.map((d) => <button key={d.l} onClick={() => go(d.e, d.p)} className="rounded-xl bg-sky p-2.5 text-center transition hover:bg-blue-100"><b className="block text-sm text-brand">{d.l}</b><span className="text-[11px] text-slate-500">{d.sub}</span></button>)}
          </div>
        </div>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense><Form /></Suspense>; }
