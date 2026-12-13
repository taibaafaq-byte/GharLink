"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, Check, CheckCircle2, Info, MapPin, X } from "lucide-react";
import { BUDGET_RANGES, CATEGORIES, CITIES, SCHEDULES, catById } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { fmt } from "@/lib/format";
import { Photo } from "@/components/ui";

const STEPS = ["Service", "Task", "Location", "Schedule", "Budget", "Review"];

function Wizard() {
  const { user, login, publishRequest, toast } = useStore();
  const router = useRouter();
  const sp = useSearchParams();
  const [step, setStep] = useState(sp.get("c") ? 1 : 0);
  const [f, setF] = useState({
    category: sp.get("c") ?? "", title: "", description: "", extra: "", photos: [] as string[],
    city: "Islamabad", area: "F-10", address: "", pin: false,
    when: "asap", date: "", time: "",
    budgetMode: "amount" as "amount" | "range" | "open", budget: "", range: "",
  });
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF((p) => ({ ...p, [k]: v })); setErr(""); };

  if (user && user.role !== "customer") {
    return <div className="container-x py-20 text-center"><p className="font-bold text-navy">Requests can be posted from a customer account.</p><p className="mt-2 text-slate-500">You are signed in as a {user.role}.</p></div>;
  }
  if (!user) {
    return (
      <div className="container-x py-16"><div className="card mx-auto max-w-md p-8 text-center">
        <h1 className="text-2xl font-extrabold text-navy">Log in to post a request</h1>
        <p className="mt-2 text-sm text-slate-500">Create a free account or use the demo customer to try the full bidding flow.</p>
        <div className="mt-6 grid gap-2">
          <Link href="/login?next=/request/new" className="btn-primary">Login</Link>
          <Link href="/register?next=/request/new" className="btn-outline">Create customer account</Link>
          <button className="btn-ghost text-brand" onClick={() => login("ayesha@demo.pk", "demo123")}>Continue as demo customer (Ayesha Khan)</button>
        </div>
      </div></div>
    );
  }

  const schedLabel = f.when === "date" ? `${f.date || "—"} ${f.time}` : SCHEDULES.find((s) => s.id === f.when)!.label;
  const validate = () => {
    if (step === 0 && !f.category) return "Please choose a service.";
    if (step === 1 && f.title.trim().length < 4) return "Please add a short task title.";
    if (step === 1 && f.description.trim().length < 10) return "Please describe the task in a little more detail.";
    if (step === 2 && f.address.trim().length < 5) return "Please enter your full address.";
    if (step === 3 && f.when === "date" && (!f.date || !f.time)) return "Pick a date and time.";
    if (step === 4 && f.budgetMode === "amount" && !(Number(f.budget) > 0)) return "Enter an estimated budget, or choose Open to Offers.";
    if (step === 4 && f.budgetMode === "range" && !f.range) return "Select a budget range.";
    return "";
  };
  const next = () => { const e = validate(); if (e) return setErr(e); setStep(step + 1); };
  const publish = () => {
    const budget = f.budgetMode === "amount" ? Number(f.budget) : null;
    const id = publishRequest({
      category: f.category, title: f.title.trim(), description: f.description.trim(), extra: f.extra.trim() || undefined, city: f.city, area: f.area, address: f.address.trim(),
      when: schedLabel.startsWith("—") ? "Scheduled" : f.when === "date" ? "Pick date & time" : schedLabel, date: f.when === "date" ? `${f.date} ${f.time}` : undefined,
      budget, budgetMode: f.budgetMode, budgetRange: f.budgetMode === "range" ? f.range : undefined, photos: f.photos.length,
    });
    setDone(id);
    toast("Request published!");
  };

  if (done) {
    return (
      <div className="container-x py-16"><motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card mx-auto max-w-lg p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-50 text-ok"><CheckCircle2 className="h-9 w-9" /></span>
        <h1 className="mt-5 text-2xl font-extrabold text-navy">Your request has been successfully published!</h1>
        <p className="mt-2 text-slate-600">Nearby professionals can now submit their offers.</p>
        <p className="mt-2 text-sm text-slate-500">Offers will appear on your request page within moments, and you will be notified for each one.</p>
        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Link href={`/requests/${done}`} className="btn-primary">View incoming offers</Link>
          <Link href="/dashboard" className="btn-outline">Go to dashboard</Link>
        </div>
      </motion.div></div>
    );
  }

  const cat = f.category ? catById(f.category) : null;
  return (
    <div className="container-x max-w-4xl py-10">
      <ol className="mb-8 flex items-center justify-between gap-1">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 flex-col items-center gap-1.5">
            <span className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold transition ${i < step ? "bg-ok text-white" : i === step ? "bg-brand text-white ring-4 ring-brand/20" : "bg-slate-200 text-slate-500"}`}>{i < step ? <Check className="h-4 w-4" /> : i + 1}</span>
            <span className={`hidden text-xs font-semibold sm:block ${i === step ? "text-brand" : "text-slate-500"}`}>{s}</span>
          </li>
        ))}
      </ol>
      <div className="card p-5 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
            {step === 0 && (
              <>
                <h1 className="text-2xl font-extrabold text-navy">What do you need help with?</h1>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {CATEGORIES.map((c) => (
                    <button key={c.id} onClick={() => set("category", c.id)} className={`group relative overflow-hidden rounded-2xl border-2 text-left transition ${f.category === c.id ? "border-brand shadow-lg" : "border-transparent ring-1 ring-slate-200 hover:ring-brand"}`}>
                      <Photo k={`services/${c.id}`} alt={c.name} className="h-20 w-full" fallback={<c.icon className="h-8 w-8" />} />
                      <div className="flex items-center gap-2 p-2.5"><c.icon className="h-4 w-4 shrink-0 text-brand" /><span className="text-sm font-bold text-navy">{c.short}</span></div>
                      {f.category === c.id && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-brand text-white"><Check className="h-4 w-4" /></span>}
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 1 && (
              <div className="space-y-5">
                <h1 className="text-2xl font-extrabold text-navy">Describe the task</h1>
                <div><label className="label" htmlFor="t">Task title</label><input id="t" className="input" placeholder={`e.g. ${cat?.id === "plumbing" ? "Fix a leaking kitchen sink" : "What needs to be done?"}`} value={f.title} onChange={(e) => set("title", e.target.value)} /></div>
                <div><label className="label" htmlFor="d">Detailed description</label><textarea id="d" rows={4} className="input" placeholder="Tell professionals what is wrong, what you have tried, and anything they should bring." value={f.description} onChange={(e) => set("description", e.target.value)} /></div>
                <div><label className="label" htmlFor="x">Additional requirements <span className="font-normal text-slate-400">(optional)</span></label><input id="x" className="input" placeholder="e.g. Female professional preferred, bring own materials" value={f.extra} onChange={(e) => set("extra", e.target.value)} /></div>
                <div>
                  <span className="label">Photos <span className="font-normal text-slate-400">(optional, up to 4)</span></span>
                  <div className="flex flex-wrap gap-3">
                    {f.photos.map((p, i) => (
                      <div key={i} className="relative h-20 w-20 overflow-hidden rounded-xl ring-1 ring-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p} alt="" className="h-full w-full object-cover" />
                        <button className="absolute right-1 top-1 rounded-full bg-navy/80 p-0.5 text-white" aria-label="Remove" onClick={() => set("photos", f.photos.filter((_, j) => j !== i))}><X className="h-3 w-3" /></button>
                      </div>
                    ))}
                    {f.photos.length < 4 && (
                      <label className="grid h-20 w-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:border-brand hover:text-brand">
                        <Camera className="h-6 w-6" />
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) set("photos", [...f.photos, URL.createObjectURL(file)]); e.target.value = ""; }} />
                      </label>
                    )}
                  </div>
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-5">
                <h1 className="text-2xl font-extrabold text-navy">Where is the job?</h1>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div><label className="label" htmlFor="c">City</label><select id="c" className="input" value={f.city} onChange={(e) => { set("city", e.target.value); set("area", CITIES[e.target.value][0]); }}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></div>
                  <div><label className="label" htmlFor="a">Area / Sector</label><select id="a" className="input" value={f.area} onChange={(e) => set("area", e.target.value)}>{CITIES[f.city].map((a) => <option key={a}>{a}</option>)}</select></div>
                </div>
                <div><label className="label" htmlFor="ad">Full address</label><input id="ad" className="input" placeholder="House no., street, sector" value={f.address} onChange={(e) => set("address", e.target.value)} /></div>
                <div>
                  <span className="label">Map location <span className="font-normal text-slate-400">(optional)</span></span>
                  <button type="button" onClick={() => set("pin", !f.pin)} className="relative block h-44 w-full overflow-hidden rounded-2xl bg-sky ring-1 ring-slate-200" aria-label="Drop a pin on the map">
                    <svg className="absolute inset-0 h-full w-full text-blue-200" aria-hidden><defs><pattern id="g" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="currentColor" strokeWidth="1.5" /></pattern></defs><rect width="100%" height="100%" fill="url(#g)" /></svg>
                    <span className="absolute left-3 top-3 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-navy shadow">{f.area}, {f.city}</span>
                    {f.pin ? <MapPin className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-full fill-brand text-white drop-shadow" /> : <span className="absolute inset-0 grid place-items-center text-sm font-semibold text-slate-500">Tap to drop a pin (demo map)</span>}
                  </button>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="space-y-5">
                <h1 className="text-2xl font-extrabold text-navy">When do you need it?</h1>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SCHEDULES.map((s) => (
                    <button key={s.id} onClick={() => set("when", s.id)} className={`rounded-2xl border-2 p-4 text-left transition ${f.when === s.id ? "border-brand bg-sky" : "border-slate-200 hover:border-brand"}`}>
                      <b className="block text-navy">{s.label}</b><span className="text-sm text-slate-500">{s.sub}</span>
                    </button>
                  ))}
                </div>
                {f.when === "date" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div><label className="label" htmlFor="dt">Date</label><input id="dt" type="date" className="input" min={new Date().toISOString().slice(0, 10)} value={f.date} onChange={(e) => set("date", e.target.value)} /></div>
                    <div><label className="label" htmlFor="tm">Time</label><input id="tm" type="time" className="input" value={f.time} onChange={(e) => set("time", e.target.value)} /></div>
                  </div>
                )}
              </div>
            )}
            {step === 4 && (
              <div className="space-y-5">
                <h1 className="text-2xl font-extrabold text-navy">What is your budget?</h1>
                <div className="flex gap-3 rounded-2xl bg-sky p-4 text-sm text-slate-700"><Info className="mt-0.5 h-5 w-5 shrink-0 text-brand" /><p><b>Your budget is only a guide.</b> Professionals independently submit their own prices, which may be lower or higher. You decide which offer to accept. Typical for {cat?.name}: {cat?.typical}.</p></div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {([["amount", "Enter an amount"], ["range", "Choose a range"], ["open", "Open to Offers"]] as const).map(([m, l]) => (
                    <button key={m} onClick={() => set("budgetMode", m)} className={`rounded-2xl border-2 p-3 text-sm font-bold transition ${f.budgetMode === m ? "border-brand bg-sky text-brand" : "border-slate-200 text-navy hover:border-brand"}`}>{l}</button>
                  ))}
                </div>
                {f.budgetMode === "amount" && (
                  <div><label className="label" htmlFor="b">Estimated budget (PKR)</label>
                    <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">₨</span><input id="b" inputMode="numeric" className="input pl-9 text-lg font-bold" placeholder="2000" value={f.budget} onChange={(e) => set("budget", e.target.value.replace(/\D/g, ""))} /></div></div>
                )}
                {f.budgetMode === "range" && <div className="flex flex-wrap gap-2">{BUDGET_RANGES.map((r) => <button key={r} onClick={() => set("range", r)} className={`rounded-full px-4 py-2 text-sm font-semibold ${f.range === r ? "bg-brand text-white" : "bg-white ring-1 ring-slate-200 hover:ring-brand"}`}>{r}</button>)}</div>}
                {f.budgetMode === "open" && <p className="text-sm text-slate-600">Professionals will propose their own prices with no budget guide. Great if you are unsure what the job should cost.</p>}
              </div>
            )}
            {step === 5 && (
              <div>
                <h1 className="text-2xl font-extrabold text-navy">Review &amp; publish</h1>
                <dl className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200 text-sm">
                  {[["Service", cat?.name], ["Task", f.title], ["Description", f.description], ["Extras", f.extra || "None"], ["Photos", `${f.photos.length} attached`], ["Location", `${f.address}, ${f.area}, ${f.city}${f.pin ? " 📍" : ""}`], ["When", schedLabel],
                    ["Budget (indicative)", f.budgetMode === "amount" ? fmt(Number(f.budget)) : f.budgetMode === "range" ? f.range : "Open to Offers"]].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[160px_1fr]"><dt className="font-bold text-slate-500">{k}</dt><dd className="text-navy">{v}</dd></div>
                  ))}
                </dl>
                <p className="mt-4 text-xs text-slate-500">By publishing, nearby professionals can see this request and send offers. Your phone number stays private until you accept an offer.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        {err && <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600" role="alert">{err}</p>}
        <div className="mt-8 flex justify-between gap-3">
          <button className="btn-outline" onClick={() => (step === 0 ? router.push("/") : setStep(step - 1))}><ArrowLeft className="h-4 w-4" />{step === 0 ? "Cancel" : "Back"}</button>
          {step < 5 ? <button className="btn-primary" onClick={next}>Continue<ArrowRight className="h-4 w-4" /></button> : <button className="btn-ok" onClick={publish}>Publish Request</button>}
        </div>
      </div>
    </div>
  );
}

export default function Page() { return <Suspense><Wizard /></Suspense>; }
