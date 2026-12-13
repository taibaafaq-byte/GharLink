"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/ui";
import { useStore } from "@/lib/store";
import { CATEGORIES, CITIES } from "@/lib/catalog";

function Form() {
  const { register, toast } = useStore();
  const router = useRouter();
  const sp = useSearchParams();
  const [role, setRole] = useState<"customer" | "provider">(sp.get("role") === "provider" ? "provider" : "customer");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", city: "Islamabad", category: "plumbing", experience: "2", bio: "", skills: "", areas: [] as string[] });
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => { setF((p) => ({ ...p, [k]: v })); setErr(""); };
  const toggleArea = (a: string) => setF((p) => ({ ...p, areas: p.areas.includes(a) ? p.areas.filter((x) => x !== a) : [...p.areas, a] }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.password.length < 6) return setErr("Password must be at least 6 characters.");
    if (!/^[\d\s+-]{10,}$/.test(f.phone)) return setErr("Enter a valid phone number, e.g. 0300 1234567.");
    if (role === "provider" && f.areas.length === 0) return setErr("Select at least one service area.");
    const r = register({ ...f, role, experience: Number(f.experience), skills: f.skills.split(",").map((s) => s.trim()).filter(Boolean) });
    if (!r.ok) return setErr(r.error!);
    toast("Account created. Welcome to GharLink!");
    router.push(sp.get("next") ?? (role === "provider" ? "/provider" : "/dashboard"));
  };

  return (
    <div className="container-x grid place-items-center py-12">
      <div className="card w-full max-w-xl p-7">
        <Logo />
        <h1 className="mt-6 text-2xl font-extrabold text-navy">Create your account</h1>
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
          {(["customer", "provider"] as const).map((r) => (
            <button key={r} role="tab" aria-selected={role === r} onClick={() => setRole(r)} className={`rounded-lg py-2.5 text-sm font-bold transition ${role === r ? "bg-white text-brand shadow" : "text-slate-500"}`}>{r === "customer" ? "I need a service" : "I provide services"}</button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="n">Full name</label><input id="n" required className="input" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
          <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" required className="input" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
          <div><label className="label" htmlFor="ph">Phone number</label><input id="ph" required className="input" placeholder="0300 1234567" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
          <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" required className="input" value={f.password} onChange={(e) => set("password", e.target.value)} /></div>
          <div><label className="label" htmlFor="ct">City</label><select id="ct" className="input" value={f.city} onChange={(e) => { set("city", e.target.value); setF((p) => ({ ...p, areas: [] })); }}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></div>
          {role === "provider" && (
            <>
              <div><label className="label" htmlFor="pf">Profession</label><select id="pf" className="input" value={f.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="label" htmlFor="ex">Years of experience</label><input id="ex" type="number" min={0} max={50} className="input" value={f.experience} onChange={(e) => set("experience", e.target.value)} /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="sk">Skills <span className="font-normal text-slate-400">(comma separated)</span></label><input id="sk" className="input" placeholder="Leak repair, Geyser fitting" value={f.skills} onChange={(e) => set("skills", e.target.value)} /></div>
              <div className="sm:col-span-2"><span className="label">Service areas</span><div className="flex flex-wrap gap-2">{CITIES[f.city].map((a) => <button type="button" key={a} onClick={() => toggleArea(a)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${f.areas.includes(a) ? "bg-brand text-white" : "bg-white ring-1 ring-slate-200 hover:ring-brand"}`}>{a}</button>)}</div></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="bio">About you</label><textarea id="bio" rows={3} className="input" value={f.bio} onChange={(e) => set("bio", e.target.value)} /></div>
            </>
          )}
          {err && <p className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 sm:col-span-2" role="alert">{err}</p>}
          <button className="btn-primary sm:col-span-2">Create {role} account</button>
          <p className="text-center text-sm text-slate-500 sm:col-span-2">Already registered? <Link href="/login" className="font-bold text-brand">Login</Link></p>
        </form>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense><Form /></Suspense>; }
